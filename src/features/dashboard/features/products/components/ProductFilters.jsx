import {
  productFilterStatus,
  productFilterStatuses,
} from "../utils/product-rules";
import { useEffect, useState } from "react";
import { Button } from "../../../../../shared/components/ui/button";
import {
  RecordListToolbar,
  RecordSearch,
  RecordClearFilters,
} from "../../../ui/record-list";
import { Filter } from "../../../ui/select-filter";
import AdvancedProductFilters from "./AdvancedProductFilters";
import { ranges } from "../utils/product-rules";

function ProductSearch({ initial, resetVersion, onSearch, t }) {
  const [draft, setDraft] = useState({ initial, resetVersion, value: initial });
  const [composing, setComposing] = useState(false);
  if (draft.initial !== initial || draft.resetVersion !== resetVersion) {
    const value =
      draft.resetVersion === resetVersion && draft.value.trim() === initial
        ? draft.value
        : initial;
    setDraft({ initial, resetVersion, value });
  }
  const value = draft.value;
  useEffect(() => {
    if (composing || initial === value.trim()) return;
    const timer = setTimeout(() => onSearch(value.trim()), 300);
    return () => clearTimeout(timer);
  }, [composing, initial, onSearch, value]);
  return (
    <RecordSearch
      label={t("search")}
      aria-label={t("search")}
      placeholder={t("search")}
      value={value}
      onChange={(event) => setDraft({ ...draft, value: event.target.value })}
      onCompositionStart={() => setComposing(true)}
      onCompositionEnd={() => setComposing(false)}
    />
  );
}

export default function ProductFilters({
  params,
  update,
  clear,
  applyRanges,
  sellers,
  t,
  onSearch,
  searchVersion,
}) {
  const options = {
    sellerId: sellers.map((s) => [s.id, s.name]),
    condition: ["new", "used"],
    status: productFilterStatuses,
    availability: ["in", "low", "out"],
  };
  const keys = [
    ...Object.keys(options),
    ...ranges.flatMap((key) => [key + "From", key + "To"]),
    "q",
  ];
  const filterValue = (key) =>
    key === "status"
      ? productFilterStatus(params.get(key))
      : (params.get(key) ?? "");
  const active = keys.filter((key) => filterValue(key));
  const advancedCount = active.filter((key) => /From$|To$/.test(key)).length;
  return (
    <div className="@container">
      <RecordListToolbar className="gap-x-2 @min-[60rem]:grid @min-[60rem]:grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,5rem))_minmax(0,10rem)_auto_auto]">
        <ProductSearch
          resetVersion={searchVersion}
          initial={params.get("q") ?? ""}
          onSearch={onSearch}
          t={t}
        />
        {Object.entries(options).map(([key, values]) => (
          <Filter
            compact
            key={key}
            label={t(key)}
            value={filterValue(key)}
            onChange={(value) => update(key, value)}
            options={[
              ["all", t("all")],
              ...values.map((value) =>
                Array.isArray(value) ? value : [value, t(value)],
              ),
            ]}
          />
        ))}
        <Filter
          compact
          label={t("sort")}
          value={params.get("sort") ?? "date-desc"}
          onChange={(value) => update("sort", value)}
          options={["date", "price", "stock"].flatMap((key) =>
            ["desc", "asc"].map((dir) => [
              key + "-" + dir,
              t(key) + " · " + t(dir),
            ]),
          )}
        />
        <AdvancedProductFilters
          params={params}
          count={advancedCount}
          onApply={applyRanges}
          t={t}
        />
        <RecordClearFilters onClick={clear} />
      </RecordListToolbar>
      {active.length > 0 && (
        <div className="flex flex-wrap gap-2 border-b px-4 py-3 sm:px-5">
          {active.map((key) => {
            const value = filterValue(key);
            const label =
              key === "q"
                ? value
                : key === "sellerId"
                  ? (sellers.find((s) => s.id === value)?.name ?? value)
                  : Object.hasOwn(options, key)
                    ? options[key].includes(value)
                      ? t(value)
                      : value
                    : t(key.replace(/From$|To$/, "")) +
                      " · " +
                      t(key.endsWith("From") ? "from" : "to") +
                      " " +
                      value;
            return (
              <Button
                key={key}
                size="sm"
                variant="outline"
                onClick={() => update(key, "")}
                aria-label={t("clear") + " · " + label}
              >
                {label} ×
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
