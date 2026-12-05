import { cn } from "@/lib/cn.js";
import { Sparkles } from "lucide-react";
import loopieIcon from "@/assets/icons/icon.svg";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export function DashboardLoopieIllustration() {
  return (
    <>
      <span className="absolute -bottom-15 -left-10 h-24 w-48 rotate-12 rounded-full bg-loopie-blue-100/35" />
      <span className="absolute -bottom-16 left-16 h-24 w-40 -rotate-12 rounded-full bg-loopie-blue-100/35" />
      <img
        loading="lazy"
        src={loopieIcon}
        alt=""
        className="absolute bottom-2 left-13 size-16 object-contain"
      />
      <Sparkles
        aria-hidden="true"
        className="absolute bottom-13 left-26 size-6 text-loopie-gold-400"
      />
    </>
  );
}

export function DashboardOverlayWave() {
  return (
    <div aria-hidden="true" className="relative h-8 overflow-hidden">
      <span className="absolute -bottom-16 -left-8 h-22 w-2/3 rotate-6 rounded-full bg-loopie-blue-100/45" />
      <span className="absolute -bottom-15 -right-6 h-22 w-2/3 -rotate-6 rounded-full bg-loopie-blue-100/40" />
    </div>
  );
}

export function DashboardDialogContent({ className, ...props }) {
  return (
    <DialogContent
      data-dashboard-overlay="modal"
      className={cn(
        "rounded-2xl border-border-subtle bg-card shadow-surface",
        className,
      )}
      {...props}
    />
  );
}

export function DashboardOverlayHeader({
  title,
  description,
  icon: Icon,
  status,
  illustration,
  titleRef,
  className,
}) {
  return (
    <DialogHeader
      className={cn(
        "relative isolate mb-0 flex shrink-0 items-start gap-3 space-y-0 overflow-hidden border-b border-border-subtle px-4 py-4 pe-14 sm:px-5 sm:pe-14",
        illustration && "sm:pe-44",
        className,
      )}
    >
      {illustration && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 -z-10 hidden w-44 overflow-hidden sm:block"
        >
          {illustration}
        </div>
      )}
      {Icon && (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-loopie-soft-blue text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      )}
      <div className="grid min-w-0 gap-1">
        <DialogTitle
          ref={titleRef}
          tabIndex={titleRef ? -1 : undefined}
          className="wrap-anywhere focus:outline-none"
        >
          {title}
        </DialogTitle>
        {description && (
          <DialogDescription className="wrap-anywhere">
            {description}
          </DialogDescription>
        )}
        {status && <div className="mt-1 flex flex-wrap gap-1">{status}</div>}
      </div>
    </DialogHeader>
  );
}
