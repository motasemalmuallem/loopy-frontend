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
      product.minAge <= age.min &&
      product.maxAge >= age.max &&
      (!height || (product.minHeight <= height && product.maxHeight >= height)),
  );
}
