import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, Clock, Pencil, Shirt } from "lucide-react";
import { toast } from "sonner";
import {
  listRentals,
  assignRentalWorker,
  rentalQueryKey,
  rentalStatus,
  updateRental,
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

const actions = {
  pending: [
    ["active", "تأكيد الإيجار"],
    ["rejected", "رفض الطلب"],
  ],
  active: [["inspection", "تسجيل الإرجاع"]],
  inspection: [["returned", "تأكيد الفحص وإتاحة القطعة"]],
};

export function RentalRecords() {
  const query = useQuery({
    queryKey: ["admin", ...rentalQueryKey],
    queryFn: listRentals,
  });
  const rentals = query.data ?? [];
  const customers = [...new Set(rentals.map(({ customer }) => customer))];
  return (
    <div className="space-y-4">
      {query.data && (
        <SummaryMetrics
          label="ملخّص الإيجار"
          items={[
            {
              label: "إجمالي الطلبات",
              value: number(rentals.length),
              icon: ClipboardList,
              tone: "primary",
            },
            {
              label: "بانتظار المراجعة",
              value: number(
                rentals.filter((row) => row.status === "pending").length,
              ),
              icon: Clock,
            },
            {
              label: "مستأجرة حالياً",
              value: number(
                rentals.filter((row) => row.status === "active").length,
              ),
              icon: Shirt,
              tone: "success",
            },
          ]}
        />
      )}
      <ServiceRecordList
        query={query}
        title="طلبات الإيجار"
        placeholder="منتج أو مستأجر أو مرجع حوالة"
        search={(row) =>
          [row.productName, row.customer, row.reference].join(" ")
        }
        filters={[
          {
            key: "status",
            label: "الحالة",
            options: Object.entries(rentalStatus),
            value: (row) => row.status,
          },
          {
            key: "customer",
            label: "المستأجر",
            options: customers.map((customer) => [customer, customer]),
            value: (row) => row.customer,
          },
        ]}
        columns={[
          "المنتج",
          "المستأجر",
          "تاريخ الطلب",
          "المبلغ",
          "مرجع شام كاش",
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
            <TableCell>{number(rental.amount)} ل.س</TableCell>
            <TableCell>
              <bdi>{rental.reference}</bdi>
            </TableCell>
            <TableCell>
              <Badge
                variant={rental.status === "active" ? "success" : "secondary"}
              >
                {rentalStatus[rental.status]}
              </Badge>
            </TableCell>
            <TableCell>
              {actions[rental.status] ? <RentalAction rental={rental} /> : "—"}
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
  const client = useQueryClient();
  const assignment = useMutation({
    mutationFn: assignRentalWorker,
    onSuccess: () => {
      setWorkerId("");
      void client.invalidateQueries({ queryKey: ["admin", ...rentalQueryKey] });
      void client.invalidateQueries({
        queryKey: [...rentalQueryKey, "deliveries"],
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
  const mutation = useMutation({
    mutationFn: updateRental,
    onSuccess: async () => {
      setOpen(false);
      await Promise.all([
        client.invalidateQueries({ queryKey: ["admin", ...rentalQueryKey] }),
        client.invalidateQueries({ queryKey: rentalQueryKey }),
        client.invalidateQueries({ queryKey: ["admin", "products"] }),
        client.invalidateQueries({ queryKey: ["admin", "orders"] }),
      ]);
    },
  });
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
          label="تعديل الحالة"
          icon={Pencil}
          aria-label={`تعديل حالة إيجار ${rental.productName}`}
        />
      </DialogTrigger>
      <DialogContent dir={getDashboardDirection()}>
        <DialogHeader>
          <DialogTitle>تعديل حالة الإيجار</DialogTitle>
          <DialogDescription>
            {rental.productName} · <bdi>{rental.reference}</bdi>
          </DialogDescription>
        </DialogHeader>
        <p className="text-label">{rentalStatus[rental.status]}</p>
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
          {actions[rental.status].map(([status, label]) => (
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
