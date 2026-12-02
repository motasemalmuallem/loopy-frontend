import { useSearchParams } from "react-router";
import { number } from "@/features/dashboard/api/admin-api";
import { RecordTable } from "@/features/dashboard/components/Records";
import {
  RecordClearFilters,
  RecordListFooter,
  RecordListPanel,
  RecordListToolbar,
  RecordSearch,
} from "../../../ui/record-list";
import { Filter } from "../../../ui/select-filter";
import { TablePagination } from "../../../ui/table-pagination";
import { getTablePageSize } from "../../../constants/table-page-size";

const label = "أحدث الطلبات المؤكدة";

export function RecentOrders({ orders }) {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const date = params.get("date") ?? "";
  const size = getTablePageSize(params.get("size"));
  const term = query.trim().toLowerCase();
  const dates = [...new Set(orders.map((order) => order.fields["التاريخ"]))];
  const matching = orders.filter(
    ({ id, fields }) =>
      (!date || fields["التاريخ"] === date) &&
      [id, fields["العميل"]].some((value) =>
        value.toLowerCase().includes(term),
      ),
  );
  const total = matching.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const requestedPage = Number(params.get("page"));
  const page = Number.isSafeInteger(requestedPage)
    ? Math.min(pages, Math.max(1, requestedPage))
    : 1;
  const rows = matching.slice((page - 1) * size, page * size);

  function update(values, replace = false) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace });
  }

  return (
    <section
      aria-labelledby="recent-orders-title"
      className="min-w-0 space-y-3"
    >
      <h2 id="recent-orders-title" className="text-heading-sm">
        {label}
      </h2>
      <RecordListPanel>
        <RecordListToolbar>
          <RecordSearch
            value={query}
            placeholder="اسم العميل أو رقم الطلب"
            onChange={(event) => update({ q: event.target.value }, true)}
          />
          <Filter
            compact
            label="تاريخ الطلب"
            value={date}
            options={[
              ["all", "كل التواريخ"],
              ...dates.map((day) => [day, day]),
            ]}
            onChange={(value) => update({ date: value })}
          />
          <RecordClearFilters
            disabled={!query && !date}
            onClick={() => update({ q: "", date: "" })}
          />
        </RecordListToolbar>
        <RecordTable rows={rows} compact label={label} />
        <RecordListFooter>
          <TablePagination
            data={{ page, pages, size, total, rows }}
            format={number}
            onPageChange={(value) => update({ page: value })}
            onSizeChange={(value) => update({ size: value })}
          />
        </RecordListFooter>
      </RecordListPanel>
    </section>
  );
}
