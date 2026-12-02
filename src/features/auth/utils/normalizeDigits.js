export function normalizeDigits(value) {
  return value.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => {
    const code = digit.charCodeAt(0);
    const base = code <= 0x0669 ? 0x0660 : 0x06f0;
    return String.fromCharCode(code - base + 48);
  });
}
