import { adminData } from "@/shared/mocks/admin-data";
import {
  getDemoAccounts,
  mockEnabled,
  requireAdmin,
} from "@/features/auth/store/demoSession";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { formatNumber } from "@/shared/utils/formatNumber.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const PRESET_DAYS = new Set(["7", "30", "90"]);
const GRANULARITIES = new Set(["day", "week", "month"]);
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIMESTAMP_PATTERN =
  /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;

export const analyticsAsOf = adminData.adminDashboard.asOf;

export function isValidDateKey(value) {
  const match = typeof value === "string" && DATE_PATTERN.exec(value);
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const date = utcDate(year, month, day);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isValidTimestamp(value) {
  const match = typeof value === "string" && TIMESTAMP_PATTERN.exec(value);
  return Boolean(
    match && isValidDateKey(match[1]) && Number.isFinite(Date.parse(value)),
  );
}

function utcDate(year, month, day) {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function addDays(dateKey, days) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = utcDate(year, month, day);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function dayDifference(start, end) {
  const [startYear, startMonth, startDay] = start.split("-").map(Number);
  const [endYear, endMonth, endDay] = end.split("-").map(Number);
  return (
    (utcDate(endYear, endMonth, endDay) -
      utcDate(startYear, startMonth, startDay)) /
    DAY_MS
  );
}

export function normalizeAnalyticsSearchParams(searchParams) {
  const next = new URLSearchParams(searchParams);
  const period = next.get("days");

  if (period && period !== "custom" && !PRESET_DAYS.has(period)) {
    next.set("days", "30");
  }

  if (period !== "custom") {
    next.delete("from");
    next.delete("to");
  } else {
    for (const key of ["from", "to"]) {
      const value = next.get(key);
      if (value && !isValidDateKey(value)) next.delete(key);
    }
  }

  const granularity = next.get("group");
  if (!GRANULARITIES.has(granularity) || granularity === "day") {
    next.delete("group");
  }

  return next;
}

export function updateAnalyticsSearchParams(searchParams, key, value) {
  const next = new URLSearchParams(searchParams);
  if (key === "days") {
    next.set("days", value);
    next.delete("from");
    next.delete("to");
  } else if (key === "from" || key === "to") {
    next.set("days", "custom");
    if (value) next.set(key, value);
    else next.delete(key);
  } else if (key === "group") {
    if (value === "day") next.delete("group");
    else next.set("group", value);
  }
  next.delete("page");
  next.delete("cursor");
  return next;
}

export function parseAnalyticsFilters(searchParams) {
  const rawPeriod = searchParams.get("days");
  return {
    period:
      rawPeriod === "custom" || PRESET_DAYS.has(rawPeriod) ? rawPeriod : "30",
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
    granularity: GRANULARITIES.has(searchParams.get("group"))
      ? searchParams.get("group")
      : "day",
  };
}

export function validateAnalyticsRange(filters, asOf = analyticsAsOf) {
  if (!GRANULARITIES.has(filters.granularity)) {
    return { valid: false, error: "اختر طريقة تجميع زمنية صالحة." };
  }
  if (!isValidDateKey(asOf)) {
    return { valid: false, error: "تاريخ البيانات المتاحة غير صالح." };
  }

  let startDate;
  let endDate;
  if (filters.period === "custom") {
    if (!filters.from || !filters.to) {
      return {
        valid: false,
        error: "اختر تاريخ البداية والنهاية لعرض النطاق المخصص.",
      };
    }
    if (!isValidDateKey(filters.from) || !isValidDateKey(filters.to)) {
      return { valid: false, error: "أدخل نطاقاً زمنياً بتواريخ صالحة." };
    }
    startDate = filters.from;
    endDate = filters.to;
    if (startDate > endDate) {
      return {
        valid: false,
        error: "يجب أن يسبق تاريخ البداية تاريخ النهاية أو يساويه.",
      };
    }
    if (endDate > asOf) {
      return {
        valid: false,
        error: "تاريخ النهاية يتجاوز آخر تاريخ متاح في البيانات.",
      };
    }
  } else if (PRESET_DAYS.has(filters.period)) {
    endDate = asOf;
    startDate = addDays(endDate, -(Number(filters.period) - 1));
  } else {
    return { valid: false, error: "اختر فترة زمنية صالحة." };
  }

  if (dayDifference(startDate, endDate) + 1 > 366) {
    return {
      valid: false,
      error: "النطاق المخصص لا يمكن أن يتجاوز ٣٦٦ يوماً.",
    };
  }

  return { valid: true, startDate, endDate };
}

function damascusDateKey(value) {
  if (isValidDateKey(value)) return value;
  const timestamp = TIMESTAMP_PATTERN.exec(value ?? "");
  if (!timestamp || !isValidTimestamp(value)) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Damascus",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  const fields = Object.fromEntries(
    parts.map(({ type, value: part }) => [type, part]),
  );
  return `${fields.year}-${fields.month}-${fields.day}`;
}

function uniqueConfirmedOrders(orders) {
  if (!Array.isArray(orders)) {
    return {
      orders: [],
      complete: false,
      reason: "بيانات الطلبات غير متوفرة.",
    };
  }

  const unique = new Map();
  let duplicateConflict = false;
  for (const order of orders) {
    if (!order || (order.status !== "confirmed" && !order.confirmedAt))
      continue;
    if (typeof order.id !== "string" || !order.id.trim()) {
      return {
        orders: [],
        complete: false,
        reason: "تعذّر التحقق من مراجع الطلبات المؤكدة.",
      };
    }
    const previous = unique.get(order.id);
    if (!previous) unique.set(order.id, order);
    else if (
      damascusDateKey(previous.confirmedAt) !==
        damascusDateKey(order.confirmedAt) ||
      previous.pointsSpent !== order.pointsSpent ||
      JSON.stringify(previous.items) !== JSON.stringify(order.items)
    ) {
      duplicateConflict = true;
    }
  }

  const confirmed = [...unique.values()];
  if (duplicateConflict) {
    return {
      orders: confirmed,
      complete: false,
      reason: "توجد مراجع مكررة ببيانات متعارضة للطلبات المؤكدة.",
    };
  }
  if (confirmed.some((order) => !damascusDateKey(order.confirmedAt))) {
    return {
      orders: confirmed,
      complete: false,
      reason: "تاريخ تأكيد الطلب غير متوفر أو غير صالح في بعض السجلات.",
    };
  }
  return { orders: confirmed, complete: true, reason: null };
}

function safeSum(values) {
  let total = 0;
  for (const value of values) {
    if (!Number.isSafeInteger(value) || value < 0) return null;
    total += value;
    if (!Number.isSafeInteger(total)) return null;
  }
  return total;
}

function getGroupStart(dateKey, granularity) {
  if (granularity === "day") return dateKey;
  if (granularity === "month") return `${dateKey.slice(0, 7)}-01`;
  const [year, month, day] = dateKey.split("-").map(Number);
  const weekday = utcDate(year, month, day).getUTCDay();
  return addDays(dateKey, -((weekday + 6) % 7));
}

function buildSeries(orders, range, granularity) {
  const buckets = new Map();
  for (
    let current = range.startDate;
    current <= range.endDate;
    current = addDays(current, 1)
  ) {
    const groupStart = getGroupStart(current, granularity);
    const bucket = buckets.get(groupStart);
    if (bucket) bucket.endDate = current;
    else {
      buckets.set(groupStart, {
        date: current,
        startDate: current,
        endDate: current,
        count: 0,
      });
    }
  }

  for (const order of orders) {
    const dateKey = damascusDateKey(order.confirmedAt);
    if (dateKey < range.startDate || dateKey > range.endDate) continue;
    const bucket = buckets.get(getGroupStart(dateKey, granularity));
    bucket.count += 1;
  }
  return [...buckets.values()];
}

function calculateNewUsers(users, range) {
  if (!Array.isArray(users)) {
    return { value: null, reason: "بيانات المستخدمين غير متوفرة." };
  }
  if (
    users.some(
      (user) =>
        !user ||
        typeof user.id !== "string" ||
        !user.id ||
        !["admin", "user"].includes(user.role),
    )
  ) {
    return {
      value: null,
      reason: "تعذّر التحقق من مراجع المستخدمين.",
    };
  }
  const peopleById = new Map();
  let duplicateConflict = false;
  for (const user of users) {
    if (user.role === "admin") continue;
    const previous = peopleById.get(user.id);
    if (!previous) peopleById.set(user.id, user);
    else if (
      damascusDateKey(previous.createdAt) !== damascusDateKey(user.createdAt)
    ) {
      duplicateConflict = true;
    }
  }
  if (duplicateConflict) {
    return {
      value: null,
      reason: "توجد مراجع مكررة ببيانات تسجيل متعارضة.",
    };
  }
  const people = [...peopleById.values()];
  const dates = people.map((user) => damascusDateKey(user.createdAt));
  if (dates.some((date) => !date)) {
    return {
      value: null,
      reason: "تاريخ تسجيل المستخدم غير متوفر في بيانات المصدر.",
    };
  }
  return {
    value: dates.filter(
      (date) => date >= range.startDate && date <= range.endDate,
    ).length,
    reason: null,
  };
}

function snapshotValue(rows, predicate, unavailableReason) {
  if (!Array.isArray(rows)) return { value: null, reason: unavailableReason };
  if (
    rows.some(
      (item) =>
        !item || typeof item !== "object" || typeof item.status !== "string",
    )
  ) {
    return {
      value: null,
      reason: "بعض بيانات الحالة الحالية غير صالحة.",
    };
  }
  return { value: rows.filter(predicate).length, reason: null };
}

export function buildAnalyticsReport(source, filters) {
  const range = validateAnalyticsRange(filters, source.asOf);
  if (!range.valid) throw new Error(range.error);

  const confirmed = uniqueConfirmedOrders(source.orders);
  const ordersInRange = confirmed.complete
    ? confirmed.orders.filter((order) => {
        const date = damascusDateKey(order.confirmedAt);
        return date >= range.startDate && date <= range.endDate;
      })
    : [];
  const series = confirmed.complete
    ? buildSeries(ordersInRange, range, filters.granularity)
    : null;

  const periodItems = ordersInRange.flatMap((order) =>
    Array.isArray(order.items) ? order.items : [],
  );
  const quantitiesComplete =
    confirmed.complete &&
    ordersInRange.every((order) => Array.isArray(order.items)) &&
    periodItems.every(
      (item) =>
        item && Number.isSafeInteger(item.quantity) && item.quantity >= 0,
    );
  const conditionsComplete =
    quantitiesComplete &&
    periodItems.every((item) => ["new", "used"].includes(item.condition));
  const pointsSpent = confirmed.complete
    ? safeSum(ordersInRange.map((order) => order.pointsSpent))
    : null;
  const itemsSold = quantitiesComplete
    ? safeSum(periodItems.map((item) => item.quantity))
    : null;
  const conditionTotals =
    conditionsComplete && itemsSold !== null
      ? ["new", "used"].map((condition) => ({
          condition,
          value: safeSum(
            periodItems
              .filter((item) => item.condition === condition)
              .map((item) => item.quantity),
          ),
        }))
      : null;
  const validConditionTotals =
    conditionTotals?.every(({ value }) => value !== null) ?? false;

  return {
    source: "demo",
    asOf: source.asOf,
    range: { startDate: range.startDate, endDate: range.endDate },
    granularity: filters.granularity,
    metrics: {
      confirmedOrders: {
        value: confirmed.complete ? ordersInRange.length : null,
        reason: confirmed.reason,
      },
      itemsSold: {
        value: itemsSold,
        reason: confirmed.complete
          ? itemsSold !== null
            ? null
            : "كمية بعض البنود غير متوفرة أو غير صالحة."
          : confirmed.reason,
      },
      pointsSpent: {
        value: pointsSpent,
        reason:
          pointsSpent === null
            ? (confirmed.reason ??
              "قيمة النقاط المصروفة غير متوفرة أو غير صالحة.")
            : null,
      },
      newUsers: calculateNewUsers(source.users, range),
    },
    series,
    seriesReason: confirmed.reason,
    conditionTotals: validConditionTotals ? conditionTotals : null,
    conditionReason: confirmed.complete
      ? validConditionTotals
        ? null
        : "كمية بعض البنود أو حالتها غير متوفرة أو غير صالحة."
      : confirmed.reason,
    snapshots: [
      {
        label: "اشتراكات نشطة حالياً",
        ...snapshotValue(
          source.subscriptions,
          (item) => item.status === "active",
          "بيانات الاشتراكات غير متوفرة.",
        ),
      },
      {
        label: "طلبات تبديل مفتوحة حالياً",
        ...snapshotValue(
          source.exchanges,
          (item) => item.status === "pending",
          "بيانات طلبات التبديل غير متوفرة.",
        ),
      },
      {
        label: "حجوزات مؤكدة حالياً",
        ...snapshotValue(
          source.rentals,
          (item) => item.status === "confirmed",
          "بيانات الحجوزات غير متوفرة.",
        ),
      },
      {
        label: "تقييمات معلّقة حالياً",
        ...snapshotValue(
          source.trades,
          (item) => item.status === "pending",
          "بيانات التقييمات غير متوفرة.",
        ),
      },
    ],
  };
}

function throwIfAborted(signal) {
  if (!signal?.aborted) return;
  const error = new Error("تم إلغاء طلب التحليلات.");
  error.name = "AbortError";
  throw error;
}

export async function fetchAnalyticsReport(
  filters,
  { signal, demoDataEnabled = mockEnabled } = {},
) {
  throwIfAborted(signal);
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_ANALYTICS_PATH", {
      params: filters,
      signal,
    });
  }
  if (!demoDataEnabled) {
    throw new Error("لم يتم ربط واجهة التحليلات بالخادم بعد.");
  }
  requireAdmin();
  return mockRequest(() => {
    throwIfAborted(signal);
    return buildAnalyticsReport(
      {
        asOf: adminData.adminDashboard.asOf,
        orders: adminData.orders,
        users: getDemoAccounts(),
        subscriptions: adminData.subscriptions,
        exchanges: adminData.wardrobe.exchanges,
        rentals: adminData.rentals.bookings,
        trades: adminData.tradeIns,
      },
      filters,
    );
  });
}

export function formatAnalyticsNumber(value) {
  return Number.isSafeInteger(value) && value >= 0 ? formatNumber(value) : "—";
}

export function formatAnalyticsDate(value) {
  if (!isValidDateKey(value)) return "—";
  return new Intl.DateTimeFormat("ar-SY", {
    dateStyle: "medium",
    timeZone: "Asia/Damascus",
  }).format(new Date(`${value}T12:00:00Z`));
}
