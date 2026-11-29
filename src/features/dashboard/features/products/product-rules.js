import { tablePageSizes as pageSizes } from "../../ui/table-page-size.js";
import { z } from "zod";

export const productStatus = z.enum([
  "published",
  "unpublished",
  "sold",
  "rented",
  "archived",
]);
/** @typedef {z.infer<typeof productStatus>} ProductStatus */
export const transitions = {
  hide: { published: "unpublished" },
  publish: { unpublished: "published" },
  archive: {
    published: "archived",
    unpublished: "archived",
    sold: "archived",
    rented: "archived",
  },
  restore: { archived: "unpublished" },
};
export const stockStatus = ({ stock, availableStock = stock, condition }) =>
  availableStock === 0
    ? "out"
    : condition === "new" && availableStock <= 2
      ? "low"
      : "in";
export const publicationStatus = (status) =>
  status === "published" ? "published" : "unpublished";

export const imageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
export const validImage = (file) =>
  imageTypes.includes(file.type) &&
  file.size > 0 &&
  file.size <= 5 * 1024 * 1024;
const stockSchema = z.number().int().nonnegative();
const productFields = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  condition: z.enum(["new", "used"]),
  publicationStatus: z.enum(["published", "unpublished"]).optional(),
  price: z.number().positive(),
  stock: stockSchema,
  minAge: stockSchema,
  maxAge: stockSchema,
  minHeight: z.number().positive(),
  maxHeight: z.number().positive(),
});
const withRanges = (schema) =>
  schema
    .refine((p) => p.maxAge >= p.minAge, { path: ["maxAge"], message: "range" })
    .refine((p) => p.maxHeight >= p.minHeight, {
      path: ["maxHeight"],
      message: "range",
    });

export const productSchema = withRanges(productFields);
export const saleRequestProductSchema = withRanges(
  productFields.omit({ price: true, publicationStatus: true }),
);

export const ranges = ["age", "height", "price", "date"];
export function normalizeNumericBound(value) {
  return value
    .trim()
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
      String(digit.charCodeAt(0) - (digit >= "\u06f0" ? 0x06f0 : 0x0660)),
    )
    .replaceAll("\u066b", ".");
}

export function validNumericBound(value) {
  return (
    value === "" ||
    (/^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(value) &&
      Number.isFinite(Number(value)))
  );
}

export function invalidRange(key, from, to) {
  return Boolean(
    from && to && (key === "date" ? from > to : Number(from) > Number(to)),
  );
}

const localCreationDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Damascus",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export { pageSizes };
const sortFields = { date: "createdAt", price: "price", stock: "stock" };

export function matchingProducts(products, params) {
  const q = (params.get("q") ?? "").trim().toLowerCase();
  const statusFilter = params.get("status");
  const bounds = ranges.map((key) => [
    key,
    params.get(key + "From"),
    params.get(key + "To"),
  ]);
  const validBounds = bounds.every(
    ([key, from, to]) => !invalidRange(key, from, to),
  );
  const rows = products.filter(
    (p) =>
      validBounds &&
      (!q ||
        [p.id, p.name].some((value) => value?.toLowerCase().includes(q))) &&
      ["sellerId", "condition"].every(
        (key) => !params.get(key) || params.get(key) === p[key],
      ) &&
      (!statusFilter || p.status === statusFilter) &&
      (!params.get("availability") ||
        stockStatus(p) === params.get("availability")) &&
      bounds.every(([key, from, to]) => {
        if (!from && !to) return true;
        if (key === "date") {
          const date = localCreationDate.format(new Date(p.createdAt));
          return (!from || date >= from) && (!to || date <= to);
        }
        const [min, max] = {
          age: [p.minAge, p.maxAge],
          height: [p.minHeight, p.maxHeight],
          price: [p.price, p.price],
        }[key];
        return (!from || min >= Number(from)) && (!to || max <= Number(to));
      }),
  );
  const [sort, direction] = (params.get("sort") ?? "date-desc").split("-");
  const field = Object.hasOwn(sortFields, sort)
    ? sortFields[sort]
    : "createdAt";
  rows.sort(
    (a, b) =>
      (direction === "asc" ? 1 : -1) *
      (field === "createdAt"
        ? a[field].localeCompare(b[field])
        : a[field] - b[field]),
  );
  return rows;
}

export function filterProducts(products, params) {
  const rows = matchingProducts(products, params);
  const requestedSize = Number(params.get("size"));
  const size = pageSizes.includes(requestedSize) ? requestedSize : 10;
  const pages = Math.ceil(rows.length / size);
  const page = Math.max(
    1,
    Math.min(pages, parseInt(params.get("page"), 10) || 1),
  );
  return {
    rows: rows.slice((page - 1) * size, page * size),
    total: rows.length,
    size,
    page,
    pages,
  };
}
export function readProductImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.onabort = () => reject(Error("image"));
    reader.readAsDataURL(file);
  });
}
