import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Link } from "react-router";
import {
  CalendarDays,
  ClipboardList,
  ImageOff,
  Package,
  ShoppingBag,
} from "lucide-react";
import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import {
  DashboardLoopieIllustration,
  DashboardOverlayHeader,
  DashboardOverlayWave,
} from "@/features/dashboard/ui/dashboard-overlay";
import {
  DetailsField,
  DetailsSection,
} from "@/features/dashboard/ui/details-section";
import { Button } from "../../../../../shared/components/ui/button";
import { ConfirmationDialog } from "../../../../../shared/components/ui/confirmation-dialog";
import { Sheet } from "../../../../../shared/components/ui/sheet";
import { ProductBadge } from "./ProductsTable";
import { ProductImage } from "./ProductImage";
import {
  productDate,
  productTimestamp,
  productValues,
} from "../constants/product-copy";

function ProductActivity({ activity, t }) {
  return (
    <section className="grid gap-2">
      <h3 className="font-semibold">{t("activity")}</h3>
      <ol className="divide-y rounded-surface border px-3">
        {activity.map(({ type, actor, at, before, after }, index) => (
          <li className="grid gap-1.5 py-2.5 text-sm" key={index}>
            <span>
              {t(type)}{" "}
              {before != null && (
                <bdi className="mx-1 rounded-md bg-muted px-2 py-0.5 text-xs">
                  {before} → {after}
                </bdi>
              )}
            </span>
            <span className="text-xs text-muted-foreground">
              {actor ?? "—"} · <time dateTime={at}>{productTimestamp(at)}</time>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ProductDetails({
  product,
  query,
  sellers = [],
  t,
  onClose,
  renderStatus,
  showPrice = true,
  adminImages = false,
  isSaleListing = false,
  children,
  description = t("details"),
}) {
  const fields = {
    ...productValues(product, sellers),
    finalPoints: product.finalPoints,
    sellerProfile: sellers.find((s) => s.id === product.sellerId)
      ?.sellerProfile,
  };
  const fieldGroups = [
    [
      "معلومات العرض",
      ClipboardList,
      ["id", "sellerId", "sellerProfile", "finalPoints"],
    ],
    [
      "مواصفات القطعة والتوفّر",
      Package,
      ["condition", "age", "height", "stock", "availability"],
    ],
    ["تواريخ العرض", CalendarDays, ["date", "updated"]],
  ];
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DashboardDetailsSheet
        dir="rtl"
        closeLabel={t("close")}
        footer={isSaleListing ? <DashboardOverlayWave /> : undefined}
        header={
          <DashboardOverlayHeader
            title={isSaleListing ? description : product.name}
            description={isSaleListing ? product.name : description}
            icon={isSaleListing ? ShoppingBag : Package}
            illustration={
              isSaleListing ? <DashboardLoopieIllustration /> : undefined
            }
            status={
              isSaleListing && renderStatus ? renderStatus(product) : undefined
            }
          />
        }
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-2.5 rounded-surface border bg-muted/20 p-2.5">
            {!query?.isPending &&
              !(product.images?.length || product.imageDetails?.length) && (
                <p className="col-span-full flex items-center gap-2 p-2 text-sm text-muted-foreground">
                  <ImageOff aria-hidden="true" className="size-4" />
                  {isSaleListing && product.imageCount > 0
                    ? "الصور مرفقة، لكن روابط معاينتها غير متوفرة."
                    : "لا توجد صور مرفقة"}
                </p>
              )}
            {(product.images?.length
              ? product.images
              : (product.imageDetails ?? [])
            ).map((_, index) => (
              <ProductImage
                key={index}
                product={product}
                index={index}
                admin={adminImages}
                alt={product.name + " " + (index + 1)}
                fallbackText={isSaleListing ? "تعذّر تحميل الصورة" : undefined}
                className="aspect-square w-full rounded-surface bg-muted object-contain p-1"
              />
            ))}
          </div>
          <DetailsSection title={t("descriptionField")}>
            <p className="text-sm whitespace-pre-wrap wrap-anywhere">
              {product.description || "لا يوجد وصف"}
            </p>
          </DetailsSection>
          {isSaleListing ? (
            fieldGroups.map(([title, Icon, keys]) => (
              <DetailsSection
                key={title}
                title={title}
                icon={Icon}
                tone={title === "معلومات العرض" ? undefined : "pastel"}
              >
                <dl className="divide-y divide-border-subtle rounded-xl bg-card px-3">
                  {keys.map((key) => {
                    const value = fields[key];
                    return (
                      <DetailsField
                        key={key}
                        inline
                        className="py-2"
                        label={
                          key === "finalPoints"
                            ? "النقاط النهائية للتقييم"
                            : t(key)
                        }
                        value={
                          key === "availability" && value ? (
                            <ProductBadge status={value} t={t} />
                          ) : (
                            value
                          )
                        }
                      />
                    );
                  })}
                </dl>
              </DetailsSection>
            ))
          ) : (
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.entries(fields)
                .filter(
                  ([key, value]) =>
                    value != null && (showPrice || key !== "price"),
                )
                .map(([key, value]) => (
                  <div key={key} className="min-w-0 rounded-surface border p-3">
                    <dt className="text-sm text-muted-foreground">
                      {key === "finalPoints"
                        ? "النقاط النهائية للتقييم"
                        : t(key)}
                    </dt>
                    <dd className="mt-1 text-sm font-medium wrap-anywhere">
                      {key === "status" && renderStatus ? (
                        renderStatus(product)
                      ) : ["status", "availability"].includes(key) ? (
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
          )}
          {children}
          {query?.isPending && <LoadingIndicator label={t("loading")} />}
          {query?.isError && (
            <div role="alert" className="grid gap-2 rounded-surface border p-3">
              <p>{t("loadError")}</p>
              <Button
                variant="outline"
                onClick={() => query.refetch()}
                className="w-fit"
              >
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
                    <li key={index} className="grid gap-1 py-2.5 text-sm">
                      <Link
                        className="w-fit font-medium text-primary underline"
                        to={
                          "/admin/orders?days=90&q=" +
                          encodeURIComponent(order.id)
                        }
                      >
                        <bdi>{order.id}</bdi>
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {productDate(order.createdAt)} · {t("quantity")}{" "}
                        {order.quantity} · {t("unitPrice")} {order.unitPoints}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-surface border p-3 text-sm text-muted-foreground">
                  {t("noOrders")}
                </p>
              )}
            </section>
          )}
        </div>
      </DashboardDetailsSheet>
    </Sheet>
  );
}

export function ProductCommand({ action, product, t, onClose, onSave }) {
  return (
    <ConfirmationDialog
      open
      dir="rtl"
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t(action)}
      description={t(action === "archive" ? "confirmArchive" : "confirmChange")}
      cancelLabel={t("cancel")}
      confirmLabel={t("confirm")}
      variant={["archive", "hide"].includes(action) ? "destructive" : "default"}
      onConfirm={() => onSave({ id: product.id, action })}
    />
  );
}
