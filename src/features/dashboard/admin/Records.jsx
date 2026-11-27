import { getDashboardDirection } from "../dashboard-sections";
import { useState } from "react";
import { Eye, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import {
  keepPreviousData,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";
import { ContentPanel } from "../ui/content-panel";
import {
  RecordListPanel,
  RecordListToolbar,
  RecordSearch,
  RecordClearFilters,
  RecordListTable,
  RecordListFooter,
} from "../ui/record-list";
import { Input } from "../ui/input";
import { Pagination } from "../ui/pagination";
import { TablePagination } from "../ui/table-pagination";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "../ui/table";
import { Skeleton } from "../ui/skeleton";
import { EmptyState } from "../ui/empty-state";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogTrigger,
} from "../ui/dialog";
import { ConfirmationDialog } from "../ui/confirmation-dialog";
import { UserActions } from "../features/users/UserActions";
import { UserDetails } from "../features/users/UserDetails";
import { UsersSummary } from "../features/users/UsersSummary";
import { Filter } from "../ui/select-filter";
export { Filter };
import {
  actionLabels,
  listRecords,
  number,
  perform,
  serviceTabs,
} from "./admin-api";
const images = import.meta.glob("/src/assets/images/admin/*.webp", {
  eager: true,
  import: "default",
});
export function QueryState({ query }) {
  if (query.isError)
    return (
      <EmptyState
        role="alert"
        title="تعذّر تحميل البيانات"
        action={<Button onClick={() => query.refetch()}>إعادة المحاولة</Button>}
      />
    );
  return (
    <div role="status" className="space-y-2">
      جارٍ التحميل…
      <Skeleton className="h-20" />
    </div>
  );
}
function RecordDetail({ row, tab }) {
  const [value, setValue] = useState(""),
    client = useQueryClient();
  const mutation = useMutation({
    mutationFn: perform,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["admin"] });
      toast.success("تم تحديث السجل التجريبي");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          icon={Eye}
          aria-label={"عرض تفاصيل " + row.id}
        >
          عرض
        </Button>
      </DialogTrigger>
      <DialogContent dir={getDashboardDirection()}>
        <DialogHeader>
          <DialogTitle>تفاصيل السجل</DialogTitle>
          <DialogDescription>
            <bdi>{row.id}</bdi>
          </DialogDescription>
        </DialogHeader>
        {row.image && (
          <img
            src={images["/src/assets/images/admin/" + row.image + ".webp"]}
            className="mb-4 size-24 rounded-md object-cover"
            alt={row.fields["المنتج"]}
          />
        )}
        <dl className="grid grid-cols-2 gap-3">
          {Object.entries(row.fields).map(([k, v]) => (
            <div key={k}>
              <dt className="text-caption text-muted-foreground">{k}</dt>
              <dd>
                <bdi>{v}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        {row.detail?.length > 0 && (
          <ul className="mt-4 space-y-2 border-t pt-3">
            {row.detail.map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>
        )}
        {row.links?.map((link) => (
          <Button asChild key={link.to} variant="link">
            <Link to={link.to}>{link.label}</Link>
          </Button>
        ))}
        {row.link && (
          <Button asChild variant="link">
            <Link to={row.link}>فتح السجل المرتبط</Link>
          </Button>
        )}
        {row.actions?.length > 0 && (
          <div className="mt-5 space-y-2 border-t pt-3">
            {row.actions.includes("accept") && (
              <label>
                قيمة الفحص بالنقاط
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </label>
            )}
            {row.actions.includes("care") && (
              <label>
                طريقة العناية
                <Input
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </label>
            )}
            {row.actions.map((action) => (
              <ConfirmationDialog
                key={action}
                dir={getDashboardDirection()}
                variant="default"
                title={actionLabels[action]}
                description="تأكيد تنفيذ العملية على هذا السجل التجريبي؟"
                trigger={
                  <Button
                    disabled={
                      mutation.isPending ||
                      (action === "accept" &&
                        !(Number.isSafeInteger(+value) && +value > 0)) ||
                      (action === "care" && !value.trim())
                    }
                  >
                    {actionLabels[action]}
                  </Button>
                }
                onConfirm={() =>
                  mutation.mutate({ id: row.id, tab, action, value })
                }
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
const statusStyles = {
  مؤكّد: "success",
  "تم التسليم": "success",
  مقبول: "success",
  مكتمل: "success",
  متاح: "success",
  "قيد التجهيز": "warning",
  "قيد المراجعة": "warning",
  "بانتظار العناية": "warning",
  "بحاجة لإصلاح": "destructive",
  مرفوض: "destructive",
};
export function RecordTable({ rows, tab, userActions = false }) {
  if (!rows.length) return <EmptyState title="لا توجد سجلات مطابقة" />;
  const columns = Object.keys(rows[0].fields);
  const ListTable = userActions ? RecordListTable : Table;
  return (
    <ListTable
      scrollLabel={userActions ? "تمرير جدول المستخدمين" : "تمرير السجلات"}
      aria-label={userActions ? "المستخدمون" : "السجلات"}
    >
      <TableHeader>
        <TableRow>
          {["المرجع", ...columns, userActions ? "الإجراءات" : "التفاصيل"].map(
            (c) => (
              <TableHead
                key={c}
                className={userActions ? "text-center" : "text-start"}
              >
                {c}
              </TableHead>
            ),
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <bdi
                className={
                  userActions ? "text-caption text-muted-foreground" : undefined
                }
              >
                {row.id}
              </bdi>
            </TableCell>
            {columns.map((c, i) => (
              <TableCell
                key={c}
                className={
                  userActions && c === "الاسم" ? "font-semibold" : undefined
                }
              >
                {row.image && i === 0 && (
                  <img
                    alt=""
                    className="me-2 inline size-10 rounded-md object-cover"
                    src={
                      images["/src/assets/images/admin/" + row.image + ".webp"]
                    }
                  />
                )}
                {c === "الحالة" || c === "الدور" ? (
                  <Badge
                    variant={statusStyles[row.fields[c]] ?? "secondary"}
                    className={
                      userActions && c === "الدور"
                        ? row.fields[c] === "مسؤول"
                          ? "border-primary/20 bg-primary/10 text-primary"
                          : "border-success/20 bg-success/10 text-success"
                        : undefined
                    }
                  >
                    {row.fields[c]}
                  </Badge>
                ) : (
                  <bdi>{row.fields[c]}</bdi>
                )}
              </TableCell>
            ))}
            <TableCell>
              <div
                className={
                  userActions
                    ? "flex items-center justify-center gap-0.5"
                    : "flex items-center gap-1"
                }
              >
                {row.link && !row.detail ? (
                  <Button asChild variant="link">
                    <Link to={row.link}>فتح</Link>
                  </Button>
                ) : userActions ? (
                  <UserDetails row={row} />
                ) : (
                  <RecordDetail row={row} tab={tab} />
                )}
                {userActions && <UserActions row={row} />}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </ListTable>
  );
}
function DefaultRecordsPanel({ children }) {
  return (
    <Card>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

function DefaultRecordsToolbar({ children }) {
  return <div className="flex flex-wrap items-end gap-3">{children}</div>;
}

export function Records({ section }) {
  const isUsers = section === "users";
  const [params, setParams] = useSearchParams();
  const tab = Object.hasOwn(serviceTabs, params.get("tab"))
    ? params.get("tab")
    : "boxes";
  const query = useQuery({
    queryKey: ["admin", section, params.toString()],
    queryFn: () => listRecords(section, params),
    placeholderData: section === "users" ? keepPreviousData : undefined,
  });
  function update(key, value) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  }
  const Panel = isUsers ? RecordListPanel : DefaultRecordsPanel;
  const Toolbar = isUsers ? RecordListToolbar : DefaultRecordsToolbar;
  const results = (
    <Panel>
      <Toolbar layout={isUsers ? "two-filters" : undefined}>
        {isUsers ? (
          <RecordSearch
            layout="two-filters"
            value={params.get("q") ?? ""}
            placeholder="اسم أو معرّف أو رقم هاتف"
            onChange={(e) => update("q", e.target.value)}
          />
        ) : (
          <label className="grid min-w-0 grow basis-48 gap-1 text-label">
            بحث
            <Input
              type="search"
              icon={Search}
              value={params.get("q") ?? ""}
              placeholder="اسم أو مرجع"
              onChange={(e) => update("q", e.target.value)}
            />
          </label>
        )}
        {params.get("attention") === "1" && (
          <Button variant="outline" onClick={() => update("attention", "")}>
            عرض جميع الحالات
          </Button>
        )}
        {query.data?.hasDates &&
          ["from", "to"].map((k) => (
            <label key={k} className="grid gap-1 text-label">
              {k === "from" ? "من تاريخ" : "إلى تاريخ"}
              <Input
                type="date"
                value={params.get(k) ?? ""}
                min={k === "to" ? (params.get("from") ?? undefined) : undefined}
                max={k === "from" ? (params.get("to") ?? undefined) : undefined}
                onChange={(e) => update(k, e.target.value)}
              />
            </label>
          ))}
        {section === "orders" && (
          <Filter
            label="الفترة"
            value={params.get("days") || "30"}
            options={[
              ["7", "آخر أسبوع"],
              ["30", "آخر شهر"],
              ["90", "آخر ثلاثة أشهر"],
            ]}
            onChange={(v) => update("days", v)}
          />
        )}
        {Object.entries(query.data?.filters ?? {}).map(([k, values]) => (
          <Filter
            key={k}
            compact={isUsers}
            label={k}
            value={params.get(k)}
            onChange={(v) => update(k, v)}
            options={[["all", "الكل"], ...values.map((v) => [v, v])]}
          />
        ))}
        {isUsers && (
          <RecordClearFilters
            layout="two-filters"
            disabled={
              !["q", "الدور", "ملف بائع"].some((key) => params.has(key))
            }
            onClick={() =>
              setParams(params.has("size") ? { size: params.get("size") } : {})
            }
          />
        )}
      </Toolbar>
      {query.data ? (
        <>
          <RecordTable
            rows={query.data.rows}
            tab={tab}
            userActions={section === "users"}
          />
          {isUsers ? (
            <RecordListFooter>
              <TablePagination
                data={query.data}
                format={number}
                onPageChange={(page) => update("page", String(page))}
                onSizeChange={(size) => update("size", String(size))}
              />
            </RecordListFooter>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-caption">
                {number(query.data.total)} سجل
              </span>
              <Pagination
                page={query.data.page}
                pageCount={query.data.pages}
                onPageChange={(page) => update("page", String(page))}
              />
            </div>
          )}
        </>
      ) : (
        <QueryState query={query} />
      )}
    </Panel>
  );
  const services = section === "services";
  if (isUsers) {
    return (
      <ContentPanel animated>
        {query.data?.userSummary && (
          <UsersSummary summary={query.data.userSummary} />
        )}
        {results}
      </ContentPanel>
    );
  }
  if (!services && section !== "notifications") return results;
  const active = services
    ? tab
    : params.get("view") === "pending"
      ? "pending"
      : "all";
  const choices = services
    ? serviceTabs
    : { all: "الكل", pending: "بحاجة إلى إجراء" };
  return (
    <Tabs
      dir={getDashboardDirection()}
      value={active}
      onValueChange={(v) =>
        services ? setParams({ tab: v }) : update("view", v)
      }
    >
      <TabsList
        className="h-auto! max-w-full flex-wrap"
        aria-label={services ? "أنواع الخدمات" : "عرض المهام"}
      >
        {Object.entries(choices).map(([v, label]) => (
          <TabsTrigger value={v} key={v}>
            {label}
            {services && query.data && (
              <span className="ms-1 text-caption">
                {number(query.data.tabCounts[v])}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={active} className="min-w-0 space-y-4">
        {services ? (
          <div className="flex gap-3">
            <Link className="text-primary underline" to="/dashboard/inventory">
              سجل المخزون
            </Link>
            <Link
              className="text-primary underline"
              to="/dashboard/subscriptions"
            >
              ملفات الاشتراكات
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {query.data?.taskCounts.map((t) => (
              <Link
                key={t.key}
                to={
                  "/admin/services?" +
                  new URLSearchParams({ tab: t.key, attention: "1" })
                }
                className="rounded-surface border bg-card p-3 text-card-foreground hover:border-primary"
              >
                <span className="block text-caption">{t.label}</span>
                <strong className="text-heading-sm">
                  {number(t.count)}
                </strong>{" "}
                للمتابعة
              </Link>
            ))}
          </div>
        )}
        {results}
      </TabsContent>
    </Tabs>
  );
}
