import {
  RowActionsMenu,
  RowActionItem,
} from "@/features/dashboard/ui/row-actions-menu";
import {
  Check,
  Clock3,
  Eye,
  Pencil,
  UserRound,
  Shirt,
  Trash2,
  X,
} from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { Badge } from "@/shared/components/ui/badge.jsx";
import { RecordListTable } from "@/features/dashboard/ui/record-list.jsx";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableState,
} from "@/shared/components/ui/table.jsx";
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  statusVariants,
  orderStatusLabels,
  nextOrderStatus,
  formatNumber,
  formatDate,
} from "../utils/order-display.js";

export function PurchaseOrdersTable({
  pageOrders,
  productImages,
  setDetailsOrder,
  setDeliveryOrder,
  setDialog,
  deleteMutation,
  setDeletingOrderId,
}) {
  return (
    <RecordListTable
      dir={getDashboardDirection()}
      scrollLabel="تمرير جدول الطلبات"
      aria-label="الطلبات"
    >
      <TableHeader>
        <TableRow>
          {[
            "رقم الطلب",
            "المنتجات",
            "الزبون",
            "التاريخ",
            "قيمة الطلب",
            "الحالة",
            "الإجراءات",
          ].map((heading) => (
            <TableHead key={heading}>{heading}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {pageOrders.length ? (
          pageOrders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="whitespace-normal">
                <bdi
                  dir="ltr"
                  className="inline-block max-w-44 text-start font-bold wrap-anywhere text-primary"
                >
                  #{order.id}
                </bdi>
              </TableCell>
              <TableCell className="max-w-64 whitespace-normal">
                <div className="flex min-w-32 items-center gap-2 text-start">
                  {productImages.get(order.items[0]?.productId) ? (
                    <img
                      src={productImages.get(order.items[0].productId)}
                      alt=""
                      loading="lazy"
                      className="size-9 shrink-0 rounded-lg bg-loopie-pink-100/25 object-cover"
                    />
                  ) : (
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-loopie-soft-blue text-primary">
                      <Shirt aria-hidden="true" className="size-4" />
                    </span>
                  )}
                  <span className="wrap-anywhere text-sm font-semibold">
                    {order.items.length
                      ? order.items
                          .map(
                            (item) =>
                              `${item.name} × ${formatNumber(item.quantity)}`,
                          )
                          .join("، ")
                      : `${formatNumber(order.itemCount ?? 0)} قطعة`}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div className="inline-flex items-center gap-2 text-start">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-loopie-soft-blue text-primary">
                    <UserRound aria-hidden="true" className="size-4" />
                  </span>
                  <span>
                    <span className="block font-semibold">
                      {order.customer.name}
                    </span>
                    <bdi className="text-caption text-muted-foreground">
                      {order.customer.phone}
                    </bdi>
                  </span>
                </div>
              </TableCell>
              <TableCell>{formatDate(order.createdAt)}</TableCell>
              <TableCell className="font-bold">
                <bdi>{formatNumber(order.pointsSpent)} نقطة</bdi>
              </TableCell>
              <TableCell>
                <Badge
                  className="rounded-full px-2.5"
                  variant={statusVariants[order.status] ?? "secondary"}
                >
                  {["completed", "picked_up"].includes(order.status) ? (
                    <Check aria-hidden="true" />
                  ) : order.status === "cancelled" ? (
                    <X aria-hidden="true" />
                  ) : (
                    <Clock3 aria-hidden="true" />
                  )}
                  {orderStatusLabels[order.status] ?? order.status}
                </Badge>
              </TableCell>
              <TableCell>
                <RowActionsMenu label={"إجراءات الطلب " + order.id}>
                  <RowActionItem onSelect={() => setDetailsOrder(order)}>
                    <Eye /> عرض التفاصيل
                  </RowActionItem>
                  {!isMockMode && order.status === "pending_delivery" && (
                    <RowActionItem onSelect={() => setDeliveryOrder(order)}>
                      تعيين عامل توصيل
                    </RowActionItem>
                  )}
                  {(isMockMode || nextOrderStatus[order.status]) && (
                    <RowActionItem onSelect={() => setDialog({ order })}>
                      <Pencil /> تعديل الطلب
                    </RowActionItem>
                  )}
                  {isMockMode && (
                    <RowActionItem
                      disabled={deleteMutation.isPending}
                      onSelect={() => setDeletingOrderId(order.id)}
                    >
                      <Trash2 /> حذف الطلب
                    </RowActionItem>
                  )}
                </RowActionsMenu>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableState colSpan={7}>لا توجد طلبات مطابقة.</TableState>
        )}
      </TableBody>
    </RecordListTable>
  );
}
