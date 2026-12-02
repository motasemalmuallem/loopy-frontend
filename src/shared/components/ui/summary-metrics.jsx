import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn.js";
import { StatCard } from "./stat-card";

export function SummaryMetrics({
  label,
  items,
  animateCount = false,
  className,
}) {
  const reducedMotion = useReducedMotion();

  return (
    <dl
      aria-label={label}
      className={cn(
        "grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,11.5rem),1fr))]",
        className,
      )}
    >
      {items.map((item, index) =>
        reducedMotion ? (
          <StatCard
            key={item.label}
            {...item}
            animateCount={animateCount}
          />
        ) : (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.2,
              delay: Math.min(index * 0.04, 0.24),
              ease: "easeOut",
            }}
            className="min-w-0"
          >
            <StatCard {...item} animateCount={animateCount} />
          </motion.div>
        ),
      )}
    </dl>
  );
}
