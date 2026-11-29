import { SectionContainer } from "@/shared/components/SectionContainer";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import ProductForm from "@/features/dashboard/features/products/ProductForm";
import { productText } from "@/features/dashboard/features/products/product-copy";
import { Badge } from "@/features/dashboard/ui/badge";
import { Button } from "@/features/dashboard/ui/button";
import { Card, CardContent } from "@/features/dashboard/ui/card";
import { Input } from "@/features/dashboard/ui/input";
import { mockEnabled, useSession } from "@/features/dashboard/session";
import {
  createSaleListing,
  listMySaleRequests,
  saleDeliveryLabels,
  saleListingsStorageKey,
  saleStatusLabels,
  selectSaleDelivery,
} from "../orders-api";

const customerFormText = (key) =>
  ({
    add: "إرسال عرض للبيع",
    unpublished: saleStatusLabels.pending_review,
  })[key] ?? productText(key);

function DeliveryForm({ onSave, pending }) {
  const [method, setMethod] = useState("pickup");
  const [information, setInformation] = useState("");
  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending && information.trim()) onSave({ method, information });
      }}
    >
      <fieldset className="flex flex-wrap gap-3">
        <legend className="text-label">طريقة التسليم</legend>
        {Object.entries(saleDeliveryLabels).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2">
            <input
              type="radio"
              checked={method === key}
              onChange={() => setMethod(key)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <label className="grid gap-1 text-label">
        {method === "pickup" ? "عنوان الاستلام" : "نقطة البيع"}
        <Input
          value={information}
          maxLength={500}
          onChange={(event) => setInformation(event.target.value)}
        />
      </label>
      <Button type="submit" loading={pending} disabled={!information.trim()}>
        تأكيد طريقة التسليم
      </Button>
    </form>
  );
}

export function CustomerSaleRequests({ renderSubmitAction } = {}) {
  const account = useSession((state) => state.account);
  const enabled = mockEnabled && account?.role === "user";
  const [editing, setEditing] = useState(false);
  const client = useQueryClient();
  useEffect(() => {
    if (!enabled) return;
    const onStorage = (event) => {
      if (event.key === saleListingsStorageKey) {
        void client.invalidateQueries({ queryKey: ["sale-requests"] });
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [client, enabled]);
  const queryKey = ["sale-requests", account?.id];
  const query = useQuery({
    queryKey,
    queryFn: listMySaleRequests,
    enabled,
    refetchOnWindowFocus: "always",
  });
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey }),
      client.invalidateQueries({ queryKey: ["admin", "orders"] }),
      client.invalidateQueries({ queryKey: ["admin", "notification-tasks"] }),
      client.invalidateQueries({ queryKey: ["admin", "notifications"] }),
    ]);
  const submit = useMutation({
    mutationFn: createSaleListing,
    onSuccess: async () => {
      await refresh();
      setEditing(false);
      toast.success("تم إرسال العرض للمراجعة.");
    },
    onError: (error) => toast.error(error.message),
  });
  const delivery = useMutation({
    mutationFn: ({ id, input }) => selectSaleDelivery(id, input),
    onSuccess: refresh,
    onError: (error) => toast.error(error.message),
  });
  if (!enabled) return null;
  return (
    <>
      {renderSubmitAction?.(() => setEditing(true))}
      <SectionContainer
        dir="rtl"
        className="grid gap-4 py-6"
        aria-labelledby="my-sale-requests"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="my-sale-requests" className="text-heading-lg">
            عروضي للبيع
          </h2>
          {!renderSubmitAction && (
            <Button onClick={() => setEditing(true)}>إرسال عرض للبيع</Button>
          )}
        </div>
        {query.isPending && <p role="status">جارٍ تحميل العروض…</p>}
        {query.isError && (
          <div role="alert">
            تعذّر تحميل العروض.{" "}
            <Button variant="outline" onClick={() => query.refetch()}>
              إعادة المحاولة
            </Button>
          </div>
        )}
        {query.data && (
          <>
            <p>
              الرصيد التجريبي: <bdi>{query.data.balance}</bdi> نقطة
            </p>
            {!query.data.requests.length && (
              <p className="text-muted-foreground">لا توجد عروض بعد.</p>
            )}
            {query.data.requests.map((listing) => (
              <Card key={listing.id}>
                <CardContent className="grid gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-heading-sm">{listing.name}</h3>
                    <Badge
                      variant={
                        listing.status === "rejected"
                          ? "destructive"
                          : listing.status === "published"
                            ? "success"
                            : "secondary"
                      }
                    >
                      {saleStatusLabels[listing.status]}
                    </Badge>
                  </div>
                  {listing.estimate && (
                    <p>
                      تم قبول العرض مبدئياً. النقاط المقدّرة:{" "}
                      <bdi>
                        {listing.estimate.minPoints}–
                        {listing.estimate.maxPoints}
                      </bdi>
                      .
                    </p>
                  )}
                  {listing.rejectionReason && (
                    <p>سبب الرفض: {listing.rejectionReason}</p>
                  )}
                  {listing.status === "approved" && (
                    <DeliveryForm
                      pending={delivery.isPending}
                      onSave={(input) =>
                        delivery.mutate({ id: listing.id, input })
                      }
                    />
                  )}
                  {listing.delivery && (
                    <p>
                      {saleDeliveryLabels[listing.delivery.method]} ·{" "}
                      {listing.delivery.information}
                    </p>
                  )}
                  {listing.walletTransaction && (
                    <p>
                      تم استلام المنتج وإضافة{" "}
                      <bdi>{listing.walletTransaction.amount}</bdi> نقطة إلى
                      رصيدك.
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </>
        )}
        {editing && (
          <ProductForm
            requireApproval
            t={customerFormText}
            onClose={() => setEditing(false)}
            onSave={(input) => submit.mutateAsync(input).catch(() => {})}
          />
        )}
      </SectionContainer>
    </>
  );
}
