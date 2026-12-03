const pointsFormat = new Intl.NumberFormat("ar-SY", {
  maximumFractionDigits: 18,
});

export const formatPoints = (value) => pointsFormat.format(value);

export const exactAmount = /^(?:0|[1-9]\d{0,29})(?:\.\d{1,18})?$/;

export function amountUnits(value, scale = 18) {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole + fraction.padEnd(scale, "0"));
}

export function hasInsufficientPoints(balance, total) {
  const values = [String(balance), String(total)];
  if (!values.every((value) => /^-?\d+(?:\.\d+)?$/.test(value))) return false;
  const scale = Math.max(
    ...values.map((value) => value.split(".")[1]?.length ?? 0),
  );
  return amountUnits(values[0], scale) < amountUnits(values[1], scale);
}
