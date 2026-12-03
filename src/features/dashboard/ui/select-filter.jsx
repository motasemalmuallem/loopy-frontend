import { getDashboardDirection } from "../constants/dashboard-sections";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../shared/components/ui/select";

export function Filter({
  label,
  value,
  options,
  onChange,
  compact = false,
  icon: Icon,
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-label">
      {label}
      <Select
        dir={getDashboardDirection()}
        value={value || "all"}
        onValueChange={(v) => onChange(v === "all" ? "" : v)}
      >
        <SelectTrigger
          className={
            compact
              ? "w-full enabled:cursor-pointer enabled:hover:border-primary enabled:hover:bg-primary/5 focus:border-ring focus:ring-2 focus:ring-ring/35 data-[state=open]:border-ring data-[state=open]:ring-2 data-[state=open]:ring-ring/35"
              : "w-full"
          }
        >
          {Icon && (
            <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
          )}
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          {options.map(([key, title]) => (
            <SelectItem
              key={key}
              value={key}
              className={
                compact
                  ? "cursor-pointer data-[highlighted]:bg-muted data-[highlighted]:text-foreground"
                  : undefined
              }
            >
              {title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
