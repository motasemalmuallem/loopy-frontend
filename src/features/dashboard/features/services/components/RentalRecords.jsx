import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, Clock, Pencil, Shirt } from "lucide-react";
import {
  listRentals,
  rentalQueryKey,
  rentalStatus,
  updateRental,
} from "@/features/rental/rental-api";
import { date, number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../dashboard-sections";
import { Badge } from "../../../ui/badge";
import { Button } from "../../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../ui/dialog";
import { RowActionButton } from "../../../ui/row-action-button";
import { SummaryMetrics } from "../../../ui/summary-metrics";
import { TableCell, TableRow } from "../../../ui/table";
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
  const client = useQueryClient();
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
        if (mutation.isPending) return;
        if (next) mutation.reset();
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
              disabled={mutation.isPending}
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
