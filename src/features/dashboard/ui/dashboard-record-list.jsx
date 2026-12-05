import { useSearchParams } from "react-router";
import { number } from "@/features/dashboard/api/admin-api";
import {
  RecordClearFilters,
  RecordListFooter,
  RecordListPanel,
  RecordListTable,
  RecordListToolbar,
  RecordSearch,
} from "./record-list";
import { Filter } from "./select-filter";
import {
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableState,
} from "@/shared/components/ui/table";
import { getTablePageSize } from "../constants/table-page-size";
import { TablePagination } from "./table-pagination";

export function DashboardRecordList({
  query,
  title,
  columns,
  filters,
  search,
  placeholder,
  renderRow,
  serverPaginated = false,
}) {
  const [params, setParams] = useSearchParams();
  const term = (params.get("q") ?? "").trim().toLowerCase();
  const rows = serverPaginated
    ? (query.data?.rows ?? [])
    : (query.data ?? []).filter(
        (row) =>
          search(row).toLowerCase().includes(term) &&
          filters.every(
            ({ key, value }) =>
              !params.get(key) || params.get(key) === value(row),
          ),
      );
  const size = getTablePageSize(params.get("size"));
  const pages = Math.ceil(rows.length / size);
  const page = Math.max(
    1,
    Math.min(pages, Number.parseInt(params.get("page"), 10) || 1),
  );
  const visibleRows = serverPaginated
    ? rows
    : rows.slice((page - 1) * size, page * size);
  const pagination =
    serverPaginated && query.data
      ? query.data
      : { page, pages, size, rows: visibleRows, total: rows.length };
  const filterKeys = ["q", ...filters.map(({ key }) => key)];
  const controls = filters.flatMap(({ key, label, options, groups }) =>
    (groups ?? [[label, options]]).map(([title, choices]) => ({
      key,
      title,
      choices,
    })),
  );
  const layout = controls.length > 2 ? "wrap" : "two-filters";

  function update(key, value) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  }

  function clear() {
    const next = new URLSearchParams(params);
    for (const key of [...filterKeys, "page"]) next.delete(key);
    setParams(next);
  }

  return (
    <RecordListPanel>
      <RecordListToolbar layout={layout}>
        <RecordSearch
          layout={layout}
          value={params.get("q") ?? ""}
          placeholder={placeholder}
          onChange={(event) => update("q", event.target.value)}
        />
        {controls.map(({ key, title, choices }) => {
          const selected = params.get(key);
          return (
            <Filter
              key={`${key}:${title}`}
              compact
              label={title}
              value={
                choices.some(([value]) => value === selected) ? selected : ""
              }
              options={[["all", "الكل"], ...choices]}
              onChange={(value) => update(key, value)}
            />
          );
        })}
        <RecordClearFilters
          layout={layout}
          disabled={!filterKeys.some((key) => params.has(key))}
          onClick={clear}
        />
      </RecordListToolbar>
      <RecordListTable scrollLabel={title} aria-label={title}>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column}>{column}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleRows.map(renderRow)}
          {visibleRows.length === 0 && (
            <TableState colSpan={columns.length} loading={query.isPending}>
              {query.isError ? (
                <span role="alert">{query.error.message}</span>
              ) : undefined}
            </TableState>
          )}
        </TableBody>
      </RecordListTable>
      <RecordListFooter>
        <TablePagination
          data={pagination}
          format={number}
          onPageChange={(value) => update("page", String(value))}
          onSizeChange={(value) => update("size", String(value))}
        />
      </RecordListFooter>
    </RecordListPanel>
  );
}
