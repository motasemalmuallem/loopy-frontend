import { Boxes, Eye, Package, Percent } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/shared/components/ui/button";
import { getBox } from "../api/boxes.js";
import { boxKeys } from "../api/boxes.keys.js";
import { date, number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../../../shared/components/ui/dialog";
import { RowActionButton } from "../../../ui/row-action-button";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import { TableCell, TableRow } from "../../../../../shared/components/ui/table";
import { boxAudiences } from "../utils/box-rules.js";
import { BoxDialog } from "./BoxDialog";
import { ServiceRecordList } from "./ServiceRecordList";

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

export function BoxRecords({ query }) {
  const ages = (query.data?.ages ?? []).map(([id, age]) => [id, `${age} شهر`]);
  return (
    <div className="space-y-4">
      <ServiceRecordList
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
          "الإجراءات",
        ]}
        renderRow={(box) => (
          <TableRow key={box.id}>
            <TableCell className="font-semibold">
              <div className="inline-flex items-center gap-2">
                {box.image && (
                  <img
                    src={box.image}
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
              <div className="inline-flex items-center gap-1">
                <BoxDetails box={box} />
                <BoxDialog box={box} />
              </div>
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}

function BoxDetails({ box: summary }) {
  const [open, setOpen] = useState(false);
  const detail = useQuery({
    queryKey: boxKeys.detail(summary.id),
    queryFn: ({ signal }) => getBox(summary.id, signal),
    enabled: open,
  });
  const box = detail.data;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <RowActionButton
          label="عرض"
          icon={Eye}
          aria-label={`عرض تفاصيل ${summary.name}`}
        />
      </DialogTrigger>
      <DialogContent
        dir={getDashboardDirection()}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>{box?.name ?? summary.name}</DialogTitle>
          <DialogDescription>
            تفاصيل السعر والقطع ضمن الصندوق.
          </DialogDescription>
        </DialogHeader>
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
      </DialogContent>
    </Dialog>
  );
}

function BoxDetailContent({ box }) {
  return (
    <>
      {box.image && (
        <img
          src={box.image}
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
