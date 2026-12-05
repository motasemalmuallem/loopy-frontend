import { DashboardDialogContent } from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import { useState } from "react";
import { Eye, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { date, number } from "../../../api/admin-api";
import { QueryState } from "../../../components/Records";
import { DashboardSectionHeading } from "../../../ui/dashboard-section-heading";
import { Filter } from "../../../ui/select-filter";
import {
  RecordListPanel,
  RecordListTable,
  RecordListToolbar,
  RecordListFooter,
  RecordSearch,
  RecordClearFilters,
} from "../../../ui/record-list";
import { RowActionsMenu, RowActionItem } from "../../../ui/row-actions-menu";
import { TablePagination } from "../../../ui/table-pagination";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Input } from "@/shared/components/ui/input";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  useAdminDeliveryTasks,
  useAdminDeliveryWorkers,
  useProvisionDeliveryWorker,
} from "../hooks/useAdminDelivery.js";

import {
  deliveryKinds as kinds,
  deliveryStatuses as statuses,
} from "../api/delivery-labels.js";

const methods = { pickup: "استلام", dropoff: "تسليم" };

function DeliveryQueryState({ query }) {
  if (
    query.error?.status === 404 &&
    query.error.message?.includes("Cannot GET")
  ) {
    return (
      <EmptyState
        role="alert"
        title="المسار غير متاح على السيرفر الحالي"
        description="تحقّقي مع فريق الباكند إن نسخة الـ API اللي متصل فيها الموقع بتدعم هالمسار."
        action={
          <Button variant="outline" onClick={() => query.refetch()}>
            إعادة المحاولة
          </Button>
        }
      />
    );
  }
  return <QueryState query={query} />;
}

function DeliveryTable({ title, headings, children }) {
  return (
    <RecordListTable fit aria-label={title}>
      <TableHeader>
        <TableRow>
          {headings.map((label) => (
            <TableHead key={label}>{label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>{children}</TableBody>
    </RecordListTable>
  );
}

function AddWorker({ dir }) {
  const [open, setOpen] = useState(false);
  const mutation = useProvisionDeliveryWorker();
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (mutation.isPending) return;
        if (value) mutation.reset();
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button icon={UserPlus}>إضافة عامل</Button>
      </DialogTrigger>
      <DashboardDialogContent dir={dir}>
        <DialogHeader>
          <DialogTitle>إضافة عامل توصيل</DialogTitle>
          <DialogDescription>
            أدخلي البريد الإلكتروني المؤكّد لحساب مسجّل بالموقع.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (mutation.isPending) return;
            const email = new FormData(event.currentTarget).get("email").trim();
            mutation.mutate(email, {
              onSuccess: () => {
                setOpen(false);
                toast.success("تمت إضافة عامل التوصيل.");
              },
            });
          }}
        >
          <label className="grid gap-1 text-label">
            البريد الإلكتروني
            <Input
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              disabled={mutation.isPending}
              required
            />
          </label>
          {mutation.isError && (
            <p role="alert" className="text-sm text-error">
              {mutation.error.status === 409 &&
              mutation.error.message.includes(
                "registered account with verified email",
              )
                ? "لازم يكون العامل مسجّلاً بالموقع وبريده الإلكتروني مؤكّداً."
                : mutation.error.message}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => setOpen(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              إضافة
            </Button>
          </DialogFooter>
        </form>
      </DashboardDialogContent>
    </Dialog>
  );
}

export function DeliveryWorkers({ dir }) {
  const workers = useAdminDeliveryWorkers();
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DashboardSectionHeading title="عمّال التوصيل" />
        <AddWorker dir={dir} />
      </div>
      {!workers.data ? (
        <DeliveryQueryState query={workers} />
      ) : (
        <RecordListPanel>
          {workers.data.length ? (
            <DeliveryTable
              title="عمّال التوصيل"
              headings={["الاسم", "معرّف العامل"]}
            >
              {workers.data.map((worker) => (
                <TableRow key={worker.id}>
                  <TableCell>{worker.name}</TableCell>
                  <TableCell>
                    <bdi>{worker.id}</bdi>
                  </TableCell>
                </TableRow>
              ))}
            </DeliveryTable>
          ) : (
            <EmptyState title="لا يوجد عمّال توصيل بعد" />
          )}
        </RecordListPanel>
      )}
    </section>
  );
}

function TaskDetails({ task, worker, dir }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <RowActionsMenu label={`إجراءات مهمة ${task.customerName}`}>
        <RowActionItem onSelect={() => setOpen(true)}>
          <Eye aria-hidden="true" /> عرض التفاصيل
        </RowActionItem>
      </RowActionsMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DashboardDetailsSheet dir={dir}>
          <DialogHeader>
            <DialogTitle>تفاصيل مهمة التوصيل</DialogTitle>
            <DialogDescription>
              {kinds[task.kind] ?? task.kind}
            </DialogDescription>
          </DialogHeader>
          <dl className="grid gap-3 rounded-surface border border-border-subtle bg-muted/40 p-4 text-sm sm:grid-cols-2">
            {[
              ["العميل", task.customerName],
              ["الهاتف", task.customerPhone && <bdi>{task.customerPhone}</bdi>],
              ["العامل", worker],
              ["الحالة", statuses[task.taskStatus] ?? task.taskStatus],
              ["طريقة التسليم", methods[task.method]],
              ["العنوان", task.address],
              ["تاريخ التعيين", date(task.assignedAt)],
              ["تاريخ الإنجاز", date(task.completedAt)],
              ["مرجع السجل", <bdi>{task.referenceId}</bdi>],
              ["الملاحظات", task.notes],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 wrap-anywhere">
                <dt className="text-caption text-muted-foreground">{label}</dt>
                <dd className="mt-1">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </DashboardDetailsSheet>
      </Dialog>
    </>
  );
}

export function DeliveryTasks({ dir }) {
  const [filters, setFilters] = useState({ q: "", page: 1, size: 10 });
  const tasks = useAdminDeliveryTasks({
    ...filters,
    q: filters.q.trim() || undefined,
  });
  const workers = useAdminDeliveryWorkers();
  const names = new Map((workers.data ?? []).map(({ id, name }) => [id, name]));
  const update = (patch) =>
    setFilters((current) => ({ ...current, page: 1, ...patch }));
  return (
    <section className="space-y-3">
      <DashboardSectionHeading title="مهام التوصيل" />
      <RecordListPanel>
        <RecordListToolbar>
          <RecordSearch
            value={filters.q}
            maxLength={200}
            placeholder="ابحث عن مهمة توصيل"
            onChange={(event) => update({ q: event.target.value })}
          />
          {[
            ["kind", "النوع", kinds],
            ["taskStatus", "الحالة", statuses],
            ["method", "الطريقة", methods],
          ].map(([key, label, options]) => (
            <Filter
              key={key}
              label={label}
              compact
              value={filters[key]}
              options={[["all", "الكل"], ...Object.entries(options)]}
              onChange={(value) => update({ [key]: value || undefined })}
            />
          ))}
          <RecordClearFilters
            disabled={
              !filters.q &&
              !filters.kind &&
              !filters.taskStatus &&
              !filters.method
            }
            onClick={() => setFilters({ q: "", page: 1, size: filters.size })}
          />
        </RecordListToolbar>
        {!tasks.data ? (
          <DeliveryQueryState query={tasks} />
        ) : (
          <>
            {tasks.data.rows.length ? (
              <DeliveryTable
                title="مهام التوصيل"
                headings={["المهمة", "العميل", "العامل", "الحالة", "التفاصيل"]}
              >
                {tasks.data.rows.map((task) => {
                  const worker = names.get(task.workerId) ?? "—";
                  return (
                    <TableRow key={task.id}>
                      <TableCell>{kinds[task.kind] ?? task.kind}</TableCell>
                      <TableCell>{task.customerName}</TableCell>
                      <TableCell>{worker}</TableCell>
                      <TableCell>
                        <Badge
                          className="whitespace-normal"
                          variant={
                            task.taskStatus === "completed"
                              ? "success"
                              : task.taskStatus === "refused"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {statuses[task.taskStatus] ?? task.taskStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <TaskDetails task={task} dir={dir} worker={worker} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </DeliveryTable>
            ) : (
              <EmptyState title="لا توجد مهام توصيل مطابقة" />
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
    </section>
  );
}
