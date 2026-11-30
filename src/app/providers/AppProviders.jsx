import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";
import { Toaster } from "sonner";
import AuthSessionManager from "./AuthSessionManager.jsx";

const queryClient = new QueryClient();

export default function AppProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthSessionManager />
        {children}
        <Toaster position="top-left" richColors dir="rtl" />
      </BrowserRouter>

    </QueryClientProvider>
  );
}
