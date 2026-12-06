import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createAdminProductSchema,
  productSchema,
} from "../schemas/product.schema.js";
import { saleRequestInput } from "../../../../seller/schemas/saleRequest.js";

const validProduct = {
  name: "جاكيت شتوي",
  description: "جاكيت بحالة جيدة",
  condition: "used",
  price: 250,
  stock: 2,
  minAge: 24,
  maxAge: 36,
  minHeight: 86,
  maxHeight: 98,
};

function messageFor(result, field) {
  return result.error.issues.find((issue) => issue.path[0] === field)?.message;
}

test("product schema returns specific Arabic messages for invalid fields", () => {
  for (const [field, value, message] of [
    ["name", "  ", "اسم المنتج مطلوب."],
    ["description", "  ", "الوصف مطلوب."],
    ["price", 0, "السعر يجب أن يكون أكبر من صفر."],
    ["minAge", -1, "العمر الأدنى لا يمكن أن يكون سالباً."],
    ["minHeight", 0, "الطول الأدنى يجب أن يكون أكبر من صفر."],
  ]) {
    const result = productSchema.safeParse({ ...validProduct, [field]: value });
    assert.equal(messageFor(result, field), message);
  }
});

test("admin product schema preserves valid input and checks age and height ranges", () => {
  const valid = createAdminProductSchema.safeParse({
    ...validProduct,
    sizeId: "550e8400-e29b-41d4-a716-446655440000",
  });
  assert.equal(valid.success, true);

  const invalidAge = productSchema.safeParse({
    ...validProduct,
    minAge: 48,
    maxAge: 36,
  });
  assert.equal(
    messageFor(invalidAge, "maxAge"),
    "العمر الأقصى يجب أن يكون أكبر من أو مساوياً للعمر الأدنى.",
  );

  const invalidHeight = productSchema.safeParse({
    ...validProduct,
    minHeight: 110,
    maxHeight: 98,
  });
  assert.equal(
    messageFor(invalidHeight, "maxHeight"),
    "الطول الأقصى يجب أن يكون أكبر من أو مساوياً للطول الأدنى.",
  );
});

test("sale request schema returns specific Arabic validation messages", () => {
  const validSaleRequest = {
    name: "فستان للمناسبات",
    description: "فستان بحالة جيدة",
    condition: "used",
    stock: "1",
    minAge: "24",
    maxAge: "36",
    minHeight: "86",
    maxHeight: "98",
  };
  assert.equal(saleRequestInput.safeParse(validSaleRequest).success, true);

  const invalidName = saleRequestInput.safeParse({
    ...validSaleRequest,
    name: "  ",
  });
  assert.equal(messageFor(invalidName, "name"), "اسم المنتج مطلوب.");

  const invalidStock = saleRequestInput.safeParse({
    ...validSaleRequest,
    stock: "0",
  });
  assert.equal(
    messageFor(invalidStock, "stock"),
    "كمية المخزون: الحد الأدنى 1.",
  );

  const invalidAgeRange = saleRequestInput.safeParse({
    ...validSaleRequest,
    minAge: "48",
  });
  assert.equal(
    messageFor(invalidAgeRange, "maxAge"),
    "العمر الأقصى يجب أن يكون أكبر من أو مساوياً للعمر الأدنى.",
  );
});
