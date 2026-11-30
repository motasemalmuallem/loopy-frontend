export const initialFilters = {
  search: "",
  condition: "",
  age: "",
  height: "",
  minPrice: "",
  maxPrice: "",
  sort: "",
};

function includesMeasurement(value, min, max) {
  return value === "" || (Number(value) >= min && Number(value) <= max);
}

export function filterCatalog(products, filters) {
  const search = filters.search.trim().toLowerCase();
  const matches = products.filter(
    (product) =>
      (!search || product.name.toLowerCase().includes(search)) &&
      (!filters.condition || product.condition === filters.condition) &&
      includesMeasurement(filters.age, product.minAge, product.maxAge) &&
      includesMeasurement(
        filters.height,
        product.minHeight,
        product.maxHeight,
      ) &&
      (filters.minPrice === "" || product.price >= Number(filters.minPrice)) &&
      (filters.maxPrice === "" || product.price <= Number(filters.maxPrice)),
  );

  if (filters.sort === "price-asc") matches.sort((a, b) => a.price - b.price);
  if (filters.sort === "price-desc") matches.sort((a, b) => b.price - a.price);
  return matches;
}
