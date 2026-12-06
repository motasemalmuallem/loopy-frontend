import assert from "node:assert/strict";
import test from "node:test";
import {
  getStatusLabel,
  getStatusValueLabel,
  statusLabels,
} from "../utils/statusLabels.js";

test("status labels translate API enums regardless of letter case", () => {
  assert.equal(getStatusLabel("DELIVERED"), "تم التوصيل");
  assert.equal(getStatusLabel("out_for_delivery"), "قيد التوصيل");
  assert.equal(getStatusLabel("GOOD"), "جيدة");
  assert.equal(statusLabels.DELIVERED, "تم التوصيل");
});

test("unknown API statuses use a generic Arabic label", () => {
  assert.equal(getStatusLabel("SOME_FUTURE_STATUS"), "تحديث");
  assert.equal(getStatusLabel(undefined), "تحديث");
  assert.equal(getStatusValueLabel("SOME_FUTURE_STATUS"), "تحديث");
});
