import { listPublishedCatalog } from "@/features/dashboard/features/products/products-service";
import { mockEnabled } from "@/features/dashboard/session";
import { products as homeProducts } from "@/features/home/sections/products/data/products";
import { homeCatalogIds } from "./catalogFixtureIds";
import { catalogMockEnabled } from "./catalogConfig";
import play from "@/assets/images/admin/play.webp";
import warm from "@/assets/images/admin/warm.webp";
import tiny from "@/assets/images/admin/tiny.webp";

const demoMeasurements = {
  4: { minAge: 36, maxAge: 48, minHeight: 92, maxHeight: 104 },
  5: { minAge: 12, maxAge: 24, minHeight: 80, maxHeight: 92 },
  6: { minAge: 0, maxAge: 3, minHeight: 50, maxHeight: 62 },
};

const homeOnlyCatalog = homeProducts
  .filter(({ id }) => homeCatalogIds[id].startsWith("home-"))
  .map(({ id, name, price, condition, photo }) => ({
    id: homeCatalogIds[id],
    name,
    price,
    condition: condition === "جديد" ? "new" : "used",
    stock: 1,
    image: [play, warm, tiny][photo],
    ...demoMeasurements[id],
  }));

export async function listCatalog() {
  if (!mockEnabled && !catalogMockEnabled) return [];
  const demoRates = new Map(
    homeProducts.map(({ id, price }) => [homeCatalogIds[id], price]),
  );
  return [...listPublishedCatalog(), ...homeOnlyCatalog].map((product) => ({
    ...product,
    rentalMonthlyPoints: demoRates.get(product.id) ?? product.price,
  }));
}
