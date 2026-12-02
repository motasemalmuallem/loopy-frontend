import { availableCatalog } from "@/features/rental/mocks/rentalState.js";
import { readSettings } from "../../settings/mocks/settingsState.js";
import { readProductImage, validImage } from "../../products/utils/product-rules.js";
import { matchingBoxProducts } from "../utils/box-rules.js";
import { boxSchema } from "../schemas/box.schema.js";
import { demoBoxes } from "./boxes.mock.js";

const storageKey = "loopie.demo.clothing-boxes";

export function readBoxes() {
  const saved = sessionStorage.getItem(storageKey);
  return saved === null ? structuredClone(demoBoxes) : JSON.parse(saved);
}

export function readBoxOptions() {
  return {
    ages: readSettings().sizes.filter((age) => age.enabled),
    products: availableCatalog(),
  };
}

export async function saveBox({ image, ...values }, id) {
  const parsed = boxSchema.safeParse(values);
  if (!parsed.success) throw new Error("راجع الحقول واختر ٣ أو ٤ منتجات.");
  const hasImage = Boolean(image?.size || image?.name);
  if ((!id || hasImage) && (!hasImage || !validImage(image)))
    throw Object.assign(
      new Error("اختر صورة صالحة بحجم لا يتجاوز ٥ ميغابايت."),
      { status: 422 },
    );

  const data = parsed.data;
  const imageUrl = hasImage
    ? await readProductImage(image).catch(() => {
        throw new Error("تعذّر قراءة الصورة.");
      })
    : undefined;
  const { ages, products } = readBoxOptions();
  const age = ages.find((entry) => entry.id === data.ageId);
  const eligible = matchingBoxProducts(products, age, data.height);
  const selected = eligible.filter((product) =>
    data.productIds.includes(product.id),
  );
  const boxes = readBoxes();
  const current = boxes.find((box) => box.id === id);
  if (id && !current)
    throw Object.assign(new Error("تعذّر العثور على الصندوق."), { status: 404 });
  const keepSelection =
    current?.ageId === data.ageId &&
    current.height === data.height &&
    current.productIds.length === data.productIds.length &&
    current.productIds.every((productId) =>
      data.productIds.includes(productId),
    );
  if (!keepSelection && selected.length !== data.productIds.length)
    throw Object.assign(
      new Error("اختر منتجات مختلفة ومتاحة وتناسب عمر ومقاس الصندوق."),
      { status: 422 },
    );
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
    return box;
  } catch {
    throw new Error("تعذّر حفظ الصندوق. جرّب استخدام صورة أصغر.");
  }
}
