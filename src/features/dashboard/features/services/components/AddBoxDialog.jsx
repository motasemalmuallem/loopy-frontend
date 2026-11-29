import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { rentalQueryKey } from "@/features/rental/rental-api";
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
import {
  boxAudiences,
  boxQueryKey,
  createBox,
  listBoxOptions,
  matchingBoxProducts,
} from "../api/boxes";

export function AddBoxDialog() {
  const [open, setOpen] = useState(false);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: createBox,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: boxQueryKey });
      setOpen(false);
      toast.success("تمت إضافة الصندوق.");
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
        <Button icon={Plus}>إضافة صندوق</Button>
      </DialogTrigger>
      <DialogContent
        dir={getDashboardDirection()}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>إضافة صندوق</DialogTitle>
          <DialogDescription>
            اختر الفئة العمرية والمقاس، ثم أضف ٣ أو ٤ قطع مناسبة.
          </DialogDescription>
        </DialogHeader>
        <BoxForm mutation={mutation} onCancel={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function BoxForm({ mutation, onCancel }) {
  const [ageId, setAgeId] = useState("");
  const [height, setHeight] = useState("");
  const [selected, setSelected] = useState([]);
  const options = useQuery({
    queryKey: [...rentalQueryKey, "box-options"],
    queryFn: listBoxOptions,
  });
  const age = options.data?.ages.find((entry) => entry.id === ageId);
  const products = matchingBoxProducts(
    options.data?.products ?? [],
    age,
    Number(height),
  );
  const selectedIds = selected.filter((id) =>
    products.some((product) => product.id === id),
  );

  function submit(event) {
    event.preventDefault();
    if (mutation.isPending) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    mutation.mutate({ ...values, productIds: selectedIds });
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <fieldset
        disabled={mutation.isPending}
        className="grid min-w-0 gap-4 sm:grid-cols-2"
      >
        <label className="grid gap-1 text-label">
          اسم الصندوق
          <Input
            name="name"
            placeholder="مثال: صندوق الشتاء"
            required
            maxLength={100}
          />
        </label>
        <label className="grid gap-1 text-label">
          السعر قبل الخصم (ل.س)
          <Input
            name="price"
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
              setSelected([]);
            }}
          >
            <option value="">اختر الفئة العمرية</option>
            {options.data?.ages.map((entry) => (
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
              setSelected([]);
            }}
          />
        </label>
        <label className="grid gap-1 text-label">
          الصندوق مناسب لـ
          <select
            name="audience"
            className="h-10 rounded-md border bg-background px-2"
            defaultValue="unisex"
          >
            {Object.entries(boxAudiences).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-label">
          صورة الصندوق
          <Input
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            required
          />
        </label>
        <fieldset className="min-w-0 space-y-2 rounded-md border p-3 sm:col-span-2">
          <legend className="px-1 text-label">
            المنتجات ({selectedIds.length}/٤)
          </legend>
          {options.isPending ? (
            <p role="status">جارٍ تحميل المنتجات…</p>
          ) : options.isError ? (
            <p role="alert">{options.error.message}</p>
          ) : !age ? (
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
        </fieldset>
      </fieldset>
      {mutation.isError && (
        <p role="alert" className="text-label text-error">
          {mutation.error.message}
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={onCancel}
        >
          إلغاء
        </Button>
        <Button
          type="submit"
          loading={mutation.isPending}
          disabled={selectedIds.length < 3}
        >
          حفظ الصندوق
        </Button>
      </DialogFooter>
    </form>
  );
}
