import { CalendarDays, ChevronLeft, Clock3, Package } from "lucide-react";
import { useState } from "react";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Button } from "@/shared/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { useCatalog } from "@/features/products/hooks/useCatalog";
import { formatPoints } from "@/features/wallet/utils/points.js";
import { ProfileOrderCard } from "./ProfileOrderCard.jsx";
import { QueryError } from "./ProfileQueryError.jsx";
import { ProfileRentals } from "./ProfileRentals.jsx";

const orderDateFormat = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "long",
  timeZone: "Asia/Damascus",
});

function formatDate(value, formatter = orderDateFormat) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : formatter.format(date);
}

const deliveryStatusLabels = {
  pending_delivery: "بانتظار التوصيل",
  out_for_delivery: "قيد التوصيل",
  delivered: "تم التوصيل",
  with_customer: "لدى العميل",
  return_in_progress: "قيد الإرجاع",
  returned: "تم الإرجاع",
};

function LoadingState() {
  return <LoadingIndicator label="جارٍ تحميل البيانات..." />;
}

export function ProfileOrders({ data }) {
  const { data: catalog = [] } = useCatalog({
    enabled: Boolean(data.orders.data?.length),
  });
  const [showAllOrders, setShowAllOrders] = useState(false);

  const orders = [...(data.orders.data ?? [])].sort(
    (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
  );
  const visibleOrders = showAllOrders ? orders : orders.slice(0, 1);
  const productImages = new Map(catalog.map(({ id, image }) => [id, image]));
  const orderTabStyle =
    "min-w-0 px-2 text-sm sm:text-base hover:bg-loopie-soft-blue data-[state=active]:border-primary/15! data-[state=active]:bg-loopie-blue-100! data-[state=active]:text-primary!";

  return (
    <Tabs dir="rtl" defaultValue="purchases" className="gap-5">
      <TabsList
        aria-label="الطلبات والإيجارات"
        className="grid w-full grid-cols-2 rounded-full border-primary/15 bg-background/70"
      >
        <TabsTrigger
          value="purchases"
          className={orderTabStyle + " rounded-full"}
        >
          <Package aria-hidden="true" /> طلباتي
        </TabsTrigger>
        <TabsTrigger
          value="rentals"
          className={orderTabStyle + " rounded-full"}
        >
          <CalendarDays aria-hidden="true" /> إيجاراتي
        </TabsTrigger>
      </TabsList>
      <TabsContent
        value="purchases"
        className="min-w-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring"
      >
        <h3
          id="profile-purchases-title"
          className="mb-3 flex items-center gap-2 font-bold"
        >
          <Package aria-hidden="true" className="size-5 text-primary" />
          {showAllOrders ? "كل الطلبات" : "آخر الطلبات"}
        </h3>
        {data.orders.isPending ? (
          <LoadingState />
        ) : data.orders.isError ? (
          <QueryError query={data.orders} message="تعذّر تحميل المشتريات." />
        ) : orders.length ? (
          <div className="space-y-3">
            {visibleOrders.map((order) => {
              const completed = [
                "completed",
                "confirmed",
                "delivered",
              ].includes(order.status);
              return (
                <ProfileOrderCard
                  key={order.id}
                  order={order}
                  date={formatDate(order.createdAt, orderDateFormat)}
                  catalogImage={order.items
                    ?.map(({ productId, itemId }) =>
                      productImages.get(productId ?? itemId),
                    )
                    .find(Boolean)}
                  points={
                    order.pointsSpent == null
                      ? null
                      : formatPoints(order.pointsSpent)
                  }
                  statusLabel={
                    deliveryStatusLabels[order.status] ??
                    (completed ? "مكتمل" : "قيد المعالجة")
                  }
                  completed={completed}
                />
              );
            })}
            {orders.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                icon={Clock3}
                className="text-primary hover:bg-loopie-soft-blue"
                onClick={() => setShowAllOrders((all) => !all)}
                aria-expanded={showAllOrders}
              >
                {showAllOrders ? "عرض آخر طلب" : "عرض كل الطلبات"}
                <ChevronLeft aria-hidden="true" />
              </Button>
            )}
          </div>
        ) : (
          <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
            لا توجد مشتريات مسجلة.
          </p>
        )}
      </TabsContent>
      <TabsContent
        value="rentals"
        className="min-w-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ProfileRentals query={data.rentals} />
      </TabsContent>
    </Tabs>
  );
}
