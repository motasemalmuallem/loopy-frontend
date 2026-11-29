import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("individual moderation preserves order history and exports the filtered catalog", async (t) => {
  const storage = new Map();
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  });
  t.after(() => {
    delete globalThis.sessionStorage;
  });
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  t.after(() => server.close());
  const session = await server.ssrLoadModule(
    "/src/features/dashboard/admin/session.js",
  );
  const api = await server.ssrLoadModule(
    "/src/features/dashboard/features/products/products-service.js",
  );
  session.enterDemo("user-1");
  assert.throws(() => api.exportProductsCsv(""));
  await assert.rejects(api.changeProduct({ id: "knit", action: "archive" }));
  session.enterDemo("admin-demo");
  const query = "size=5&page=2&sort=price-asc";
  const catalog = await api.listProducts(query);
  const csv = api.exportProductsCsv(query);
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.equal(csv.split("\r\n").length, catalog.total + 1);
  const filtered = api.exportProductsCsv(
    "status=unpublished&sort=price-desc&page=2",
  );
  const expected = await api.listProducts("status=unpublished&sort=price-desc");
  assert.deepEqual(
    filtered
      .split("\r\n")
      .slice(1)
      .map((line) => line.split(",")[0]),
    expected.rows.map((row) => '"' + row.id + '"'),
  );
  const editable = await api.getProduct("knit");
  const unpublished = await api.saveProduct({
    id: editable.id,
    values: {
      ...editable,
      description: editable.description || "updated",
      publicationStatus: "unpublished",
    },
    retained: editable.images,
    files: [],
  });
  assert.equal(unpublished.status, "unpublished");
  const republished = await api.saveProduct({
    id: unpublished.id,
    values: {
      ...unpublished,
      publicationStatus: "published",
    },
    retained: unpublished.images,
    files: [],
  });
  assert.equal(republished.status, "published");
  for (const action of ["hide", "publish", "archive"]) {
    await api.changeProduct({ id: "knit", action });
  }
  const archived = await api.getProduct("knit");
  assert.equal(archived.status, "archived");
  await assert.rejects(
    api.saveProduct({
      id: archived.id,
      values: { ...archived, publicationStatus: "published" },
      retained: archived.images,
      files: [],
    }),
    /transition/,
  );
  assert.equal(archived.orderHistory[0].unitPoints, 520);
  const actor = session.useSession.getState().account.name;
  for (const event of archived.activity.slice(0, 3)) {
    assert.equal(event.actor, actor);
    assert.ok(Number.isFinite(Date.parse(event.at)));
  }
  assert.deepEqual(
    archived.activity.map((e) => e.type),
    ["archive", "publish", "hide", "publish", "hide", "createdEvent"],
  );
  const edited = await api.saveProduct({
    id: archived.id,
    values: {
      ...archived,
      name: '=TEST("quoted",1)',
      description: "updated",
      price: 501,
      stock: 9,
    },
    retained: archived.images,
    files: [],
  });
  const detail = await api.getProduct(edited.id);
  assert.deepEqual(detail.orderHistory, archived.orderHistory);
  assert.deepEqual(
    detail.activity.slice(0, 3).map((e) => e.type),
    ["stockEvent", "priceEvent", "updatedEvent"],
  );
  assert.equal(detail.activity.at(-1).actor, archived.activity.at(-1).actor);
  assert.ok(
    api.exportProductsCsv("q=knit").includes('"\'=TEST(""quoted"",1)"'),
  );
});
