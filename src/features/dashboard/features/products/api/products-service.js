import apiClient from "@/lib/api/apiClient.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { ApiError } from "@/lib/api/ApiError.js";
import {
  createAdminProductSchema,
  productSchema,
} from "../schemas/product.schema.js";
import { productFilterStatus, validImage } from "../utils/product-rules.js";

const root = "/admin/products";
const mockContract = true;
const productPath = (id) => root + "/" + encodeURIComponent(id);
const productStatuses = {
  ACTIVE: "published",
  DRAFT: "unpublished",
  INACTIVE: "unpublished",
  ARCHIVED: "archived",
};

function normalizeProduct(product) {
  return {
    ...product,
    status: productStatuses[product.status] ?? product.status,
  };
}

function productQueryParams(search) {
  const params = new URLSearchParams(search);
  const status = productFilterStatus(params.get("status"));
  if (status) params.set("status", status);
  else params.delete("status");
  return params;
}

export async function listProducts(search, signal) {
  const { data } = await apiClient.request({
    url: root,
    params: Object.fromEntries(productQueryParams(search)),
    signal,
    mockContract,
  });
  const stats = data.stats;
  return {
    ...data,
    rows: data.rows?.map(normalizeProduct),
    stats: {
      total: stats?.total ?? data.total,
      published: stats?.published ?? stats?.active,
      unpublished:
        stats?.unpublished ??
        (stats?.inactive != null && stats?.draft != null
          ? stats.inactive + stats.draft
          : undefined),
      out: stats?.out ?? stats?.outOfStock,
    },
  };
}

export async function getProduct(id, signal) {
  const { data } = await apiClient.get(productPath(id), {
    signal,
    mockContract,
  });
  return normalizeProduct(data);
}

export async function getProductImage(id, image, signal) {
  const { data } = await apiClient.get(
    productPath(id) + "/images/" + encodeURIComponent(image),
    { responseType: "blob", signal },
  );
  return data;
}

async function completeProductEdit(product, desiredStatus) {
  if (!desiredStatus || normalizeProduct(product).status === desiredStatus) {
    return normalizeProduct(product);
  }
  try {
    if (desiredStatus === "published" && product.status === "DRAFT") {
      product = await changeProduct({ id: product.id, action: "approve" });
    }
    if (
      normalizeProduct(product).status !== desiredStatus &&
      (product.status === "INACTIVE" || product.status === "ACTIVE")
    ) {
      product = await changeProduct({
        id: product.id,
        action: desiredStatus === "published" ? "publish" : "hide",
      });
    }
  } catch (cause) {
    throw new ApiError({
      status: cause.status ?? 409,
      code: cause.code ?? "PUBLICATION_FAILED",
      message: `تم حفظ بيانات المنتج وتعذّر تغيير حالة النشر. ${cause.message}`,
      cause,
    });
  }
  if (normalizeProduct(product).status !== desiredStatus) {
    throw new ApiError({
      status: 409,
      code: "PUBLICATION_FAILED",
      message: "تم حفظ بيانات المنتج وتعذّر تغيير حالة النشر.",
    });
  }
  return normalizeProduct(product);
}

export async function saveProduct({
  id,
  values,
  files = [],
  retained = [],
  retainedIndices,
}) {
  const liveCreation = !id && !isMockMode;
  const parsed = (
    liveCreation ? createAdminProductSchema : productSchema
  ).parse(values);
  if (
    !files.every(validImage) ||
    !retained.every((image) => typeof image === "string") ||
    files.length + retained.length < 1 ||
    files.length + retained.length > 5
  )
    throw Error("images");

  const liveEdit = id && !isMockMode;
  const { publicationStatus: desiredStatus, ...editFields } = parsed;
  let imageIds;
  if (liveEdit && retainedIndices) {
    imageIds = [];
    if (retainedIndices.length) {
      const product = await getProduct(id);
      const details = product.imageDetails ?? [];
      imageIds = retained.map(
        (src, index) =>
          (
            details.find(({ storageKey }) => storageKey === src) ??
            details[retainedIndices[index]]
          )?.id,
      );
      if (imageIds.some((imageId) => !imageId)) throw Error("images");
    }
  }
  if (liveEdit && !files.length) {
    const { data } = await apiClient.patch(productPath(id), {
      ...editFields,
      price: String(parsed.price),
      ...(imageIds && { retainedImages: imageIds }),
    });
    return completeProductEdit(data, desiredStatus);
  }

  const form = new FormData();
  if (liveCreation) {
    const {
      name,
      description,
      condition,
      publicationStatus,
      sizeId,
      price,
      stock,
      minAge,
      maxAge,
      minHeight,
      maxHeight,
    } = parsed;
    form.append("name", name);
    form.append("description", description);
    form.append("condition", condition.toUpperCase());
    if (publicationStatus) form.append("publicationStatus", publicationStatus);
    form.append(
      "variants",
      JSON.stringify([
        {
          sizeId,
          pricePoints: String(price),
          availableQty: stock,
          minAgeMonths: minAge,
          maxAgeMonths: maxAge,
          minHeightCm: minHeight,
          maxHeightCm: maxHeight,
        },
      ]),
    );
  } else {
    for (const [key, value] of Object.entries(liveEdit ? editFields : parsed)) {
      if (value !== undefined) form.append(key, String(value));
    }
  }
  for (const file of files)
    form.append(liveEdit ? "newImages" : "images", file);
  if (imageIds) {
    form.append("retainedImages", JSON.stringify(imageIds));
  } else if (!liveEdit) {
    for (const image of retained) form.append("retainedImages", image);
  }

  const { data } = await apiClient.request({
    method: id ? "patch" : "post",
    url: id ? productPath(id) : root,
    data: form,
    mockContract,
  });
  return liveEdit ? completeProductEdit(data, desiredStatus) : data;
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
  const params = productQueryParams(search);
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

export async function exportAllProductsWorkbook() {
  const { blob } = await exportProductsCsv("");
  const { productsWorkbook } = await import("../utils/products-workbook.js");
  return productsWorkbook(blob);
}
