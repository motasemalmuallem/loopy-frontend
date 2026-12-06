import {
  DashboardLoopieIllustration,
  DashboardOverlayHeader,
  DashboardOverlayWave,
} from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import {
  DetailsField,
  DetailsSection,
} from "@/features/dashboard/ui/details-section";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import {
  CalendarDays,
  Check,
  CircleDollarSign,
  Clock3,
  ShoppingBag,
  Package,
  UserRound,
  MapPin,
  Truck,
  X,
} from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { Badge } from "@/shared/components/ui/badge.jsx";
import {
  statusVariants,
  orderStatusLabels,
  formatNumber,
  formatDate,
} from "../utils/order-display.js";

export function OrderDetails({ order, products, query }) {
  const StatusIcon =
    order.status === "delivered"
      ? Truck
      : statusVariants[order.status] === "success"
        ? Check
        : order.status === "cancelled"
          ? X
          : Clock3;
  return (
    <DashboardDetailsSheet
      dir={getDashboardDirection()}
      footer={<DashboardOverlayWave />}
      header={
        <DashboardOverlayHeader
          title="تفاصيل طلب الشراء"
          description={
            <>
              رقم الطلب <bdi dir="ltr">{order.id}</bdi>
            </>
          }
          icon={Package}
          illustration={<DashboardLoopieIllustration />}
          status={
            <Badge variant={statusVariants[order.status] ?? "outline"}>
              <StatusIcon aria-hidden="true" />
              {orderStatusLabels[order.status] ?? order.status}
            </Badge>
          }
        />
      }
    >
      {query.isPending && <LoadingIndicator label="جارٍ تحميل التفاصيل…" />}
      {query.isError && <p role="alert">{query.error.message}</p>}
      <OrderSummary order={order} products={products} />
    </DashboardDetailsSheet>
  );
}

export function OrderSummary({ order, products }) {
  return (
    <>
      <DetailsSection title="معلومات الطلب" icon={Package}>
        <dl className="grid grid-cols-3">
          <DetailsField
            label="العميل"
            value={order.customer.name}
            icon={UserRound}
            className="px-1 text-center"
          />
          <DetailsField
            label="المجموع"
            value={formatNumber(order.pointsSpent) + " نقطة"}
            icon={CircleDollarSign}
            className="border-s border-border-subtle px-1 text-center text-primary"
          />
          <DetailsField
            label="تاريخ الطلب"
            value={formatDate(order.createdAt)}
            icon={CalendarDays}
            className="border-s border-border-subtle px-1 text-center"
          />
        </dl>
      </DetailsSection>
      <DetailsSection title="معلومات التسليم" icon={MapPin} tone="pastel">
        <dl className="divide-y divide-border-subtle rounded-xl bg-card px-3">
          <DetailsField
            inline
            label={order.pickupLocationId ? "نقطة الاستلام" : "عنوان التسليم"}
            value={order.pickupAddressSnapshot}
            className="py-2"
          />
          <DetailsField
            inline
            label="الهاتف"
            value={
              order.customer.phone ? (
                <bdi>{order.customer.phone}</bdi>
              ) : undefined
            }
            className="py-2"
          />
        </dl>
      </DetailsSection>
      <DetailsSection title="القطع المطلوبة" icon={ShoppingBag}>
        {order.items.length ? (
          <ul className="divide-y divide-border-subtle">
            {order.items.map((item) => (
              <li
                className="flex flex-wrap items-start justify-between gap-2 py-2 text-sm"
                key={item.id ?? item.productId}
              >
                <div className="min-w-0 wrap-anywhere">
                  <p className="font-semibold">
                    {item.name ||
                      products.find((product) => product.id === item.productId)
                        ?.name ||
                      "اسم القطعة غير متوفر"}
                  </p>
                  <p className="text-caption text-muted-foreground">
                    <bdi>
                      {formatNumber(item.quantity)} ×{" "}
                      {formatNumber(item.unitPoints)}
                    </bdi>{" "}
                    نقطة
                  </p>
                </div>
                <bdi className="font-bold text-primary">
                  {formatNumber(
                    item.subtotalPoints ?? item.quantity * item.unitPoints,
                  )}{" "}
                  نقطة
                </bdi>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">لا توجد تفاصيل للقطع.</p>
        )}
      </DetailsSection>
    </>
  );
}
