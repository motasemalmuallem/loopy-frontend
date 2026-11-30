import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Textarea } from "../../ui/textarea";
import { fieldClassName } from "../../ui/field-styles";
import { cn } from "../../lib/cn";
import { requiresProductApproval } from "../settings/api/settings";
import {
  imageTypes,
  productSchema,
  saleRequestProductSchema,
  transitions,
  validImage,
} from "./product-rules";

export function ProductField({ label, error, children }) {
  const id = useId();
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? id + "-error" : undefined,
      })}
      {error && (
        <p id={id + "-error"} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProductSelect({ options, className, ...props }) {
  return (
    <select className={cn(fieldClassName, "h-10", className)} {...props}>
      {options.map(([value, label, disabled]) => (
        <option key={value} value={value} disabled={disabled}>
          {label}
        </option>
      ))}
    </select>
  );
}

const numeric = [
  "price",
  "stock",
  "minAge",
  "maxAge",
  "minHeight",
  "maxHeight",
];

export default function ProductForm({
  product,
  t,
  onClose,
  onSave,
  requireApproval = false,
}) {
  const approvalRequired =
    requireApproval || (!product && requiresProductApproval());
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(
      requireApproval ? saleRequestProductSchema : productSchema,
    ),
    defaultValues: product
      ? {
          ...product,
          publicationStatus:
            !requireApproval && product.status === "published"
              ? "published"
              : "unpublished",
        }
      : {
          condition: "new",
          stock: 0,
          publicationStatus: approvalRequired ? "unpublished" : "published",
        },
  });
  const [retained, setRetained] = useState(product?.images ?? []);
  const [uploads, setUploads] = useState([]);
  const [imageError, setImageError] = useState(false);
  const urls = useRef(new Set());
  useEffect(() => {
    const active = urls.current;
    return () => {
      for (const url of active) URL.revokeObjectURL(url);
    };
  }, []);
  function addFiles(event) {
    const files = [...event.target.files];
    event.target.value = "";
    if (!files.length) return;
    if (
      !files.every(validImage) ||
      files.length + uploads.length + retained.length > 5
    ) {
      setImageError(true);
      return;
    }
    setUploads([
      ...uploads,
      ...files.map((file) => {
        const url = URL.createObjectURL(file);
        urls.current.add(url);
        return { file, url };
      }),
    ]);
    setImageError(false);
  }
  function removeImage(index) {
    if (index < retained.length)
      setRetained(retained.filter((_, i) => i !== index));
    else {
      const uploadIndex = index - retained.length;
      const { url } = uploads[uploadIndex];
      URL.revokeObjectURL(url);
      urls.current.delete(url);
      setUploads(uploads.filter((_, i) => i !== uploadIndex));
    }
    setImageError(false);
  }
  const submit = handleSubmit(async (values) => {
    if (!retained.length && !uploads.length) return setImageError(true);
    await onSave({
      id: product?.id,
      values,
      retained,
      files: uploads.map((u) => u.file),
    });
  });
  const field = (name, Component, extra = {}, label = name) => (
    <ProductField
      key={name}
      label={t(label)}
      error={
        errors[name] &&
        t(errors[name].message === "range" ? "range" : "invalid")
      }
    >
      {(props) => (
        <Component
          {...props}
          {...register(name, { valueAsNumber: numeric.includes(name) })}
          {...extra}
        />
      )}
    </ProductField>
  );
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
    >
      <DialogContent
        dir="rtl"
        closeLabel={t("close")}
        className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl"
      >
        <DialogTitle>{t(product ? "edit" : "add")}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("description")}
        </DialogDescription>
        <form noValidate onSubmit={submit} className="grid gap-4">
          <fieldset disabled={isSubmitting} className="grid min-w-0 gap-4">
            {field("name", Input)}
            {field("description", Textarea, {}, "descriptionField")}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {field("condition", ProductSelect, {
                options: ["new", "used"].map((key) => [key, t(key)]),
              })}
              {!requireApproval &&
                field(
                  "publicationStatus",
                  ProductSelect,
                  {
                    disabled:
                      product &&
                      ["sold", "rented", "archived"].includes(product.status),
                    options: [
                      [
                        "published",
                        t("published"),
                        requireApproval ||
                          (product
                            ? product.status !== "published" &&
                              !transitions.publish[product.status]
                            : approvalRequired),
                      ],
                      ["unpublished", t("unpublished")],
                    ],
                  },
                  "status",
                )}
              {numeric
                .filter((key) => !requireApproval || key !== "price")
                .map((key) =>
                  field(key, Input, { type: "number", step: "any" }),
                )}
            </div>
            <ProductField
              label={t("images")}
              error={imageError && t("imageHint")}
            >
              {(props) => (
                <Input
                  {...props}
                  type="file"
                  multiple
                  accept={imageTypes.join(",")}
                  onChange={addFiles}
                />
              )}
            </ProductField>
            {!imageError && (
              <p className="text-sm text-muted-foreground">{t("imageHint")}</p>
            )}
            <div className="flex flex-wrap gap-2">
              {[...retained, ...uploads.map((u) => u.url)].map((url, index) => (
                <div key={index} className="grid gap-1">
                  <img
                    src={url}
                    alt={t("images") + " " + (index + 1)}
                    className="size-20 rounded-md object-cover"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => removeImage(index)}
                  >
                    {t("remove")}
                  </Button>
                </div>
              ))}
            </div>
          </fieldset>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {t("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
