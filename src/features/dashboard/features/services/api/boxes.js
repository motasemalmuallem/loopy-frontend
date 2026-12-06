import apiClient from "@/lib/api/apiClient.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { boxRequestSchema } from "../schemas/box.schema.js";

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

export async function getBox(id, signal) {
  const { data } = await apiClient.get(root + "/" + encodeURIComponent(id), {
    ...config,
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
  const url = id ? root + "/" + encodeURIComponent(id) : root;
  const method = id ? "patch" : "post";
  if (!isMockMode) {
    const schema = id
      ? boxRequestSchema.partial({ hours: true })
      : boxRequestSchema;
    const body = schema.parse({
      ...values,
      price: String(values.price ?? ""),
      hours: values.hours === "" ? undefined : values.hours,
      productIds,
    });
    if (body.variantIds?.length !== body.productIds.length)
      throw Error("اختاري نسخة متوفّرة لكل منتج بالصندوق.");
    const { data } = await apiClient.request({ method, url, data: body });
    return data;
  }
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined) body.append(key, value);
  }
  for (const productId of productIds) body.append("productIds", productId);
  if (image?.size || image?.name) body.append("image", image);

  const { data } = await apiClient.request({
    ...config,
    method,
    url,
    data: body,
  });
  return data;
}

export const createBox = (values) => saveBox(values);
export const updateBox = (id, values) => saveBox(values, id);

export async function uploadBoxImage(id, image) {
  const body = new FormData();
  body.append("image", image);
  const { data } = await apiClient.put(
    root + "/" + encodeURIComponent(id) + "/image",
    body,
  );
  return data;
}
