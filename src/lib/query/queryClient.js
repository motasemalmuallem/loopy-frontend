import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: true,
      retry: (failureCount, error) => {
        const status = error?.status ?? error?.response?.status;
        const transportCode = error?.cause?.code ?? error?.code;
        if (
          ["ERR_CANCELED", "ECONNABORTED", "ETIMEDOUT"].includes(
            transportCode,
          ) ||
          (status >= 400 && status < 500)
        )
          return false;
        return failureCount < 1;
      },
    },
  },
});
