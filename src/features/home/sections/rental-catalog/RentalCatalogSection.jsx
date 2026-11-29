import { mockEnabled } from "@/features/dashboard/session";
import { RentalCatalog } from "@/features/rental/RentalCatalog";

export function RentalCatalogSection() {
  return mockEnabled ? <RentalCatalog /> : null;
}
