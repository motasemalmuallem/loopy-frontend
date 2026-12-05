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
import { CalendarDays, Check, Eye, ReceiptText, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardSectionHeading } from "@/features/dashboard/ui/dashboard-section-heading";
import { QueryState } from "@/features/dashboard/components/Records";
import { date, number } from "@/features/dashboard/api/admin-api";
import { exactAmount, formatPoints } from "@/features/wallet/utils/points.js";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  RecordClearFilters,
  RecordListFooter,
  RecordListPanel,
  RecordListTable,
  RecordListToolbar,
  RecordSearch,
} from "../../../ui/record-list";
import { Filter } from "../../../ui/select-filter";
import { TablePagination } from "../../../ui/table-pagination";
import { RowActionsMenu, RowActionItem } from "../../../ui/row-actions-menu";
import {
  useReviewProof,
  useReviewTopup,
  useTopupsForReview,
} from "../hooks/useTopupReview.js";

const statuses = {
  PENDING: ["قيد المراجعة", "warning"],
  APPROVED: ["مقبول", "success"],
  REJECTED: ["مرفوض", "destructive"],
};

function TopupDetails({ row, dir, close, mutation, decision }) {
  const proof = useReviewProof();
  const Content = decision ? DashboardDialogContent : DashboardDetailsSheet;
  const [validation, setValidation] = useState("");
  const [label, tone] = statuses[row.status] ?? [row.status, "secondary"];
  const status = <Badge variant={tone}>{label}</Badge>;
  const transferFields = [
    ["المبلغ المطلوب", formatPoints(row.amountSyp) + " ل.س"],
    ["معرّف المستخدم", row.userId && <bdi dir="ltr">{row.userId}</bdi>],
    ["مرجع التحويل", row.reference && <bdi dir="ltr">{row.reference}</bdi>],
  ];
  const reviewFields = [
    ["تاريخ الطلب", date(row.createdAt)],
    ...(row.reviewedAt ? [["تاريخ المراجعة", date(row.reviewedAt)]] : []),
    ...(row.creditedPoints != null
      ? [["النقاط المضافة", formatPoints(row.creditedPoints)]]
      : []),
    ...(row.rejectionReason ? [["سبب الرفض", row.rejectionReason]] : []),
  ];

  async function downloadProof() {
    try {
      const file = await proof.mutateAsync(row.id);
      if (!file.type.startsWith("image/"))
        throw Error("تعذّر قراءة إشعار التحويل.");
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `transfer-proof.${file.type.split("/")[1].replace("jpeg", "jpg")}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast.error(error.message);
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!decision || mutation.isPending) return;
    const fields = new FormData(event.currentTarget);
    const reason = fields.get("reason")?.trim();
    const amountSyp = fields.get("amountSyp")?.trim();
    const reference = fields.get("reference")?.trim();
    if (decision === "reject" && !reason)
      return setValidation("أدخلي سبب الرفض.");
    if (amountSyp && !exactAmount.test(amountSyp))
      return setValidation("أدخلي المبلغ بصيغة مثل 120.75.");
    setValidation("");
    const input =
      decision === "reject"
        ? { reason }
        : {
            amountSyp: amountSyp || undefined,
            reference: reference || undefined,
          };
    mutation.mutate(
      { id: row.id, userId: row.userId, decision, input },
      {
        onSuccess: () => {
          close();
          toast.success(
            decision === "approve"
              ? "تمت الموافقة على طلب الشحن."
              : "تم رفض طلب الشحن.",
          );
        },
      },
    );
  }

  return (
    <Content
      dir={dir}
      className={decision ? "max-h-dvh overflow-y-auto" : undefined}
      {...(!decision && {
        header: (
          <DashboardOverlayHeader
            title="تفاصيل طلب الشحن"
            icon={Wallet}
            status={status}
            illustration={<DashboardLoopieIllustration />}
          />
        ),
        footer: <DashboardOverlayWave />,
      })}
    >
      {decision && (
        <DialogHeader>
          <DialogTitle>
            {decision === "approve" ? "مراجعة الموافقة" : "رفض طلب الشحن"}
          </DialogTitle>
          <DialogDescription>
            راجعي بيانات التحويل قبل اتخاذ القرار.
          </DialogDescription>
        </DialogHeader>
      )}
      {decision ? (
        <dl className="grid gap-3 rounded-surface border border-border-subtle bg-muted/40 p-4 text-sm sm:grid-cols-2">
          {[
            transferFields[0],
            ["الحالة", status],
            ...transferFields.slice(1),
            ...reviewFields,
          ].map(([title, value]) => (
            <div key={title} className="min-w-0 wrap-anywhere">
              <dt className="text-caption text-muted-foreground">{title}</dt>
              <dd className="mt-1">{value ?? "—"}</dd>
            </div>
          ))}
        </dl>
      ) : (
        [
          ["بيانات التحويل", ReceiptText, transferFields],
          ["متابعة الطلب", CalendarDays, reviewFields],
        ].map(([title, icon, fields]) => (
          <DetailsSection key={title} title={title} icon={icon} tone="pastel">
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
        ))
      )}
      {row.hasProof && (
        <Button
          type="button"
          variant="outline"
          loading={proof.isPending}
          onClick={downloadProof}
        >
          تنزيل إشعار التحويل
        </Button>
      )}
      {decision && row.status === "PENDING" && (
        <form className="space-y-3" onSubmit={submit}>
          {decision === "reject" ? (
            <label className="grid gap-1 text-label">
              سبب الرفض
              <Textarea
                name="reason"
                required
                maxLength={500}
                disabled={mutation.isPending}
              />
            </label>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-label">
                المبلغ المعتمد (اختياري)
                <Input
                  name="amountSyp"
                  dir="ltr"
                  inputMode="decimal"
                  maxLength={49}
                  placeholder={row.amountSyp}
                  disabled={mutation.isPending}
                />
              </label>
              <label className="grid gap-1 text-label">
                مرجع التحويل (اختياري)
                <Input
                  name="reference"
                  maxLength={150}
                  placeholder={row.reference || undefined}
                  disabled={mutation.isPending}
                />
              </label>
            </div>
          )}
          {(validation || mutation.isError) && (
            <p role="alert" className="text-sm text-error">
              {validation || mutation.error.message}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={close}
            >
              رجوع
            </Button>
            <Button
              type="submit"
              variant={decision === "reject" ? "destructive" : "default"}
              loading={mutation.isPending}
            >
              {decision === "reject" ? "تأكيد الرفض" : "تأكيد الموافقة"}
            </Button>
          </DialogFooter>
        </form>
      )}
    </Content>
  );
}

export function TopupReview({ dir }) {
  const [filters, setFilters] = useState({
    q: "",
    status: "",
    page: 1,
    size: 10,
  });
  const [selected, setSelected] = useState(null);
  const query = useTopupsForReview({
    ...filters,
    q: filters.q.trim() || undefined,
    status: filters.status || undefined,
  });
  const mutation = useReviewTopup();
  function update(patch) {
    setFilters((previous) => ({ ...previous, page: 1, ...patch }));
  }
  function close() {
    setSelected(null);
    mutation.reset();
  }

  return (
    <section className="space-y-3">
      <DashboardSectionHeading title="طلبات شحن النقاط" />
      <RecordListPanel>
        <RecordListToolbar>
          <RecordSearch
            value={filters.q}
            maxLength={200}
            placeholder="ابحث عن طلب شحن"
            onChange={(event) => update({ q: event.target.value })}
          />
          <Filter
            compact
            label="الحالة"
            value={filters.status}
            onChange={(status) => update({ status })}
            options={[
              ["all", "الكل"],
              ...Object.entries(statuses).map(([key, [label]]) => [key, label]),
            ]}
          />
          <RecordClearFilters
            disabled={!filters.q && !filters.status}
            onClick={() => update({ q: "", status: "" })}
          />
        </RecordListToolbar>
        {query.isError || !query.data ? (
          <QueryState query={query} />
        ) : (
          <>
            {query.data.rows.length ? (
              <RecordListTable
                aria-label="طلبات شحن النقاط"
                scrollLabel="تمرير طلبات شحن النقاط"
              >
                <TableHeader>
                  <TableRow>
                    {[
                      "مرجع التحويل",
                      "المبلغ",
                      "التاريخ",
                      "الحالة",
                      "الإجراءات",
                    ].map((label) => (
                      <TableHead key={label}>{label}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {query.data.rows.map((row) => {
                    const [label, tone] = statuses[row.status] ?? [
                      row.status,
                      "secondary",
                    ];
                    return (
                      <TableRow key={row.id}>
                        <TableCell className="max-w-56 whitespace-normal wrap-anywhere">
                          <bdi>{row.reference || "—"}</bdi>
                        </TableCell>
                        <TableCell>{formatPoints(row.amountSyp)} ل.س</TableCell>
                        <TableCell>{date(row.createdAt)}</TableCell>
                        <TableCell>
                          <Badge variant={tone}>{label}</Badge>
                        </TableCell>
                        <TableCell>
                          <RowActionsMenu label="إجراءات طلب الشحن">
                            <RowActionItem
                              onSelect={() => setSelected({ row })}
                            >
                              <Eye aria-hidden="true" /> عرض التفاصيل
                            </RowActionItem>
                            {row.status === "PENDING" && (
                              <>
                                <RowActionItem
                                  onSelect={() =>
                                    setSelected({ row, decision: "approve" })
                                  }
                                >
                                  <Check aria-hidden="true" /> مراجعة الموافقة
                                </RowActionItem>
                                <RowActionItem
                                  variant="destructive"
                                  onSelect={() =>
                                    setSelected({ row, decision: "reject" })
                                  }
                                >
                                  <X aria-hidden="true" /> رفض الطلب
                                </RowActionItem>
                              </>
                            )}
                          </RowActionsMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </RecordListTable>
            ) : (
              <EmptyState title="لا توجد طلبات شحن مطابقة" />
            )}
            <RecordListFooter>
              <TablePagination
                data={query.data}
                format={number}
                onPageChange={(page) => update({ page })}
                onSizeChange={(size) => update({ size: Number(size) })}
              />
            </RecordListFooter>
          </>
        )}
      </RecordListPanel>
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) close();
        }}
      >
        {selected && (
          <TopupDetails
            row={selected.row}
            decision={selected.decision}
            dir={dir}
            close={close}
            mutation={mutation}
          />
        )}
      </Dialog>
    </section>
  );
}
