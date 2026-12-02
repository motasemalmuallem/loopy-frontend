import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import {
  mockAccount,
  owned,
  paginate,
} from "@/shared/mocks/storefrontState.js";
import { mockAccountWithWallet } from "../mocks/wallet.mock.js";

export const getWallet = (signal) =>
  storefrontRequest("/wallet", { signal }, () => ({
    balance: mockAccountWithWallet().balance,
  }));

export const listWalletTransactions = (params, signal) =>
  storefrontRequest(
    "/wallet/transactions",
    { params, signal, paginated: true },
    () =>
      paginate(
        mockAccountWithWallet().transactions.filter(
          ({ type }) => !params?.type || type === params.type,
        ),
        params,
      ),
  );

export const getTopUpInfo = (signal) =>
  storefrontRequest("/wallet/top-up/info", { signal }, () => {
    mockAccount();
    return {
      provider: "sham_cash",
      qrUrl: import.meta.env.VITE_SHAM_CASH_QR_URL?.trim() || null,
      instructions:
        "حوّل عبر شام كاش إلى حساب الشركة. تُضاف النقاط بعد التحقق من التحويل.",
    };
  });

export const getProfile = (signal) =>
  storefrontRequest("/profile", { signal }, () => ({
    ...mockAccount().profile,
  }));

export const updateProfile = (data) =>
  storefrontRequest("/profile", { method: "patch", data }, () => {
    const { profile } = mockAccount();
    for (const field of ["phone", "city"]) {
      if (Object.hasOwn(data, field)) profile[field] = data[field];
    }
    return { ...profile };
  });

export const listPurchases = (params, signal) =>
  storefrontRequest(
    "/profile/purchases",
    { params, signal, paginated: true },
    () => paginate(mockAccount().purchases, params),
  );

export const listProfileRentals = (signal) =>
  storefrontRequest("/profile/rentals", { signal }, () => [
    ...mockAccount().rentals,
  ]);

export const listNotifications = (params, signal) =>
  storefrontRequest("/notifications", { params, signal, paginated: true }, () =>
    paginate(mockAccount().notifications, params),
  );

export const getUnreadCount = (signal) =>
  storefrontRequest("/notifications/unread-count", { signal }, () => ({
    count: mockAccount().notifications.filter(({ read }) => !read).length,
  }));

export const markNotificationRead = (id) =>
  storefrontRequest(
    `/notifications/${resourceId(id)}/read`,
    { method: "patch" },
    () => {
      owned(mockAccount().notifications, id).read = true;
    },
  );

export const markAllNotificationsRead = () =>
  storefrontRequest("/notifications/read-all", { method: "patch" }, () => {
    for (const notification of mockAccount().notifications)
      notification.read = true;
  });
