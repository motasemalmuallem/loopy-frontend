import apiClient from "@/lib/api/apiClient.js";

const root = "/admin/boxes";
const config = { mockContract: true };

export async function listBoxes(filters, signal) {
  const { data } = await apiClient.get(root, {
    ...config,
    params: filters,
    signal,
  });
  return data;
}

export async function listBoxOptions(signal) {
  const { data } = await apiClient.get(root + "/options", {
    ...config,
    signal,
  });
  return data;
}

async function saveBox({ image, productIds, ...values }, id) {
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) body.append(key, value);
  for (const productId of productIds) body.append("productIds", productId);
  if (image?.size || image?.name) body.append("image", image);

  const { data } = await apiClient.request({
    ...config,
    method: id ? "patch" : "post",
    url: id ? root + "/" + encodeURIComponent(id) : root,
    data: body,
  });
  return data;
}

export const createBox = (values) => saveBox(values);
export const updateBox = (id, values) => saveBox(values, id);
