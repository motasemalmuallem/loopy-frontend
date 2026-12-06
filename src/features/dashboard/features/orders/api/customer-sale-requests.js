import { validateSaleListing } from "../utils/sale-listing-validation.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockEnabled, useSession } from "@/features/auth/store/demoSession.js";

export async function createSaleListing(input) {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    const fields = await validateSaleListing(input);
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "post",
      data: fields,
    });
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readSaleListings, writeSaleListings, withSaleWriteLock } =
    await import("../mocks/sale-listings-state.js");
  const seller = requireCustomer();
  await mockRequest(() => undefined);
  const fields = await validateSaleListing(input);
  const listing = {
    ...fields,
    id: `listing-${crypto.randomUUID()}`,
    sellerId: seller.id,
    sellerName: seller.name,
    customerEmail: seller.email,
    status: "pending_review",
    price: null,
    finalPoints: null,
    createdAt: new Date().toISOString(),
  };
  return withSaleWriteLock(() => {
    if (requireCustomer().id !== seller.id) throw Error("تغيّرت جلسة العميل.");
    writeSaleListings([listing, ...readSaleListings()]);
    return listing;
  });
}

function requireCustomer() {
  const auth = useAuthStore.getState();
  if (
    mockEnabled &&
    auth.accessToken &&
    auth.user?.id &&
    auth.user.role === "user"
  ) {
    return {
      ...auth.user,
      name:
        auth.user.fullName ?? auth.user.name ?? auth.user.email ?? auth.user.id,
    };
  }
  const account = useSession.getState().account;
  if (
    !mockEnabled ||
    useAuthStore.getState().accessToken ||
    account?.role !== "user"
  )
    throw Error("سجّل الدخول بحساب العميل.");
  return account;
}

export async function listMySaleRequests() {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled)
    return configuredRequest("VITE_MY_SALE_REQUESTS_PATH");
  const { adminData } = await import("@/shared/mocks/admin-data.js");
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readMockCustomerSales } =
    await import("../mocks/sale-listings-state.js");
  const { id } = requireCustomer();
  await mockRequest(() => undefined);
  const requests = readMockCustomerSales(id);
  const transactions = requests.flatMap((listing) =>
    listing.walletTransaction ? [listing.walletTransaction] : [],
  );
  return {
    requests,
    transactions,
    balance:
      (id === adminData.profile.id ? adminData.wallet.availablePoints : 0) +
      transactions.reduce((total, entry) => total + entry.amount, 0),
  };
}

export async function selectSaleDelivery(id, { method, information }) {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "patch",
      data: { id, action: "selectDelivery", method, information },
    });
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { transitionSale } = await import("../mocks/sale-listings-state.js");
  await mockRequest(() => undefined);
  return transitionSale(id, (listing) => {
    const customer = requireCustomer();
    if (listing.sellerId !== customer.id || listing.status !== "approved")
      throw Error("لا يمكن تحديث طريقة التسليم لهذا العرض.");
    if (
      !["pickup", "dropoff"].includes(method) ||
      typeof information !== "string" ||
      !information.trim() ||
      information.length > 500
    ) {
      throw Error("اختر طريقة التسليم وأدخل العنوان أو نقطة البيع.");
    }
    return {
      ...listing,
      status: "awaiting_receipt",
      delivery: { method, information: information.trim() },
    };
  });
}
