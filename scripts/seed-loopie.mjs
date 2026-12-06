import { createHash } from "node:crypto";
import { open, readFile, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { loadEnvFile } from "node:process";
import axios from "axios";
import * as seedData from "./loopie-seed-data.mjs";

const batch = process.env.LOOPIE_SEED_BATCH ?? "1";
const { boxes, collection, plans } =
  batch === "2" ? seedData.secondBatch : seedData;

const localEnv = new URL("../.env.seed.local", import.meta.url);
const lockPath = new URL("../.loopie-seed.lock.local", import.meta.url);
const contract = JSON.parse(
  await readFile(new URL("../loopie-api.openapi.json", import.meta.url)),
);
const report = { added: [], deleted: [], errors: [] };
const skipped = [
  "لا يوجد مسار حذف موثّق للمنتجات والصناديق ومخزون الإيجار وخطط الاشتراك والطلبات.",
  "طلبات الشراء وحجوزات الإيجار والاشتراكات الفعلية مستبعدة لأنها قد تغيّر النقاط أو معاملات الحساب. تُضاف خطط الاشتراك فقط.",
  "الحسابات والملفات الشخصية والأطفال والصلاحيات والأرصدة مستبعدة. عروض البيع تبقى قيد المراجعة.",
  "لا يوجد مسار إنشاء مستقل للخدمات أو الإشعارات أو المهام. الخدمات تشمل الصناديق ومخزون الإيجار.",
];
const tag = " · عرض Loopie";
const seededName = (name) => name + tag;
const digest = (value) => createHash("sha256").update(value).digest("hex");
const emit = (value) => console.log(JSON.stringify(value, null, 2));
const paths = {
  products: "/admin/products",
  models: "/admin/rentals/models",
  options: "/admin/rentals/options",
  units: "/admin/rentals/units",
  boxes: "/admin/boxes",
  plans: "/admin/plans",
  sales: "/me/sale-requests",
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function array(value, label) {
  assert(Array.isArray(value), `Unexpected list response for ${label}`);
  return value;
}

function exactlyOne(rows, predicate, label) {
  const matches = rows.filter(predicate);
  assert(
    matches.length <= 1,
    `Multiple matches for ${label}; resolve before applying.`,
  );
  return matches[0];
}

function inventorySpec() {
  return collection.map((piece) => ({
    ...piece,
    productName: seededName(piece.name),
    modelName: seededName(`${piece.name} للإيجار`),
    saleName: seededName(`عرض بيع: ${piece.name}`),
    assetCode: `LOOPIE-SHOWCASE-${piece.key.toUpperCase()}`,
  }));
}

async function loadImages() {
  const directory =
    process.env.LOOPIE_SEED_IMAGE_DIR ||
    join(homedir(), "Downloads", "Loopie", "webp-under-200kb");
  const names = new Set([...collection, ...boxes].map(({ image }) => image));
  const images = new Map();
  for (const name of names) {
    const source =
      batch === "2" && collection.some((piece) => piece.image === name)
        ? new URL(`../src/assets/images/admin/${name}`, import.meta.url)
        : join(directory, name);
    const bytes = await readFile(source);
    assert(
      bytes.length < 200_000 &&
        bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP",
      `Expected WebP under 200 KB: ${name}`,
    );
    images.set(name, { bytes, sha256: digest(bytes) });
  }
  return images;
}

function form(values, imageName, images, field = "images") {
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) body.append(key, value);
  body.append(
    field,
    new Blob([images.get(imageName).bytes], { type: "image/webp" }),
    imageName,
  );
  return body;
}

function makeApi(origin) {
  const client = axios.create({
    baseURL: origin,
    timeout: 20_000,
    maxRedirects: 0,
  });
  return async (method, path, { token, data, params } = {}) => {
    const documentedPath = path.replace(
      /\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}(?=\/|$)/gi,
      "/{id}",
    );
    assert(
      contract.paths[documentedPath]?.[method],
      `Undocumented endpoint: ${method} ${documentedPath}`,
    );
    try {
      const response = await client.request({
        method,
        url: path,
        data,
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      return response.data?.data ?? response.data;
    } catch (error) {
      const status = error.response?.status ?? error.code ?? "network error";
      throw new Error(`${method.toUpperCase()} ${documentedPath}: ${status}`);
    }
  };
}

async function session(api, kind, expectedRole) {
  const admin = kind === "email";
  const identifier =
    process.env[admin ? "LOOPIE_SEED_ADMIN_EMAIL" : "LOOPIE_SEED_USER_PHONE"];
  const password =
    process.env[
      admin ? "LOOPIE_SEED_ADMIN_PASSWORD" : "LOOPIE_SEED_USER_PASSWORD"
    ];
  assert(
    identifier && password,
    `Missing ${expectedRole} credentials in .env.seed.local`,
  );
  const login = await api("post", `/api/v1/auth/login/${kind}`, {
    data: { [admin ? "email" : "phoneNumber"]: identifier, password },
  });
  assert(
    login?.accessToken,
    `No ${expectedRole} session token; OTP may be required.`,
  );
  const profile = await api("get", "/api/v1/me", { token: login.accessToken });
  assert(
    profile?.id && profile.role === expectedRole,
    `Expected ${expectedRole} account.`,
  );
  return { id: profile.id, token: login.accessToken };
}

async function paged(get, path) {
  const rows = [];
  for (let page = 1; ; page++) {
    const result = await get(path, { page, size: 50 });
    assert(
      Number.isInteger(result?.pages) && result.page === page,
      `Unexpected pagination for ${path}`,
    );
    rows.push(...array(result.rows, path));
    if (page >= result.pages) return rows;
  }
}

function deletable(row) {
  return (
    row &&
    row.status === "PENDING_REVIEW" &&
    row.deletedAt === null &&
    row.receivedAt === null &&
    row.pricePoints === null &&
    row.finalPoints === null &&
    row.deliveryMethod === null &&
    row.deliveryInformation === null
  );
}

async function buildPlan(api, origin, admin, user, images) {
  const get = (path, params) =>
    api("get", path, { token: admin.token, params });
  const getSales = async () =>
    array(
      (await api("get", paths.sales, { token: user.token })).requests,
      paths.sales,
    );
  const [
    sizes,
    oldProducts,
    models,
    options,
    units,
    oldBoxes,
    oldPlans,
    sales,
    boxOptions,
  ] = await Promise.all([
    get("/sizes"),
    paged(get, paths.products),
    get(paths.models),
    get(paths.options),
    get(paths.units),
    paged(get, paths.boxes),
    get(paths.plans),
    getSales(),
    get("/admin/boxes/options"),
  ]);
  const catalogSizes = array(sizes, "/sizes")
    .filter(
      (size) =>
        [size.minAge, size.maxAge, size.minHeight, size.maxHeight].every(
          Number.isInteger,
        ) &&
        size.minHeight > 0 &&
        size.maxHeight >= size.minHeight &&
        size.maxAge >= size.minAge,
    )
    .sort((a, b) => a.minAge - b.minAge || a.id.localeCompare(b.id));
  assert(catalogSizes.length, "No size with documented age and height bounds.");
  const ages = [...array(boxOptions.ages, "box ages")].sort(
    (a, b) => a.max - a.min - (b.max - b.min) || a.id.localeCompare(b.id),
  );
  const ageForSize = (size) =>
    ages.find((age) => age.min <= size.minAge && age.max >= size.maxAge);
  const commonSize = catalogSizes.find(ageForSize) ?? catalogSizes[0];
  const boxAge = ageForSize(commonSize);
  const operations = [];

  function add(kind, path, name, existing, preview, write) {
    operations.push({
      preview: {
        kind,
        path,
        name,
        action: existing ? "keep" : "add",
        id: existing?.id,
        ...preview,
      },
      apply: async () => existing ?? write(),
    });
  }

  const products = [];
  const adminWrite = (path, data, method = "post") =>
    api(method, path, { token: admin.token, data });
  for (const [index, piece] of inventorySpec().entries()) {
    const {
      productName,
      modelName,
      saleName,
      image,
      condition,
      price,
      rent,
      months,
      assetCode,
      description,
    } = piece;
    const size = catalogSizes[index] ?? commonSize;
    const sameName = (name) => (row) => row.name === name;
    const existing = (rows, name) =>
      exactlyOne(array(rows, name), sameName(name), name);
    const product = existing(oldProducts, productName);
    const model = existing(models, modelName);
    const sale = existing(
      sales.filter((row) => row.deletedAt === null),
      saleName,
    );
    for (const row of [product, model, sale].filter(Boolean)) {
      assert(
        row.description === description,
        `Unexpected content for ${row.name}.`,
      );
    }
    const variants = [...new Set([commonSize, size])].map((item) => ({
      sizeId: item.id,
      pricePoints: price,
      availableQty: 12 + index,
      minAgeMonths: item.minAge,
      maxAgeMonths: item.maxAge,
      minHeightCm: item.minHeight,
      maxHeightCm: item.maxHeight,
    }));
    add(
      "product",
      paths.products,
      productName,
      product,
      { description, price, condition, variants, image },
      async () => {
        return adminWrite(
          paths.products,
          form(
            {
              name: productName,
              description,
              condition,
              publicationStatus: "published",
              variants: JSON.stringify(variants),
            },
            image,
            images,
          ),
        );
      },
    );
    products.push({ name: productName, id: product?.id });

    let modelId = model?.id;
    add(
      "rental model",
      paths.models,
      modelName,
      model,
      { description },
      async () => {
        const created = await adminWrite(paths.models, {
          name: modelName,
          description,
        });
        modelId = created.id;
        return created;
      },
    );
    const modelImage = model?.imageUrl ? model : null;
    add(
      "rental image",
      `${paths.models}/{id}/image`,
      modelName,
      modelImage,
      { image },
      async () => {
        const response = await adminWrite(
          `${paths.models}/${modelId}/image`,
          form({}, image, images, "image"),
          "put",
        );
        assert(response?.imageUrl, "Rental image response missing imageUrl.");
        return { id: modelId };
      },
    );
    const option = exactlyOne(
      array(options, paths.options),
      (row) =>
        modelId && row.garmentModelId === modelId && row.months === months,
      modelName,
    );
    if (option)
      assert(
        Number(option.pricePoints) === Number(rent),
        `Unexpected pricing for ${modelName}.`,
      );
    add(
      "rental price option",
      paths.options,
      modelName,
      option,
      { months, rent },
      () =>
        adminWrite(paths.options, {
          garmentModelId: modelId,
          months,
          pricePoints: rent,
          active: true,
        }),
    );
    const unit = exactlyOne(
      array(units, paths.units),
      (row) => row.assetCode === assetCode,
      assetCode,
    );
    if (unit)
      assert(
        modelId && unit.garmentModelId === modelId,
        `Asset code collision: ${assetCode}`,
      );
    const unitCondition = condition === "NEW" ? "NEW" : "GOOD";
    add(
      "rental unit",
      paths.units,
      assetCode,
      unit,
      { modelName, sizeId: size.id, condition: unitCondition },
      () =>
        adminWrite(paths.units, {
          assetCode,
          garmentModelId: modelId,
          sizeId: size.id,
          condition: unitCondition,
        }),
    );

    const saleFields = {
      name: saleName,
      description,
      condition: condition.toLowerCase(),
      stock: 1 + index,
      minAge: size.minAge,
      maxAge: size.maxAge,
      minHeight: size.minHeight,
      maxHeight: size.maxHeight,
    };
    add(
      "sale request",
      paths.sales,
      saleName,
      sale,
      { ...saleFields, image, status: "PENDING_REVIEW" },
      () =>
        api("post", paths.sales, {
          token: user.token,
          data: form(saleFields, image, images),
        }),
    );
  }

  for (const plan of plans) {
    const input = {
      ...plan,
      name: seededName(plan.name),
      sizeIds: catalogSizes.slice(0, 3).map(({ id }) => id),
    };
    const row = exactlyOne(
      array(oldPlans, paths.plans),
      (item) => item.name === input.name,
      input.name,
    );
    add("subscription plan", paths.plans, input.name, row, { input }, () =>
      adminWrite(paths.plans, input),
    );
  }

  async function boxItems() {
    const { products: available } = await get("/admin/boxes/options");
    const eligible = array(available, "box products");
    return products.map(({ id, name }) => {
      const row = eligible.find(
        (item) =>
          item.id === id && item.ageId === boxAge.id && item.availableStock > 0,
      );
      assert(row?.variantId, `No compatible in-stock box variant for ${name}`);
      return row;
    });
  }

  const boxCandidates = boxes.map((box) => ({
    box,
    name: seededName(box.name),
    row: exactlyOne(
      array(oldBoxes, paths.boxes),
      (item) => item.name === seededName(box.name),
      box.name,
    ),
  }));
  if (!boxAge && boxCandidates.some(({ row }) => !row)) {
    skipped.push(
      "الصناديق الجديدة مؤجلة لعدم وجود فئة عمر للصندوق متوافقة مع المقاس المشترك.",
    );
  }
  for (const { box, name, row } of boxCandidates) {
    if (!boxAge && !row) continue;
    let boxId = row?.id;
    add(
      "box",
      paths.boxes,
      name,
      row,
      {
        productNames: products.map((product) => product.name),
        ageId: boxAge?.id,
        discount: box.discount,
        hours: box.hours,
        image: box.image,
      },
      async () => {
        const items = await boxItems();
        const height = Math.max(
          commonSize.minHeight,
          ...items.map((item) => item.minHeight ?? 1),
        );
        assert(
          items.every(
            (item) => item.maxHeight == null || item.maxHeight >= height,
          ),
          "Box items have no shared height.",
        );
        const created = await adminWrite(paths.boxes, {
          name,
          price: String(
            collection.reduce((sum, item) => sum + Number(item.price), 0),
          ),
          height,
          ageId: boxAge.id,
          audience: "unisex",
          discount: box.discount,
          hours: box.hours,
          productIds: items.map((item) => item.id),
          variantIds: items.map((item) => item.variantId),
          active: true,
        });
        boxId = created.id;
        return created;
      },
    );
    add(
      "box image",
      `${paths.boxes}/{id}/image`,
      name,
      row?.imageUrl ? row : null,
      { image: box.image },
      async () => {
        const response = await adminWrite(
          `${paths.boxes}/${boxId}/image`,
          form({}, box.image, images, "image"),
          "put",
        );
        assert(response?.imageUrl, "Box image response missing imageUrl.");
        return { id: boxId };
      },
    );
  }

  const targets = JSON.parse(process.env.LOOPIE_SEED_DELETE_SALES || "[]");
  const deletions = [];
  for (const target of array(targets, "LOOPIE_SEED_DELETE_SALES")) {
    assert(
      target &&
        typeof target.name === "string" &&
        target.name.trim() &&
        /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(target.id),
      "Deletion targets must contain a UUID and the exact record name.",
    );
    assert(
      !inventorySpec().some((piece) => piece.saleName === target.name),
      "A new seed record cannot be a deletion target.",
    );
    const row = sales.find(({ id }) => id === target.id);
    const path = `/admin/sale-requests/${target.id}`;
    if (!row || row.deletedAt) {
      skipped.push(`العرض ${target.id} غائب عن قائمة الحساب أو محذوف مسبقاً.`);
      continue;
    }
    assert(
      !deletions.some(({ id }) => id === target.id),
      "Duplicate deletion target.",
    );
    const detail = await get(path);
    assert(
      row.name === target.name &&
        detail.name === target.name &&
        detail.seller?.id === user.id &&
        deletable(row) &&
        deletable(detail),
      `Unsafe to delete sale request ${target.id}`,
    );
    deletions.push({ ...target, updatedAt: detail.updatedAt });
  }

  const preview = {
    origin,
    adminId: admin.id,
    userId: user.id,
    additions: operations.map(({ preview }) => preview),
    deletions,
    images: Object.fromEntries(
      [...images].map(([name, { sha256 }]) => [name, sha256]),
    ),
    skipped: [...new Set(skipped)],
  };
  return {
    preview,
    async apply() {
      for (const operation of operations) {
        const { kind, name, action } = operation.preview;
        try {
          const row = await operation.apply();
          assert(row?.id, `Missing response id for ${name}`);
          if (action === "add") report.added.push({ kind, name, id: row.id });
          if (kind === "product")
            products.find((product) => product.name === name).id = row.id;
        } catch (error) {
          report.errors.push({ kind, name, error: error.message });
          throw new Error(
            "Stopped. Run another dry run before retrying; the last write may have succeeded.",
          );
        }
      }
      for (const target of deletions) {
        const path = `/admin/sale-requests/${target.id}`;
        try {
          const detail = await get(path);
          assert(
            detail.updatedAt === target.updatedAt &&
              detail.name === target.name &&
              detail.seller?.id === user.id &&
              deletable(detail),
            `Sale request changed after preview: ${target.id}`,
          );
          await adminWrite(path, undefined, "delete");
          report.deleted.push({ id: target.id, name: target.name });
        } catch (error) {
          report.errors.push({ id: target.id, error: error.message });
          throw new Error(
            "Stopped during cleanup. Run a fresh dry run before retrying.",
          );
        }
      }
    },
  };
}

async function main() {
  assert(["1", "2"].includes(batch), "Expected seed batch 1 or 2.");
  const arg = process.argv[2] ?? "--dry-run";
  assert(
    process.argv.length <= 3 &&
      /^(--dry-run|--live|--apply=[a-f0-9]{64})$/.test(arg),
    "Usage: node scripts/seed-loopie.mjs [--dry-run | --live | --apply=<live-preview-hash>]",
  );
  try {
    loadEnvFile(localEnv);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const images = await loadImages();
  if (arg === "--dry-run") {
    emit({
      mode: "offline dry run",
      productsRentalsAndSaleRequests: inventorySpec(),
      boxes,
      plans,
      deletions: [],
      imageBytes: Object.fromEntries(
        [...images].map(([name, { bytes }]) => [name, bytes.length]),
      ),
      skipped,
    });
    return;
  }

  const url = new URL(process.env.LOOPIE_SEED_API_ORIGIN || "invalid:");
  assert(
    (url.protocol === "https:" ||
      (url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) &&
      url.href === url.origin + "/" &&
      process.env.LOOPIE_SEED_APPROVED_TEST_ORIGIN === url.origin,
    "Set LOOPIE_SEED_API_ORIGIN and LOOPIE_SEED_APPROVED_TEST_ORIGIN explicitly to the authorized test origin.",
  );
  const applying = arg.startsWith("--apply=");
  const lock = applying ? await open(lockPath, "wx") : null;
  try {
    const api = makeApi(url.origin);
    const admin = await session(api, "email", "ADMIN");
    const user = await session(api, "phone", "USER");
    const plan = await buildPlan(api, url.origin, admin, user, images);
    const approvalHash = digest(JSON.stringify(plan.preview));
    if (!applying) {
      emit({ mode: "live dry run", approvalHash, ...plan.preview });
      return;
    }
    assert(
      arg.slice("--apply=".length) === approvalHash,
      "Preview changed. Run --live and review the new report.",
    );
    await plan.apply();
    const verification = await buildPlan(api, url.origin, admin, user, images);
    const missing = verification.preview.additions.filter(
      ({ action }) => action === "add",
    );
    assert(
      !missing.length && !verification.preview.deletions.length,
      `Verification incomplete: ${missing.length} pending additions, ${verification.preview.deletions.length} pending deletions.`,
    );
    emit({ ...report, verified: true, skipped: verification.preview.skipped });
  } finally {
    if (lock) {
      await lock.close();
      await unlink(lockPath);
    }
  }
}

try {
  await main();
} catch (error) {
  emit({ ...report, verified: false, error: error.message });
  process.exitCode = 1;
}
