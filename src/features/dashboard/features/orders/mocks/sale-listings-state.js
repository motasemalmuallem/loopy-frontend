import { getStorage, productCatalog } from "./purchaseState.js";
import { saleRequestFixtures } from "./sale-requests.mock";
import { persistedSaleListingsSchema } from "../schemas/order.schema.js";

export const saleListingsStorageKey = "loopy.admin.sale-listings.v1";
export function readSaleListings() {
  let raw;
  try {
    raw = getStorage().getItem(saleListingsStorageKey);
  } catch (error) {
    if (error instanceof Error && error.message.includes("التخزين المحلي"))
      throw error;
    throw Error("تعذّرت قراءة العروض من التخزين المحلي.", { cause: error });
  }
  if (raw === null)
    return [...structuredClone(saleRequestFixtures), ...productCatalog()];

  let value;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    throw Error("تعذّرت قراءة العروض المحفوظة. لم يتم استبدال بياناتك.", {
      cause: error,
    });
  }
  const parsed = persistedSaleListingsSchema.safeParse(value);
  if (!parsed.success)
    throw Error("بيانات العروض المحفوظة غير صالحة. لم يتم استبدالها.");
  const savedIds = new Set(parsed.data.map(({ id }) => id));
  // Add newly introduced review and worker scenarios to existing mock data.
  const missingFixtures = savedIds.has("listing-demo-published")
    ? structuredClone(
        saleRequestFixtures.filter(
          ({ id }) =>
            [
              "listing-demo-in-progress",
              "listing-demo-awaiting-pickup",
              "listing-demo-review-2",
              "listing-demo-review-3",
            ].includes(id) && !savedIds.has(id),
        ),
      )
    : structuredClone(
        saleRequestFixtures.filter(({ id }) => !savedIds.has(id)),
      );
  return [...missingFixtures, ...parsed.data].map((listing) => {
    const status =
      listing.status ??
      (listing.id.startsWith("listing-") ? "pending_review" : "published");
    return {
      ...listing,
      status,
      price:
        status === "published"
          ? (listing.price ??
            listing.finalPoints ??
            listing.walletTransaction?.amount ??
            null)
          : null,
      finalPoints:
        status === "published"
          ? (listing.finalPoints ?? listing.walletTransaction?.amount ?? null)
          : null,
    };
  });
}

export function writeSaleListings(listings) {
  const parsed = persistedSaleListingsSchema.safeParse(listings);
  if (!parsed.success)
    throw Error("تعذّر حفظ العروض بسبب وجود بيانات غير صالحة.");
  try {
    getStorage().setItem(saleListingsStorageKey, JSON.stringify(parsed.data));
  } catch (error) {
    if (error instanceof Error && error.message.includes("التخزين المحلي"))
      throw error;
    throw Error("تعذّر حفظ العروض في التخزين المحلي. تحقّق من مساحة المتصفح.", {
      cause: error,
    });
  }
}

export function publishedSaleProducts() {
  if (!globalThis.localStorage) return [];
  return readSaleListings()
    .filter((listing) => listing.status === "published" && listing.publishedAt)
    .map(
      ({
        id,
        sellerId,
        sellerName,
        images,
        createdAt,
        publishedAt,
        finalPoints,
        walletTransaction,
        name,
        description,
        price,
        stock,
        condition,
        minAge,
        maxAge,
        minHeight,
        maxHeight,
      }) => ({
        id,
        sellerId,
        sellerName,
        images,
        createdAt,
        name,
        description,
        price,
        finalPoints: finalPoints ?? walletTransaction?.amount ?? null,
        stock,
        condition,
        minAge,
        maxAge,
        minHeight,
        maxHeight,
        createdBy: sellerName,
        status: "published",
        updatedAt: publishedAt,
      }),
    );
}
export function withSaleWriteLock(run) {
  return globalThis.window && globalThis.navigator?.locks
    ? navigator.locks.request(saleListingsStorageKey, run)
    : run();
}

/** Transitions share one persisted record with the mock notification and wallet ledger. */
export function transitionSale(id, update) {
  return withSaleWriteLock(() => {
    const listings = readSaleListings();
    const index = listings.findIndex((listing) => listing.id === id);
    if (index < 0) throw Error("لم يعد العرض موجوداً.");
    const next = update(listings[index]);
    if (next !== listings[index]) {
      listings[index] = next;
      writeSaleListings(listings);
    }
    return next;
  });
}

export function readMockCustomerSales(id) {
  return readSaleListings().filter(
    (listing) => listing.sellerId === id && listing.id.startsWith("listing-"),
  );
}

export function readMockSaleTransactions(id) {
  return readMockCustomerSales(id).flatMap((listing) =>
    listing.walletTransaction ? [listing.walletTransaction] : [],
  );
}
