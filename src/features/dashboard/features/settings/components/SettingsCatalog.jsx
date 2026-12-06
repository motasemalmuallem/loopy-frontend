import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { DashboardLoopieIllustration } from "@/features/dashboard/ui/dashboard-overlay";
import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { useState } from "react";
import {
  Link2,
  MapPin,
  Pencil,
  Plus,
  Power,
  Ruler,
  Trash2,
} from "lucide-react";
import { Button } from "../../../../../shared/components/ui/button";
import {
  Dialog,
  DialogFooter,
} from "../../../../../shared/components/ui/dialog";
import { EmptyState } from "../../../../../shared/components/ui/empty-state";
import { Input } from "../../../../../shared/components/ui/input";
import { Switch } from "../../../../../shared/components/ui/switch";
import { Checkbox } from "../../../../../shared/components/ui/checkbox";
import { Badge } from "../../../../../shared/components/ui/badge";
import {
  RecordListPanel,
  RecordListToolbar,
  RecordSearch,
  RecordClearFilters,
  RecordListTable,
  RecordListFooter,
} from "../../../ui/record-list";
import { Filter } from "../../../ui/select-filter";
import { TablePagination } from "../../../ui/table-pagination";
import { useLocalTablePage } from "../../../hooks/useLocalTablePage";
import { RowActionsMenu, RowActionItem } from "../../../ui/row-actions-menu";
import { RowActionButton } from "../../../ui/row-action-button";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../../shared/components/ui/table";

import { ConfirmationDialog } from "../../../../../shared/components/ui/confirmation-dialog";
import { isSettingInUse } from "../api/settings.js";
import { formatNumber } from "@/shared/utils/formatNumber.js";

const config = {
  sizes: {
    fields: [
      ["min", "من عمر (شهر)"],
      ["max", "إلى عمر (شهر)"],
      ["minHeight", "من طول (سم، اختياري)"],
      ["maxHeight", "إلى طول (سم، اختياري)"],
    ],
    add: "إضافة مقاس",
    removable: false,
  },
  delivery: {
    fields: [["address", "العنوان", "text"]],
    add: "إضافة نقطة استلام",
    removable: false,
  },
  plans: {
    fields: [["monthlyPrice", "السعر الشهري (ل.س)"]],
    add: "إضافة خطة اشتراك",
    removable: true,
  },
  rentals: {
    fields: [["dailyPrice", "السعر اليومي (ل.س)"]],
    add: "إضافة عرض إيجار",
    removable: true,
  },
};

export function SettingsCatalog({
  kind,
  title,
  rows,
  onChange,
  onToggleEnabled,
  toggleEnabledDisabled,
  sizes,
  dir,
  validate,
}) {
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const [editing, edit] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const { fields, add, removable } = config[kind];
  const { data, setPage, changeSize } = useLocalTablePage(
    rows.filter(
      (row) =>
        row.name.toLowerCase().includes(search.trim().toLowerCase()) &&
        (!state || row.enabled === (state === "enabled")),
    ),
  );
  const next =
    editing &&
    (rows.some((row) => row.id === editing.id)
      ? rows.map((row) => (row.id === editing.id ? editing : row))
      : [...rows, editing]);
  const valid = next && validate(next);
  const set = (key, value) => edit((row) => ({ ...row, [key]: value }));
  return (
    <section className="space-y-3">
      <h2 className="text-heading-sm">{title}</h2>
      <RecordListPanel>
        <RecordListToolbar>
          <RecordSearch
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Filter
            compact
            label="الحالة"
            value={state}
            options={[
              ["all", "الكل"],
              ["enabled", "مفعّل"],
              ["disabled", "معطّل"],
            ]}
            onChange={(value) => {
              setState(value);
              setPage(1);
            }}
          />
          <RecordClearFilters
            disabled={!search && !state}
            onClick={() => {
              setSearch("");
              setState("");
              setPage(1);
            }}
          />
          {add && (
            <Button
              icon={Plus}
              onClick={() =>
                edit({
                  id: crypto.randomUUID(),
                  ...((kind === "sizes" || kind === "delivery") && {
                    isNew: true,
                  }),
                  name: "",
                  enabled: true,
                  ...(kind === "sizes" && { min: 0, max: 1 }),
                  ...(kind === "plans" && { monthlyPrice: null, sizes: [] }),
                  ...(kind === "rentals" && { dailyPrice: null }),
                })
              }
            >
              {add}
            </Button>
          )}
        </RecordListToolbar>
        {data.rows.length ? (
          <>
            <RecordListTable aria-label={title} scrollLabel={"تمرير " + title}>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  {fields.map(([key, label]) => (
                    <TableHead key={key}>{label}</TableHead>
                  ))}
                  {kind === "plans" && <TableHead>المقاسات</TableHead>}
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.rows.map((row) => {
                  const linked = removable && isSettingInUse(kind, row.id);
                  return (
                    <TableRow key={row.id}>
                      <TableCell>
                        <bdi>{row.name}</bdi>
                      </TableCell>
                      {fields.map(([key, , type]) => (
                        <TableCell key={key}>
                          {row[key] == null
                            ? "—"
                            : type === "text"
                              ? row[key]
                              : formatNumber(row[key])}
                        </TableCell>
                      ))}
                      {kind === "plans" && (
                        <TableCell>
                          {row.sizes
                            .map(
                              (id) =>
                                sizes.find((size) => size.id === id)?.name ??
                                id,
                            )
                            .join("، ")}
                        </TableCell>
                      )}
                      <TableCell>
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          <Badge
                            variant={row.enabled ? "success" : "secondary"}
                          >
                            {row.enabled ? "مفعّل" : "معطّل"}
                          </Badge>
                          {linked && (
                            <Badge variant="warning">
                              <Link2 aria-hidden="true" />
                              مرتبط بسجلات
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {kind === "sizes" || kind === "delivery" ? (
                          <div className="flex items-center justify-center gap-1">
                            <RowActionButton
                              label={`تعديل ${row.name}`}
                              icon={Pencil}
                              onClick={() => edit(row)}
                            />
                            {onToggleEnabled && (
                              <RowActionButton
                                label={`${row.enabled ? "تعطيل" : "تفعيل"} ${row.name}`}
                                icon={Power}
                                disabled={toggleEnabledDisabled || row.isNew}
                                onClick={() =>
                                  onToggleEnabled(row.id, !row.enabled)
                                }
                              />
                            )}
                          </div>
                        ) : (
                          <RowActionsMenu label={`إجراءات ${row.name}`}>
                            <RowActionItem onSelect={() => edit(row)}>
                              <Pencil aria-hidden="true" /> تعديل
                            </RowActionItem>
                            {removable && !linked && (
                              <RowActionItem
                                variant="destructive"
                                onSelect={() => setDeletingId(row.id)}
                              >
                                <Trash2 aria-hidden="true" /> حذف
                              </RowActionItem>
                            )}
                          </RowActionsMenu>
                        )}
                        {removable && !linked && (
                          <ConfirmationDialog
                            open={deletingId === row.id}
                            onOpenChange={(open) =>
                              !open && setDeletingId(null)
                            }
                            dir={dir}
                            title={"حذف " + row.name + "؟"}
                            description="يُطبّق الحذف عند حفظ تغييرات القسم."
                            confirmLabel="حذف"
                            onConfirm={() =>
                              onChange(rows.filter(({ id }) => id !== row.id))
                            }
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </RecordListTable>
            <RecordListFooter>
              <TablePagination
                data={data}
                format={formatNumber}
                onPageChange={setPage}
                onSizeChange={changeSize}
              />
            </RecordListFooter>
          </>
        ) : (
          <EmptyState title="لا توجد سجلات مطابقة" />
        )}
      </RecordListPanel>
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) edit(null);
        }}
      >
        {editing && (
          <DashboardActionDialog
            dir={dir}
            className="max-h-dvh"
            title={
              rows.some((row) => row.id === editing.id)
                ? kind === "sizes"
                  ? "تعديل المقاس"
                  : kind === "delivery"
                    ? "تعديل نقطة الاستلام"
                    : "تعديل السجل"
                : add
            }
            description="تُحفظ التعديلات عند حفظ القسم."
            icon={
              kind === "sizes" ? Ruler : kind === "delivery" ? MapPin : Pencil
            }
            illustration={<DashboardLoopieIllustration />}
          >
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (valid) {
                  onChange(next);
                  edit(null);
                }
              }}
            >
              <DetailsSection
                title={
                  kind === "sizes"
                    ? "بيانات المقاس"
                    : kind === "delivery"
                      ? "بيانات نقطة الاستلام"
                      : "بيانات السجل"
                }
                icon={
                  kind === "sizes"
                    ? Ruler
                    : kind === "delivery"
                      ? MapPin
                      : Pencil
                }
                tone="pastel"
              >
                <label className="grid gap-1">
                  الاسم
                  <Input
                    value={editing.name}
                    onChange={(e) => set("name", e.target.value)}
                  />
                </label>
                {fields.map(([key, label, type = "number"]) => (
                  <label className="grid gap-1" key={key}>
                    {label}
                    <Input
                      type={type}
                      min="0"
                      step="1"
                      value={editing[key] ?? ""}
                      onChange={(e) =>
                        set(
                          key,
                          type === "text"
                            ? e.target.value
                            : e.target.value === ""
                              ? null
                              : e.target.valueAsNumber,
                        )
                      }
                    />
                  </label>
                ))}
                {kind === "plans" && (
                  <fieldset className="grid grid-cols-2 gap-2">
                    <legend>المقاسات المدعومة</legend>
                    {sizes.map((size) => {
                      const checked = editing.sizes.includes(size.id);
                      return (
                        <label
                          key={size.id}
                          className="flex items-center gap-2"
                        >
                          <Checkbox
                            checked={checked}
                            disabled={!size.enabled && !checked}
                            onCheckedChange={(selected) =>
                              set(
                                "sizes",
                                selected
                                  ? [...editing.sizes, size.id]
                                  : editing.sizes.filter(
                                      (id) => id !== size.id,
                                    ),
                              )
                            }
                          />
                          {size.name}
                        </label>
                      );
                    })}
                  </fieldset>
                )}
                <label className="flex items-center gap-2">
                  <Switch
                    checked={editing.enabled}
                    onCheckedChange={(value) => set("enabled", value)}
                  />
                  مفعّل
                </label>
                {!valid && (
                  <p className="text-sm text-destructive">
                    تحقق من الحقول والاسم الفريد والقيم المدخلة.
                  </p>
                )}
              </DetailsSection>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => edit(null)}
                >
                  إلغاء
                </Button>
                <Button type="submit" disabled={!valid}>
                  تطبيق
                </Button>
              </DialogFooter>
            </form>
          </DashboardActionDialog>
        )}
      </Dialog>
    </section>
  );
}
