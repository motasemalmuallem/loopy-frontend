import {
  storefrontRequest,
  resourceId,
} from "@/shared/api/storefrontRequest.js";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import { featuredBox, mockError } from "@/shared/mocks/storefrontState.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { getProduct } from "@/features/products/api/catalog.js";

function bundleOffer(bundle) {
  return {
    id: bundle.id,
    title: bundle.name,
    oldPrice: bundle.price,
    price: bundle.finalPrice,
    discountPercent: bundle.discount,
    itemsCount: bundle.productIds.length,
    endsAt: bundle.endsAt,
    image: publicMediaUrl(bundle.image),
    available:
      bundle.active &&
      bundle.available &&
      Date.parse(bundle.endsAt) > Date.now(),
    productIds: bundle.productIds,
  };
}

export async function listBoxes(params, signal) {
  const page = await storefrontRequest(
    "/bundles",
    { params, signal, publicAccess: true },
    () => {
      const box = featuredBox();
      return {
        rows: box ? [box] : [],
        total: box ? 1 : 0,
        page: 1,
        pages: box ? 1 : 0,
        size: 20,
      };
    },
  );
  return { ...page, rows: isMockMode ? page.rows : page.rows.map(bundleOffer) };
}

export async function getFeaturedBox(signal) {
  if (isMockMode) return (await listBoxes(undefined, signal)).rows[0] ?? null;
  let page = 1;
  let pages;
  do {
    const result = await listBoxes({ page, size: 20 }, signal);
    const offer = result.rows.find(({ available }) => available);
    if (offer) return offer;
    pages = result.pages;
    page++;
  } while (page <= pages);
  return null;
}

export async function getBox(id, signal) {
  const bundle = await storefrontRequest(
    `/bundles/${resourceId(id)}`,
    { signal, publicAccess: true },
    () => {
      const box = featuredBox();
      return box?.id === id
        ? box
        : mockError("NOT_FOUND", "الصندوق غير متاح.", 404);
    },
  );
  if (isMockMode) return bundle;
  const offer = bundleOffer(bundle);
  const items = await Promise.allSettled(
    bundle.productIds.map((productId) => getProduct(productId, signal)),
  );
  return {
    ...offer,
    items: items.map((result, index) => {
      const product = result.status === "fulfilled" ? result.value : null;
      return {
        id: bundle.productIds[index],
        name: product?.name ?? "قطعة ضمن الباقة",
        type: "",
        size:
          product?.minAge != null && product.maxAge != null
            ? `${product.minAge}–${product.maxAge} شهر`
            : "",
        condition:
          product?.condition === "new"
            ? "جديد"
            : product?.condition === "used"
              ? "مستعمل"
              : "",
      };
    }),
  };
}

export async function getBoxOffer({ signal, id, includeDetails = false } = {}) {
  const featured = id ? null : await getFeaturedBox(signal);
  const detailId = id ?? (includeDetails ? featured?.id : null);
  const box = detailId ? await getBox(detailId, signal) : featured;
  if (!box) return null;
  const endsAt =
    typeof box.endsAt === "number" ? box.endsAt : Date.parse(box.endsAt);
  if (!Number.isFinite(endsAt))
    throw new Error("تاريخ انتهاء عرض الصندوق غير صالح.");
  const { description = "", items = [], terms = [] } = box;
  if (
    typeof description !== "string" ||
    !Array.isArray(items) ||
    (box.items != null && items.length !== box.itemsCount) ||
    !items.every(
      (item) =>
        item &&
        [item.id, item.name, item.type, item.size, item.condition].every(
          (value) => typeof value === "string",
        ),
    ) ||
    !Array.isArray(terms) ||
    !terms.every((term) => typeof term === "string")
  ) {
    throw new Error("استجابة تفاصيل عرض الصندوق غير صالحة.");
  }
  return { ...box, endsAt, description, items, terms };
}
