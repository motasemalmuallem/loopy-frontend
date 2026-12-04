import { getCart, mergeCart } from "../api/commerce.js";

const key = "loopie.guest-cart";
let mergeInFlight;

function readLines() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export function queueGuestLine(line) {
  const lines = readLines();
  const next = [
    ...lines.filter(
      (entry) =>
        line.kind !== entry.kind ||
        (line.variantId ?? line.bundleId ?? line.priceOptionId) !==
          (entry.variantId ?? entry.bundleId ?? entry.priceOptionId) ||
        line.sizeId !== entry.sizeId,
    ),
    line,
  ];
  if (next.length > 100) throw new Error("السلة بتقبل 100 عنصر كحد أقصى.");
  sessionStorage.setItem(key, JSON.stringify(next));
}

export function mergeGuestCart() {
  if (mergeInFlight) return mergeInFlight;
  const lines = readLines();
  if (!lines.length) return null;
  mergeInFlight = mergeCart(lines)
    .then((cart) => {
      sessionStorage.removeItem(key);
      return cart;
    })
    .finally(() => {
      mergeInFlight = null;
    });
  return mergeInFlight;
}

export async function getCartWithGuestMerge(signal, onMergeError) {
  try {
    const merged = await mergeGuestCart();
    if (merged) return merged;
  } catch (error) {
    signal?.throwIfAborted();
    onMergeError(error);
  }
  return getCart(signal);
}
