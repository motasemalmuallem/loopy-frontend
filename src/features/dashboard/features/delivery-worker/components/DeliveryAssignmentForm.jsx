import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { fieldClassName } from "@/shared/components/ui/field-styles";
import {
  useAdminDeliveryWorkers,
  useAssignDeliveryWorker,
} from "../hooks/useAdminDelivery.js";

export function DeliveryAssignmentForm({ id, kind, label, onSaved }) {
  const [workerId, setWorkerId] = useState("");
  const workers = useAdminDeliveryWorkers();
  const assignment = useAssignDeliveryWorker();

  return (
    <form
      className="grid gap-2 rounded-surface border border-border-subtle p-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!workerId || assignment.isPending) return;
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
      <label className="grid gap-1 text-label">
        {label}
        <select
          className={fieldClassName}
          value={workerId}
          onChange={(event) => setWorkerId(event.target.value)}
          disabled={assignment.isPending || !workers.data?.length}
          required
        >
          <option value="">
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
      <Button
        type="submit"
        className="justify-self-start"
        loading={assignment.isPending}
        disabled={!workerId}
      >
        تأكيد التعيين
      </Button>
    </form>
  );
}
