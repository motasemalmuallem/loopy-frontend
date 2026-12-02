import { z } from "zod";
import { listRentalCatalog } from "@/features/rental/api/rental-api";
import { mockEnabled, requireAdmin } from "@/features/dashboard/session";
import { readProductImage, validImage } from "../../products/product-rules";
import { loadSettings } from "../../settings/api/settings";
import { demoBoxes } from "../mocks/boxes.mock";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";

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
  if (!mockEnabled) return configuredRequest("VITE_ADMIN_BOXES_PATH");
  requireAdmin();
  return mockRequest(readBoxes);
}

export async function listBoxOptions() {
  const settings = await loadSettings();
  return {
    ages: settings.sizes.filter((age) => age.enabled),
    products: await listRentalCatalog(),
  };
}

export function createBox(values) {
  return saveBox(values);
}

export function updateBox(id, values) {
  return saveBox(values, id);
}

async function saveBox({ image, ...values }, id) {
  if (mockEnabled) {
    requireAdmin();
    await mockRequest(() => undefined);
  }
  const parsed = boxSchema.safeParse(values);
  if (!parsed.success) throw new Error("راجع الحقول واختر ٣ أو ٤ منتجات.");
  const hasImage = Boolean(image?.size || image?.name);
  if ((!id || hasImage) && (!hasImage || !validImage(image)))
    throw new Error("اختر صورة صالحة بحجم لا يتجاوز ٥ ميغابايت.");

  const data = parsed.data;
  const imageUrl = hasImage
    ? await readProductImage(image).catch(() => {
        throw new Error("تعذّر قراءة الصورة.");
      })
    : undefined;
  const { ages, products } = await listBoxOptions();
  const age = ages.find((entry) => entry.id === data.ageId);
  const eligible = matchingBoxProducts(products, age, data.height);
  const selected = eligible.filter((product) =>
    data.productIds.includes(product.id),
  );
  if (!mockEnabled) {
    if (selected.length !== data.productIds.length)
      throw new Error("اختر منتجات مختلفة ومتاحة وتناسب عمر ومقاس الصندوق.");
    return configuredRequest("VITE_ADMIN_BOXES_PATH", {
      method: id ? "patch" : "post",
      data: {
        ...data,
        ...(id ? { id } : {}),
        age: age.name,
        products: selected.map(({ id: productId, name }) => ({
          id: productId,
          name,
        })),
        image: imageUrl,
        finalPrice: (data.price * (100 - data.discount)) / 100,
      },
    });
  }
  const boxes = readBoxes();
  const current = boxes.find((box) => box.id === id);
  if (id && !current) throw new Error("تعذّر العثور على الصندوق.");
  const keepSelection =
    current?.ageId === data.ageId &&
    current.height === data.height &&
    current.productIds.length === data.productIds.length &&
    current.productIds.every((productId) =>
      data.productIds.includes(productId),
    );
  if (!keepSelection && selected.length !== data.productIds.length)
    throw new Error("اختر منتجات مختلفة ومتاحة وتناسب عمر ومقاس الصندوق.");
  const box = {
    ...data,
    id: id ?? crypto.randomUUID(),
    age: keepSelection ? current.age : age.name,
    products: keepSelection
      ? current.products
      : selected.map(({ id, name }) => ({ id, name })),
    image: imageUrl ?? current?.image,
    finalPrice: (data.price * (100 - data.discount)) / 100,
  };
  try {
    const next = id
      ? boxes.map((entry) => (entry.id === id ? box : entry))
      : [box, ...boxes];
    sessionStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    throw new Error("تعذّر حفظ الصندوق. جرّب استخدام صورة أصغر.");
  }
}
