import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { Truck } from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { Button } from "@/shared/components/ui/button.jsx";
import { Input } from "@/shared/components/ui/input.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select.jsx";
import { orderStatusLabels as mockOrderStatusLabels } from "../api/orders-api.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { OrderFieldError } from "./OrderFieldError.jsx";

export function OrderFulfillmentFields({
  pickupLocationId,
  setPickupLocationId,
  deliveryAddress,
  setDeliveryAddress,
  fulfillment,
  setFulfillment,
  pickupLocations,
  status,
  setStatus,
  errors,
  clearError,
  busy,
}) {
  return (
    <DetailsSection
      title={isMockMode ? "حالة الطلب" : "معلومات التسليم"}
      icon={Truck}
      tone="pastel"
    >
      {isMockMode ? (
        <label className="grid gap-1 text-label sm:col-span-2">
          الحالة
          <Select
            dir={getDashboardDirection()}
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              clearError("status");
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-invalid={Boolean(errors.status)}
              aria-describedby={
                errors.status ? "order-status-error" : undefined
              }
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(mockOrderStatusLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <OrderFieldError id="order-status-error">
            {errors.status}
          </OrderFieldError>
        </label>
      ) : (
        <div className="grid gap-2 sm:col-span-2">
          <label htmlFor="order-fulfillment" className="text-label">
            طريقة الحصول على الطلب
          </label>
          <Select
            dir={getDashboardDirection()}
            value={fulfillment}
            disabled={busy}
            onValueChange={(value) => {
              setFulfillment(value);
              clearError("pickupLocationId");
              clearError("deliveryAddress");
            }}
          >
            <SelectTrigger id="order-fulfillment" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pickup">استلام من نقطة لوبي</SelectItem>
              <SelectItem value="delivery">توصيل إلى عنوان العميل</SelectItem>
            </SelectContent>
          </Select>
          {fulfillment === "delivery" ? (
            <label className="grid gap-1 text-label">
              عنوان التوصيل
              <Input
                value={deliveryAddress}
                placeholder="المدينة، المنطقة، والشارع"
                maxLength={500}
                disabled={busy}
                aria-invalid={Boolean(errors.deliveryAddress)}
                aria-describedby={
                  errors.deliveryAddress
                    ? "order-delivery-address-error"
                    : undefined
                }
                onChange={(event) => {
                  setDeliveryAddress(event.target.value);
                  clearError("deliveryAddress");
                }}
              />
              <OrderFieldError id="order-delivery-address-error">
                {errors.deliveryAddress}
              </OrderFieldError>
            </label>
          ) : (
            <>
              <label htmlFor="order-pickup-location" className="text-label">
                نقطة الاستلام
              </label>
              <Select
                dir={getDashboardDirection()}
                value={pickupLocationId}
                disabled={busy || !pickupLocations.data?.length}
                onValueChange={(value) => {
                  setPickupLocationId(value);
                  clearError("pickupLocationId");
                }}
              >
                <SelectTrigger
                  id="order-pickup-location"
                  className="w-full"
                  aria-invalid={Boolean(errors.pickupLocationId)}
                  aria-describedby={
                    errors.pickupLocationId ? "order-pickup-error" : undefined
                  }
                >
                  <SelectValue
                    placeholder={
                      pickupLocations.isPending
                        ? "جارٍ تحميل نقاط الاستلام…"
                        : "اختر نقطة الاستلام"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {pickupLocations.data?.map(({ id, name, address }) => (
                    <SelectItem key={id} value={id}>
                      {[name, address].filter(Boolean).join(" · ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {pickupLocations.isError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center gap-2 text-sm text-error"
                >
                  تعذّر تحميل نقاط الاستلام.
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => pickupLocations.refetch()}
                  >
                    إعادة المحاولة
                  </Button>
                </div>
              )}
              {pickupLocations.data?.length === 0 && (
                <p role="status" className="text-sm text-muted-foreground">
                  ما في نقاط استلام متاحة. فعّل نقطة من الإعدادات.
                </p>
              )}
              <OrderFieldError id="order-pickup-error">
                {errors.pickupLocationId}
              </OrderFieldError>
            </>
          )}
          <p className="text-sm text-muted-foreground">
            يتأكّد الطلب عند نجاح الدفع.
          </p>
        </div>
      )}
    </DetailsSection>
  );
}
