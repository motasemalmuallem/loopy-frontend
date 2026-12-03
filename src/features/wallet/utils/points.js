const pointsFormat = new Intl.NumberFormat("ar-SY", {
  maximumFractionDigits: 18,
});

export const formatPoints = (value) => pointsFormat.format(value);

export const exactAmount = /^(?:0|[1-9]\d{0,29})(?:\.\d{1,18})?$/;

export function amountUnits(value) {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole + fraction.padEnd(18, "0"));
}
