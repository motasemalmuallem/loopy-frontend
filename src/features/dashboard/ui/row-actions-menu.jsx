import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { getDashboardDirection } from "../constants/dashboard-sections";
import { RowActionButton } from "./row-action-button";

export function RowActionsMenu({
  label = "إجراءات السجل",
  children,
  triggerRef,
  onCloseAutoFocus,
}) {
  return (
    <DropdownMenu dir={getDashboardDirection()}>
      <DropdownMenuTrigger asChild>
        <RowActionButton ref={triggerRef} icon={MoreHorizontal} label={label} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={onCloseAutoFocus}>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function RowActionItem({ onSelect, ...props }) {
  return (
    <DropdownMenuItem
      {...props}
      onSelect={
        onSelect &&
        ((event) => {
          const item = event.currentTarget;
          const triggerId = item
            ?.closest("[data-slot='dropdown-menu-content']")
            ?.getAttribute("aria-labelledby");
          const trigger =
            triggerId && item.ownerDocument.getElementById(triggerId);
          onSelect(event, trigger || null);
        })
      }
    />
  );
}
