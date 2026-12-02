import { AlertDialog as Primitive } from "radix-ui";
import { cn } from "@/lib/cn.js";
import { Button } from "./button";
import { DialogFooter } from "./dialog";
import { modalPanelClassName } from "./modal-styles";

export function ConfirmationDialog({
  trigger,
  title,
  description,
  onConfirm,
  pending = false,
  confirmLabel = "تأكيد",
  cancelLabel = "إلغاء",
  confirmIcon,
  cancelIcon,
  variant = "destructive",
  className,
  dir,
  ...props
}) {
  return (
    <Primitive.Root {...props}>
      {trigger && <Primitive.Trigger asChild>{trigger}</Primitive.Trigger>}
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-150 motion-reduce:animate-none" />
        <Primitive.Content
          dir={dir}
          className={cn(modalPanelClassName, "max-w-md space-y-3", className)}
        >
          <Primitive.Title className="text-heading-sm text-foreground">
            {title}
          </Primitive.Title>
          <Primitive.Description className="text-sm text-muted-foreground">
            {description}
          </Primitive.Description>
          <DialogFooter>
            <Primitive.Cancel asChild>
              <Button variant="outline" icon={cancelIcon} disabled={pending}>
                {cancelLabel}
              </Button>
            </Primitive.Cancel>
            <Primitive.Action asChild>
              <Button
                variant={variant}
                icon={confirmIcon}
                loading={pending}
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>
            </Primitive.Action>
          </DialogFooter>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
