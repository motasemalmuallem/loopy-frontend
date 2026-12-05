import { DashboardDialogContent } from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { cn } from "@/lib/cn.js";
import { DashboardSectionHeading } from "@/features/dashboard/ui/dashboard-section-heading";
import { getDashboardDirection } from "../constants/dashboard-sections";
import { useState } from "react";
import { Bell, Boxes, ClipboardList, Eye, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "../../../shared/components/ui/button";
import { Badge } from "../../../shared/components/ui/badge";
import { Card, CardContent } from "../../../shared/components/ui/card";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import {
  RecordListPanel,
  RecordListToolbar,
  RecordSearch,
  RecordClearFilters,
  RecordListTable,
  RecordListFooter,
} from "../ui/record-list";
import { Input } from "../../../shared/components/ui/input";
import { Pagination } from "../../../shared/components/ui/pagination";
import { TablePagination } from "../ui/table-pagination";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "../../../shared/components/ui/table";
import { EmptyState } from "../../../shared/components/ui/empty-state";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../../shared/components/ui/tabs";
import {
  Dialog,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "../../../shared/components/ui/dialog";
import { ConfirmationDialog } from "../../../shared/components/ui/confirmation-dialog";
import { RowActionsMenu, RowActionItem } from "../ui/row-actions-menu";
import { UserActions } from "../features/users/components/UserActions";
import { UsersSummary } from "../features/users/components/UsersSummary";
import { useUsers } from "../features/users/hooks/useUsers.js";
import { Filter } from "../ui/select-filter";
export { Filter };
import {
  actionLabels,
  listRecords,
  number,
  perform,
  serviceTabs,
} from "@/features/dashboard/api/admin-api";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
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
  return <LoadingIndicator layout="page" label="جارٍ التحميل…" />;
}
function RecordDetail({ row, tab }) {
  const [mode, setMode] = useState(null);
  const Content =
    mode === "details" ? DashboardDetailsSheet : DashboardDialogContent;
  const [value, setValue] = useState(""),
    client = useQueryClient();
  const mutation = useMutation({
    mutationFn: perform,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["admin"] });
      setMode(null);
      toast.success("تم تحديث السجل التجريبي");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <>
      <RowActionsMenu>
        <RowActionItem onSelect={() => setMode("details")}>
          <Eye aria-hidden="true" /> عرض التفاصيل
        </RowActionItem>
        {row.actions?.map((action) => (
          <RowActionItem
            key={action}
            onSelect={() => {
              setValue("");
              setMode(action);
            }}
          >
            {actionLabels[action]}
          </RowActionItem>
        ))}
      </RowActionsMenu>
      <Dialog
        open={Boolean(mode)}
        onOpenChange={(open) => !open && setMode(null)}
      >
        <Content dir={getDashboardDirection()}>
          <DialogHeader>
            <DialogTitle>
              {mode === "details" ? "تفاصيل السجل" : actionLabels[mode]}
            </DialogTitle>
            <DialogDescription>
              <bdi>{row.id}</bdi>
            </DialogDescription>
          </DialogHeader>
          {mode === "details" && (
            <>
              {row.image && (
                <img
                  loading="lazy"
                  src={
                    images["/src/assets/images/admin/" + row.image + ".webp"]
                  }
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
            </>
          )}
          {mode && mode !== "details" && (
            <div className="mt-5 space-y-2 border-t pt-3">
              {mode === "care" && (
                <label>
                  طريقة العناية
                  <Input
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                  />
                </label>
              )}

              <ConfirmationDialog
                dir={getDashboardDirection()}
                variant="default"
                title={actionLabels[mode]}
                description="تأكيد تنفيذ العملية على هذا السجل التجريبي؟"
                trigger={
                  <Button
                    disabled={
                      mutation.isPending || (mode === "care" && !value.trim())
                    }
                  >
                    {actionLabels[mode]}
                  </Button>
                }
                onConfirm={() =>
                  mutation.mutate({ id: row.id, tab, action: mode, value })
                }
              />
            </div>
          )}
        </Content>
      </Dialog>
    </>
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
const userColumnClasses = {
  "البريد الإلكتروني": "w-[44%] lg:w-[24%]",
  "تاريخ الإنشاء": "hidden w-24 lg:table-cell",
  الهاتف: "hidden w-24 xl:table-cell",
  المدينة: "hidden w-20 xl:table-cell",
  الدور: "hidden w-24 sm:table-cell",
  البائع: "hidden w-14 lg:table-cell",
  الإجراءات: "w-20",
};
export function RecordTable({
  rows,
  tab,
  userActions = false,
  compact = userActions,
  label = userActions ? "المستخدمون" : "السجلات",
}) {
  if (!rows.length) return <EmptyState title="لا توجد سجلات مطابقة" />;
  const columns = Object.keys(rows[0].fields);
  const ListTable = compact ? RecordListTable : Table;
  return (
    <ListTable
      {...(userActions
        ? { fit: true }
        : { scrollLabel: `تمرير جدول ${label}` })}
      aria-label={label}
    >
      <TableHeader>
        <TableRow>
          {[
            ...(!userActions ? ["المرجع"] : []),
            ...columns,
            compact ? "الإجراءات" : "التفاصيل",
          ].map((c) => (
            <TableHead
              key={c}
              className={cn(
                compact ? "text-center" : "text-start",
                userActions && userColumnClasses[c],
              )}
            >
              {c}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            {!userActions && (
              <TableCell>
                <bdi
                  className={
                    compact ? "text-caption text-muted-foreground" : undefined
                  }
                >
                  {row.id}
                </bdi>
              </TableCell>
            )}
            {columns.map((c, i) => (
              <TableCell
                key={c}
                className={cn(
                  userActions && userColumnClasses[c],
                  userActions && c === "الاسم" && "font-semibold",
                )}
              >
                {row.image && i === 0 && (
                  <img
                    loading="lazy"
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
                          : row.fields[c] === "عامل توصيل"
                            ? "border-warning bg-warning/20 text-warning-foreground"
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
            <TableCell
              className={
                userActions ? userColumnClasses["الإجراءات"] : undefined
              }
            >
              <div
                className={
                  compact
                    ? "flex items-center justify-center gap-0.5"
                    : "flex items-center gap-1"
                }
              >
                {row.link && !row.detail ? (
                  <RowActionsMenu>
                    <RowActionItem asChild>
                      <Link to={row.link}>فتح السجل</Link>
                    </RowActionItem>
                  </RowActionsMenu>
                ) : userActions ? (
                  <UserActions row={row} />
                ) : (
                  <RecordDetail row={row} tab={tab} />
                )}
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

export function Records({ section, insidePanel = false }) {
  const isUsers = section === "users";
  const services = section === "services";
  const sharedList = isUsers || services;
  const toolbarLayout = isUsers ? "two-filters" : undefined;
  const [params, setParams] = useSearchParams();
  const tab = Object.hasOwn(serviceTabs, params.get("tab"))
    ? params.get("tab")
    : "boxes";
  const legacyQuery = useQuery({
    queryKey: adminQueryKeys.records(section, params.toString()),
    queryFn: () => listRecords(section, params),
    enabled: !isUsers,
    placeholderData: services
      ? (previous, previousQuery) =>
          (new URLSearchParams(previousQuery?.queryKey[2]).get("tab") ??
            "boxes") === tab
            ? previous
            : undefined
      : undefined,
  });
  const usersQuery = useUsers(params, isUsers);
  const query = isUsers ? usersQuery : legacyQuery;
  const attentionOnly = params.get("attention") === "1";
  const filterKeys = isUsers
    ? ["q", "الدور", "البائع"]
    : ["q", "الحالة", "from", "to", "attention"];
  function clearFilters() {
    const next = new URLSearchParams(params);
    for (const key of [...filterKeys, "page"]) next.delete(key);
    setParams(next);
  }
  function update(key, value) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  }
  const Panel = sharedList ? RecordListPanel : DefaultRecordsPanel;
  const Toolbar = sharedList ? RecordListToolbar : DefaultRecordsToolbar;
  const results = (
    <Panel>
      <Toolbar layout={toolbarLayout}>
        {sharedList ? (
          <RecordSearch
            layout={toolbarLayout}
            value={params.get("q") ?? ""}
            placeholder={
              isUsers
                ? "اسم أو بريد إلكتروني أو معرّف أو رقم هاتف"
                : "اسم أو مرجع"
            }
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
        {!services && attentionOnly && (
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
            compact={sharedList}
            label={k}
            value={params.get(k)}
            onChange={(v) => update(k, v)}
            options={[["all", "الكل"], ...values.map((v) => [v, v])]}
          />
        ))}
        {sharedList && (
          <RecordClearFilters
            layout={toolbarLayout}
            disabled={!filterKeys.some((key) => params.has(key))}
            onClick={clearFilters}
          />
        )}
      </Toolbar>
      {query.data ? (
        <>
          <RecordTable
            rows={query.data.rows}
            tab={tab}
            userActions={isUsers}
            compact={sharedList}
          />
          {sharedList ? (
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
  if (isUsers) {
    const UsersPanel = insidePanel ? "div" : DashboardPanel;
    return (
      <UsersPanel
        {...(insidePanel ? { className: "grid gap-5" } : { animated: true })}
      >
        {query.data?.userSummary && (
          <UsersSummary summary={query.data.userSummary} />
        )}
        <DashboardSectionHeading
          title="قائمة المستخدمين"
          description="ابحث عن حساب أو راجع نشاطه في السوق."
        />
        {results}
      </UsersPanel>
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
  const tabs = (
    <Tabs
      dir={getDashboardDirection()}
      value={active}
      onValueChange={(v) => {
        if (!services) return update("view", v);
        const size = params.get("size");
        setParams(size ? { tab: v, size } : { tab: v });
      }}
    >
      <TabsList
        className={
          services
            ? "h-auto! max-w-full justify-start flex-wrap gap-1.5 rounded-surface border border-border bg-muted/50 p-1.5"
            : "h-auto! max-w-full flex-wrap"
        }
        aria-label={services ? "أنواع الخدمات" : "عرض المهام"}
      >
        {Object.entries(choices).map(([v, label]) => (
          <TabsTrigger
            value={v}
            key={v}
            className={
              services
                ? "min-h-10 flex-none cursor-pointer border-border bg-card px-3 text-foreground hover:border-primary/40 hover:bg-primary/10 hover:text-primary data-[state=active]:border-primary/40 data-[state=active]:bg-primary/15 data-[state=active]:font-semibold data-[state=active]:text-primary"
                : undefined
            }
          >
            {label}
            {services && query.data && (
              <span className="ms-1 min-w-5 rounded-full bg-primary/10 px-1 text-center text-caption text-primary tabular-nums">
                {number(query.data.tabCounts[v])}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={active} className="min-w-0 space-y-4">
        {services ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline">
              <Link to="/dashboard/inventory">
                <Boxes aria-hidden="true" /> سجل المخزون
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/dashboard/subscriptions">
                <ClipboardList aria-hidden="true" /> ملفات الاشتراكات
              </Link>
            </Button>
            {(attentionOnly || query.data?.attentionCount > 0) && (
              <Button
                type="button"
                variant={attentionOnly ? "default" : "outline"}
                icon={Bell}
                aria-pressed={attentionOnly}
                onClick={() => update("attention", attentionOnly ? "" : "1")}
              >
                بحاجة إلى متابعة
                {query.data && <bdi>{number(query.data.attentionCount)}</bdi>}
              </Button>
            )}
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
  return services ? <DashboardPanel animated>{tabs}</DashboardPanel> : tabs;
}
