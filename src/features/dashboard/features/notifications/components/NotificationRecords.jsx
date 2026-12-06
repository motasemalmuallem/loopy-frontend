import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import {
  DashboardLoopieIllustration,
  DashboardOverlayHeader,
  DashboardOverlayWave,
} from "@/features/dashboard/ui/dashboard-overlay";
import {
  DetailsField,
  DetailsSection,
} from "@/features/dashboard/ui/details-section";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  Boxes,
  CalendarDays,
  Check,
  ClipboardCheck,
  Eye,
  Shirt,
  ShoppingBag,
  Repeat2,
} from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections";
import { Link } from "react-router";
import { Filter } from "@/features/dashboard/ui/select-filter";
import { date } from "@/features/dashboard/api/admin-api";
import { formatNumber } from "@/shared/utils/formatNumber.js";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogFooter,
} from "@/shared/components/ui/dialog";
import { EmptyState } from "@/shared/components/ui/empty-state";
import {
  RecordListPanel,
  RecordListToolbar,
  RecordSearch,
  RecordClearFilters,
  RecordListTable,
  RecordListFooter,
} from "@/features/dashboard/ui/record-list";
import { TablePagination } from "@/features/dashboard/ui/table-pagination";
import {
  RowActionsMenu,
  RowActionItem,
} from "@/features/dashboard/ui/row-actions-menu";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

const icons = {
  order: ShoppingBag,
  sale: Shirt,
  rental: Repeat2,
  box: Boxes,
  care: ClipboardCheck,
  products: Shirt,
  orders: ShoppingBag,
  boxes: Boxes,
  exchanges: Repeat2,
};
const dateTime = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Damascus",
});

function NotificationActions({ row, tasks, status, timestamp, markRead }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const dir = getDashboardDirection();
  const Icon = icons[row.type] ?? (tasks ? ClipboardCheck : Bell);

  return (
    <>
      <RowActionsMenu
        label={`إجراءات ${row.title} · ${row.reference}`}
        triggerRef={trigger}
        onCloseAutoFocus={(event) => {
          if (open) event.preventDefault();
        }}
      >
        <RowActionItem onSelect={() => setOpen(true)}>
          <Eye aria-hidden="true" />
          عرض التفاصيل
        </RowActionItem>
        {!tasks && !row.read && (
          <RowActionItem
            disabled={markRead.isPending}
            onSelect={() => markRead.mutate([row.id])}
          >
            <Check aria-hidden="true" />
            تحديد كمقروء
          </RowActionItem>
        )}
      </RowActionsMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DashboardDetailsSheet
          dir={dir}
          className="text-start"
          header={
            <DashboardOverlayHeader
              title={tasks ? "تفاصيل المهمة" : "تفاصيل الإشعار"}
              description={row.title}
              icon={Icon}
              status={<Badge variant={status.tone}>{status.label}</Badge>}
              illustration={<DashboardLoopieIllustration />}
            />
          }
          footer={
            <>
              <DialogFooter className="m-0 border-t border-border-subtle px-4 py-3 sm:px-5">
                {row.href && (
                  <Button asChild>
                    <Link to={row.href} onClick={() => setOpen(false)}>
                      فتح السجل
                      <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </Button>
                )}
                <DialogClose asChild>
                  <Button variant="outline">إغلاق</Button>
                </DialogClose>
              </DialogFooter>
              <DashboardOverlayWave />
            </>
          }
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus();
          }}
        >
          {row.description && (
            <DetailsSection
              title={tasks ? "وصف المهمة" : "محتوى الإشعار"}
              icon={Icon}
              tone="pastel"
            >
              <p className="rounded-xl bg-card px-3 py-2 text-sm whitespace-pre-wrap wrap-anywhere">
                {row.description}
              </p>
            </DetailsSection>
          )}
          <DetailsSection
            title="معلومات السجل"
            icon={CalendarDays}
            tone="pastel"
          >
            <dl className="divide-y divide-border-subtle rounded-xl bg-card px-3">
              <DetailsField
                inline
                label="التاريخ"
                value={timestamp}
                className="py-2"
              />
              <DetailsField
                inline
                label="مرجع السجل"
                value={row.reference && <bdi>{row.reference}</bdi>}
                className="py-2"
              />
            </dl>
          </DetailsSection>
        </DashboardDetailsSheet>
      </Dialog>
    </>
  );
}

export function NotificationRecords({ records, tasks = false, markRead }) {
  const layout = tasks ? "two-filters" : "wrap";
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const filtered = records.filter(
    (row) =>
      [row.title, row.reference, row.type]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (!type || row.type === type) &&
      (!filter ||
        (tasks
          ? (row.completed ? "completed" : "pending") === filter
          : filter === "unread"
            ? !row.read
            : row.read)),
  );
  const pages = Math.ceil(filtered.length / pageSize);
  const current = Math.min(page, Math.max(1, pages));
  const unread = tasks
    ? []
    : records.filter((row) => !row.read).map((row) => row.id);

  return (
    <RecordListPanel>
      <RecordListToolbar layout={layout}>
        <RecordSearch
          layout={layout}
          value={search}
          placeholder="عنوان أو مرجع"
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />

        <Filter
          compact
          label="الحالة"
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
          options={[
            ["all", "الكل"],
            ...(tasks
              ? [
                  ["pending", "معلّقة"],
                  ["completed", "مكتملة"],
                ]
              : [
                  ["unread", "غير مقروءة"],
                  ["read", "مقروءة"],
                ]),
          ]}
        />
        {tasks && (
          <Filter
            compact
            label="النوع"
            value={type}
            onChange={(value) => {
              setType(value);
              setPage(1);
            }}
            options={[
              ["all", "الكل"],
              ...[...new Set(records.map((row) => row.type))].map((value) => [
                value,
                value,
              ]),
            ]}
          />
        )}
        <RecordClearFilters
          layout={layout}
          disabled={!search && !filter && !type}
          onClick={() => {
            setSearch("");
            setFilter("");
            setType("");
            setPage(1);
          }}
        />
        {!tasks && (
          <Button
            variant="outline"
            disabled={!unread.length || markRead.isPending}
            onClick={() => markRead.mutate(unread)}
          >
            تحديد الكل كمقروء
          </Button>
        )}
      </RecordListToolbar>
      {!filtered.length ? (
        <EmptyState
          title={tasks ? "لا توجد مهام مطابقة" : "لا توجد إشعارات مطابقة"}
        />
      ) : (
        <>
          <RecordListTable
            fit
            className="[&_td]:py-1.5"
            aria-label={tasks ? "المهام" : "الإشعارات"}
          >
            <TableHeader>
              <TableRow>
                <TableHead className="max-sm:ps-4! max-sm:text-start!">
                  {tasks ? "المهمة" : "الإشعار"}
                </TableHead>
                <TableHead className="max-sm:w-26">الحالة</TableHead>
                <TableHead className="hidden sm:table-cell">التاريخ</TableHead>
                <TableHead className="max-sm:w-16">خيارات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered
                .slice((current - 1) * pageSize, current * pageSize)
                .map((row) => {
                  const Icon = icons[row.id.split(":")[0]] ?? Bell;
                  const done = tasks ? row.completed : row.read;
                  const status = {
                    tone: done ? "secondary" : "warning",
                    label: tasks
                      ? done
                        ? "مكتملة"
                        : "معلّقة"
                      : done
                        ? "مقروءة"
                        : "غير مقروءة",
                  };
                  const timestamp = row.timestamp ? (
                    <time dateTime={row.timestamp} title={row.timestamp}>
                      {tasks || row.timestamp.length === 10
                        ? date(row.timestamp)
                        : dateTime.format(new Date(row.timestamp))}
                    </time>
                  ) : (
                    "—"
                  );
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="max-sm:ps-4! max-sm:text-start!">
                        <div className="flex items-start gap-2 sm:justify-center">
                          <Icon
                            className="mt-0.5 size-4 shrink-0 text-primary"
                            aria-hidden
                          />
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-medium">{row.title}</div>
                            {!tasks && row.description && (
                              <div className="text-caption text-muted-foreground">
                                {row.description}
                              </div>
                            )}
                            <div className="text-caption text-muted-foreground sm:hidden">
                              {timestamp}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.tone}>{status.label}</Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {timestamp}
                      </TableCell>
                      <TableCell>
                        <NotificationActions
                          row={row}
                          tasks={tasks}
                          status={status}
                          timestamp={timestamp}
                          markRead={markRead}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </RecordListTable>
          <RecordListFooter>
            <TablePagination
              data={{
                page: current,
                pages,
                size: pageSize,
                total: filtered.length,
                rows: filtered.slice(
                  (current - 1) * pageSize,
                  current * pageSize,
                ),
              }}
              format={formatNumber}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(Number(size));
                setPage(1);
              }}
            />
          </RecordListFooter>
        </>
      )}
    </RecordListPanel>
  );
}
