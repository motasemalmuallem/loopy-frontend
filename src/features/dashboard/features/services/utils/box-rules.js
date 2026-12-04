export const boxAudiences = {
  girls: "بنات",
  boys: "صبيان",
  unisex: "للجميع",
};

export function matchingBoxProducts(products, age, height) {
  if (!age) return [];
  return products.filter(
    (product) =>
      !product.pending &&
      (product.variantId
        ? product.ageId === age.id && product.availableStock > 0
        : product.minAge <= age.min && product.maxAge >= age.max) &&
      (!height ||
        ((product.minHeight == null || product.minHeight <= height) &&
          (product.maxHeight == null || product.maxHeight >= height))),
  );
}
