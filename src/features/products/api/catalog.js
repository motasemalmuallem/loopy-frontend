import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import {
  paginate,
  productStatuses,
  mockError,
} from "@/shared/mocks/storefrontState.js";
import { listMockCatalog } from "../mocks/catalog.mock.js";
import { homeCatalogIds } from "./catalogFixtureIds.js";
import { catalogMockEnabled } from "./catalogConfig.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";

const path = import.meta.env.VITE_PRODUCTS_CATALOG_PATH?.trim() || "/products";

function catalogProduct(product) {
  return {
    ...product,
    price: product.buyPrice ?? product.price,
    buyPrice: product.buyPrice ?? product.price,
    rentalMonthlyPoints: product.rentPrice ?? product.rentalMonthlyPoints,
    rentPrice: product.rentPrice ?? product.rentalMonthlyPoints,
    minAge: product.minAge ?? product.ageMonths,
    maxAge: product.maxAge ?? product.ageMonths,
    minHeight: product.minHeight ?? product.heightCm,
    maxHeight: product.maxHeight ?? product.heightCm,
    image: product.image ?? product.images?.[0],
    stock:
      product.status && product.status !== "available"
        ? 0
        : Math.min(product.stock ?? 1, 1),
  };
}

export async function listProducts(params = {}, signal) {
  const loadMock = async () => {
    const rows = (await listMockCatalog()).filter(
      (product) =>
        !productStatuses.has(product.id) &&
        (!params.featured ||
          Object.values(homeCatalogIds).includes(product.id)) &&
        (!params.condition || params.condition === product.condition) &&
        (!params.q ||
          product.name.toLowerCase().includes(params.q.toLowerCase())) &&
        (params.ageMin == null || product.maxAge >= params.ageMin) &&
        (params.ageMax == null || product.minAge <= params.ageMax) &&
        (params.heightMin == null || product.maxHeight >= params.heightMin) &&
        (params.heightMax == null || product.minHeight <= params.heightMax),
    );
    if (params.sort === "price_asc") rows.sort((a, b) => a.price - b.price);
    if (params.sort === "price_desc") rows.sort((a, b) => b.price - a.price);
    return paginate(rows, params);
  };
  const result = catalogMockEnabled
    ? await mockRequest(loadMock)
    : await storefrontRequest(path, {
        params,
        signal,
        publicAccess: true,
        paginated: true,
      });
  const { data, meta } = Array.isArray(result) ? { data: result } : result;
  return { data: data.map(catalogProduct), meta };
}

export async function getProduct(id, signal) {
  const product = await storefrontRequest(
    `${path}/${resourceId(id)}`,
    { signal, publicAccess: true },
    async () => {
      const match = (await listMockCatalog()).find((row) => row.id === id);
      if (!match || productStatuses.has(id))
        mockError("NOT_FOUND", "القطعة غير متاحة.", 404);
      return match;
    },
  );
  return catalogProduct(product);
}

export async function listCatalog({ signal } = {}) {
  const first = await listProducts({ limit: 100 }, signal);
  const items = [...first.data];
  for (let page = 2; page <= first.meta?.totalPages; page++) {
    items.push(
      ...(await listProducts({ page, limit: first.meta.limit }, signal)).data,
    );
  }
  return items.filter(
    ({ stock, status }) => stock > 0 && (!status || status === "available"),
  );
}
