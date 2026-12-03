import apiClient from "@/lib/api/apiClient.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import {
  createTopupMock,
  getProofMock,
  listTopupsMock,
  walletBalanceMock,
  walletOptionsMock,
  walletTransactionsMock,
} from "../mocks/wallet.js";
import {
  balanceSchema,
  topupCreatedSchema,
  topupOptionsSchema,
  topupsSchema,
  transactionsSchema,
} from "../schemas/wallet.js";

export const getWalletBalance = async (signal) =>
  balanceSchema.parse(
    await storefrontRequest("/wallet", { signal }, walletBalanceMock),
  );

export const getWalletTransactions = async (params, signal) =>
  transactionsSchema.parse(
    await storefrontRequest("/wallet/transactions", { params, signal }, () =>
      walletTransactionsMock(params),
    ),
  );

export const getTopupOptions = async (signal) =>
  topupOptionsSchema.parse(
    await storefrontRequest(
      "/point-topups/options",
      { signal },
      walletOptionsMock,
    ),
  );

export const getTopups = async (params, signal) =>
  topupsSchema.parse(
    await storefrontRequest("/point-topups", { params, signal }, () =>
      listTopupsMock(params),
    ),
  );

export async function createTopup({ amountSyp, reference, proof }) {
  let data = { amountSyp, reference };
  if (proof) {
    data = new FormData();
    data.append("amountSyp", amountSyp);
    if (reference) data.append("reference", reference);
    data.append("proof", proof);
  }
  return topupCreatedSchema.parse(
    await storefrontRequest("/point-topups", { method: "post", data }, () =>
      createTopupMock({ amountSyp, reference, proof }),
    ),
  );
}

export async function getTopupProof(id) {
  if (isMockMode) return mockRequest(() => getProofMock(id));
  const response = await apiClient.get(
    `/point-topups/${resourceId(id)}/proof`,
    { responseType: "blob" },
  );
  return response.data;
}
