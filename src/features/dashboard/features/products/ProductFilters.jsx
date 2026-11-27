import { useEffect, useState } from "react";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import AdvancedProductFilters from "./AdvancedProductFilters";
import { ProductField, ProductSelect } from "./ProductForm";
import { ranges } from "./product-rules";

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
    <Input
      type="search"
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
    status: ["pending", "published", "rejected", "hidden", "archived"],
    availability: ["in", "low", "out"],
  };
  const keys = [
    ...Object.keys(options),
    ...ranges.flatMap((key) => [key + "From", key + "To"]),
    "q",
  ];
  const active = keys.filter((key) => params.get(key));
  const advancedCount = active.filter((key) => /From$|To$/.test(key)).length;
  return (
    <div className="grid gap-3">
      <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ProductSearch
          resetVersion={searchVersion}
          initial={params.get("q") ?? ""}
          onSearch={onSearch}
          t={t}
        />
        {Object.entries(options).map(([key, values]) => (
          <ProductField key={key} label={t(key)}>
            {(props) => (
              <ProductSelect
                {...props}
                value={params.get(key) ?? ""}
                onChange={(e) => update(key, e.target.value)}
                options={[
                  ["", t("all")],
                  ...values.map((value) =>
                    Array.isArray(value) ? value : [value, t(value)],
                  ),
                ]}
              />
            )}
          </ProductField>
        ))}
        <ProductField label={t("sort")}>
          {(props) => (
            <ProductSelect
              {...props}
              value={params.get("sort") ?? "date-desc"}
              onChange={(e) => update("sort", e.target.value)}
              options={["date", "price", "stock"].flatMap((key) =>
                ["desc", "asc"].map((dir) => [
                  key + "-" + dir,
                  t(key) + " · " + t(dir),
                ]),
              )}
            />
          )}
        </ProductField>
        <AdvancedProductFilters
          params={params}
          count={advancedCount}
          onApply={applyRanges}
          t={t}
        />
        <Button variant="ghost" onClick={clear}>
          {t("clear")}
        </Button>
      </div>
      {active.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {active.map((key) => {
            const value = params.get(key);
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
