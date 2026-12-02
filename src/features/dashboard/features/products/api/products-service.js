import apiClient from "@/lib/api/apiClient.js";
import { productSchema } from "../schemas/product.schema.js";
import { validImage } from "../utils/product-rules.js";

const root = "/admin/products";
const mockContract = true;
const productPath = (id) => root + "/" + encodeURIComponent(id);

export async function listProducts(search, signal) {
  const { data } = await apiClient.request({
    url: root,
    params: Object.fromEntries(new URLSearchParams(search)),
    signal,
    mockContract,
  });
  return data;
}

export async function getProduct(id, signal) {
  const { data } = await apiClient.get(productPath(id), {
    signal,
    mockContract,
  });
  return data;
}

export async function saveProduct({ id, values, files = [], retained = [] }) {
  const parsed = productSchema.parse(values);
  if (
    !files.every(validImage) ||
    !retained.every((image) => typeof image === "string") ||
    files.length + retained.length < 1 ||
    files.length + retained.length > 5
  )
    throw Error("images");

  const form = new FormData();
  for (const [key, value] of Object.entries(parsed)) {
    if (value !== undefined) form.append(key, String(value));
  }
  for (const file of files) form.append("images", file);
  for (const image of retained) form.append("retainedImages", image);

  const { data } = await apiClient.request({
    method: id ? "patch" : "post",
    url: id ? productPath(id) : root,
    data: form,
    mockContract,
  });
  return data;
}

export async function changeProduct({ id, action }) {
  const { data } = await apiClient.post(
    productPath(id) + "/actions",
    { action },
    { mockContract },
  );
  return data;
}

export async function exportProductsCsv(search) {
  const params = new URLSearchParams(search);
  params.delete("page");
  params.delete("size");
  const { data: blob, headers } = await apiClient.get(root + "/export", {
    params,
    responseType: "blob",
    mockContract,
  });
  const disposition = headers["content-disposition"] ?? "";
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1];
  const filename = /filename="?([^";]+)"?/i.exec(disposition)?.[1];
  let name = filename ?? "loopie-products.csv";
  if (encoded) {
    try {
      name = decodeURIComponent(encoded);
    } catch {
      /* Use the plain filename. */
    }
  }
  return { blob, filename: name };
}
