import { cn } from "@/lib/cn.js";
import { useRef } from "react";
import { X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { DialogClose, DialogFooter } from "@/shared/components/ui/dialog";
import {
  DashboardDialogContent,
  DashboardOverlayHeader,
} from "./dashboard-overlay";

export function DashboardActionDialog({
  title,
  description,
  icon,
  status,
  illustration,
  footer,
  closeDisabled,
  visibleClose = false,
  className,
  children,
  ...props
}) {
  const titleRef = useRef(null);

  return (
    <DashboardDialogContent
      className={cn(
        "flex max-w-xl flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:p-0",
        className,
      )}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        titleRef.current?.focus({ preventScroll: true });
      }}
      {...props}
      showCloseButton={false}
    >
      <DashboardOverlayHeader
        {...{ title, description, icon, status, illustration, titleRef }}
      />

      <div className="grid min-h-0 content-start gap-3 overflow-y-auto overscroll-contain p-4 sm:p-5">
        {children}
      </div>
      <DialogClose asChild>
        <Button
          type="button"
          variant={visibleClose ? "ghost" : "outline"}
          size={visibleClose ? "icon" : "sm"}
          icon={visibleClose ? X : undefined}
          disabled={closeDisabled}
          className={
            visibleClose
              ? "absolute end-2 top-2 z-10 hover:bg-transparent hover:text-foreground"
              : "sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:end-3 focus-visible:top-3"
          }
        >
          <span className={visibleClose ? "sr-only" : undefined}>
            إغلاق النافذة
          </span>
        </Button>
      </DialogClose>
      {footer && (
        <DialogFooter className="mt-0 shrink-0 border-t border-border-subtle px-4 py-2 sm:px-6">
          {footer}
        </DialogFooter>
      )}
    </DashboardDialogContent>
  );
}
