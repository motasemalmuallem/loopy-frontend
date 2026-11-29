import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/authStore";
import { useSession } from "@/features/dashboard/admin/session";
import { Button } from "@/features/dashboard/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/features/dashboard/ui/dialog";
import { Input } from "@/features/dashboard/ui/input";
import { availableCatalog, rentalQueryKey, requestRental } from "./rental-api";

const number = new Intl.NumberFormat("ar-SY");

export function RentalCatalog() {
  const catalog = useQuery({
    queryKey: [...rentalQueryKey, "catalog"],
    queryFn: availableCatalog,
  });
  const user = useAuthStore((state) => (state.accessToken ? state.user : null));
  const demoAccount = useSession((state) => state.account);
  const signedIn = Boolean((user ?? demoAccount)?.id);
  return (
    <section
      dir="rtl"
      className="mx-auto max-w-6xl space-y-4 px-4 pb-12"
      aria-labelledby="rental-products-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="rental-products-title" className="text-2xl font-bold">
          منتجات للإيجار
        </h2>
        {!user && (
          <Button asChild variant="outline">
            <Link to="/login">
              {demoAccount ? "تبديل الحساب التجريبي" : "دخول تجريبي"}
            </Link>
          </Button>
        )}
      </div>
      {catalog.isPending ? (
        <p role="status">جارٍ تحميل المنتجات…</p>
      ) : catalog.isError ? (
        <p role="alert">تعذّر تحميل المنتجات.</p>
      ) : !catalog.data.length ? (
        <p>ما في منتجات متاحة للإيجار حالياً.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.data.map((product) => (
            <li
              key={product.id}
              className="overflow-hidden rounded-lg border bg-card text-card-foreground"
            >
              {product.image && (
                <img
                  src={product.image}
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                />
              )}
              <div className="space-y-3 p-4">
                <h3 className="font-semibold">{product.name}</h3>
                <p>{number.format(product.dailyRate)} ل.س / ٢٤ ساعة</p>
                {product.pending ? (
                  <p className="text-sm text-muted-foreground">
                    في طلب قيد المراجعة
                  </p>
                ) : signedIn ? (
                  <RentProductDialog product={product} />
                ) : (
                  <Button asChild>
                    <Link to="/sign-in">سجّل الدخول للاستئجار</Link>
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RentProductDialog({ product }) {
  const [open, setOpen] = useState(false);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: requestRental,
    onSuccess: async () => {
      setOpen(false);
      await Promise.all([
        client.invalidateQueries({ queryKey: rentalQueryKey }),
        client.invalidateQueries({ queryKey: ["admin", ...rentalQueryKey] }),
      ]);
      toast.success("تم إرسال طلب الإيجار للمراجعة.");
    },
  });

  function submit(event) {
    event.preventDefault();
    if (mutation.isPending) return;
    mutation.mutate({
      productId: product.id,
      reference: new FormData(event.currentTarget).get("reference"),
    });
  }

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
        <Button>استئجار</Button>
      </DialogTrigger>
      <DialogContent dir="rtl">
        <DialogHeader>
          <DialogTitle>استئجار {product.name}</DialogTitle>
          <DialogDescription>
            {number.format(product.dailyRate)} ل.س لمدة ٢٤ ساعة. أدخل مرجع حوالة
            شام كاش تجريبي لمراجعة الطلب.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <label className="grid gap-1 text-sm">
            مرجع حوالة شام كاش
            <Input
              name="reference"
              placeholder="مثال: DEMO-123"
              required
              maxLength={100}
              disabled={mutation.isPending}
            />
          </label>
          {mutation.isError && (
            <p role="alert" className="text-sm text-error">
              {mutation.error.message}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" loading={mutation.isPending}>
              إرسال الطلب
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
