import { useState } from "react";
import { Check, Truck } from "lucide-react";
import { cn } from "@/lib/cn.js";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { DialogClose } from "@/shared/components/ui/dialog";
import { fieldClassName } from "@/shared/components/ui/field-styles";
import {
  useAdminDeliveryWorkers,
  useAssignDeliveryWorker,
} from "../hooks/useAdminDelivery.js";

export function DeliveryAssignmentForm({
  id,
  kind,
  label,
  onSaved,
  className,
  withCancel = false,
}) {
  const [workerId, setWorkerId] = useState("");
  const workers = useAdminDeliveryWorkers();
  const assignment = useAssignDeliveryWorker();
  const validWorker = workers.data?.some(({ id }) => id === workerId);

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!validWorker || assignment.isPending) return;
        assignment.mutate(
          { id, kind, workerId },
          {
            onSuccess: () => {
              setWorkerId("");
              toast.success("تم تعيين عامل التوصيل.");
              onSaved?.();
            },
          },
        );
      }}
    >
      <div className={cn("grid gap-2", className)}>
        <label className="grid gap-2 text-label">
          <span className="flex items-center gap-2">
            <Truck
              aria-hidden="true"
              className="size-5 shrink-0 text-primary"
            />
            {label}
          </span>
          <select
            className={`${fieldClassName} min-h-11`}
            value={workerId}
            onChange={(event) => setWorkerId(event.target.value)}
            disabled={assignment.isPending || !workers.data?.length}
            required
          >
            <option value="" disabled>
              {workers.isPending ? "جارٍ تحميل العمّال…" : "اختر عامل التوصيل"}
            </option>
            {workers.data?.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {workers.isError && (
          <div className="flex flex-wrap items-center gap-2">
            <p role="alert" className="text-sm text-error">
              {workers.error.message}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => workers.refetch()}
            >
              إعادة المحاولة
            </Button>
          </div>
        )}
        {workers.data?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            أضف عامل توصيل من صفحة المستخدمين أولاً.
          </p>
        )}
        {assignment.isError && (
          <p role="alert" className="text-sm text-error">
            {assignment.error.status === 409 &&
            assignment.error.message.includes(
              "Reference is not awaiting assignment",
            )
              ? "السجل حالياً ما عم ينتظر تعيين عامل. حدّث القائمة وتحقّق من حالته."
              : assignment.error.message}
          </p>
        )}
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        {withCancel && (
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              disabled={assignment.isPending}
            >
              إلغاء
            </Button>
          </DialogClose>
        )}
        <Button
          type="submit"
          variant="storefront"
          icon={Check}
          loading={assignment.isPending}
          disabled={!validWorker}
        >
          تأكيد التعيين
        </Button>
      </div>
    </form>
  );
}
