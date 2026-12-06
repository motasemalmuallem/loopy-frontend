import { useSearchParams } from "react-router";
import { getTablePageSize } from "../../../constants/table-page-size.js";
import { orderStatusLabels } from "../utils/order-display.js";

export function useOrderFilters() {
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get("tab");
  const activeTab = ["sale", "rentals"].includes(requestedTab)
    ? requestedTab
    : "purchase";
  const search = params.get("q") ?? "";
  const requestedStatus = params.get("status");
  const statusFilter = Object.hasOwn(orderStatusLabels, requestedStatus)
    ? requestedStatus
    : "all";
  const requestedDays = params.get("days");
  const period = ["7", "30", "90"].includes(requestedDays)
    ? requestedDays
    : "30";
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const pageSize = getTablePageSize(params.get("size") ?? 5);

  function changeTab(tab) {
    const next = new URLSearchParams(params);
    if (tab === "rentals" || activeTab === "rentals") {
      for (const key of ["q", "status", "customer", "page"]) next.delete(key);
    }
    if (tab === "purchase") next.delete("tab");
    else next.set("tab", tab);
    setParams(next);
  }

  function updateFilters(values) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (!Object.hasOwn(values, "page")) next.delete("page");
        for (const [key, value] of Object.entries(values)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: Object.hasOwn(values, "q") },
    );
  }
  const setPage = (next) => updateFilters({ page: next === 1 ? null : next });
  return {
    activeTab,
    search,
    statusFilter,
    period,
    page,
    pageSize,
    changeTab,
    updateFilters,
    setPage,
  };
}
