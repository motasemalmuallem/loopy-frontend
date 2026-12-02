import { cn } from "../../../lib/cn";
import { Card } from "./card";

const iconTones = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  neutral: "bg-muted text-muted-foreground",
};

export function SummaryMetrics({ label, items }) {
  return (
    <dl
      aria-label={label}
      className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))]"
    >
      {items.map(({ label, value, icon: Icon, tone = "neutral" }) => (
        <Card
          key={label}
          className={cn(
            "relative gap-0.5 px-4 py-3 shadow-sm sm:px-5 sm:py-4",
            Icon && "ps-[4.5rem] sm:ps-[4.75rem]",
          )}
        >
          <dt className="text-label text-muted-foreground">
            {Icon && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute start-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg sm:start-5",
                  iconTones[tone],
                )}
              >
                <Icon className="size-5" />
              </span>
            )}
            {label}
          </dt>
          <dd className="text-heading-md tabular-nums">{value}</dd>
        </Card>
      ))}
    </dl>
  );
}
