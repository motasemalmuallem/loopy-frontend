import { X } from "lucide-react";
import { Dialog as Primitive } from "radix-ui";
import { cn } from "@/lib/cn.js";
import { Button } from "./button";
import { modalPanelClassName } from "./modal-styles";

const Dialog = Primitive.Root;
const DialogTrigger = Primitive.Trigger;
const DialogClose = Primitive.Close;

function DialogContent({
  className,
  overlayClassName,
  children,
  closeLabel = "إغلاق النافذة",
  showCloseButton = true,
  ...props
}) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay
        className={cn(
          "fixed inset-0 z-50 bg-foreground/45 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-150 motion-reduce:animate-none",
          overlayClassName,
        )}
      />
      <Primitive.Content
        className={cn(
          modalPanelClassName,
          "max-w-lg font-sans sm:p-6",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <Primitive.Close asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute end-2 top-2"
              aria-label={closeLabel}
            >
              <X />
            </Button>
          </Primitive.Close>
        )}
      </Primitive.Content>
    </Primitive.Portal>
  );
}

function DialogHeader({ className, ...props }) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("mb-4 space-y-1 pe-12", className)}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }) {
  return (
    <Primitive.Title
      data-slot="dialog-title"
      className={cn("text-heading-sm", className)}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }) {
  return (
    <Primitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
};
