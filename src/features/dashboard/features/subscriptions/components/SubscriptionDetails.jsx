import { Package, Shirt } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { statusLabel, formatDate } from "../utils/subscription-display.js";
import { RenewForm, ExchangeForm } from "./SubscriptionForms.jsx";

export function SubscriptionDetails({
  subscription,
  detail,
  sizes,
  mutations,
  renewing,
  onToggleRenewal,
}) {
  if (!detail) return null;

  return (
    <div className="mt-4 space-y-3 border-t border-primary/10 pt-4">
      {detail.cycles.length ? (
        detail.cycles.map((cycle) => (
          <section
            key={cycle.id}
            className="rounded-2xl border border-primary/10 bg-background/70 p-4"
          >
            <header className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-bold">
                دورة <bdi>{cycle.id}</bdi>
              </h4>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                {statusLabel(cycle.status)}
              </span>
            </header>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatDate(cycle.periodStart)} – {formatDate(cycle.periodEnd)}
              {" · "}
              <bdi>{cycle.chargedPoints}</bdi> نقطة
            </p>
            {cycle.boxes.length ? (
              <div className="mt-3 space-y-3">
                {cycle.boxes.map((box) => (
                  <article
                    key={box.id}
                    className="rounded-xl border border-primary/10 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>
                        <Package
                          aria-hidden="true"
                          className="me-1 inline size-4 text-primary"
                        />
                        صندوق <bdi>{box.id}</bdi>
                      </strong>
                      <span className="text-sm text-muted-foreground">
                        {sizes.find(({ id }) => id === box.sizeId)?.label ??
                          box.sizeId}{" "}
                        · {statusLabel(box.status)}
                      </span>
                    </div>
                    {box.items.length ? (
                      <ul className="mt-3 divide-y divide-border/40">
                        {box.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                          >
                            <span className="min-w-0">
                              <Shirt
                                aria-hidden="true"
                                className="me-1 inline size-4 text-primary"
                              />
                              <bdi>{item.name}</bdi>
                              <span className="ms-2 text-xs text-muted-foreground">
                                {statusLabel(item.status)}
                              </span>
                              <span className="ms-2 text-xs text-muted-foreground">
                                {item.keepPricePoints == null
                                  ? "سعر الاحتفاظ غير متاح"
                                  : `${item.keepPricePoints} نقطة`}
                              </span>
                            </span>
                            {item.keepPricePoints != null && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                loading={mutations.keepItem.isPending}
                                onClick={() =>
                                  mutations.keepItem.mutate({
                                    subscriptionId: subscription.id,
                                    boxId: box.id,
                                    itemId: item.id,
                                  })
                                }
                              >
                                الاحتفاظ بالقطعة
                              </Button>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 text-sm text-muted-foreground">
                        لا توجد قطع مسجلة في هذا الصندوق.
                      </p>
                    )}
                    <ExchangeForm
                      subscriptionId={subscription.id}
                      box={box}
                      sizes={sizes}
                      mutations={mutations}
                    />
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                لا توجد صناديق في هذه الدورة.
              </p>
            )}
          </section>
        ))
      ) : (
        <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
          لا توجد دورات مسجلة لهذا الاشتراك بعد.
        </p>
      )}
      {renewing ? (
        <RenewForm
          subscriptionId={subscription.id}
          sizes={sizes}
          pickupLocations={mutations.pickupLocations}
          mutations={mutations}
        />
      ) : null}
      <Button
        type="button"
        variant="outline"
        onClick={onToggleRenewal}
        disabled={mutations.renew.isPending}
      >
        {renewing ? "إخفاء نموذج التجديد" : "تجديد الاشتراك"}
      </Button>
    </div>
  );
}
