export const initialFilters = {
  search: "",
  condition: "",
  offer: "",
  age: "",
  height: "",
  minPrice: "",
  maxPrice: "",
  sort: "",
};

function includesMeasurement(value, min, max) {
  return value === "" || (Number(value) >= min && Number(value) <= max);
}

export function catalogOfferPrice(product, offer) {
  const purchasePrice = product.buyPrice ?? product.price;
  const rentalPrice = product.rentalMonthlyPoints ?? product.rentPrice;
  if (offer === "buy") return purchasePrice;
  if (offer === "rent") return rentalPrice;
  return purchasePrice ?? rentalPrice;
}

export function filterCatalog(products, filters) {
  const search = filters.search.trim().toLowerCase();
  const matches = products.filter((product) => {
    const price = catalogOfferPrice(product, filters.offer);
    return (
      (!filters.offer || price != null) &&
      (!search || product.name.toLowerCase().includes(search)) &&
      (!filters.condition || product.condition === filters.condition) &&
      includesMeasurement(filters.age, product.minAge, product.maxAge) &&
      includesMeasurement(
        filters.height,
        product.minHeight,
        product.maxHeight,
      ) &&
      (filters.minPrice === "" ||
        (price != null && Number(price) >= Number(filters.minPrice))) &&
      (filters.maxPrice === "" ||
        (price != null && Number(price) <= Number(filters.maxPrice)))
    );
  });

  if (filters.sort) {
    const direction = filters.sort === "price-desc" ? -1 : 1;
    matches.sort(
      (a, b) =>
        direction *
        (catalogOfferPrice(a, filters.offer) -
          catalogOfferPrice(b, filters.offer)),
    );
  }
  return matches;
}
