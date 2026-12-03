import { mockAccountWithWallet } from "@/features/account/mocks/wallet.mock.js";
import {
  mockAccount,
  mockError,
  owned,
  paginate,
} from "@/shared/mocks/storefrontState.js";

export const walletOptionsMock = () => ({
  currency: "SYP",
  valuePerPoint: "1",
  minimumTopup: "1",
  shamCashQrUrl: import.meta.env.VITE_SHAM_CASH_QR_URL?.trim() || null,
});

export function walletBalanceMock() {
  const account = mockAccountWithWallet();
  return { id: account.profile.id, balancePoints: String(account.balance) };
}

function pageOf(rows, { page, size, q, status } = {}) {
  const search = q?.trim().toLowerCase();
  const filtered = rows.filter(
    (row) =>
      (!status || row.status === status) &&
      (!search ||
        [row.referenceId, row.reference, row.kind, row.id].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(search),
        )),
  );
  const { data, meta } = paginate(filtered, { page, limit: size ?? 20 });
  return {
    rows: data,
    total: meta.total,
    page: meta.page,
    pages: meta.totalPages,
    size: meta.limit,
  };
}

export function walletTransactionsMock(params) {
  return pageOf(
    mockAccountWithWallet().transactions.map((entry) => ({
      id: entry.id,
      kind: entry.type,
      deltaPoints: String(
        entry.direction === "debit" ? -Math.abs(entry.amount) : entry.amount,
      ),
      createdAt: entry.createdAt,
      referenceId: String(entry.referenceId ?? entry.reference ?? ""),
    })),
    params,
  );
}

function topups() {
  const account = mockAccount();
  account.pointTopups ??= [];
  return account.pointTopups;
}

export function listTopupsMock(params) {
  return pageOf(
    topups().map(({ view }) => view),
    params,
  );
}

export function createTopupMock({ amountSyp, reference, proof }) {
  const { profile } = mockAccount();
  const view = {
    id: crypto.randomUUID(),
    userId: profile.id,
    amountSyp,
    reference: reference ?? "",
    status: "PENDING",
    creditedPoints: null,
    reviewedAt: null,
    rejectionReason: null,
    hasProof: Boolean(proof),
    createdAt: new Date().toISOString(),
  };
  topups().unshift({ view, proof });
  return {
    id: view.id,
    amountSyp,
    status: view.status,
    createdAt: view.createdAt,
  };
}

export function getProofMock(id) {
  const { proof } = owned(
    topups().map((entry) => ({ id: entry.view.id, ...entry })),
    id,
  );
  if (!proof) mockError("NOT_FOUND", "صورة التحويل غير متوفرة.", 404);
  return proof;
}
