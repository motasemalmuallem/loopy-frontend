import { DashboardLoopieIllustration } from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { Package } from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { Button } from "@/shared/components/ui/button.jsx";
import { formatNumber } from "../utils/order-display.js";
import { OrderFieldError } from "./OrderFieldError.jsx";
import { OrderCustomerFields } from "./OrderCustomerFields.jsx";
import { OrderFulfillmentFields } from "./OrderFulfillmentFields.jsx";
import { OrderItemFields } from "./OrderItemFields.jsx";
import { useOrderForm } from "../hooks/useOrderForm.js";

export function OrderForm({ products, busy, onCancel, onSave }) {
  const {
    formId,
    total,
    submit,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    customerSearch,
    setCustomerSearch,
    customerId,
    setCustomerId,
    customers,
    pickupLocationId,
    setPickupLocationId,
    deliveryAddress,
    setDeliveryAddress,
    fulfillment,
    setFulfillment,
    pickupLocations,
    status,
    setStatus,
    items,
    setItems,
    errors,
    clearError,
    clearItemErrors,
    updateItem,
  } = useOrderForm(products, onSave);
  return (
    <DashboardActionDialog
      dir={getDashboardDirection()}
      className="max-h-[calc(100dvh-2rem)] max-w-2xl"
      title="إضافة طلب"
      description="اختر العميل والمنتجات والكميات. يُحسب المجموع تلقائياً بالنقاط."
      icon={Package}
      illustration={<DashboardLoopieIllustration />}
      closeDisabled={busy}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div aria-live="polite">
            <p className="text-sm font-bold text-primary">
              المجموع <bdi>{formatNumber(total)} نقطة</bdi>
            </p>
            <OrderFieldError id="order-total-error">
              {errors.pointsSpent}
            </OrderFieldError>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={busy}
            >
              إلغاء
            </Button>
            <Button type="submit" form={formId} loading={busy}>
              إنشاء الطلب
            </Button>
          </div>
        </div>
      }
    >
      <form id={formId} className="grid min-w-0 gap-4" onSubmit={submit}>
        <OrderCustomerFields
          customerName={customerName}
          setCustomerName={setCustomerName}
          customerPhone={customerPhone}
          setCustomerPhone={setCustomerPhone}
          customerSearch={customerSearch}
          setCustomerSearch={setCustomerSearch}
          customerId={customerId}
          setCustomerId={setCustomerId}
          customers={customers}
          errors={errors}
          clearError={clearError}
          busy={busy}
        />
        <OrderFulfillmentFields
          pickupLocationId={pickupLocationId}
          setPickupLocationId={setPickupLocationId}
          deliveryAddress={deliveryAddress}
          setDeliveryAddress={setDeliveryAddress}
          fulfillment={fulfillment}
          setFulfillment={setFulfillment}
          pickupLocations={pickupLocations}
          status={status}
          setStatus={setStatus}
          errors={errors}
          clearError={clearError}
          busy={busy}
        />
        <OrderItemFields
          items={items}
          setItems={setItems}
          errors={errors}
          clearItemErrors={clearItemErrors}
          updateItem={updateItem}
          products={products}
        />
      </form>
    </DashboardActionDialog>
  );
}
