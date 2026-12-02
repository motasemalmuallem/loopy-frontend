import { cn } from "../../../lib/cn";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";

export function PageFrame({ className, ...props }) {
  return (
    <section
      className={cn(
        "mx-auto grid w-full grid-cols-1 max-w-content min-w-0 gap-5 px-4 py-6 md:p-8",
        className,
      )}
      {...props}
    />
  );
}

export function PageHeader({ title, description, divided = false }) {
  return (
    <header className={cn(divided && "border-b pb-4")}>
      <h1 className="text-heading-lg text-primary">{title}</h1>
      {description && (
        <p className="mt-1 text-muted-foreground">{description}</p>
      )}
    </header>
  );
}

export function ContentPanel({
  title,
  description,
  action,
  className,
  contentClassName,
  children,
}) {
  return (
    <Card className={cn("min-w-0", className)}>
      {(title || description || action) && (
        <CardHeader>
          <div className="min-w-0 space-y-1">
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {action && <CardAction>{action}</CardAction>}
        </CardHeader>
      )}
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}

export function SummaryMetrics({ metrics, className }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)}>
      {metrics.map(({ label, value, note }) => (
        <Card key={label} className="min-w-0 gap-2 px-4">
          <dt className="text-label text-muted-foreground">{label}</dt>
          <dd className="text-heading-lg tabular-nums text-primary">{value}</dd>
          {note && (
            <dd className="text-caption text-muted-foreground">{note}</dd>
          )}
        </Card>
      ))}
    </dl>
  );
}
