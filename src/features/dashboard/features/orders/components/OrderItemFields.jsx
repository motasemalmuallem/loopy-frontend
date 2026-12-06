import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { Plus, ShoppingBag } from "lucide-react";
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
import { formatNumber } from "../utils/order-display.js";
import { OrderFieldError } from "./OrderFieldError.jsx";
import { emptyItem } from "../hooks/useOrderForm.js";

export function OrderItemFields({
  items,
  setItems,
  errors,
  clearItemErrors,
  updateItem,
  products,
}) {
  return (
    <DetailsSection title="المنتجات" icon={ShoppingBag}>
      {items.map((item, index) => {
        const selected = products.find(
          (product) => product.id === item.productId,
        );
        return (
          <div
            className="grid min-w-0 gap-3 rounded-xl border border-border-subtle bg-card p-3 md:grid-cols-[minmax(0,1fr)_7rem_auto]"
            key={index}
          >
            <label className="grid gap-1 text-label">
              المنتج
              <Select
                dir={getDashboardDirection()}
                value={item.productId}
                onValueChange={(productId) => updateItem(index, { productId })}
              >
                <SelectTrigger
                  className="w-full"
                  aria-invalid={Boolean(errors[`items.${index}.productId`])}
                  aria-describedby={
                    errors[`items.${index}.productId`]
                      ? `order-product-${index}-error`
                      : undefined
                  }
                >
                  <SelectValue placeholder="اختر منتجاً" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem
                      key={product.id}
                      value={product.id}
                      disabled={!product.stock && product.id !== item.productId}
                    >
                      {product.name} · {formatNumber(product.price)} نقطة
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <OrderFieldError id={`order-product-${index}-error`}>
                {errors[`items.${index}.productId`]}
              </OrderFieldError>
            </label>
            <label className="grid gap-1 text-label">
              الكمية
              <Input
                type="number"
                min="1"
                max={selected?.stock}
                step="1"
                value={item.quantity}
                aria-invalid={Boolean(errors[`items.${index}.quantity`])}
                aria-describedby={
                  errors[`items.${index}.quantity`]
                    ? `order-quantity-${index}-error`
                    : undefined
                }
                onChange={(event) =>
                  updateItem(index, { quantity: event.target.value })
                }
              />
              <OrderFieldError id={`order-quantity-${index}-error`}>
                {errors[`items.${index}.quantity`]}
              </OrderFieldError>
            </label>
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 w-full md:w-auto md:self-end"
              disabled={items.length === 1}
              onClick={() => {
                clearItemErrors();
                setItems((current) =>
                  current.filter((_, itemIndex) => itemIndex !== index),
                );
              }}
            >
              إزالة
            </Button>
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        className="min-h-11 w-full sm:w-auto sm:justify-self-start"
        onClick={() => {
          clearItemErrors();
          setItems((current) => [...current, emptyItem()]);
        }}
      >
        <Plus aria-hidden="true" />
        إضافة منتج
      </Button>
    </DetailsSection>
  );
}
