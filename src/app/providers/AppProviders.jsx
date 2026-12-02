import { lazy, Suspense } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";
import { Toaster } from "sonner";
import { queryClient } from "@/lib/query/queryClient.js";
import AuthSessionManager from "./AuthSessionManager.jsx";

const QueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import("@tanstack/react-query-devtools").then(
        ({ ReactQueryDevtools }) => ({
          default: ReactQueryDevtools,
        }),
      ),
    )
  : null;

export default function AppProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthSessionManager />
        {children}
        <Toaster position="top-left" richColors dir="rtl" />
      </BrowserRouter>
      {QueryDevtools && (
        <Suspense fallback={null}>
          <QueryDevtools />
        </Suspense>
      )}
    </QueryClientProvider>
  );
}
