import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { DetailsSection } from "@/features/dashboard/ui/details-section";
import {
  DashboardDialogContent,
  DashboardLoopieIllustration,
} from "@/features/dashboard/ui/dashboard-overlay";
import {
  createAdminProductSchema,
  productSchema,
  adminSaleEditSchema,
  saleRequestProductSchema,
} from "../schemas/product.schema.js";
import { useEffect, useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { saleRequestInput } from "@/features/seller/schemas/saleRequest.js";
import { listSizes } from "../../subscriptions/api/subscriptions.api.js";
import { subscriptionQueryKeys } from "../../subscriptions/hooks/subscription-query-keys.js";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ImagePlus, Ruler, Send, Shirt } from "lucide-react";
import { Button } from "../../../../../shared/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "../../../../../shared/components/ui/dialog";
import { Input } from "../../../../../shared/components/ui/input";
import { Textarea } from "../../../../../shared/components/ui/textarea";
import { fieldClassName } from "../../../../../shared/components/ui/field-styles";
import { cn } from "../../../../../lib/cn";
import { getProductApprovalPreference } from "../../settings/api/settings.js";
import { ProductImage } from "./ProductImage.jsx";
import { imageTypes, transitions, validImage } from "../utils/product-rules";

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
const storefrontFieldClass = "rounded-xl border-primary/25 bg-loopie-soft-blue";
const storefrontPlaceholders = {
  name: "مثلاً جاكيت شتوي للأطفال",
  description: "اذكر اللون والقماش وأي آثار استخدام",
  stock: "مثلاً 1",
  minAge: "مثلاً 24",
  maxAge: "مثلاً 36",
  minHeight: "مثلاً 86",
  maxHeight: "مثلاً 98",
};

export default function ProductForm({
  product,
  t,
  onClose,
  onSave,
  requireApproval = false,
  storefront = false,
  submitUnavailable = false,
  standalone = false,
}) {
  const saleEdit = Boolean(
    product && requireApproval && !storefront && !standalone,
  );
  const dashboardModal = !storefront && !standalone;
  const formId = useId();
  const needsSize = !product && !storefront && !requireApproval && !isMockMode;
  const editingLiveSale = Boolean(
    product && requireApproval && !storefront && !isMockMode,
  );
  const sizes = useQuery({
    queryKey: subscriptionQueryKeys.sizes,
    queryFn: ({ signal }) => listSizes({ signal }),
    enabled: needsSize,
  });
  const approvalRequired =
    requireApproval || (!product && getProductApprovalPreference());
  const {
    register,
    handleSubmit,
    formState: { dirtyFields, errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(
      requireApproval
        ? storefront
          ? saleRequestInput
          : editingLiveSale
            ? adminSaleEditSchema
            : saleRequestProductSchema
        : needsSize
          ? createAdminProductSchema
          : productSchema,
    ),
    defaultValues: product
      ? {
          ...product,
          ...(editingLiveSale && { description: product.description ?? "" }),
          publicationStatus:
            !requireApproval && product.status === "published"
              ? "published"
              : "unpublished",
        }
      : {
          condition: "new",
          ...(needsSize && { sizeId: "" }),
          stock: storefront ? 1 : 0,
          publicationStatus: approvalRequired ? "unpublished" : "published",
        },
  });
  const originalImages = product?.images?.length
    ? product.images
    : (product?.imageDetails ?? []).map(({ storageKey }) => storageKey);
  const [retained, setRetained] = useState(() =>
    originalImages.map((_, index) => index),
  );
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
      files.length + uploads.length + (editingLiveSale ? 0 : retained.length) >
        5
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
    if (submitUnavailable || (needsSize && !sizes.data?.length)) return;
    if (!retained.length && !uploads.length && !editingLiveSale)
      return setImageError(true);
    await onSave({
      id: product?.id,
      values:
        product && !storefront && !isMockMode && !dirtyFields.publicationStatus
          ? { ...values, publicationStatus: undefined }
          : values,
      retained: retained.map((index) => originalImages[index]),
      retainedIndices:
        retained.length < originalImages.length ? retained : undefined,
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
          {...(storefront && {
            className: storefrontFieldClass,
            placeholder: storefrontPlaceholders[name],
          })}
          {...extra}
        />
      )}
    </ProductField>
  );
  function formSection(title, icon, content) {
    return dashboardModal ? (
      <DetailsSection title={title} icon={icon}>
        {content}
      </DetailsSection>
    ) : (
      content
    );
  }
  const formActions = (
    <>
      {submitUnavailable && (
        <p className="self-center text-sm text-muted-foreground sm:me-auto">
          إرسال العروض من الحسابات العادية بانتظار ربط خدمة البيع.
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        onClick={onClose}
        disabled={isSubmitting}
      >
        {t("cancel")}
      </Button>
      <Button
        type="submit"
        form={dashboardModal ? formId : undefined}
        variant={saleEdit ? "storefront" : undefined}
        icon={dashboardModal ? Check : undefined}
        disabled={
          isSubmitting ||
          submitUnavailable ||
          (needsSize && !sizes.data?.length)
        }
        loading={isSubmitting}
      >
        {storefront && !isSubmitting && <Send aria-hidden="true" />}
        {storefront && isSubmitting ? "جارٍ الإرسال للمراجعة..." : t("save")}
      </Button>
    </>
  );
  const formContent = (
    <form
      id={dashboardModal ? formId : undefined}
      noValidate
      onSubmit={submit}
      className={
        storefront
          ? standalone
            ? "grid gap-5"
            : "flex min-h-0 flex-col"
          : "grid gap-4"
      }
    >
      <div
        className={
          storefront
            ? standalone
              ? "grid gap-4"
              : "min-h-0 overflow-y-scroll overscroll-contain px-2 py-1 [scrollbar-gutter:stable]"
            : "contents"
        }
      >
        <fieldset disabled={isSubmitting} className="grid min-w-0 gap-4">
          {formSection(
            saleEdit ? "بيانات العرض" : "معلومات المنتج",
            Shirt,
            <>
              {field("name", Input, storefront ? { icon: Shirt } : {})}
              {field("description", Textarea, {}, "descriptionField")}
            </>,
          )}
          {storefront && (
            <p className="flex items-center gap-2 rounded-xl bg-loopie-soft-blue px-3 py-2 text-sm font-bold text-primary">
              <Ruler aria-hidden="true" className="size-4" /> الحالة والمقاسات
            </p>
          )}
          {formSection(
            saleEdit ? "حالة القطعة والمقاسات" : "المواصفات والتوفّر",
            Ruler,
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {needsSize && (
                <ProductField
                  label="المقاس"
                  error={errors.sizeId && "اختاري مقاساً للمنتج."}
                >
                  {(props) => (
                    <ProductSelect
                      {...props}
                      {...register("sizeId")}
                      disabled={!sizes.data?.length}
                      options={[
                        [
                          "",
                          sizes.isPending
                            ? "جارٍ تحميل المقاسات…"
                            : "اختاري المقاس",
                          true,
                        ],
                        ...(sizes.data ?? []).map(({ id, label }) => [
                          id,
                          label,
                        ]),
                      ]}
                    />
                  )}
                </ProductField>
              )}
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
            </div>,
          )}
          {needsSize && sizes.isError && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-2 text-sm text-error"
            >
              <span>تعذّر تحميل المقاسات.</span>
              <Button
                type="button"
                variant="outline"
                onClick={() => sizes.refetch()}
              >
                إعادة المحاولة
              </Button>
            </div>
          )}
          {needsSize && sizes.isSuccess && !sizes.data.length && (
            <p role="status" className="text-sm text-muted-foreground">
              أضيفي مقاساً من الإعدادات قبل إضافة المنتج.
            </p>
          )}
          {formSection(
            t("images"),
            ImagePlus,
            <>
              <ProductField
                label={t("images")}
                error={imageError && t("imageHint")}
              >
                {(props) =>
                  storefront || dashboardModal ? (
                    <div className="relative flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-loopie-soft-blue px-3 text-sm text-primary focus-within:ring-2 focus-within:ring-primary">
                      <ImagePlus
                        aria-hidden="true"
                        className="size-5 shrink-0"
                      />
                      اختار صور القطعة من جهازك
                      <input
                        {...props}
                        type="file"
                        multiple
                        accept={imageTypes.join(",")}
                        onChange={addFiles}
                        className="absolute inset-0 size-full cursor-pointer opacity-0"
                      />
                    </div>
                  ) : (
                    <Input
                      {...props}
                      type="file"
                      multiple
                      accept={imageTypes.join(",")}
                      onChange={addFiles}
                    />
                  )
                }
              </ProductField>
              {!imageError && (
                <p className="text-sm text-muted-foreground">
                  {t("imageHint")}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {[...retained, ...uploads.map((u) => u.url)].map(
                  (url, index) => (
                    <div key={url} className="grid gap-1">
                      {index < retained.length && product && !storefront ? (
                        <ProductImage
                          product={product}
                          index={retained[index]}
                          admin={!editingLiveSale}
                          alt={t("images") + " " + (index + 1)}
                          className="size-20 rounded-md object-cover"
                        />
                      ) : (
                        <img
                          loading="lazy"
                          src={
                            index < retained.length ? originalImages[url] : url
                          }
                          alt={t("images") + " " + (index + 1)}
                          className="size-20 rounded-md object-cover"
                        />
                      )}
                      {(!editingLiveSale || index >= retained.length) && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => removeImage(index)}
                        >
                          {t("remove")}
                        </Button>
                      )}
                    </div>
                  ),
                )}
              </div>
            </>,
          )}
        </fieldset>
      </div>
      {!dashboardModal && (
        <DialogFooter
          className={
            storefront
              ? standalone
                ? "mt-0 flex-wrap border-t border-primary/15 pt-4"
                : "mt-2 shrink-0 border-t border-primary/15 bg-background pt-3"
              : undefined
          }
        >
          {formActions}
        </DialogFooter>
      )}
    </form>
  );

  if (standalone) {
    return (
      <section
        dir="rtl"
        className="rounded-3xl border border-primary/15 bg-background p-5 text-foreground sm:p-7"
      >
        <header className="mb-5 grid gap-2">
          <h1 className="flex items-center gap-2 text-heading-lg text-primary">
            {storefront && <Shirt aria-hidden="true" className="size-5" />}
            {t(product ? "edit" : "add")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </header>
        {formContent}
      </section>
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
    >
      {dashboardModal ? (
        <DashboardActionDialog
          dir="rtl"
          className="max-h-[calc(100dvh-2rem)] sm:max-w-2xl"
          title={t(product ? "edit" : "add")}
          description={
            product?.name || "أدخل بيانات القطعة وحدّد سعرها ومخزونها."
          }
          icon={Shirt}
          illustration={<DashboardLoopieIllustration />}
          footer={formActions}
          closeDisabled={isSubmitting}
        >
          {formContent}
        </DashboardActionDialog>
      ) : (
        <DashboardDialogContent
          dir="rtl"
          closeLabel={t("close")}
          className={cn(
            "max-h-[90dvh] sm:max-w-2xl",
            storefront
              ? "flex flex-col overflow-hidden rounded-3xl border-primary/20 bg-background text-foreground"
              : "overflow-y-auto",
          )}
        >
          <DialogTitle
            className={
              storefront
                ? "flex shrink-0 items-center gap-2 pe-10 text-primary"
                : undefined
            }
          >
            {storefront && <Shirt aria-hidden="true" className="size-5" />}
            {t(product ? "edit" : "add")}
          </DialogTitle>
          <DialogDescription
            className={storefront ? "mb-4 mt-2 shrink-0" : "sr-only"}
          >
            {t("description")}
          </DialogDescription>
          {formContent}
        </DashboardDialogContent>
      )}
    </Dialog>
  );
}
