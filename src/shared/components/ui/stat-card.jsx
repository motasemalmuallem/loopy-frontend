import { cva } from "class-variance-authority";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn.js";
import { Card } from "./card";

const iconTones = cva(
  "grid size-11 shrink-0 place-items-center rounded-xl border transition-colors duration-150",
  {
    variants: {
      tone: {
        primary: "border-accent/40 bg-accent/25 text-primary",
        success: "border-success/25 bg-success/12 text-success",
        warning: "border-warning/45 bg-warning/20 text-foreground",
        review: "border-secondary/40 bg-secondary/20 text-foreground",
        info: "border-info/25 bg-info/12 text-info",
        neutral: "border-border-subtle bg-muted text-muted-foreground",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

function parseSimpleInteger(value) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (typeof value !== "string") return null;
  const normalized = value
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[,٬\s]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  const parsed = Number.parseInt(normalized, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function useCountUp(value, enabled) {
  const reducedMotion = useReducedMotion();
  const target = parseSimpleInteger(value);
  const canAnimate = Boolean(enabled && !reducedMotion && target !== null && target > 0);
  const [current, setCurrent] = useState(canAnimate ? 0 : target);

  useEffect(() => {
    if (!canAnimate) return;
    let frameId = 0;
    const duration = 550;
    const start = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(target * eased));
      if (progress < 1) frameId = requestAnimationFrame(step);
    }

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [canAnimate, target]);

  if (!canAnimate || current === target) return value;
  const usesArabicDigits = typeof value === "string" && /[٠-٩]/.test(value);
  return new Intl.NumberFormat(usesArabicDigits ? "ar-SY" : "en-US").format(
    current,
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "neutral",
  note,
  animateCount = false,
  className,
}) {
  const displayValue = useCountUp(value, animateCount);

  return (
    <Card
      variant="interactive"
      data-stat-card
      className={cn(
        "relative min-w-0 flex-row items-center gap-3.5 px-4 py-3.5 sm:px-5 sm:py-4",
        className,
      )}
    >
      {Icon && (
        <span data-stat-icon aria-hidden="true" className={iconTones({ tone })}>
          <Icon className="size-5" />
        </span>
      )}
      <div className="min-w-0 flex-1 space-y-0.5">
        <dt className="truncate text-label text-muted-foreground" title={label}>
          {label}
        </dt>
        <dd className="text-heading-md tabular-nums text-foreground">
          {displayValue}
        </dd>
        {note && (
          <dd className="text-caption text-muted-foreground">{note}</dd>
        )}
      </div>
    </Card>
  );
}
