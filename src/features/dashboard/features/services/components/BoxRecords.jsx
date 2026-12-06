import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import { DashboardOverlayHeader } from "@/features/dashboard/ui/dashboard-overlay";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import { Badge } from "@/shared/components/ui/badge";
import { Boxes, Eye, Package, Pencil, Percent } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/shared/components/ui/button";
import { getBox } from "../api/boxes.js";
import { boxKeys } from "../api/boxes.keys.js";
import { date, number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Dialog } from "../../../../../shared/components/ui/dialog";
import { RowActionsMenu, RowActionItem } from "../../../ui/row-actions-menu";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import { TableCell, TableRow } from "../../../../../shared/components/ui/table";
import { boxAudiences } from "../utils/box-rules.js";
import { BoxDialog } from "./BoxDialog";
import { DashboardRecordList } from "@/features/dashboard/ui/dashboard-record-list";

export function BoxSummary({ stats }) {
  if (!stats) return null;

  return (
    <SummaryMetrics
      label="ملخّص الصناديق"
      items={[
        {
          label: "إجمالي الصناديق",
          value: number(stats.total),
          icon: Boxes,
          tone: "primary",
        },
        {
          label: "القطع ضمن الصناديق",
          value: number(stats.items),
          icon: Package,
        },
        {
          label: "صناديق عليها خصم",
          value: number(stats.discounted),
          icon: Percent,
          tone: "success",
        },
      ]}
    />
  );
}

function BoxStatus({ box, checkedAt }) {
  if (box.active === false) return <Badge variant="secondary">معطّل</Badge>;
  if (Date.parse(box.endsAt) <= checkedAt)
    return <Badge variant="secondary">منتهي</Badge>;
  if (box.available === false)
    return <Badge variant="warning">غير متوفر</Badge>;
  if (box.available === true) return <Badge variant="success">متوفر</Badge>;
  return <Badge variant="secondary">{box.active ? "مفعّل" : "غير محدد"}</Badge>;
}

export function BoxRecords({ query }) {
  const ages = (query.data?.ages ?? []).map(([id, age]) => [id, `${age} شهر`]);
  return (
    <div className="space-y-4">
      <DashboardRecordList
        query={query}
        serverPaginated
        title="قائمة الصناديق"
        placeholder="اسم الصندوق أو القطعة"
        filters={[
          {
            key: "age",
            label: "الفئة العمرية",
            options: ages,
          },
          {
            key: "audience",
            label: "مناسب لـ",
            options: Object.entries(boxAudiences),
          },
        ]}
        columns={[
          "الصندوق",
          "العمر",
          "المقاس",
          "مناسب لـ",
          "المدة / الانتهاء",
          "السعر بعد الخصم",
          "الحالة",
          "الإجراءات",
        ]}
        renderRow={(box) => (
          <TableRow key={box.id}>
            <TableCell className="font-semibold">
              <div className="inline-flex items-center gap-2">
                {(box.imageUrl || box.image) && (
                  <img
                    loading="lazy"
                    src={publicMediaUrl(box.imageUrl || box.image)}
                    alt=""
                    className="size-10 rounded-md object-cover"
                  />
                )}
                {box.name}
              </div>
            </TableCell>
            <TableCell>
              {box.age == null ? (
                "—"
              ) : (
                <>
                  <bdi>{box.age}</bdi> شهر
                </>
              )}
            </TableCell>
            <TableCell>{number(box.height)} سم</TableCell>
            <TableCell>{boxAudiences[box.audience]}</TableCell>
            <TableCell>
              {box.hours == null
                ? date(box.endsAt)
                : `${number(box.hours)} ساعة`}
            </TableCell>
            <TableCell>{number(box.finalPrice)} ل.س</TableCell>
            <TableCell>
              <BoxStatus box={box} checkedAt={query.dataUpdatedAt} />
            </TableCell>
            <TableCell>
              <BoxActions box={box} />
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}

function BoxActions({ box }) {
  const [mode, setMode] = useState(null);
  return (
    <>
      <RowActionsMenu label={`إجراءات ${box.name}`}>
        <RowActionItem onSelect={() => setMode("details")}>
          <Eye aria-hidden="true" /> عرض التفاصيل
        </RowActionItem>
        <RowActionItem onSelect={() => setMode("edit")}>
          <Pencil aria-hidden="true" /> تعديل الصندوق
        </RowActionItem>
      </RowActionsMenu>
      {mode === "details" && (
        <BoxDetails box={box} onClose={() => setMode(null)} />
      )}
      {mode === "edit" && <BoxDialog box={box} onClose={() => setMode(null)} />}
    </>
  );
}

function BoxDetails({ box: summary, onClose }) {
  const detail = useQuery({
    queryKey: boxKeys.detail(summary.id),
    queryFn: ({ signal }) => getBox(summary.id, signal),
  });
  const box = detail.data;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DashboardDetailsSheet
        dir={getDashboardDirection()}
        header={
          <DashboardOverlayHeader
            title={box?.name ?? summary.name}
            description="تفاصيل السعر والقطع ضمن الصندوق."
            icon={Boxes}
          />
        }
      >
        {detail.isPending && <p role="status">جارٍ تحميل التفاصيل…</p>}
        {detail.isError && (
          <div role="alert" className="space-y-2">
            <p>تعذّر تحميل تفاصيل الصندوق.</p>
            <Button variant="outline" onClick={() => detail.refetch()}>
              إعادة المحاولة
            </Button>
          </div>
        )}
        {box && <BoxDetailContent box={box} />}
      </DashboardDetailsSheet>
    </Dialog>
  );
}

function BoxDetailContent({ box }) {
  return (
    <>
      {(box.imageUrl || box.image) && (
        <img
          loading="lazy"
          src={publicMediaUrl(box.imageUrl || box.image)}
          alt=""
          className="aspect-video w-full rounded-surface object-cover"
        />
      )}
      <p>
        <s className="text-muted-foreground">{number(box.price)} ل.س</s>{" "}
        <strong>{number(box.finalPrice)} ل.س</strong> · خصم{" "}
        {number(box.discount)}٪
      </p>
      {box.products?.length ? (
        <ul className="list-inside list-disc text-label">
          {box.products.map((product) => (
            <li key={product.id}>{product.name}</li>
          ))}
        </ul>
      ) : (
        <p className="text-label">
          عدد المنتجات: {number(box.productIds?.length ?? 0)}
        </p>
      )}
    </>
  );
}
