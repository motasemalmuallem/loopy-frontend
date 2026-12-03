import apiClient from "@/lib/api/apiClient.js";
import { isMockMode } from "@/lib/api/apiConfig.js";

const root = "/admin/orders";
const config = { mockContract: true };
const pathFor = (id) => root + "/" + encodeURIComponent(id);

function normalizeOrder(order) {
  if (!order || isMockMode || !order.status) return order;
  return {
    ...order,
    status: order.status.toLowerCase(),
    pointsSpent: order.totalPoints ?? order.pointsSpent,
    customer: {
      ...order.customer,
      phone: order.customer?.phoneNumber ?? order.customer?.phone,
    },
    items: (order.items ?? []).map((item) => ({
      ...item,
      name: item.productNameSnapshot ?? item.name,
      unitPoints: item.unitPricePoints ?? item.unitPoints,
    })),
  };
}

export function sumOrderPoints(items, options) {
  const scale = 10n ** 18n;
  const sum = items.reduce((total, item) => {
    const price =
      options.find(({ id }) => id === item.productId)?.pricePoints ?? "0";
    const [whole, fraction = ""] = price.split(".");
    return (
      total +
      (BigInt(whole) * scale + BigInt(fraction.padEnd(18, "0"))) *
        BigInt(item.quantity)
    );
  }, 0n);
  const fraction = (sum % scale)
    .toString()
    .padStart(18, "0")
    .replace(/0+$/, "");
  return (sum / scale).toString() + (fraction ? "." + fraction : "");
}

export async function listOrders(filters, signal) {
  const { data } = await apiClient.request({
    ...config,
    url: root,
    params:
      isMockMode || !filters?.status
        ? filters
        : { ...filters, status: filters.status.toUpperCase() },
    signal,
  });
  return !isMockMode && Array.isArray(data.rows)
    ? { ...data, rows: data.rows.map(normalizeOrder) }
    : data;
}

export async function getOrder(id, signal) {
  const { data } = await apiClient.get(pathFor(id), { ...config, signal });
  return normalizeOrder(data);
}

export async function listPurchasableProducts(signal) {
  const { data } = await apiClient.get(root + "/product-options", {
    ...config,
    signal,
  });
  return isMockMode
    ? data
    : data.map((option) => ({
        ...option,
        id: option.variantId,
        name: [option.name, option.sizeLabel].filter(Boolean).join(" · "),
        price: Number(option.pricePoints),
        stock: option.availableStock,
      }));
}

export async function createOrder(input, creationKey = crypto.randomUUID()) {
  const body = isMockMode
    ? input
    : {
        ...input,
        status: "CONFIRMED",
        pointsSpent:
          input.pointsSpent == null ? undefined : String(input.pointsSpent),
      };
  const { data } = await apiClient.post(root, body, {
    ...config,
    headers: { "Idempotency-Key": creationKey },
  });
  return normalizeOrder(data);
}

export async function updateOrder(id, input) {
  const { data } = await apiClient.patch(
    pathFor(id),
    isMockMode
      ? input
      : {
          status: input.status.toUpperCase(),
        },
    config,
  );
  return normalizeOrder(data);
}

export async function deleteOrder(id) {
  await apiClient.delete(pathFor(id), config);
}
