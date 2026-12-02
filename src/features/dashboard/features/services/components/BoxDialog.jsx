import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { rentalQueryKey } from "@/features/rental/api/rental-api";
import { getDashboardDirection } from "../../../dashboard-sections";
import { Button } from "../../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../ui/dialog";
import { Input } from "../../../ui/input";
import { RowActionButton } from "../../../ui/row-action-button";
import {
  boxAudiences,
  boxQueryKey,
  createBox,
  listBoxOptions,
  matchingBoxProducts,
  updateBox,
} from "../api/boxes";

export function BoxDialog({ box }) {
  const [open, setOpen] = useState(false);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (values) =>
      box ? updateBox(box.id, values) : createBox(values),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: boxQueryKey });
      setOpen(false);
      toast.success(box ? "تم حفظ تعديلات الصندوق." : "تمت إضافة الصندوق.");
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (mutation.isPending) return;
        if (next) mutation.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        {box ? (
          <RowActionButton
            label="تعديل"
            icon={Pencil}
            aria-label={`تعديل ${box.name}`}
          />
        ) : (
          <Button icon={Plus}>إضافة صندوق</Button>
        )}
      </DialogTrigger>
      <DialogContent
        dir={getDashboardDirection()}
        className="flex max-h-[calc(100dvh-2rem)] max-w-2xl flex-col overflow-hidden"
      >
        <DialogHeader className="mb-0 shrink-0 border-b pb-4 text-start">
          <DialogTitle>{box ? "تعديل صندوق" : "إضافة صندوق"}</DialogTitle>
          <DialogDescription>
            {box
              ? box.name
              : "اختر الفئة العمرية والمقاس، ثم أضف ٣ أو ٤ قطع مناسبة."}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <BoxForm
            box={box}
            mutation={mutation}
            onCancel={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function BoxForm({ box, mutation, onCancel }) {
  const [ageId, setAgeId] = useState(box?.ageId ?? "");
  const [height, setHeight] = useState(String(box?.height ?? ""));
  const [selected, setSelected] = useState(box?.productIds ?? []);
  const options = useQuery({
    queryKey: [...rentalQueryKey, "box-options"],
    queryFn: listBoxOptions,
  });
  const ages = options.data?.ages ?? [];
  const hasCurrentAge = box && ages.some((entry) => entry.id === box.ageId);
  const age = ages.find((entry) => entry.id === ageId);
  const eligible = matchingBoxProducts(
    options.data?.products ?? [],
    age,
    Number(height),
  );
  const sameSize = box?.ageId === ageId && box.height === Number(height);
  const products = sameSize
    ? [
        ...box.products,
        ...eligible.filter(({ id }) => !box.productIds.includes(id)),
      ]
    : eligible;
  const selectedIds = selected.filter((id) =>
    products.some((product) => product.id === id),
  );
  const keepsCurrentProducts =
    sameSize &&
    selectedIds.length === box.productIds.length &&
    box.productIds.every((id) => selectedIds.includes(id));
  const canSave =
    selectedIds.length >= 3 &&
    (keepsCurrentProducts ||
      selectedIds.every((id) => eligible.some((product) => product.id === id)));

  function submit(event) {
    event.preventDefault();
    if (mutation.isPending || !canSave) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    mutation.mutate({ ...values, productIds: selectedIds });
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-col">
      <div className="min-h-0 space-y-4 overflow-y-auto px-1 pb-1">
        <fieldset
          disabled={mutation.isPending}
          className="grid min-w-0 gap-4 sm:grid-cols-2"
        >
          <label className="grid gap-1 text-label">
            اسم الصندوق
            <Input
              name="name"
              defaultValue={box?.name}
              placeholder="مثال: صندوق الشتاء"
              required
              maxLength={100}
            />
          </label>
          <label className="grid gap-1 text-label">
            السعر قبل الخصم (ل.س)
            <Input
              name="price"
              defaultValue={box?.price}
              type="number"
              min="1"
              placeholder="مثال: ٥٠٠٠"
              required
            />
          </label>
          <label className="grid gap-1 text-label">
            الخصم (%)
            <Input
              name="discount"
              defaultValue={box?.discount}
              type="number"
              min="1"
              max="99"
              placeholder="مثال: ١٠"
              required
            />
          </label>
          <label className="grid gap-1 text-label">
            المدة بالساعات
            <Input
              name="hours"
              defaultValue={box?.hours}
              type="number"
              min="1"
              placeholder="مثال: ٢٤"
              required
            />
          </label>
          <label className="grid gap-1 text-label">
            الفئة العمرية
            <select
              name="ageId"
              className="h-10 rounded-md border bg-background px-2"
              required
              value={ageId}
              onChange={(event) => {
                setAgeId(event.target.value);
              }}
            >
              <option value="">اختر الفئة العمرية</option>
              {box && !hasCurrentAge && (
                <option value={box.ageId}>{box.age} شهر</option>
              )}
              {ages.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} شهر
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-label">
            المقاس بالطول (سم)
            <Input
              name="height"
              type="number"
              min="1"
              placeholder="مثال: ٩٠"
              required
              value={height}
              onChange={(event) => {
                setHeight(event.target.value);
              }}
            />
          </label>
          <label className="grid gap-1 text-label">
            الصندوق مناسب لـ
            <select
              name="audience"
              className="h-10 rounded-md border bg-background px-2"
              defaultValue={box?.audience ?? "unisex"}
            >
              {Object.entries(boxAudiences).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid min-w-0 gap-1 text-label">
            {box ? "استبدال الصورة (اختياري)" : "صورة الصندوق"}
            <span className="flex items-center gap-2">
              {box && (
                <img
                  src={box.image}
                  alt="الصورة الحالية"
                  className="size-10 shrink-0 rounded-md object-cover"
                />
              )}
              <Input
                name="image"
                type="file"
                className="min-w-0"
                accept="image/jpeg,image/png,image/webp,image/gif"
                required={!box}
              />
            </span>
          </label>
          <fieldset className="min-w-0 space-y-2 rounded-lg border bg-muted/30 p-3 sm:col-span-2">
            <legend className="px-1 text-label">
              المنتجات ({selectedIds.length}/٤)
            </legend>
            {options.isPending && !products.length ? (
              <p role="status">جارٍ تحميل المنتجات…</p>
            ) : options.isError && !products.length ? (
              <p role="alert">{options.error.message}</p>
            ) : !age && !products.length ? (
              <p>اختر الفئة العمرية لعرض المنتجات.</p>
            ) : !products.length ? (
              <p>ما في منتجات متاحة لهالعمر والمقاس.</p>
            ) : (
              products.map((product) => (
                <label
                  key={product.id}
                  className="flex items-center gap-2 text-label"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(product.id)}
                    disabled={
                      selectedIds.length === 4 &&
                      !selectedIds.includes(product.id)
                    }
                    onChange={(event) =>
                      setSelected(
                        event.target.checked
                          ? [...selectedIds, product.id]
                          : selectedIds.filter((id) => id !== product.id),
                      )
                    }
                  />
                  {product.name}
                </label>
              ))
            )}
            <p className="text-sm text-muted-foreground">
              {selectedIds.length >= 3 && !canSave
                ? "لتغيير القطع، اختر منتجات متاحة ومناسبة للعمر والمقاس."
                : "اختر ٣ أو ٤ قطع."}
            </p>
          </fieldset>
        </fieldset>
        {mutation.isError && (
          <p role="alert" className="text-label text-error">
            {mutation.error.message}
          </p>
        )}
      </div>
      <DialogFooter className="mt-3 shrink-0 border-t pt-4">
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={onCancel}
        >
          إلغاء
        </Button>
        <Button type="submit" loading={mutation.isPending} disabled={!canSave}>
          {box ? "حفظ التعديلات" : "حفظ الصندوق"}
        </Button>
      </DialogFooter>
    </form>
  );
}
