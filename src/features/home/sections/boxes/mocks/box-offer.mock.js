export function loadMockBoxOffer() {
  const durationSeconds = 3 * 86400 + 4 * 3600 + 12 * 60 + 30;

  return {
    title: "أول خزانة صغيرة",
    itemsCount: 3,
    oldPrice: 1200,
    price: 960,
    discountPercent: 25,
    endsAt: Date.now() + durationSeconds * 1000,
  };
}
