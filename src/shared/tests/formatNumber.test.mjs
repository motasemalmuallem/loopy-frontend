import assert from "node:assert/strict";
import test from "node:test";
import { formatNumber } from "../utils/formatNumber.js";

test("formatNumber consistently uses Western digits and separators", () => {
  assert.equal(formatNumber(1234), "1,234");
  assert.equal(formatNumber(1234.5), "1,234.5");
});

test("formatNumber supports per-use precision without changing the locale", () => {
  assert.equal(
    formatNumber(1234.567, { maximumFractionDigits: 2 }),
    "1,234.57",
  );
});
