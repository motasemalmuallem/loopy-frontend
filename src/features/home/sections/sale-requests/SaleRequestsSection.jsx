import { useAuthStore } from "@/features/auth/authStore.js";
import { mockEnabled } from "@/features/dashboard/session";
import { CustomerSaleRequests } from "@/features/dashboard/features/orders/components/CustomerSaleRequests";

export function SaleRequestsSection() {
  const accessToken = useAuthStore((state) => state.accessToken);
  return mockEnabled && !accessToken ? <CustomerSaleRequests /> : null;
}
