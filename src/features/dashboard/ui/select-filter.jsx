import { getDashboardDirection } from "../dashboard-sections";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectValue,
  SelectItem,
} from "./select";
export function Filter({ label, value, options, onChange, compact = false }) {
  return (
    <label className="grid min-w-0 gap-1 text-label">
      {label}
      <Select
        dir={getDashboardDirection()}
        value={value || "all"}
        onValueChange={(v) => onChange(v === "all" ? "" : v)}
      >
        <SelectTrigger
          className={
            compact
              ? "w-full enabled:cursor-pointer enabled:hover:border-primary enabled:hover:bg-primary/10 focus:border-ring focus:ring-2 focus:ring-ring/35 data-[state=open]:border-ring data-[state=open]:ring-2 data-[state=open]:ring-ring/35"
              : "w-full"
          }
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          {options.map(([key, title]) => (
            <SelectItem
              key={key}
              value={key}
              className={
                compact
                  ? "cursor-pointer data-[highlighted]:bg-primary/15 data-[highlighted]:text-foreground"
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
