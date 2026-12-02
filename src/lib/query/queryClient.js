import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: true,
      retry: (failureCount, error) => {
        const status = error?.status ?? error?.response?.status;
        if (error?.code === "ERR_CANCELED" || (status >= 400 && status < 500))
          return false;
        return failureCount < 2;
      },
    },
  },
});
