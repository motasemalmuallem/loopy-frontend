import { rentalKeys } from "@/features/rental/api/rentals.keys.js";
import {
  useUpdateRental,
  useAdminRental,
} from "@/features/rental/hooks/useAdminRentals.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  adminRentalStatuses,
  nextRentalAction,
} from "@/features/rental/utils/admin-rental-status.js";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, Clock, Eye, Pencil, Shirt } from "lucide-react";
import { toast } from "sonner";
import {
  assignRentalWorker,
  rentalStatus,
} from "@/features/rental/api/rental-api";
import { listDeliveryWorkers } from "@/features/dashboard/features/orders/api/orders-api.js";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import { date, number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Badge } from "../../../../../shared/components/ui/badge";
import { Button } from "../../../../../shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../../../shared/components/ui/dialog";
import { RowActionButton } from "../../../ui/row-action-button";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import { TableCell, TableRow } from "../../../../../shared/components/ui/table";
import { ServiceRecordList } from "./ServiceRecordList";
import { DeliveryAssignmentForm } from "../../delivery-worker/components/DeliveryAssignmentForm.jsx";

const actions = {
  pending: [
    ["active", "تأكيد الإيجار"],
    ["rejected", "رفض الطلب"],
  ],
  active: [["inspection", "تسجيل الإرجاع"]],
  inspection: [["returned", "تأكيد الفحص وإتاحة القطعة"]],
};
const statusLabels = isMockMode ? rentalStatus : adminRentalStatuses;
const points = new Intl.NumberFormat("ar-SY", { maximumFractionDigits: 18 });

export function RentalSummary({ stats, total }) {
  if (!stats && total != null) {
    return (
      <SummaryMetrics
        label="ملخّص الإيجار"
        items={[
          {
            label: "إجمالي النتائج",
            value: number(total),
            icon: ClipboardList,
            tone: "primary",
          },
        ]}
      />
    );
  }
  if (!stats) return null;

  return (
    <SummaryMetrics
      label="ملخّص الإيجار"
      items={[
        {
          label: "إجمالي الطلبات",
          value: number(stats.total),
          icon: ClipboardList,
          tone: "primary",
        },
        {
          label: "بانتظار المراجعة",
          value: number(stats.pending),
          icon: Clock,
          tone: "review",
        },
        {
          label: "مستأجرة حالياً",
          value: number(stats.active),
          icon: Shirt,
          tone: "success",
        },
      ]}
    />
  );
}

export function RentalRecords({ query }) {
  const customers = query.data?.customers ?? [];
  return (
    <div className="space-y-4">
      <ServiceRecordList
        query={query}
        serverPaginated
        title="طلبات الإيجار"
        placeholder={
          isMockMode ? "منتج أو مستأجر أو مرجع حوالة" : "منتج أو مستأجر"
        }
        filters={[
          {
            key: "status",
            label: "الحالة",
            options: Object.entries(statusLabels),
          },
          ...(isMockMode
            ? [
                {
                  key: "customer",
                  label: "المستأجر",
                  options: customers.map((customer) => [customer, customer]),
                },
              ]
            : []),
        ]}
        columns={[
          "المنتج",
          "المستأجر",
          "تاريخ الطلب",
          "المبلغ",
          ...(isMockMode ? ["مرجع شام كاش"] : ["موعد الإرجاع"]),
          "الحالة",
          "الإجراءات",
        ]}
        renderRow={(rental) => (
          <TableRow key={rental.id}>
            <TableCell className="font-semibold">
              {rental.productName}
            </TableCell>
            <TableCell>
              <bdi>{rental.customer}</bdi>
            </TableCell>
            <TableCell>{date(rental.createdAt)}</TableCell>
            <TableCell>{points.format(rental.amount)} نقطة</TableCell>
            <TableCell>
              <bdi>{isMockMode ? rental.reference : date(rental.dueAt)}</bdi>
            </TableCell>
            <TableCell>
              <Badge
                variant={rental.status === "active" ? "success" : "secondary"}
              >
                {statusLabels[rental.status] ?? rental.status}
              </Badge>
            </TableCell>
            <TableCell>
              {!isMockMode || actions[rental.status] ? (
                <RentalAction rental={rental} />
              ) : (
                "—"
              )}
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}

function RentalAction({ rental }) {
  const [open, setOpen] = useState(false);
  const [workerId, setWorkerId] = useState("");
  const details = useAdminRental(open && !isMockMode ? rental.id : null);
  const record = details.data ?? rental;
  const next = nextRentalAction[record.status];
  const availableActions = isMockMode
    ? actions[rental.status]
    : details.data && next
      ? [next]
      : [];
  const client = useQueryClient();
  const assignment = useMutation({
    mutationFn: assignRentalWorker,
    onSuccess: () => {
      setWorkerId("");
      void client.invalidateQueries({ queryKey: rentalKeys.admin });
      void client.invalidateQueries({
        queryKey: rentalKeys.deliveries,
      });
    },
  });
  const workers = useQuery({
    queryKey: adminQueryKeys.deliveryWorkers,
    queryFn: listDeliveryWorkers,
    enabled: open && rental.status === "active" && Boolean(rental.address),
  });
  useEffect(() => {
    if (workers.isError) {
      toast.error(workers.error.message, {
        id: "admin-delivery-workers-query-error",
      });
    }
  }, [workers.error, workers.isError]);
  const mutation = useUpdateRental(() => setOpen(false));
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (mutation.isPending || assignment.isPending) return;
        if (next) {
          mutation.reset();
          assignment.reset();
        }
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <RowActionButton
          label={isMockMode ? "تعديل الحالة" : "عرض التفاصيل"}
          icon={isMockMode ? Pencil : Eye}
        />
      </DialogTrigger>
      <DialogContent
        dir={getDashboardDirection()}
        className="max-h-dvh overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>
            {isMockMode ? "تعديل حالة الإيجار" : "تفاصيل الإيجار"}
          </DialogTitle>
          <DialogDescription>{record.productName}</DialogDescription>
        </DialogHeader>
        <p className="text-label">
          {statusLabels[record.status] ?? record.status}
        </p>
        {!isMockMode && (
          <dl className="grid gap-3 rounded-surface border border-border-subtle bg-muted/40 p-4 text-sm sm:grid-cols-2">
            {[
              ["المستأجر", record.customer],
              ["المبلغ", `${points.format(record.amount)} نقطة`],
              [
                "المدة",
                record.months == null ? "—" : `${number(record.months)} شهر`,
              ],
              ["موعد الإرجاع", date(record.dueAt)],
              ["نقطة الاستلام", record.pickupAddressSnapshot || "—"],
              ["تاريخ الاستلام", date(record.pickedUpAt)],
              ["تاريخ الإرجاع", date(record.returnedAt)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-caption text-muted-foreground">{label}</dt>
                <dd className="wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {!isMockMode && details.isPending && (
          <p role="status">جارٍ تحميل التفاصيل…</p>
        )}
        {!isMockMode && details.isError && (
          <div className="flex flex-wrap items-center gap-2">
            <p role="alert" className="text-error">
              {details.error.message}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => details.refetch()}
            >
              إعادة المحاولة
            </Button>
          </div>
        )}
        {!isMockMode &&
          details.data &&
          [
            "CONFIRMED",
            "PROCESSING",
            "READY_FOR_PICKUP",
            "PENDING_DELIVERY",
            "OUT_FOR_DELIVERY",
          ].includes(record.status) && (
            <DeliveryAssignmentForm
              id={record.id}
              kind="rental_delivery"
              label="عامل توصيل الإيجار"
            />
          )}
        {!isMockMode &&
          details.data &&
          ["PICKED_UP", "RETURN_IN_PROGRESS"].includes(record.status) && (
            <DeliveryAssignmentForm
              id={record.id}
              kind="rental_return"
              label="عامل استلام مرتجع الإيجار"
            />
          )}
        {rental.items && (
          <div className="grid gap-2 text-sm">
            {rental.items.map((item) => (
              <p key={item.productId}>
                {item.name} · <bdi>{item.startDate}</bdi> · {item.months} شهر
              </p>
            ))}
            <p>
              {number(rental.amount)} ل.س · {rental.address} ·{" "}
              <bdi>{rental.phone}</bdi>
            </p>
            {rental.receipt && (
              <img
                src={rental.receipt}
                alt="إشعار تحويل شام كاش"
                className="max-h-52 w-full rounded-lg object-contain"
              />
            )}
            {rental.status === "pending" && (
              <p>طابق المرجع والمبلغ مع التحويل الوارد قبل التأكيد.</p>
            )}
          </div>
        )}
        {rental.status === "active" && rental.address && (
          <div className="mt-3 grid gap-2">
            {rental.deliveryWorker && (
              <p>عامل التوصيل المعيّن: {rental.deliveryWorker.name}</p>
            )}
            <label className="grid gap-1">
              عامل التوصيل
              <select
                value={workerId}
                onChange={(event) => setWorkerId(event.target.value)}
                className="min-h-10 rounded-lg border px-2"
              >
                <option value="">اختار عامل توصيل</option>
                {(workers.data ?? []).map((worker) => (
                  <option key={worker.id} value={worker.id}>
                    {worker.name}
                  </option>
                ))}
              </select>
            </label>
            <Button
              type="button"
              disabled={!workerId || mutation.isPending}
              loading={assignment.isPending}
              onClick={() => assignment.mutate({ id: rental.id, workerId })}
            >
              تعيين للتوصيل
            </Button>
            {assignment.isError && (
              <p role="alert" className="text-error">
                {assignment.error.message}
              </p>
            )}
          </div>
        )}
        {mutation.isError && (
          <p role="alert" className="text-label text-error">
            {mutation.error.message}
          </p>
        )}
        <DialogFooter>
          {availableActions.map(([status, label]) => (
            <Button
              key={status}
              type="button"
              variant={status === "rejected" ? "outline" : "default"}
              disabled={mutation.isPending || assignment.isPending}
              loading={
                mutation.isPending && mutation.variables?.status === status
              }
              onClick={() => mutation.mutate({ id: rental.id, status })}
            >
              {label}
            </Button>
          ))}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
