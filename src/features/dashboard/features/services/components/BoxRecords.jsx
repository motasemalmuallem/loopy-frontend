import { useQuery } from "@tanstack/react-query";
import { Boxes, Eye, Package, Percent } from "lucide-react";
import { number } from "@/features/dashboard/api/admin-api";
import { getDashboardDirection } from "../../../dashboard-sections";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../ui/dialog";
import { RowActionButton } from "../../../ui/row-action-button";
import { SummaryMetrics } from "../../../ui/summary-metrics";
import { TableCell, TableRow } from "../../../ui/table";
import { boxAudiences, boxQueryKey, listBoxes } from "../api/boxes";
import { BoxDialog } from "./BoxDialog";
import { ServiceRecordList } from "./ServiceRecordList";

export function BoxRecords() {
  const query = useQuery({ queryKey: boxQueryKey, queryFn: listBoxes });
  const boxes = query.data ?? [];
  const ages = [...new Map(boxes.map((box) => [box.ageId, `${box.age} شهر`]))];
  return (
    <div className="space-y-4">
      {query.data && (
        <SummaryMetrics
          label="ملخّص الصناديق"
          items={[
            {
              label: "إجمالي الصناديق",
              value: number(boxes.length),
              icon: Boxes,
              tone: "primary",
            },
            {
              label: "القطع ضمن الصناديق",
              value: number(
                boxes.reduce((total, box) => total + box.products.length, 0),
              ),
              icon: Package,
            },
            {
              label: "صناديق عليها خصم",
              value: number(boxes.filter((box) => box.discount > 0).length),
              icon: Percent,
              tone: "success",
            },
          ]}
        />
      )}
      <ServiceRecordList
        query={query}
        title="قائمة الصناديق"
        placeholder="اسم الصندوق أو القطعة"
        search={(box) =>
          [box.name, ...box.products.map(({ name }) => name)].join(" ")
        }
        filters={[
          {
            key: "age",
            label: "الفئة العمرية",
            options: ages,
            value: (box) => box.ageId,
          },
          {
            key: "audience",
            label: "مناسب لـ",
            options: Object.entries(boxAudiences),
            value: (box) => box.audience,
          },
        ]}
        columns={[
          "الصندوق",
          "العمر",
          "المقاس",
          "مناسب لـ",
          "المدة",
          "السعر بعد الخصم",
          "الإجراءات",
        ]}
        renderRow={(box) => (
          <TableRow key={box.id}>
            <TableCell className="font-semibold">
              <div className="inline-flex items-center gap-2">
                <img
                  src={box.image}
                  alt=""
                  className="size-10 rounded-md object-cover"
                />
                {box.name}
              </div>
            </TableCell>
            <TableCell>
              <bdi>{box.age}</bdi> شهر
            </TableCell>
            <TableCell>{number(box.height)} سم</TableCell>
            <TableCell>{boxAudiences[box.audience]}</TableCell>
            <TableCell>{number(box.hours)} ساعة</TableCell>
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

function BoxDetails({ box }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <RowActionButton
          label="عرض"
          icon={Eye}
          aria-label={`عرض تفاصيل ${box.name}`}
        />
      </DialogTrigger>
      <DialogContent
        dir={getDashboardDirection()}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>{box.name}</DialogTitle>
          <DialogDescription>
            تفاصيل السعر والقطع ضمن الصندوق.
          </DialogDescription>
        </DialogHeader>
        <img
          src={box.image}
          alt=""
          className="aspect-video w-full rounded-surface object-cover"
        />
        <p>
          <s className="text-muted-foreground">{number(box.price)} ل.س</s>{" "}
          <strong>{number(box.finalPrice)} ل.س</strong> · خصم{" "}
          {number(box.discount)}٪
        </p>
        <ul className="list-inside list-disc text-label">
          {box.products.map((product) => (
            <li key={product.id}>{product.name}</li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
