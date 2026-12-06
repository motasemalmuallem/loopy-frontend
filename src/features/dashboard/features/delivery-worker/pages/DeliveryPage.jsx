import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle,
  ClipboardList,
  Clock,
  Eye,
  PackageCheck,
  Play,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/store/authStore";
import { isMockMode } from "@/lib/api/apiConfig.js";
import LiveDeliveryPage from "../components/LiveDeliveryPage.jsx";
import { useSession } from "@/features/auth/store/demoSession";
import { ContentPanel } from "../../../../../shared/components/ui/content-panel";
import { PageFrame } from "../../../../../shared/components/ui/page-frame";
import { PageHeader } from "../../../../../shared/components/ui/page-header";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import { Badge } from "../../../../../shared/components/ui/badge";
import { Button } from "../../../../../shared/components/ui/button";
import { EmptyState } from "../../../../../shared/components/ui/empty-state";
import { Filter } from "../../../ui/select-filter";
import {
  RecordListPanel,
  RecordListTable,
  RecordListToolbar,
  RecordClearFilters,
} from "../../../ui/record-list";
import { RowActionButton } from "../../../ui/row-action-button";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../../shared/components/ui/table";
import { ProductDetails } from "../../products/components/ProductDialogs";
import { productText } from "../../products/constants/product-copy";
import {
  confirmSaleReceipt,
  listDeliveryTasks,
  saleDeliveryLabels,
  startDeliveryTask,
} from "@/features/dashboard/features/orders/api/orders-api";
import {
  SaleReviewDialog,
  SaleWorkflowDetails,
} from "@/features/dashboard/features/orders/components/SaleReviewDialog";
import { formatNumber } from "@/shared/utils/formatNumber.js";

const statuses = {
  pending: ["قيد الانتظار", Clock, "warning"],
  in_progress: ["قيد التنفيذ", ClipboardList, "secondary"],
  completed: ["مكتملة", CheckCircle, "success"],
};
const options = (values) => [["all", "الكل"], ...Object.entries(values)];
import {
  listAssignedRentalDeliveries,
  rentalQueryKey,
} from "@/features/rental/api/rental-api";

export default function DeliveryPage() {
  const accountId = useAuthStore((state) => state.user?.id);
  return isMockMode ? (
    <MockDeliveryPage />
  ) : (
    <LiveDeliveryPage accountId={accountId} />
  );
}

function MockDeliveryPage() {
  const legacyAccount = useSession((state) => state.account);
  const account = useAuthStore((state) => state.user) ?? legacyAccount;
  const token = useAuthStore((state) => state.accessToken);
  const available =
    (isMockMode || !token) && account?.role === "delivery_worker";
  const client = useQueryClient();
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [detailsId, setDetailsId] = useState(null);
  const [receiptId, setReceiptId] = useState(null);
  const queryKey = ["delivery-tasks", account?.id];
  const query = useQuery({
    queryKey,
    enabled: available,
    queryFn: listDeliveryTasks,
  });
  const rentalDeliveries = useQuery({
    queryKey: [...rentalQueryKey, "deliveries", account?.id],
    enabled: available,
    queryFn: listAssignedRentalDeliveries,
  });
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ["delivery-tasks"] }),
      client.invalidateQueries({ queryKey: ["admin"] }),
      client.invalidateQueries({ queryKey: ["sale-requests"] }),
      client.invalidateQueries({ queryKey: ["wallet"] }),
      client.invalidateQueries({ queryKey: ["product-rentals"] }),
    ]);
  const start = useMutation({
    mutationFn: startDeliveryTask,
    onSuccess: refresh,
    onError: (error) => toast.error(error.message),
  });
  const confirm = useMutation({
    mutationFn: ({ id, input }) => confirmSaleReceipt(id, input),
    onSuccess: async () => {
      await refresh();
      setReceiptId(null);
      toast.success("تم تأكيد الاستلام والتقييم.");
    },
    onError: (error) => toast.error(error.message),
  });
  const tasks = query.data ?? [];
  const filtered = tasks.filter(
    (task) =>
      (!status || task.taskStatus === status) &&
      (!method || task.delivery?.method === method),
  );
  const details = tasks.find(({ id }) => id === detailsId);
  const receipt = tasks.find(({ id }) => id === receiptId);

  return (
    <PageFrame>
      <PageHeader divided icon={PackageCheck} title="مهام التوصيل" />
      <ContentPanel>
        {!available ? (
          <EmptyState title="خدمة مهام التوصيل غير متاحة لهذا الحساب حالياً" />
        ) : query.isPending ? (
          <LoadingIndicator layout="page" label="جارٍ تحميل المهام…" />
        ) : query.isError ? (
          <EmptyState
            role="alert"
            title="تعذّر تحميل المهام"
            action={
              <Button onClick={() => query.refetch()}>إعادة المحاولة</Button>
            }
          />
        ) : (
          <>
            <SummaryMetrics
              label="حالات المهام"
              items={Object.entries(statuses).map(([key, [label, icon]]) => ({
                label,
                icon,
                value: formatNumber(
                  tasks.filter(({ taskStatus }) => taskStatus === key).length,
                ),
              }))}
            />
            <h2 className="text-heading-sm">المهام المسندة</h2>
            {rentalDeliveries.data?.length > 0 && (
              <section
                className="grid gap-2 rounded-xl border p-4"
                aria-label="توصيل الإيجارات"
              >
                <h3 className="font-bold">توصيل الإيجارات</h3>
                {rentalDeliveries.data.map((rental) => (
                  <div key={rental.id} className="rounded-lg bg-muted p-3">
                    <p className="font-bold">{rental.productName}</p>
                    <p>
                      {rental.customer} · {rental.address} ·{" "}
                      <bdi>{rental.phone}</bdi>
                    </p>
                    {rental.items.map((item) => (
                      <p key={item.productId}>
                        {item.name} · <bdi>{item.startDate}</bdi>
                      </p>
                    ))}
                  </div>
                ))}
              </section>
            )}
            <RecordListPanel>
              <RecordListToolbar>
                <Filter
                  compact
                  label="الحالة"
                  value={status}
                  onChange={setStatus}
                  options={options(
                    Object.fromEntries(
                      Object.entries(statuses).map(([key, [label]]) => [
                        key,
                        label,
                      ]),
                    ),
                  )}
                />
                <Filter
                  compact
                  label="طريقة التسليم"
                  value={method}
                  onChange={setMethod}
                  options={options(saleDeliveryLabels)}
                />
                <RecordClearFilters
                  disabled={!status && !method}
                  onClick={() => {
                    setStatus("");
                    setMethod("");
                  }}
                />
              </RecordListToolbar>
              {!filtered.length ? (
                <EmptyState title="لا توجد مهام مطابقة" />
              ) : (
                <RecordListTable
                  aria-label="المهام المسندة"
                  scrollLabel="تمرير المهام"
                >
                  <TableHeader>
                    <TableRow>
                      {["المنتج", "طريقة التسليم", "الحالة", "الإجراءات"].map(
                        (label) => (
                          <TableHead key={label}>{label}</TableHead>
                        ),
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((task) => (
                      <TableRow key={task.id}>
                        <TableCell>{task.name}</TableCell>
                        <TableCell>
                          {saleDeliveryLabels[task.delivery?.method]}
                        </TableCell>
                        <TableCell>
                          <Badge variant={statuses[task.taskStatus][2]}>
                            {statuses[task.taskStatus][0]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-center gap-2">
                            <RowActionButton
                              label={"عرض تفاصيل " + task.name}
                              icon={Eye}
                              onClick={() => setDetailsId(task.id)}
                            />
                            {task.taskStatus === "pending" && (
                              <RowActionButton
                                label={"بدء مهمة " + task.name}
                                icon={Play}
                                disabled={start.isPending}
                                onClick={() => start.mutate(task.id)}
                              />
                            )}
                            {task.taskStatus === "in_progress" && (
                              <RowActionButton
                                label={"تأكيد استلام " + task.name}
                                icon={PackageCheck}
                                onClick={() => setReceiptId(task.id)}
                              />
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </RecordListTable>
              )}
            </RecordListPanel>
          </>
        )}
      </ContentPanel>
      {details && (
        <ProductDetails
          product={details}
          t={productText}
          description="تفاصيل المهمة"
          onClose={() => setDetailsId(null)}
        >
          <SaleWorkflowDetails listing={details} />
        </ProductDetails>
      )}
      {receipt && (
        <SaleReviewDialog
          key={receipt.id}
          action="receipt"
          listing={receipt}
          pending={confirm.isPending}
          onClose={() => setReceiptId(null)}
          onSave={(input) => confirm.mutate({ id: receipt.id, input })}
        />
      )}
    </PageFrame>
  );
}
