import { useState } from "react";
import { toast } from "sonner";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Pagination } from "@/shared/components/ui/pagination";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/shared/components/ui/tabs";
import { useWalletActivity } from "../hooks/useWallet.js";
import { formatPoints } from "../utils/points.js";

const labels = {
  sale_receipt: "مكافأة بيع",
  sell_reward: "مكافأة بيع",
  trade_in: "مكافأة بيع",
  purchase: "شراء",
  market_order: "شراء",
  rental: "إيجار",
  rental_to_purchase: "تحويل إيجار إلى شراء",
  top_up: "شحن نقاط",
  topup: "شحن نقاط",
};
const statuses = {
  PENDING: "قيد المراجعة",
  APPROVED: "مقبول",
  REJECTED: "مرفوض",
};
const dateFormat = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeZone: "Asia/Damascus",
});

function Rows({ query, page, setPage, empty, children }) {
  if (query.isPending) return <LoadingIndicator label="جارٍ تحميل البيانات…" />;
  if (query.isError) {
    return (
      <div role="alert" className="grid justify-items-start gap-2">
        <p>تعذّر تحميل البيانات.</p>
        <Button type="button" variant="outline" onClick={() => query.refetch()}>
          إعادة المحاولة
        </Button>
      </div>
    );
  }
  const rows = query.data.rows;
  return (
    <>
      {rows.length ? (
        <ul className="divide-y divide-border">{rows.map(children)}</ul>
      ) : (
        <p className="py-6 text-center text-muted-foreground">{empty}</p>
      )}
      {query.data.pages > 1 && (
        <Pagination
          page={page}
          pageCount={query.data.pages}
          onPageChange={setPage}
        />
      )}
    </>
  );
}

export function WalletActivity({ userId }) {
  const [tab, setTab] = useState("transactions");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [q, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const { transactions, topups, proof } = useWalletActivity(
    userId,
    tab === "transactions" ? { page, size: 20, ...(q && { q }) } : null,
    tab === "topups"
      ? { page, size: 20, ...(q && { q }), ...(status && { status }) }
      : null,
  );

  async function downloadProof(id) {
    try {
      const file = await proof.mutateAsync(id);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `proof-${id}.${file.type.split("/")[1]?.replace("jpeg", "jpg") || "img"}`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("تعذّر تحميل صورة التحويل.");
    }
  }

  return (
    <Tabs
      dir="rtl"
      value={tab}
      onValueChange={(next) => {
        setTab(next);
        setPage(1);
        setSearch("");
        setQuery("");
        setStatus("");
      }}
    >
      <TabsList className="grid w-full grid-cols-2" aria-label="المحفظة">
        <TabsTrigger value="transactions">حركة النقاط</TabsTrigger>
        <TabsTrigger value="topups">طلبات الشحن</TabsTrigger>
      </TabsList>
      <form
        className="my-3 flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(search.trim());
          setPage(1);
        }}
      >
        <Input
          className="min-w-0 flex-1"
          type="search"
          maxLength={200}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="البحث في المحفظة"
          placeholder="ابحث بالمرجع"
        />
        <Button type="submit" variant="outline">
          بحث
        </Button>
        {tab === "topups" && (
          <select
            aria-label="حالة طلب الشحن"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="min-h-11 rounded-xl border border-border bg-background px-3 text-sm"
          >
            <option value="">كل الحالات</option>
            {Object.entries(statuses).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </form>
      <TabsContent value="transactions">
        <Rows
          query={transactions}
          page={page}
          setPage={setPage}
          empty="ما في حركات نقاط مطابقة."
        >
          {(entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3"
            >
              <div className="min-w-0">
                <p className="font-bold">
                  {labels[entry.kind.toLowerCase()] ?? entry.kind}
                </p>
                <p className="text-sm wrap-anywhere text-muted-foreground">
                  {dateFormat.format(new Date(entry.createdAt))}{" "}
                  {entry.referenceId && (
                    <>
                      · <bdi>{entry.referenceId}</bdi>
                    </>
                  )}
                </p>
              </div>
              <strong
                className={
                  entry.deltaPoints.startsWith("-")
                    ? "text-primary"
                    : "text-success"
                }
              >
                <bdi>
                  {entry.deltaPoints.startsWith("-") ? "" : "+"}
                  {formatPoints(entry.deltaPoints)}
                </bdi>{" "}
                نقطة
              </strong>
            </li>
          )}
        </Rows>
      </TabsContent>
      <TabsContent value="topups">
        <Rows
          query={topups}
          page={page}
          setPage={setPage}
          empty="ما في طلبات شحن مطابقة."
        >
          {(entry) => (
            <li key={entry.id} className="grid gap-2 py-3">
              <div className="flex flex-wrap justify-between gap-2">
                <strong>
                  <bdi>{formatPoints(entry.amountSyp)}</bdi> ل.س
                </strong>
                <span>{statuses[entry.status] ?? entry.status}</span>
              </div>
              <p className="text-sm wrap-anywhere text-muted-foreground">
                {dateFormat.format(new Date(entry.createdAt))}{" "}
                {entry.reference && (
                  <>
                    · <bdi>{entry.reference}</bdi>
                  </>
                )}
              </p>
              {entry.creditedPoints != null && (
                <p className="text-sm text-success">
                  تمت إضافة <bdi>{formatPoints(entry.creditedPoints)}</bdi>{" "}
                  نقطة.
                </p>
              )}
              {entry.rejectionReason && (
                <p className="text-sm wrap-anywhere text-error">
                  {entry.rejectionReason}
                </p>
              )}
              {entry.hasProof && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="justify-self-start"
                  disabled={proof.isPending}
                  onClick={() => downloadProof(entry.id)}
                >
                  تنزيل صورة التحويل
                </Button>
              )}
            </li>
          )}
        </Rows>
      </TabsContent>
    </Tabs>
  );
}
