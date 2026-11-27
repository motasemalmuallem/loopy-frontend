/** Build the allocation before changing any units, credit, or cycle history. */
export function allocation({
  box,
  subscription,
  plan,
  units,
  cycles,
  exchange,
  boxes,
}) {
  const candidates = units
    .filter((u) => u.size === box.size && u.status === "available")
    .slice(0, plan?.pieceCount ?? 0);
  const source = cycles.find((c) => c.id === exchange?.fromBoxId);
  const previous = boxes.find((b) => b.id === source?.id);
  const returned = source?.items.filter((i) => i.status === "borrowed") ?? [];
  const returnedUnits = returned.map((i) =>
    units.find((u) => u.id === i.garmentUnitId),
  );
  const validExchange =
    !exchange ||
    (source &&
      previous?.status === "delivered" &&
      exchange.status === "pending" &&
      !exchange.toBoxId &&
      exchange.subscriptionId === subscription?.id &&
      source.subscriptionId === subscription?.id &&
      exchange.requestedSize === box.size &&
      plan?.sizes.includes(source.size) &&
      plan.sizes.indexOf(box.size) > plan.sizes.indexOf(source.size) &&
      exchange.returnBoxItemIds.length === returned.length &&
      returned.every((i) => exchange.returnBoxItemIds.includes(i.id)) &&
      returnedUnits.every((u) => u?.status === "delivered"));
  const ready = Boolean(
    plan?.pieceCount > 0 &&
    plan.sizes.includes(box.size) &&
    subscription?.status === "active" &&
    box.status === "awaiting_preparation" &&
    !cycles.some((c) => c.id === box.id) &&
    validExchange &&
    candidates.length === plan.pieceCount,
  );
  return { ready, candidates, returned, returnedUnits, source, previous };
}
export function deliverBox(context) {
  const prepared = allocation(context);
  if (!prepared.ready)
    throw Error(
      "يتعذّر التسليم قبل اكتمال تجهيز القطع والتحقق من حالة الصندوق.",
    );
  const { box, exchange, plan, subscription, cycles } = context;
  const deliveredAt = new Date().toISOString();
  const items = prepared.candidates.map((u) => ({
    id: box.id + "-" + u.id,
    garmentUnitId: u.id,
    status: "borrowed",
  }));
  cycles.push({
    id: box.id,
    subscriptionId: subscription.id,
    size: box.size,
    status: "delivered",
    deliveredAt,
    price: plan.monthlyPrice,
    currency: plan.currency,
    items,
  });
  for (const u of prepared.candidates) u.status = "delivered";
  box.status = "delivered";
  box.deliveryDate = deliveredAt;
  if (exchange) {
    prepared.previous.status = "returned";
    prepared.source.status = "returned";
    for (const item of prepared.returned) item.status = "returned";
    for (const unit of prepared.returnedUnits) unit.status = "awaiting_care";
    exchange.status = "completed";
    exchange.toBoxId = box.id;
    subscription.size = box.size;
  }
}
