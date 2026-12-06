import apiClient from "@/lib/api/apiClient.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import {
  balanceSchema,
  topupCreatedSchema,
  topupOptionsSchema,
  topupsSchema,
  transactionsSchema,
} from "../schemas/wallet.js";

const loadWalletMock = import.meta.env.LOOPIE_INCLUDE_MOCKS
  ? () => import("../mocks/wallet.js")
  : null;

export const getWalletBalance = async (signal) =>
  balanceSchema.parse(
    await storefrontRequest("/wallet", { signal }, async () =>
      (await loadWalletMock()).walletBalanceMock(),
    ),
  );

export const getWalletTransactions = async (params, signal) =>
  transactionsSchema.parse(
    await storefrontRequest(
      "/wallet/transactions",
      { params, signal },
      async () => (await loadWalletMock()).walletTransactionsMock(params),
    ),
  );

export const getTopupOptions = async (signal) =>
  topupOptionsSchema.parse(
    await storefrontRequest("/point-topups/options", { signal }, async () =>
      (await loadWalletMock()).walletOptionsMock(),
    ),
  );

export const getTopups = async (params, signal) =>
  topupsSchema.parse(
    await storefrontRequest("/point-topups", { params, signal }, async () =>
      (await loadWalletMock()).listTopupsMock(params),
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
    await storefrontRequest(
      "/point-topups",
      { method: "post", data },
      async () =>
        (await loadWalletMock()).createTopupMock({
          amountSyp,
          reference,
          proof,
        }),
    ),
  );
}

export async function getTopupProof(id) {
  if (isMockMode)
    return mockRequest(async () => (await loadWalletMock()).getProofMock(id));
  const response = await apiClient.get(
    `/point-topups/${resourceId(id)}/proof`,
    { responseType: "blob" },
  );
  return response.data;
}
