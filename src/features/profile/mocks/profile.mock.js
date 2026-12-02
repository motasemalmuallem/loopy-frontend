import { adminData } from "@/shared/mocks/admin-data.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { readRentals } from "@/features/rental/mocks/rental-inventory.js";

function currentProfileAccount() {
  const auth = useAuthStore.getState();
  return auth.accessToken ? auth.user : useSession.getState().account;
}

export function listLegacyMockOrders() {
  const account = currentProfileAccount();
  if (!account?.id) return [];

  const orders = Array.isArray(adminData.orders) ? adminData.orders : [];
  return orders.filter((order) => {
    const hasOwner =
      order.userId != null ||
      order.customerId != null ||
      order.customer?.id != null ||
      order.customer?.email != null;
    const belongsToAccount =
      order.userId === account.id ||
      order.customerId === account.id ||
      order.customer?.id === account.id ||
      (account.email && order.customer?.email === account.email);

    return (
      belongsToAccount || (!hasOwner && account.id === adminData.profile.id)
    );
  });
}

export function listLegacyMockRentals() {
  const account = currentProfileAccount();
  if (!account?.id) return [];
  const name = account.fullName ?? account.name;

  return readRentals().filter(
    (rental) =>
      rental.customerId === account.id ||
      rental.userId === account.id ||
      rental.customer === name ||
      rental.customer?.id === account.id,
  );
}
