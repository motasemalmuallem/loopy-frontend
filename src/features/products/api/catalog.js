import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import {
  paginate,
  productStatuses,
  mockError,
} from "@/shared/mocks/storefrontState.js";
import { homeCatalogIds } from "./catalogFixtureIds.js";
import { catalogMockEnabled } from "./catalogConfig.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";

const path = import.meta.env.VITE_PRODUCTS_CATALOG_PATH?.trim() || "/products";
const queryKeys = [
  "q",
  "sellerId",
  "condition",
  "status",
  "availability",
  "ageFrom",
  "ageTo",
  "heightFrom",
  "heightTo",
  "dateFrom",
  "dateTo",
  "priceFrom",
  "priceTo",
  "sort",
  "page",
  "size",
];

export async function getRentalProduct(garmentModelId, signal) {
  const { data } = await listStorefrontCatalog(
    { mode: "rental", garmentModelId },
    signal,
  );
  const product = data.find(({ rentals }) =>
    rentals?.some((offer) => offer.garmentModelId === garmentModelId),
  );
  if (!product) return null;

  const rentals = product.rentals.filter(
    (offer) => offer.garmentModelId === garmentModelId,
  );
  const prices = rentals.flatMap(({ options }) =>
    options.map(({ pricePoints }) => pricePoints),
  );
  return {
    ...product,
    rentals,
    buyPrice: null,
    rentalMonthlyPoints: prices.length ? Math.min(...prices) : null,
    stock: rentals.reduce((total, offer) => total + offer.availableStock, 0),
  };
}

export async function listStorefrontCatalog(params, signal) {
  const filters = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value != null && value !== ""),
  );
  const result = await storefrontRequest("/catalog", {
    params: filters,
    signal,
    publicAccess: true,
  });
  return {
    data: result.rows.map((row) => ({
      ...row,
      image: publicMediaUrl(row.images[0]),
      buyPrice: row.salePriceFrom,
      rentalMonthlyPoints: row.rentalPriceFrom,
      variants: row.saleVariants,
      stock: row.saleStock,
    })),
    meta: { total: result.total, totalPages: result.pages },
  };
}

function publicProduct(product) {
  const images = product.images.map(publicMediaUrl);
  return {
    ...product,
    images,
    image: images[0],
    buyPrice: product.price,
    stock: product.status === "ACTIVE" ? product.availableStock : 0,
  };
}

function publicFilters(params) {
  return Object.fromEntries(
    queryKeys
      .map((key) => [
        key,
        key === "size" ? (params.size ?? params.limit) : params[key],
      ])
      .filter(([, value]) => value != null && value !== ""),
  );
}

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
    const { listMockCatalog } = await import("../mocks/catalog.mock.js");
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
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !catalogMockEnabled) {
    const result = await storefrontRequest(path, {
      params: publicFilters(params),
      signal,
      publicAccess: true,
      paginated: true,
    });
    return {
      data: result.rows.map(publicProduct),
      meta: {
        page: result.page,
        limit: result.size,
        total: result.total,
        totalPages: result.pages,
      },
    };
  }
  const result = await mockRequest(loadMock);
  const { data, meta } = Array.isArray(result) ? { data: result } : result;
  return { data: data.map(catalogProduct), meta };
}

export async function getProduct(id, signal) {
  if (import.meta.env.LOOPIE_INCLUDE_MOCKS && catalogMockEnabled) {
    return mockRequest(async () => {
      const { listMockCatalog } = await import("../mocks/catalog.mock.js");
      const match = (await listMockCatalog()).find((row) => row.id === id);
      if (!match || productStatuses.has(id))
        mockError("NOT_FOUND", "القطعة غير متاحة.", 404);
      return catalogProduct(match);
    });
  }
  const product = await storefrontRequest(`${path}/${resourceId(id)}`, {
    signal,
    publicAccess: true,
    paginated: true,
  });
  return publicProduct(product);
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
    ({ stock, status }) =>
      stock > 0 && (!status || status === "available" || status === "ACTIVE"),
  );
}
