import { RefreshCw } from "lucide-react";
import { motion } from "motion/react";

export function QueryError({ query, message }) {
  if (!query.isError) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-error"
      role="alert"
    >
      <span>{message}</span>
      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => query.refetch()}
        disabled={query.isFetching}
        className="inline-flex items-center gap-2 font-bold underline disabled:opacity-60"
      >
        <RefreshCw aria-hidden="true" className="size-4" />
        {query.isFetching ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
      </motion.button>
    </motion.div>
  );
}
