import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";
import { Toaster } from "sonner";
import { queryClient } from "@/lib/query/queryClient.js";
import AuthSessionManager from "./AuthSessionManager.jsx";

export default function AppProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthSessionManager />
        {children}
        <Toaster
          position="top-left"
          richColors
          dir="rtl"
          closeButton
          toastOptions={{ closeButtonAriaLabel: "إغلاق الإشعار" }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
