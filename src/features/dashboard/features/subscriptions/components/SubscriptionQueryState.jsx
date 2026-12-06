import { motion } from "motion/react";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { RefreshCw } from "lucide-react";

export function LoadingState() {
  return <LoadingIndicator label="جارٍ تحميل الاشتراكات..." />;
}

export function QueryError({ query, message }) {
  if (!query.isError) return null;
  const errorMessage =
    query.error instanceof Error && query.error.message
      ? query.error.message
      : message;
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-error"
      role="alert"
    >
      <span>{errorMessage}</span>
      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.96 }}
        disabled={query.isFetching}
        onClick={() => query.refetch()}
        className="inline-flex items-center gap-2 font-bold underline disabled:opacity-60"
      >
        <RefreshCw aria-hidden="true" className="size-4" />
        {query.isFetching ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
      </motion.button>
    </div>
  );
}
