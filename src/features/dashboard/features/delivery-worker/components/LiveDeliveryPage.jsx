import {
  DashboardDialogContent,
  DashboardLoopieIllustration,
  DashboardOverlayHeader,
  DashboardOverlayWave,
} from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import {
  DetailsField,
  DetailsSection,
} from "@/features/dashboard/ui/details-section";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CalendarDays,
  Check,
  Eye,
  MapPin,
  PackageCheck,
  Play,
  Truck,
  X,
} from "lucide-react";
import { exactAmount } from "@/features/wallet/utils/points.js";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { PageFrame } from "@/shared/components/ui/page-frame";
import { PageHeader } from "@/shared/components/ui/page-header";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { date, number } from "../../../api/admin-api";
import { QueryState } from "../../../components/Records";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { DashboardPanel } from "../../../ui/dashboard-panel";
import {
  RecordClearFilters,
  RecordListFooter,
  RecordListPanel,
  RecordListTable,
  RecordListToolbar,
  RecordSearch,
} from "../../../ui/record-list";
import { RowActionButton } from "../../../ui/row-action-button";
import { Filter } from "../../../ui/select-filter";
import { TablePagination } from "../../../ui/table-pagination";
import {
  getWorkerTask,
  getWorkerTaskImage,
  listWorkerTasks,
  performWorkerTask,
} from "../api/worker-tasks.js";
import { deliveryKinds, deliveryStatuses } from "../api/delivery-labels.js";

function WorkerTaskActions({ task, accountId }) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: performWorkerTask,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ["delivery-tasks", accountId] }),
        client.invalidateQueries({ queryKey: ["admin", "delivery-tasks"] }),
      ]),
    onError: (error, { input }) => {
      if (!input) toast.error(error.message);
    },
  });
  const [decision, setDecision] = useState(null);
  const [invalid, setInvalid] = useState(false);
  const isSale = task.kind === "sale_pickup";
  const run = (action, input) =>
    mutation.mutate(
      { id: task.id, action, input },
      {
        onSuccess: () => {
          setDecision(null);
          toast.success("تم تحديث المهمة.");
        },
      },
    );
  function submit(event) {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    const finalPoints = String(form.get("finalPoints") ?? "").trim();
    const notes = String(form.get("notes") ?? "").trim();
    const reason = String(form.get("reason") ?? "").trim();
    const valid =
      decision === "confirm-receipt"
        ? exactAmount.test(finalPoints)
        : Boolean(reason);
    setInvalid(!valid);
    if (valid)
      run(
        decision,
        decision === "confirm-receipt"
          ? { finalPoints, notes: notes || undefined }
          : { reason },
      );
  }
  return (
    <>
      {task.taskStatus === "pending" && (
        <RowActionButton
          label="بدء المهمة"
          icon={Play}
          disabled={mutation.isPending}
          onClick={() => run("start")}
        />
      )}
      {task.taskStatus === "in_progress" &&
        (!isSale ? (
          <RowActionButton
            label="إكمال المهمة"
            icon={Check}
            disabled={mutation.isPending}
            onClick={() => run("complete")}
          />
        ) : (
          <>
            <RowActionButton
              label="تأكيد الاستلام"
              icon={PackageCheck}
              disabled={mutation.isPending}
              onClick={() => setDecision("confirm-receipt")}
            />
            <RowActionButton
              label="رفض الاستلام"
              icon={X}
              destructive
              disabled={mutation.isPending}
              onClick={() => setDecision("refuse-receipt")}
            />
          </>
        ))}
      {decision && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !mutation.isPending) {
              setDecision(null);
              setInvalid(false);
              mutation.reset();
            }
          }}
        >
          <DashboardDialogContent dir={getDashboardDirection()}>
            <DialogTitle className="pe-10">
              {decision === "confirm-receipt"
                ? "تأكيد الاستلام"
                : "رفض الاستلام"}
            </DialogTitle>
            <DialogDescription className="mb-3">
              {task.customerName}
            </DialogDescription>
            <form className="grid gap-3" onSubmit={submit}>
              {decision === "confirm-receipt" ? (
                <>
                  <label className="grid gap-1 text-label">
                    التقييم النهائي بالنقاط
                    <Input
                      name="finalPoints"
                      dir="ltr"
                      inputMode="decimal"
                      required
                      maxLength={49}
                      disabled={mutation.isPending}
                    />
                  </label>
                  <label className="grid gap-1 text-label">
                    ملاحظات (اختياري)
                    <Textarea
                      name="notes"
                      maxLength={500}
                      disabled={mutation.isPending}
                    />
                  </label>
                </>
              ) : (
                <label className="grid gap-1 text-label">
                  سبب رفض الاستلام
                  <Textarea
                    name="reason"
                    required
                    maxLength={500}
                    disabled={mutation.isPending}
                  />
                </label>
              )}
              {invalid && (
                <p role="alert" className="text-sm text-error">
                  تحقّق من التقييم أو سبب الرفض قبل الحفظ.
                </p>
              )}
              {mutation.isError && (
                <p role="alert" className="text-sm text-error">
                  {mutation.error.message}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={mutation.isPending}
                  onClick={() => {
                    setDecision(null);
                    setInvalid(false);
                    mutation.reset();
                  }}
                >
                  رجوع
                </Button>
                <Button type="submit" loading={mutation.isPending}>
                  حفظ
                </Button>
              </DialogFooter>
            </form>
          </DashboardDialogContent>
        </Dialog>
      )}
    </>
  );
}

function LiveTaskDialog({ id, accountId, close }) {
  const root = ["delivery-tasks", accountId];
  const details = useQuery({
    queryKey: [...root, "detail", id],
    queryFn: ({ signal }) => getWorkerTask(id, signal),
  });
  const image = useMutation({
    mutationFn: (imageId) => getWorkerTaskImage(id, imageId),
    gcTime: 0,
    onSuccess: (file) => {
      if (!file.type.startsWith("image/")) {
        toast.error("تعذّر تحميل الصورة.");
        return;
      }
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "delivery-image." + file.type.split("/")[1];
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  });
  const task = details.data;
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DashboardDetailsSheet
        dir={getDashboardDirection()}
        header={
          <DashboardOverlayHeader
            title="تفاصيل المهمة"
            description={
              task
                ? (deliveryKinds[task.kind] ?? task.kind)
                : "مهمة التوصيل المحدّدة"
            }
            icon={Truck}
            status={
              task && (
                <Badge
                  variant={
                    task.taskStatus === "completed"
                      ? "success"
                      : task.taskStatus === "refused"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {deliveryStatuses[task.taskStatus] ?? task.taskStatus}
                </Badge>
              )
            }
            illustration={<DashboardLoopieIllustration />}
          />
        }
        footer={<DashboardOverlayWave />}
      >
        {!task ? (
          <QueryState query={details} />
        ) : (
          <>
            {[
              [
                "معلومات التوصيل",
                MapPin,
                [
                  ["العميل", task.customerName],
                  [
                    "الهاتف",
                    task.customerPhone && (
                      <bdi dir="ltr">{task.customerPhone}</bdi>
                    ),
                  ],
                  ["العنوان", task.address],
                ],
              ],
              [
                "معلومات المهمة",
                CalendarDays,
                [
                  ["تاريخ التعيين", date(task.assignedAt)],
                  ["القطعة", task.saleRequest?.name],
                  ["الملاحظات", task.notes],
                ],
              ],
            ].map(([title, icon, fields]) => (
              <DetailsSection
                key={title}
                title={title}
                icon={icon}
                tone="pastel"
              >
                <dl className="divide-y divide-border-subtle rounded-xl bg-card px-3">
                  {fields.map(([label, value]) => (
                    <DetailsField
                      key={label}
                      inline
                      label={label}
                      value={value}
                      className="py-2"
                    />
                  ))}
                </dl>
              </DetailsSection>
            ))}
            {task.saleRequest?.images?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {task.saleRequest.images.map((imageId, index) => (
                  <Button
                    key={imageId}
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={image.isPending}
                    onClick={() => image.mutate(imageId)}
                  >
                    تنزيل صورة {number(index + 1)}
                  </Button>
                ))}
              </div>
            )}
            {image.isError && (
              <p role="alert" className="text-sm text-error">
                {image.error.message}
              </p>
            )}
          </>
        )}
      </DashboardDetailsSheet>
    </Dialog>
  );
}

export default function LiveDeliveryPage({ accountId }) {
  const [filters, setFilters] = useState({ q: "", page: 1, size: 10 });
  const [taskId, setTaskId] = useState(null);
  const tasks = useQuery({
    queryKey: ["delivery-tasks", accountId, "list", filters],
    queryFn: ({ signal }) =>
      listWorkerTasks({ ...filters, q: filters.q.trim() || undefined }, signal),
  });
  const update = (patch) =>
    setFilters((old) => ({ ...old, page: 1, ...patch }));
  return (
    <PageFrame>
      <PageHeader title="مهام التوصيل" divided icon={PackageCheck} />
      <DashboardPanel>
        <RecordListPanel>
          <RecordListToolbar>
            <RecordSearch
              value={filters.q}
              maxLength={200}
              placeholder="ابحث عن مهمة"
              onChange={(event) => update({ q: event.target.value })}
            />
            <Filter
              label="الحالة"
              compact
              value={filters.taskStatus}
              options={[["all", "الكل"], ...Object.entries(deliveryStatuses)]}
              onChange={(value) => update({ taskStatus: value || undefined })}
            />
            <RecordClearFilters
              disabled={!filters.q && !filters.taskStatus}
              onClick={() => setFilters({ q: "", page: 1, size: filters.size })}
            />
          </RecordListToolbar>
          {!tasks.data ? (
            <QueryState query={tasks} />
          ) : (
            <>
              {tasks.data.rows.length ? (
                <RecordListTable fit aria-label="مهامي">
                  <TableHeader>
                    <TableRow>
                      {["المهمة", "العميل", "الحالة", "الإجراءات"].map(
                        (label) => (
                          <TableHead key={label}>{label}</TableHead>
                        ),
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tasks.data.rows.map((task) => (
                      <TableRow key={task.id}>
                        <TableCell>
                          {deliveryKinds[task.kind] ?? task.kind}
                        </TableCell>
                        <TableCell>{task.customerName}</TableCell>
                        <TableCell>
                          <Badge
                            className="whitespace-normal"
                            variant={
                              task.taskStatus === "completed"
                                ? "success"
                                : "secondary"
                            }
                          >
                            {deliveryStatuses[task.taskStatus] ??
                              task.taskStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap justify-center gap-1">
                            <RowActionButton
                              icon={Eye}
                              label={`عرض تفاصيل مهمة ${task.customerName}`}
                              onClick={() => setTaskId(task.id)}
                            />
                            <WorkerTaskActions
                              task={task}
                              accountId={accountId}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </RecordListTable>
              ) : (
                <EmptyState title="لا توجد مهام مطابقة" />
              )}
              <RecordListFooter>
                <TablePagination
                  data={tasks.data}
                  format={number}
                  onPageChange={(page) => update({ page })}
                  onSizeChange={(size) => update({ size: Number(size) })}
                />
              </RecordListFooter>
            </>
          )}
        </RecordListPanel>
      </DashboardPanel>
      {taskId && (
        <LiveTaskDialog
          id={taskId}
          accountId={accountId}
          close={() => setTaskId(null)}
        />
      )}
    </PageFrame>
  );
}
