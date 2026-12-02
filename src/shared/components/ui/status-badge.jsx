import {
  AlertCircle,
  CheckCircle2,
  CircleDot,
  Clock,
  Info,
} from "lucide-react";
import { Badge } from "./badge";

const toneIcons = {
  success: CheckCircle2,
  warning: Clock,
  destructive: AlertCircle,
  info: Info,
  default: CircleDot,
  secondary: CircleDot,
  outline: CircleDot,
};

/** Status indicator pairing semantic color with a non-color icon and text label. */
export function StatusBadge({
  tone = "secondary",
  variant,
  icon: Icon,
  label,
  children,
  className,
  ...props
}) {
  const resolvedVariant = variant ?? tone;
  const ResolvedIcon = Icon ?? toneIcons[resolvedVariant] ?? CircleDot;
  return (
    <Badge
      data-slot="status-badge"
      variant={resolvedVariant}
      className={className}
      {...props}
    >
      <ResolvedIcon aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{children ?? label}</span>
    </Badge>
  );
}
