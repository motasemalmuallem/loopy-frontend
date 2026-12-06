import { Trash2, Package, Truck } from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { ConfirmationDialog } from "@/shared/components/ui/confirmation-dialog.jsx";
import {
  DashboardDialogContent,
  DashboardLoopieIllustration,
} from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Button } from "@/shared/components/ui/button.jsx";
import { Dialog } from "@/shared/components/ui/dialog.jsx";
import { EmptyState } from "@/shared/components/ui/empty-state.jsx";
import { OrderStatusForm } from "./OrderStatusForm.jsx";
import { OrderForm } from "./OrderForm.jsx";
import { Badge } from "@/shared/components/ui/badge.jsx";
import { DeliveryAssignmentForm } from "../../delivery-worker/components/DeliveryAssignmentForm.jsx";
import { orderStatusLabels } from "../utils/order-display.js";
import { OrderSummary, OrderDetails } from "./OrderDetails.jsx";

export function DeleteOrderDialog({
  deleteMutation,
  setDeletingOrderId,
  deletingOrderId,
}) {
  return (
    <ConfirmationDialog
      dir={getDashboardDirection()}
      open={Boolean(deletingOrderId)}
      onOpenChange={(open) => {
        if (!open && !deleteMutation.isPending) setDeletingOrderId(null);
      }}
      title="حذف الطلب؟"
      description={
        "سيتم حذف الطلب " + (deletingOrderId ?? "") + " نهائياً من القائمة."
      }
      confirmLabel="حذف الطلب"
      confirmIcon={Trash2}
      pending={deleteMutation.isPending}
      onConfirm={(event) => {
        event.preventDefault();
        if (deletingOrderId && !deleteMutation.isPending)
          deleteMutation.mutate(deletingOrderId);
      }}
    />
  );
}

export function PurchaseOrderFormDialog({
  setDialog,
  dialog,
  options,
  saveMutation,
}) {
  return (
    <Dialog
      open={Boolean(dialog)}
      onOpenChange={(open) => {
        if (!saveMutation.isPending && !open) setDialog(null);
      }}
    >
      {dialog?.order ? (
        <DashboardDialogContent
          dir={getDashboardDirection()}
          className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto p-4 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:p-6"
        >
          <OrderStatusForm
            key={dialog.order.id}
            order={dialog.order}
            busy={saveMutation.isPending}
            onCancel={() => setDialog(null)}
            onSave={(input) =>
              saveMutation.mutate({ id: dialog.order.id, input })
            }
          />
        </DashboardDialogContent>
      ) : dialog && options.data ? (
        <OrderForm
          products={options.data}
          busy={saveMutation.isPending}
          onCancel={() => setDialog(null)}
          onSave={(input, creationKey, callbacks) =>
            saveMutation.mutate({ input, creationKey }, callbacks)
          }
        />
      ) : dialog ? (
        <DashboardActionDialog
          dir={getDashboardDirection()}
          title="إضافة طلب"
          description="المنتجات المتاحة للطلب"
          icon={Package}
          illustration={<DashboardLoopieIllustration />}
          footer={
            <Button variant="outline" onClick={() => setDialog(null)}>
              إلغاء
            </Button>
          }
        >
          {options.isError ? (
            <EmptyState
              role="alert"
              title="تعذّر تحميل المنتجات المتاحة"
              action={
                <Button onClick={() => options.refetch()}>
                  إعادة المحاولة
                </Button>
              }
            />
          ) : (
            <LoadingIndicator label="جارٍ تحميل المنتجات المتاحة…" />
          )}
        </DashboardActionDialog>
      ) : null}
    </Dialog>
  );
}

export function OrderDeliveryDialog({
  setDeliveryOrder,
  options,
  currentDeliveryOrder,
  deliveryOrder,
  orderDetail,
}) {
  return (
    <Dialog
      open={Boolean(deliveryOrder)}
      onOpenChange={(open) => !open && setDeliveryOrder(null)}
    >
      {currentDeliveryOrder && deliveryOrder && (
        <DashboardActionDialog
          dir={getDashboardDirection()}
          title="تعيين عامل لتوصيل الطلب"
          description={
            <>
              طلب شراء · <bdi>{currentDeliveryOrder.id}</bdi>
            </>
          }
          icon={Package}
          illustration={<DashboardLoopieIllustration />}
          status={
            <Badge variant="warning">
              <Truck aria-hidden="true" />
              {orderStatusLabels[currentDeliveryOrder.status] ??
                currentDeliveryOrder.status}
            </Badge>
          }
        >
          {orderDetail.isPending && (
            <LoadingIndicator label="جارٍ تحميل تفاصيل الطلب…" />
          )}
          {orderDetail.isError && (
            <div className="flex flex-wrap items-center gap-2">
              <p role="alert" className="text-sm text-error">
                تعذّر تحميل التفاصيل الكاملة.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => orderDetail.refetch()}
              >
                إعادة المحاولة
              </Button>
            </div>
          )}
          <OrderSummary
            order={currentDeliveryOrder}
            products={options.data ?? []}
          />
          <DeliveryAssignmentForm
            id={deliveryOrder.id}
            kind="order_delivery"
            label="عامل التوصيل"
            className="rounded-xl border border-primary/15 bg-loopie-soft-blue p-4"
            withCancel
            onSaved={() => setDeliveryOrder(null)}
          />
        </DashboardActionDialog>
      )}
    </Dialog>
  );
}

export function OrderDetailsDialog({
  setDetailsOrder,
  options,
  orderDetail,
  detailsOrder,
}) {
  return (
    <Dialog
      open={Boolean(detailsOrder)}
      onOpenChange={(open) => !open && setDetailsOrder(null)}
    >
      {detailsOrder && (
        <OrderDetails
          order={orderDetail.data ?? detailsOrder}
          products={options.data ?? []}
          query={orderDetail}
        />
      )}
    </Dialog>
  );
}
