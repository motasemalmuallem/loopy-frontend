export const tablePageSizes = [5, 10, 25, 50];

export function getTablePageSize(value) {
  const size = Number(value);
  return tablePageSizes.includes(size) ? size : 10;
}
