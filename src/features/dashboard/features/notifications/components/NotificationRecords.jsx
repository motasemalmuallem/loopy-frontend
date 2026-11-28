import { useState } from "react";
import {
  Bell,
  Boxes,
  Shirt,
  ShoppingBag,
  Repeat2,
  ClipboardCheck,
} from "lucide-react";
import { useNavigate } from "react-router";
import { Filter } from "@/features/dashboard/ui/select-filter";
import { date } from "@/features/dashboard/admin/admin-api";
import { Badge } from "@/features/dashboard/ui/badge";
import { Button } from "@/features/dashboard/ui/button";
import { EmptyState } from "@/features/dashboard/ui/empty-state";
import {
  RecordListPanel,
  RecordListToolbar,
  RecordSearch,
  RecordClearFilters,
  RecordListTable,
  RecordListFooter,
} from "@/features/dashboard/ui/record-list";
import { TablePagination } from "@/features/dashboard/ui/table-pagination";
import { RowActionButton } from "@/features/dashboard/ui/row-action-button";
import { Eye, Check } from "lucide-react";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/features/dashboard/ui/table";

const icons = {
  products: Shirt,
  orders: ShoppingBag,
  boxes: Boxes,
  exchanges: Repeat2,
  trades: ClipboardCheck,
};

export function NotificationRecords({ records, tasks = false, markRead }) {
  const navigate = useNavigate();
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
          : !row.read)),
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
              : [["unread", "غير مقروءة"]]),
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
            scrollLabel={tasks ? "تمرير المهام" : "تمرير الإشعارات"}
          >
            <TableHeader>
              <TableRow>
                {[
                  "العنوان",
                  tasks ? "المرجع والنوع" : "الوصف",
                  "الحالة",
                  "التاريخ",
                  "الإجراءات",
                ].map((label) => (
                  <TableHead key={label} className="text-start">
                    {label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered
                .slice((current - 1) * pageSize, current * pageSize)
                .map((row) => {
                  const Icon = icons[row.id.split(":")[0]] ?? Bell;
                  const done = tasks ? row.completed : row.read;
                  return (
                    <TableRow key={row.id}>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          <Icon
                            className="size-4 shrink-0 text-primary"
                            aria-hidden
                          />
                          {row.title}
                        </span>
                      </TableCell>
                      <TableCell>
                        {tasks ? (
                          <>
                            <bdi>{row.reference}</bdi> · {row.type}
                          </>
                        ) : (
                          row.description
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={done ? "secondary" : "warning"}>
                          {tasks
                            ? done
                              ? "مكتملة"
                              : "معلّقة"
                            : done
                              ? "مقروءة"
                              : "غير مقروءة"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {row.timestamp ? (
                          <time dateTime={row.timestamp} title={row.timestamp}>
                            {tasks || row.timestamp.length === 10
                              ? date(row.timestamp)
                              : new Intl.DateTimeFormat("ar-SY", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                  timeZone: "Asia/Damascus",
                                }).format(new Date(row.timestamp))}
                          </time>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {row.href && (
                            <RowActionButton
                              label={"عرض تفاصيل " + row.reference}
                              icon={Eye}
                              onClick={() => navigate(row.href)}
                            />
                          )}
                          {!tasks && !row.read && (
                            <RowActionButton
                              label={"تحديد كمقروء " + row.reference}
                              icon={Check}
                              disabled={markRead.isPending}
                              onClick={() => markRead.mutate([row.id])}
                            />
                          )}
                        </div>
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
              format={(value) => new Intl.NumberFormat("ar-SY").format(value)}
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
