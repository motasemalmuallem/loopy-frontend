import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import {
  mockAccount,
  now,
  owned,
  paginate,
} from "@/shared/mocks/storefrontState.js";
const loadWalletMock = import.meta.env.LOOPIE_INCLUDE_MOCKS
  ? () => import("../mocks/wallet.mock.js")
  : null;

export const getWallet = (signal) =>
  storefrontRequest("/wallet", { signal }, async () => {
    const { mockAccountWithWallet } = await loadWalletMock();
    return { balance: mockAccountWithWallet().balance };
  });

export const listWalletTransactions = (params, signal) =>
  storefrontRequest(
    "/wallet/transactions",
    { params, signal, paginated: true },
    async () => {
      const { mockAccountWithWallet } = await loadWalletMock();
      return paginate(
        mockAccountWithWallet().transactions.filter(
          ({ type }) => !params?.type || type === params.type,
        ),
        params,
      );
    },
  );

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
  storefrontRequest(
    "/notifications",
    { params, signal, paginated: true },
    () => {
      const page = Math.max(1, Math.trunc(Number(params?.page)) || 1);
      const size = Math.min(
        100,
        Math.max(1, Math.trunc(Number(params?.size)) || 20),
      );
      const query = params?.q?.trim().toLowerCase();
      const matching = mockAccount().notifications.filter((notification) =>
        !query
          ? true
          : [
              notification.kind,
              notification.status,
              notification.referenceId,
              ...Object.values(notification.details),
            ]
              .join(" ")
              .toLowerCase()
              .includes(query),
      );
      const total = matching.length;
      return {
        rows: matching.slice((page - 1) * size, page * size),
        total,
        page,
        pages: Math.ceil(total / size),
        size,
      };
    },
  );

export const getUnreadCount = (signal) =>
  storefrontRequest("/notifications/unread-count", { signal }, () => ({
    unreadCount: mockAccount().notifications.filter(
      ({ readAt }) => readAt == null,
    ).length,
  }));

export const markNotificationRead = (id) =>
  storefrontRequest(
    `/notifications/${resourceId(id)}/read`,
    { method: "patch" },
    () => {
      owned(mockAccount().notifications, id).readAt = now();
    },
  );

export const markAllNotificationsRead = () =>
  storefrontRequest("/notifications/read-all", { method: "patch" }, () => {
    for (const notification of mockAccount().notifications)
      notification.readAt ??= now();
  });
