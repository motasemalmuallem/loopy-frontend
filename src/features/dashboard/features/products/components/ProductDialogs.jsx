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
  const images = product.images?.length
    ? product.images
    : (product.imageDetails ?? []);
  const fieldGroups = [
    [
      isSaleListing ? "معلومات العرض" : "معلومات المنتج",
      ClipboardList,
      isSaleListing
        ? ["id", "sellerId", "sellerProfile", "finalPoints"]
        : [
            "id",
            "sellerId",
            ...(product.finalPoints != null ? ["finalPoints"] : []),
          ],
    ],
    [
      "مواصفات القطعة والتوفّر",
      Package,
      [
        "condition",
        "age",
        "height",
        ...(showPrice ? ["price"] : []),
        "stock",
        "availability",
      ],
    ],
    [
      isSaleListing ? "تواريخ العرض" : "تواريخ المنتج",
      CalendarDays,
      ["date", "updated"],
    ],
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
        footer={<DashboardOverlayWave />}
        header={
          <DashboardOverlayHeader
            title={isSaleListing ? description : product.name}
            description={isSaleListing ? product.name : description}
            icon={isSaleListing ? ShoppingBag : Package}
            illustration={<DashboardLoopieIllustration />}
            status={
              renderStatus
                ? renderStatus(product)
                : product.status && (
                    <ProductBadge status={product.status} t={t} />
                  )
            }
          />
        }
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-2.5 rounded-surface border bg-muted/20 p-2.5">
            {!query?.isPending && images.length === 0 && (
              <p className="col-span-full flex items-center gap-2 p-2 text-sm text-muted-foreground">
                <ImageOff aria-hidden="true" className="size-4" />
                {isSaleListing && product.imageCount > 0
                  ? "الصور مرفقة، لكن روابط معاينتها غير متوفرة."
                  : "لا توجد صور مرفقة"}
              </p>
            )}
            {images.map((_, index) => (
              <ProductImage
                key={index}
                product={product}
                index={index}
                admin={adminImages}
                alt={product.name + " " + (index + 1)}
                fallbackText={
                  isSaleListing
                    ? "الصورة مرفقة بالعرض، لكن تعذّر تحميلها من الخادم."
                    : undefined
                }
                className={
                  images.length === 1 && !isSaleListing
                    ? "col-span-full aspect-square w-full max-w-56 justify-self-center rounded-surface bg-muted object-contain p-1"
                    : "aspect-square w-full rounded-surface bg-muted object-contain p-1"
                }
              />
            ))}
          </div>
          <DetailsSection title={t("descriptionField")}>
            <p className="text-sm whitespace-pre-wrap wrap-anywhere">
              {product.description || "لا يوجد وصف"}
            </p>
          </DetailsSection>
          {fieldGroups.map(([title, Icon, keys], index) => (
            <DetailsSection
              key={title}
              title={title}
              icon={Icon}
              tone={index === 0 ? undefined : "pastel"}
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
                        ) : (key === "id" ||
                            key === "age" ||
                            key === "height") &&
                          value &&
                          value !== "—" ? (
                          <bdi dir="ltr">{value}</bdi>
                        ) : (
                          value
                        )
                      }
                    />
                  );
                })}
              </dl>
            </DetailsSection>
          ))}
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
      description={
        action === "archive"
          ? `أرشفة ‹${product.name}›؟ سيتم حفظ سجل طلباته المرتبطة.`
          : t("confirmChange")
      }
      cancelLabel={t("cancel")}
      confirmLabel={t("confirm")}
      variant={["archive", "hide"].includes(action) ? "destructive" : "default"}
      onConfirm={() => onSave({ id: product.id, action })}
    />
  );
}
