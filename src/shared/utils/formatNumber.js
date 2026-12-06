const defaultFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 18,
});

export function formatNumber(value, options) {
  const formatter = options
    ? new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 18,
        ...options,
      })
    : defaultFormatter;
  return formatter.format(value);
}
