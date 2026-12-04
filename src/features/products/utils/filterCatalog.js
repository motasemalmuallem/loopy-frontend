export const initialFilters = {
  mode: "all",
  sizeId: "",
  months: "",
  availability: "",
  search: "",
  condition: "",
  offer: "",
  ageFrom: "",
  ageTo: "",
  heightFrom: "",
  heightTo: "",
  dateFrom: "",
  dateTo: "",
  minPrice: "",
  maxPrice: "",
  sort: "",
};

export function invalidCatalogRanges(filters) {
  const invalidNumberRange = (from, to) =>
    (from !== "" && Number(from) < 0) ||
    (to !== "" && Number(to) < 0) ||
    (from !== "" && to !== "" && Number(from) > Number(to));

  return {
    months: Boolean(
      filters.months &&
      (Number(filters.months) < 1 || Number(filters.months) > 120),
    ),
    age: invalidNumberRange(filters.ageFrom, filters.ageTo),
    height: invalidNumberRange(filters.heightFrom, filters.heightTo),
    price: invalidNumberRange(filters.minPrice, filters.maxPrice),
    date: Boolean(
      filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo,
    ),
  };
}

function inRange(from, to, min, max) {
  return (
    (!from || (min != null && min >= Number(from))) &&
    (!to || (max != null && max <= Number(to)))
  );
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
    const date = product.createdAt?.slice(0, 10);
    return (
      (!filters.offer || price != null) &&
      (!search || product.name.toLowerCase().includes(search)) &&
      (!filters.condition || product.condition === filters.condition) &&
      (!filters.dateFrom || date >= filters.dateFrom) &&
      (!filters.dateTo || date <= filters.dateTo) &&
      inRange(filters.ageFrom, filters.ageTo, product.minAge, product.maxAge) &&
      inRange(
        filters.heightFrom,
        filters.heightTo,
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
