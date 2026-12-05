import {
  DashboardLoopieIllustration,
  DashboardOverlayHeader,
  DashboardOverlayWave,
} from "@/features/dashboard/ui/dashboard-overlay";
import {
  DetailsSection,
  DetailsField,
} from "@/features/dashboard/ui/details-section";
import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import {
  RowActionsMenu,
  RowActionItem,
} from "@/features/dashboard/ui/row-actions-menu";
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
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  ClipboardList,
  Clock,
  Coins,
  Eye,
  MapPin,
  Pencil,
  Shirt,
  Truck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  assignRentalWorker,
  rentalStatus,
} from "@/features/rental/api/rental-api";
import { listDeliveryWorkers } from "../api/orders-api.js";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import { date, number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Badge } from "../../../../../shared/components/ui/badge";
import { Button } from "../../../../../shared/components/ui/button";
import { Dialog } from "../../../../../shared/components/ui/dialog";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import { TableCell, TableRow } from "../../../../../shared/components/ui/table";
import { DashboardRecordList } from "@/features/dashboard/ui/dashboard-record-list";
import { DeliveryAssignmentForm } from "../../delivery-worker/components/DeliveryAssignmentForm.jsx";
import { useCompletedRentalReturn } from "../../delivery-worker/hooks/useAdminDelivery.js";

const actions = {
  pending: [
    ["active", "تأكيد الإيجار"],
    ["rejected", "رفض الطلب"],
  ],
  active: [["inspection", "تسجيل الإرجاع"]],
  inspection: [["returned", "تأكيد الفحص وإتاحة القطعة"]],
};
const statusLabels = isMockMode ? rentalStatus : adminRentalStatuses;
const rentalStatusGroups = [
  [
    "التجهيز والتسليم",
    isMockMode
      ? ["pending", "active"]
      : [
          "PENDING",
          "CONFIRMED",
          "PROCESSING",
          "READY_FOR_PICKUP",
          "PENDING_DELIVERY",
          "OUT_FOR_DELIVERY",
          "PICKED_UP",
        ],
  ],
  [
    "الإرجاع والإغلاق",
    isMockMode
      ? ["inspection", "returned", "rejected"]
      : ["RETURN_IN_PROGRESS", "INSPECTION", "RETURNED", "PURCHASED"],
  ],
].map(([title, statuses]) => [
  title,
  statuses.map((status) => [status, statusLabels[status]]),
]);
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
      <DashboardRecordList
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
            groups: rentalStatusGroups,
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
              <RentalAction rental={rental} />
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}

function RentalRecordSummary({ record, isAddressDelivery, showEmptyDates }) {
  const metrics = [
    ["المستأجر", record.customer, UserRound],
    ["المبلغ", `${points.format(record.amount)} نقطة`, Coins],
    [
      "المدة",
      record.months == null ? "—" : `${number(record.months)} شهر`,
      CalendarDays,
    ],
  ];
  const dates = [
    ["موعد الإرجاع", record.dueAt],
    ["تاريخ الاستلام", record.pickedUpAt],
    ["تاريخ الإرجاع", record.returnedAt],
  ].filter(([, value]) => showEmptyDates || value);

  return (
    <div className="grid gap-3">
      <DetailsSection title="معلومات الطلب" icon={ClipboardList}>
        <dl className="grid grid-cols-3 py-1">
          {metrics.map(([label, value, Icon]) => (
            <DetailsField
              key={label}
              label={label}
              value={value}
              icon={Icon}
              className="px-1 text-center text-primary not-first:border-s not-first:border-border-subtle"
            />
          ))}
        </dl>
      </DetailsSection>
      <DetailsSection
        title={isAddressDelivery ? "معلومات التوصيل" : "معلومات الاستلام"}
        icon={MapPin}
        tone="pastel"
      >
        <dl className="rounded-xl bg-card px-3 py-2">
          <DetailsField
            inline
            label={isAddressDelivery ? "عنوان التوصيل" : "نقطة الاستلام"}
            value={record.pickupAddressSnapshot}
          />
        </dl>
      </DetailsSection>
      {dates.length > 0 && (
        <DetailsSection
          title="مواعيد الإيجار"
          icon={CalendarDays}
          tone="pastel"
        >
          <dl className="divide-y divide-border-subtle rounded-xl bg-card px-3">
            {dates.map(([label, value]) => (
              <DetailsField
                key={label}
                inline
                label={label}
                value={value && date(value)}
                icon={CalendarDays}
                className="py-2"
              />
            ))}
          </dl>
        </DetailsSection>
      )}
    </div>
  );
}

function RentalAction({ rental }) {
  const [mode, setMode] = useState(null);
  const menuTrigger = useRef(null);
  const open = Boolean(mode);
  const isDetails = mode === "details";
  const Content = isDetails ? DashboardDetailsSheet : DashboardActionDialog;
  const [workerId, setWorkerId] = useState("");
  const details = useAdminRental(open && !isMockMode ? rental.id : null);
  const record = details.data ?? rental;
  const isAddressDelivery =
    record.pickupLocationId === null &&
    Boolean(record.pickupAddressSnapshot?.trim());
  const canAssignDelivery =
    record.status === "PENDING_DELIVERY" ||
    (record.status === "READY_FOR_PICKUP" && isAddressDelivery);
  const canAssignReturn =
    record.status === "RETURN_IN_PROGRESS" ||
    (record.status === "PICKED_UP" && isAddressDelivery);
  const next = nextRentalAction[record.status];
  const needsReturnConfirmation =
    !isMockMode && canAssignReturn && next?.[0] === "INSPECTION";
  const completedReturn = useCompletedRentalReturn(
    record.id,
    mode === "workflow" && Boolean(details.data) && needsReturnConfirmation,
  );
  const inspectionBlocked =
    needsReturnConfirmation && completedReturn.data !== true;
  const refreshRental = details.refetch;
  useEffect(() => {
    if (
      mode === "workflow" &&
      needsReturnConfirmation &&
      completedReturn.data === true
    )
      void refreshRental();
  }, [mode, needsReturnConfirmation, completedReturn.data, refreshRental]);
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
    enabled:
      mode === "workflow" &&
      rental.status === "active" &&
      Boolean(rental.address),
  });
  useEffect(() => {
    if (workers.isError) {
      toast.error(workers.error.message, {
        id: "admin-delivery-workers-query-error",
      });
    }
  }, [workers.error, workers.isError]);
  const mutation = useUpdateRental(() => setMode(null));
  const hasWorkflow = isMockMode
    ? Boolean(
        actions[rental.status] ||
        (rental.status === "active" && rental.address),
      )
    : Boolean(next || canAssignDelivery || canAssignReturn);

  function openMode(nextMode) {
    mutation.reset();
    assignment.reset();
    setWorkerId("");
    setMode(nextMode);
  }

  const status = statusLabels[record.status] ?? record.status;
  const illustration = <DashboardLoopieIllustration />;
  const statusBadge = (
    <Badge
      variant={canAssignDelivery || canAssignReturn ? "warning" : "outline"}
    >
      {(canAssignDelivery || canAssignReturn) && <Truck aria-hidden="true" />}
      {status}
    </Badge>
  );
  const footer =
    availableActions?.length > 0
      ? availableActions.map(([nextStatus, label]) => (
          <Button
            key={nextStatus}
            type="button"
            variant={nextStatus === "rejected" ? "outline" : "default"}
            disabled={
              mutation.isPending ||
              assignment.isPending ||
              (nextStatus === "INSPECTION" && inspectionBlocked)
            }
            loading={
              mutation.isPending && mutation.variables?.status === nextStatus
            }
            onClick={() => {
              if (nextStatus === "INSPECTION" && inspectionBlocked) return;
              mutation.mutate({ id: rental.id, status: nextStatus });
            }}
          >
            {label}
          </Button>
        ))
      : undefined;

  return (
    <>
      <RowActionsMenu
        label={`إجراءات إيجار ${rental.productName}`}
        triggerRef={menuTrigger}
        onCloseAutoFocus={(event) => {
          if (open) event.preventDefault();
        }}
      >
        <RowActionItem onSelect={() => openMode("details")}>
          <Eye aria-hidden="true" /> عرض التفاصيل
        </RowActionItem>
        {hasWorkflow && (
          <RowActionItem onSelect={() => openMode("workflow")}>
            <Pencil aria-hidden="true" /> إدارة حالة الإيجار والتوصيل
          </RowActionItem>
        )}
      </RowActionsMenu>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next && !mutation.isPending && !assignment.isPending)
            setMode(null);
        }}
      >
        <Content
          dir={getDashboardDirection()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            menuTrigger.current?.focus();
          }}
          {...(isDetails
            ? {
                header: (
                  <DashboardOverlayHeader
                    title="تفاصيل الإيجار"
                    description={record.productName}
                    icon={Shirt}
                    status={statusBadge}
                    illustration={illustration}
                  />
                ),
                footer: <DashboardOverlayWave />,
              }
            : {
                title: "إدارة الإيجار",
                description: record.productName,
                icon: Shirt,
                illustration,
                status: statusBadge,
                footer,
                closeDisabled: mutation.isPending || assignment.isPending,
              })}
        >
          {!isMockMode && (
            <RentalRecordSummary
              record={record}
              isAddressDelivery={isAddressDelivery}
              showEmptyDates={isDetails}
            />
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
          {!isDetails &&
            !isMockMode &&
            details.data &&
            ["CONFIRMED", "PROCESSING"].includes(record.status) && (
              <p className="rounded-xl bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
                {isAddressDelivery
                  ? "أكمل تجهيز الطلب حتى يظهر خيار تعيين عامل التوصيل."
                  : "أكمل تجهيز الطلب قبل تأكيد استلامه من النقطة."}
              </p>
            )}
          {!isDetails && !isMockMode && details.data && canAssignDelivery && (
            <DeliveryAssignmentForm
              id={record.id}
              kind="rental_delivery"
              label="عامل توصيل الإيجار"
              className="rounded-xl border border-primary/15 bg-loopie-soft-blue p-4"
              withCancel
            />
          )}
          {!isDetails &&
            !isMockMode &&
            details.data &&
            record.status === "PICKED_UP" && (
              <p className="rounded-xl bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
                {canAssignReturn
                  ? "لما يحين وقت الإرجاع، عيّن عاملاً لاستلام القطعة من المستأجر. ابدأ الفحص بعد وصولها للمخزون."
                  : "ابدأ الفحص بعد استلام القطعة المرتجعة بالمخزون."}
              </p>
            )}
          {!isDetails &&
            !isMockMode &&
            details.data &&
            canAssignReturn &&
            completedReturn.data !== true && (
              <DeliveryAssignmentForm
                id={record.id}
                kind="rental_return"
                label="عامل استلام مرتجع الإيجار"
                className="rounded-xl border border-primary/15 bg-loopie-soft-blue p-4"
                withCancel
              />
            )}
          {!isDetails &&
            details.data &&
            inspectionBlocked &&
            (completedReturn.isError ? (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-2 text-sm text-error"
              >
                <span>تعذّر التحقق من وصول المرتجع.</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => completedReturn.refetch()}
                >
                  إعادة المحاولة
                </Button>
              </div>
            ) : (
              <p role="status" className="text-sm text-muted-foreground">
                زر الفحص بيتفعّل لما عامل التوصيل يسجّل إكمال مهمة استلام المرتجع.
              </p>
            ))}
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
                  loading="lazy"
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
          {!isDetails && rental.status === "active" && rental.address && (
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
        </Content>
      </Dialog>
    </>
  );
}
