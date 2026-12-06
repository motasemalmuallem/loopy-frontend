import assert from "node:assert/strict";
import test from "node:test";
import { pieceRequestSchema } from "../schemas/pieceRequest.schema.js";

const validRequest = {
  name: "ريم حسن",
  phone: "0912345678",
  product: "فستان للمناسبات",
  age: "4 سنوات",
  link: "https://example.com/item",
  code: "",
  details: "",
  photo: [],
};

test("piece request schema accepts a complete request", () => {
  assert.equal(pieceRequestSchema.safeParse(validRequest).success, true);
});

test("piece request schema requires each essential field", () => {
  for (const [field, message] of [
    ["name", "الاسم مطلوب."],
    ["phone", "رقم التواصل مطلوب."],
    ["product", "اسم القطعة مطلوب."],
    ["age", "أدخل العمر أو المقاس."],
  ]) {
    const result = pieceRequestSchema.safeParse({
      ...validRequest,
      [field]: "   ",
    });
    assert.equal(result.success, false);
    assert.ok(
      result.error.issues.some(
        (issue) => issue.path[0] === field && issue.message === message,
      ),
    );
  }
});

test("piece request validates optional links and requires a reference or photo", () => {
  const invalidLink = pieceRequestSchema.safeParse({
    ...validRequest,
    link: "not a URL",
  });
  assert.ok(
    invalidLink.error.issues.some(
      (issue) =>
        issue.path[0] === "link" && issue.message === "أدخل رابطاً صالحاً.",
    ),
  );

  const missingReference = pieceRequestSchema.safeParse({
    ...validRequest,
    link: "",
  });
  assert.ok(
    missingReference.error.issues.some(
      (issue) =>
        issue.path[0] === "details" &&
        issue.message === "أضف صورة أو رابطاً أو رقم منتج أو وصفاً للقطعة.",
    ),
  );

  assert.equal(
    pieceRequestSchema.safeParse({
      ...validRequest,
      link: "",
      photo: [{ size: 12 }],
    }).success,
    true,
  );
});
