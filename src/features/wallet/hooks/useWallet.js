import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import {
  createTopup,
  getTopupOptions,
  getTopupProof,
  getTopups,
  getWalletBalance,
  getWalletTransactions,
} from "../api/wallet.js";

const balanceKey = storefrontQueryKeys.wallet;
const topupKey = (userId) => [...balanceKey(userId), "topups"];

export function useWalletBalance(userId) {
  return useQuery({
    queryKey: balanceKey(userId),
    queryFn: ({ signal }) => getWalletBalance(signal),
    enabled: Boolean(userId),
  });
}

export function useWalletActivity(userId, transactionParams, topupParams) {
  const transactions = useQuery({
    queryKey: [...balanceKey(userId), "transactions", transactionParams],
    queryFn: ({ signal }) => getWalletTransactions(transactionParams, signal),
    placeholderData: keepPreviousData,
    enabled: Boolean(userId && transactionParams),
  });
  const topups = useQuery({
    queryKey: [...topupKey(userId), topupParams],
    queryFn: ({ signal }) => getTopups(topupParams, signal),
    placeholderData: keepPreviousData,
    enabled: Boolean(userId && topupParams),
  });
  const proof = useMutation({ mutationFn: getTopupProof, gcTime: 0 });
  return { transactions, topups, proof };
}

export function useTopupForm(userId, open) {
  const client = useQueryClient();
  const options = useQuery({
    queryKey: [...balanceKey(userId), "topup-options"],
    queryFn: ({ signal }) => getTopupOptions(signal),
    enabled: open && Boolean(userId),
  });
  const create = useMutation({
    mutationFn: createTopup,
    gcTime: 0,
    onSuccess: () => client.invalidateQueries({ queryKey: topupKey(userId) }),
  });
  return { options, create };
}
