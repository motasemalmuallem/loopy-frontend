import { z } from "zod";
import { availableCatalog } from "@/features/rental/rental-api";
import { requireAdmin } from "../../../admin/session";
import { readImage } from "../../products/products-service";
import { validImage } from "../../products/product-rules";
import { loadSettings } from "../../settings/api/settings";
import { demoBoxes } from "../mocks/boxes.mock";

const storageKey = "loopie.demo.clothing-boxes";
export const boxQueryKey = ["admin", "services", "boxes"];
export const boxAudiences = {
  girls: "بنات",
  boys: "صبيان",
  unisex: "للجميع",
};
const boxSchema = z.object({
  name: z.string().trim().min(1).max(100),
  price: z.coerce.number().int().positive(),
  discount: z.coerce.number().int().min(1).max(99),
  hours: z.coerce.number().int().positive(),
  height: z.coerce.number().int().positive(),
  ageId: z.string().min(1),
  audience: z.enum(["girls", "boys", "unisex"]),
  productIds: z.array(z.string()).min(3).max(4),
});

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

function readBoxes() {
  const saved = sessionStorage.getItem(storageKey);
  return saved === null ? structuredClone(demoBoxes) : JSON.parse(saved);
}

export async function listBoxes() {
  requireAdmin();
  return readBoxes();
}

export async function listBoxOptions() {
  const settings = await loadSettings();
  return {
    ages: settings.sizes.filter((age) => age.enabled),
    products: availableCatalog(),
  };
}

export async function createBox({ image, ...values }) {
  requireAdmin();
  const parsed = boxSchema.safeParse(values);
  if (!parsed.success) throw new Error("راجع الحقول واختر ٣ أو ٤ منتجات.");
  if (!image || !validImage(image))
    throw new Error("اختر صورة صالحة بحجم لا يتجاوز ٥ ميغابايت.");

  const data = parsed.data;
  const imageUrl = await readImage(image).catch(() => {
    throw new Error("تعذّر قراءة الصورة.");
  });
  const { ages, products } = await listBoxOptions();
  const age = ages.find((entry) => entry.id === data.ageId);
  const eligible = matchingBoxProducts(products, age, data.height);
  const selected = eligible.filter((product) =>
    data.productIds.includes(product.id),
  );
  if (selected.length !== data.productIds.length)
    throw new Error("اختر منتجات مختلفة ومتاحة وتناسب عمر ومقاس الصندوق.");
  const box = {
    ...data,
    id: crypto.randomUUID(),
    age: age.name,
    products: selected.map(({ id, name }) => ({ id, name })),
    image: imageUrl,
    finalPrice: (data.price * (100 - data.discount)) / 100,
  };
  try {
    sessionStorage.setItem(storageKey, JSON.stringify([box, ...readBoxes()]));
  } catch {
    throw new Error("تعذّر حفظ الصندوق. جرّب استخدام صورة أصغر.");
  }
}
