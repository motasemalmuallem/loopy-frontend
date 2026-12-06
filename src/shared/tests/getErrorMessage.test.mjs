import assert from "node:assert/strict";
import test from "node:test";
import { getErrorMessage } from "../utils/getErrorMessage.js";

test("getErrorMessage maps API errors without exposing backend messages", () => {
  assert.equal(
    getErrorMessage({
      status: 404,
      code: "NOT_FOUND",
      message: "Product not found.",
    }),
    "العنصر المطلوب غير متاح حالياً.",
  );
  assert.equal(
    getErrorMessage({ status: 503, message: "Internal Server Error" }),
    "حدث خطأ في الخادم. حاول لاحقاً.",
  );
});

test("getErrorMessage uses an Arabic fallback for unrecognized errors", () => {
  assert.equal(
    getErrorMessage({ message: "Unexpected backend text" }, "القطعة غير متاحة."),
    "القطعة غير متاحة.",
  );
});
