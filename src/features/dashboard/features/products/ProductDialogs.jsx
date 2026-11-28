import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../ui/button";
import { ConfirmationDialog } from "../../ui/confirmation-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../../ui/sheet";
import { Textarea } from "../../ui/textarea";
import { ProductField } from "./ProductForm";
import { ProductBadge } from "./ProductsTable";
import { productDate, productTimestamp, productValues } from "./product-copy";
import { stockSchema } from "./product-rules";

function ProductActivity({ activity, t }) {
  return (
    <section className="grid gap-2">
      <h3 className="font-semibold">{t("activity")}</h3>
      <ol className="divide-y rounded-surface border px-3">
        {activity.map(({ type, actor, at, before, after }, index) => (
          <li className="grid gap-1 py-2 text-sm" key={index}>
            <span>
              {t(type)}{" "}
              {before != null && (
                <bdi>
                  {before} → {after}
                </bdi>
              )}
            </span>
            <span className="text-muted-foreground">
              {actor ?? "—"} · <time dateTime={at}>{productTimestamp(at)}</time>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ProductDetails({ product, query, sellers, t, onClose }) {
  const fields = {
    ...productValues(product, sellers),
    sellerProfile: sellers.find((s) => s.id === product.sellerId)
      ?.sellerProfile,
    reason: product.reason,
  };
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        dir="rtl"
        side="left"
        closeLabel={t("close")}
        className="w-full overflow-y-auto sm:max-w-lg"
      >
        <SheetHeader className="pe-12">
          <SheetTitle>{product.name}</SheetTitle>
          <SheetDescription>{t("details")}</SheetDescription>
        </SheetHeader>
        <div className="grid gap-5 px-4 pb-6">
          <div className="grid grid-cols-2 gap-2">
            {product.images.map((src, index) => (
              <img
                key={index}
                src={src}
                alt={product.name + " " + (index + 1)}
                className="aspect-square w-full rounded-surface bg-muted object-contain"
              />
            ))}
          </div>
          <p className="whitespace-pre-wrap wrap-anywhere">
            {product.description || "—"}
          </p>
          <dl className="grid grid-cols-2 gap-3">
            {Object.entries(fields)
              .filter(([, value]) => value != null)
              .map(([key, value]) => (
                <div key={key} className="min-w-0">
                  <dt className="text-sm text-muted-foreground">{t(key)}</dt>
                  <dd className="wrap-anywhere">
                    {["status", "availability"].includes(key) ? (
                      <ProductBadge status={value} t={t} />
                    ) : key === "age" || key === "height" ? (
                      <bdi dir="ltr">{value}</bdi>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
          </dl>
          {query.isPending && <p role="status">{t("loading")}</p>}
          {query.isError && (
            <div role="alert">
              <p>{t("loadError")}</p>
              <Button variant="outline" onClick={() => query.refetch()}>
                {t("retry")}
              </Button>
            </div>
          )}
          {product.activity && (
            <ProductActivity activity={product.activity} t={t} />
          )}
          {product.orderHistory && (
            <section className="grid gap-2">
              <h3 className="font-semibold">{t("relatedOrders")}</h3>
              {product.orderHistory.length ? (
                <ul className="divide-y rounded-surface border px-3">
                  {product.orderHistory.map((order, index) => (
                    <li key={index} className="grid gap-1 py-2 text-sm">
                      <Link
                        className="w-fit font-medium text-primary underline"
                        to={
                          "/admin/orders?days=90&q=" +
                          encodeURIComponent(order.id)
                        }
                      >
                        <bdi>{order.id}</bdi>
                      </Link>
                      <p className="text-muted-foreground">
                        {productDate(order.createdAt)} · {t("quantity")}{" "}
                        {order.quantity} · {t("unitPrice")} {order.unitPoints}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{t("noOrders")}</p>
              )}
            </section>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function ProductCommand({ action, product, t, onClose, onSave }) {
  const stock = action === "stockAction";
  const reject = action === "reject";
  const [value, setValue] = useState(stock ? String(product.stock) : "");
  const [invalid, setInvalid] = useState(false);
  const [pending, setPending] = useState(false);
  const confirm = async (event) => {
    event?.preventDefault();
    const parsed = stock ? Number(value) : value.trim();
    if (!value.trim() || (stock && !stockSchema.safeParse(parsed).success))
      return setInvalid(true);
    setPending(true);
    try {
      await onSave({
        id: product.id,
        action: stock ? "stock" : action,
        value: parsed,
      });
    } finally {
      setPending(false);
    }
  };
  if (!stock && !reject)
    return (
      <ConfirmationDialog
        open
        dir="rtl"
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        title={t(action)}
        description={t(
          action === "archive" ? "confirmArchive" : "confirmChange",
        )}
        cancelLabel={t("cancel")}
        confirmLabel={t("confirm")}
        variant={
          ["archive", "hide"].includes(action) ? "destructive" : "default"
        }
        onConfirm={() => onSave({ id: product.id, action })}
      />
    );
  const Component = stock ? Input : Textarea;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <DialogContent dir="rtl" closeLabel={t("close")}>
        <DialogTitle>{t(action)}</DialogTitle>
        <DialogDescription>
          {t("confirmChange")} <bdi>{product.id}</bdi>
        </DialogDescription>
        <form noValidate onSubmit={confirm} className="grid gap-4">
          <ProductField
            label={t(stock ? "stock" : "reason")}
            error={invalid && t("invalid")}
          >
            {(props) => (
              <Component
                {...props}
                {...(stock ? { type: "number", min: 0, step: 1 } : {})}
                value={value}
                disabled={pending}
                onChange={(e) => {
                  setValue(e.target.value);
                  setInvalid(false);
                }}
              />
            )}
          </ProductField>
          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={onClose}
              disabled={pending}
            >
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={pending}>
              {t("confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
