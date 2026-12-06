import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { UserRound } from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { Input } from "@/shared/components/ui/input.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select.jsx";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { OrderFieldError } from "./OrderFieldError.jsx";

export function OrderCustomerFields({
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  customerSearch,
  setCustomerSearch,
  customerId,
  setCustomerId,
  customers,
  errors,
  clearError,
  busy,
}) {
  return (
    <DetailsSection title="معلومات العميل" icon={UserRound}>
      <div className="grid gap-3 sm:grid-cols-2">
        {isMockMode ? (
          <>
            <label className="grid gap-1 text-label">
              اسم العميل
              <Input
                maxLength={100}
                value={customerName}
                aria-invalid={Boolean(errors["customer.name"])}
                aria-describedby={
                  errors["customer.name"]
                    ? "order-customer-name-error"
                    : undefined
                }
                onChange={(event) => {
                  setCustomerName(event.target.value);
                  clearError("customer.name");
                }}
              />
              <OrderFieldError id="order-customer-name-error">
                {errors["customer.name"]}
              </OrderFieldError>
            </label>
            <label className="grid gap-1 text-label">
              رقم الهاتف
              <Input
                type="tel"
                maxLength={32}
                value={customerPhone}
                aria-invalid={Boolean(errors["customer.phone"])}
                aria-describedby={
                  errors["customer.phone"]
                    ? "order-customer-phone-error"
                    : undefined
                }
                onChange={(event) => {
                  setCustomerPhone(event.target.value);
                  clearError("customer.phone");
                }}
              />
              <OrderFieldError id="order-customer-phone-error">
                {errors["customer.phone"]}
              </OrderFieldError>
            </label>
          </>
        ) : (
          <div className="grid gap-2 sm:col-span-2">
            <label className="grid gap-1 text-label">
              البحث عن عميل
              <Input
                type="search"
                placeholder="الاسم أو البريد الإلكتروني أو رقم الهاتف"
                value={customerSearch}
                maxLength={255}
                disabled={busy}
                onChange={(event) => {
                  setCustomerSearch(event.target.value);
                  setCustomerId("");
                  clearError("userId");
                }}
              />
            </label>
            <Select
              dir={getDashboardDirection()}
              value={customerId}
              disabled={busy || !customers.data?.length}
              onValueChange={(value) => {
                setCustomerId(value);
                clearError("userId");
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-label="العميل المسجّل"
                aria-invalid={Boolean(errors.userId)}
                aria-describedby="order-customer-error"
              >
                <SelectValue placeholder="اختر العميل المسجّل" />
              </SelectTrigger>
              <SelectContent>
                {customers.data?.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {[user.name, user.email ?? user.phoneNumber]
                      .filter(Boolean)
                      .join(" · ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {customerSearch.trim().length >= 2 && (
              <p role="status" className="text-sm text-muted-foreground">
                {customers.isError
                  ? "تعذّر البحث عن العملاء."
                  : customers.isFetching
                    ? "جارٍ البحث…"
                    : customers.data?.length === 0
                      ? "ما في حسابات نشطة مطابقة."
                      : null}
              </p>
            )}
            <OrderFieldError id="order-customer-error">
              {errors.userId}
            </OrderFieldError>
          </div>
        )}
      </div>
    </DetailsSection>
  );
}
