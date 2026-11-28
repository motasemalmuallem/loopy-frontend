import assert from "node:assert/strict";
import { test } from "node:test";
import { filterProducts, matchingProducts } from "./product-rules.js";

const products = [
  {
    id: "stripe",
    minAge: 18,
    maxAge: 48,
    minHeight: 80,
    maxHeight: 108,
    price: 380,
  },
  {
    id: "romper",
    minAge: 0,
    maxAge: 18,
    minHeight: 48,
    maxHeight: 84,
    price: 330,
  },
  {
    id: "waistcoat",
    minAge: 18,
    maxAge: 60,
    minHeight: 78,
    maxHeight: 118,
    price: 450,
  },
].map((product) => ({ ...product, createdAt: "2026-11-20T09:00:00Z" }));

function matchingIds(bounds) {
  return filterProducts(products, new URLSearchParams(bounds)).rows.map(
    (product) => product.id,
  );
}

test("age filters require the entire product range to fit the requested bounds", () => {
  assert.deepEqual(matchingIds({ ageFrom: 18, ageTo: 48 }), ["stripe"]);
  assert.deepEqual(matchingIds({ ageFrom: 18 }), ["stripe", "waistcoat"]);
  assert.deepEqual(matchingIds({ ageTo: 48 }), ["stripe", "romper"]);
});

test("height and price bounds work together and include exact matches", () => {
  assert.deepEqual(matchingIds({ heightFrom: 80, heightTo: 108 }), ["stripe"]);
  assert.deepEqual(matchingIds({ heightTo: 110, priceTo: 380 }), [
    "stripe",
    "romper",
  ]);
});

test("publication filters group internal workflow states without replacing condition", () => {
  const listings = [
    "published",
    "pending",
    "rejected",
    "hidden",
    "archived",
  ].map((status) => ({
    id: status,
    name: status,
    status,
    condition: "used",
    createdAt: "2026-11-20T09:00:00Z",
  }));
  const matchingStatus = (status) =>
    matchingProducts(
      listings,
      new URLSearchParams({ status, condition: "used" }),
    ).map((product) => product.id);

  assert.deepEqual(matchingStatus("published"), ["published"]);
  assert.deepEqual(matchingStatus("unpublished"), [
    "pending",
    "rejected",
    "hidden",
    "archived",
  ]);
});
