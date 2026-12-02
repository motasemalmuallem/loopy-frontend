import apiClient from "@/lib/api/apiClient.js";

const root = "/admin/orders";
const config = { mockContract: true };
const pathFor = (id) => root + "/" + encodeURIComponent(id);

export async function listOrders(filters, signal) {
  const { data } = await apiClient.request({
    ...config,
    url: root,
    params: filters,
    signal,
  });
  return data;
}

export async function getOrder(id, signal) {
  const { data } = await apiClient.get(pathFor(id), { ...config, signal });
  return data;
}

export async function listPurchasableProducts(signal) {
  const { data } = await apiClient.get(root + "/product-options", {
    ...config,
    signal,
  });
  return data;
}

export async function createOrder(input, creationKey = crypto.randomUUID()) {
  const { data } = await apiClient.post(root, input, {
    ...config,
    headers: { "Idempotency-Key": creationKey },
  });
  return data;
}

export async function updateOrder(id, input) {
  const { data } = await apiClient.patch(pathFor(id), input, config);
  return data;
}

export async function deleteOrder(id) {
  await apiClient.delete(pathFor(id), config);
}
