import { useId, useRef, useState } from "react";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { sumOrderPoints } from "../api/purchaseOrders.js";
import {
  useOrderCustomers,
  useOrderPickupLocations,
} from "./usePurchaseOrders.js";
import { createOrderSchema } from "../schemas/order.schema.js";

export const emptyItem = () => ({ productId: "", quantity: 1 });
export function useOrderForm(products, onSave) {
  const formId = useId();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerId, setCustomerId] = useState("");
  const customers = useOrderCustomers(customerSearch);
  const [pickupLocationId, setPickupLocationId] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [fulfillment, setFulfillment] = useState("pickup");
  const pickupLocations = useOrderPickupLocations();
  const [status, setStatus] = useState(isMockMode ? "pending" : "confirmed");
  const [items, setItems] = useState([emptyItem()]);
  const [errors, setErrors] = useState({});
  const attempt = useRef(null);
  const schema = createOrderSchema(products, [], !isMockMode);
  const total = items.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return sum + (product?.price ?? 0) * Number(item.quantity || 0);
  }, 0);

  function clearError(path) {
    setErrors((current) => {
      if (!current[path]) return current;
      const next = { ...current };
      delete next[path];
      return next;
    });
  }

  function clearItemErrors() {
    setErrors((current) =>
      Object.fromEntries(
        Object.entries(current).filter(
          ([path]) => !path.startsWith("items.") && path !== "pointsSpent",
        ),
      ),
    );
  }

  function updateItem(index, patch) {
    clearItemErrors();
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  }

  function submit(event) {
    event.preventDefault();
    const result = schema.safeParse({
      ...(isMockMode
        ? { customer: { name: customerName, phone: customerPhone } }
        : {
            userId: customerId,
            ...(fulfillment === "delivery"
              ? { deliveryAddress }
              : { pickupLocationId }),
          }),
      status,
      items,
      pointsSpent: total,
    });
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [
            issue.path.join("."),
            issue.message,
          ]),
        ),
      );
      return;
    }
    setErrors({});
    const input = isMockMode
      ? result.data
      : {
          ...result.data,
          pointsSpent: sumOrderPoints(result.data.items, products),
          items: result.data.items.map(({ productId, quantity }) => ({
            productId: products.find(({ id }) => id === productId).productId,
            variantId: productId,
            quantity,
          })),
        };
    const fingerprint = JSON.stringify(input);
    if (attempt.current?.fingerprint !== fingerprint)
      attempt.current = { fingerprint, key: crypto.randomUUID() };
    onSave(input, attempt.current.key, {
      onError: (error) => setErrors(error.fields ?? {}),
    });
  }
  return {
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
  };
}
