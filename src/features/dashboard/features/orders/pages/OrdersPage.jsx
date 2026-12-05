import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  SalePreparationActions,
  SaleReviewDialog,
  SaleWorkflowDetails,
} from "../components/SaleReviewDialog";
import { useSearchParams } from "react-router";
import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Check,
  CircleCheck,
  CircleDollarSign,
  Clock3,
  Eye,
  Plus,
  Pencil,
  ShoppingBag,
  Package,
  ShieldCheck,
  UserRound,
  Shirt,
  ListFilter,
  Trash2,
  PackageCheck,
  MoreHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { Badge } from "@/shared/components/ui/badge.jsx";
import { Button } from "@/shared/components/ui/button.jsx";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog.jsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs.jsx";
import { EmptyState } from "@/shared/components/ui/empty-state.jsx";
import { Input } from "@/shared/components/ui/input.jsx";
import { ConfirmationDialog } from "@/shared/components/ui/confirmation-dialog.jsx";
import { PageHeader } from "@/shared/components/ui/page-header.jsx";
import {
  RecordClearFilters,
  RecordListFooter,
  RecordListPanel,
  RecordListTable,
  RecordListToolbar,
  RecordSearch,
} from "@/features/dashboard/ui/record-list.jsx";
import { RowActionButton } from "@/features/dashboard/ui/row-action-button.jsx";
import { SummaryMetrics } from "@/shared/components/ui/summary-metrics.jsx";
import { Filter } from "@/features/dashboard/ui/select-filter.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select.jsx";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableState,
} from "@/shared/components/ui/table.jsx";
import { TablePagination } from "@/features/dashboard/ui/table-pagination.jsx";
import {
  approveSaleListing,
  assignSaleWorker,
  listDeliveryWorkers,
  rejectSaleListing,
  saleStatusLabels as listingStatusLabels,
  deleteSaleListing,
  countPendingSaleListings,
  getSaleListing,
  listOrderProducts,
  prepareSaleListing,
  publishSaleListing,
  orderStatusLabels as mockOrderStatusLabels,
  updateSaleListing,
} from "../api/orders-api.js";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { DeliveryAssignmentForm } from "../../delivery-worker/components/DeliveryAssignmentForm.jsx";
import { sumOrderPoints } from "../api/purchaseOrders.js";
import { getTablePageSize } from "../../../constants/table-page-size.js";
import {
  useDeletePurchaseOrder,
  useOrderCustomers,
  useOrderPickupLocations,
  usePurchasableProducts,
  usePurchaseOrder,
  usePurchaseOrders,
  useSavePurchaseOrder,
} from "../hooks/usePurchaseOrders.js";
import { createOrderSchema } from "../schemas/order.schema.js";
import ProductForm from "@/features/dashboard/features/products/components/ProductForm";
import ProductsTable from "@/features/dashboard/features/products/components/ProductsTable";
import { ProductDetails } from "@/features/dashboard/features/products/components/ProductDialogs";
import { productText } from "@/features/dashboard/features/products/constants/product-copy";

const listingFormText = (key) =>
  ({
    add: "إضافة عرض للبيع",
    edit: "تعديل العرض",
    unpublished: listingStatusLabels.pending_review,
    published: listingStatusLabels.published,
  })[key] ?? productText(key);

function ListingStatus({ status }) {
  return (
    <Badge
      variant={
        status === "published"
          ? "success"
          : status === "rejected"
            ? "destructive"
            : "warning"
      }
    >
      {listingStatusLabels[status]}
    </Badge>
  );
}

const statusVariants = {
  pending: "warning",
  completed: "success",
  cancelled: "destructive",
  picked_up: "success",
  delivered: "success",
  pending_delivery: "warning",
};
const orderStatusLabels = isMockMode
  ? mockOrderStatusLabels
  : {
      pending: "قيد الانتظار",
      confirmed: "مؤكّد",
      pending_delivery: "بانتظار تعيين عامل توصيل",
      out_for_delivery: "خرج للتوصيل",
      delivered: "تم التوصيل",
      processing: "قيد التجهيز",
      ready_for_pickup: "جاهز للاستلام",
      picked_up: "تم الاستلام",
      completed: "مكتمل",
      cancelled: "ملغي",
    };
const nextOrderStatus = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "ready_for_pickup",
  ready_for_pickup: "picked_up",
};
const emptyItem = () => ({ productId: "", quantity: 1 });
const formatNumber = (value) => new Intl.NumberFormat("ar-SY").format(value);
const formatDate = (value) =>
  new Intl.DateTimeFormat("ar-SY", {
    dateStyle: "medium",
    timeZone: "Asia/Damascus",
  }).format(new Date(value));

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <span id={id} role="alert" className="text-sm text-destructive">
      {children}
    </span>
  );
}

function OrderForm({ products, busy, onCancel, onSave }) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerId, setCustomerId] = useState("");
  const customers = useOrderCustomers(customerSearch);
  const [pickupLocationId, setPickupLocationId] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [fulfillment, setFulfillment] = useState("pickup");
  const pickupLocations = useOrderPickupLocations();
  const [status, setStatus] = useState(isMockMode ? "pending" : "confirmed");
  const [items, setItems] = useState([emptyItem()]);
  const [errors, setErrors] = useState({});
  const attempt = useRef(null);
  const schema = createOrderSchema(products, [], !isMockMode);
  const total = items.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return sum + (product?.price ?? 0) * Number(item.quantity || 0);
  }, 0);

  function clearError(path) {
    setErrors((current) => {
      if (!current[path]) return current;
      const next = { ...current };
      delete next[path];
      return next;
    });
  }

  function clearItemErrors() {
    setErrors((current) =>
      Object.fromEntries(
        Object.entries(current).filter(
          ([path]) => !path.startsWith("items.") && path !== "pointsSpent",
        ),
      ),
    );
  }

  function updateItem(index, patch) {
    clearItemErrors();
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  }

  function submit(event) {
    event.preventDefault();
    const result = schema.safeParse({
      ...(isMockMode
        ? { customer: { name: customerName, phone: customerPhone } }
        : {
            userId: customerId,
            ...(fulfillment === "delivery"
              ? { deliveryAddress }
              : { pickupLocationId }),
          }),
      status,
      items,
      pointsSpent: total,
    });
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [
            issue.path.join("."),
            issue.message,
          ]),
        ),
      );
      return;
    }
    setErrors({});
    const input = isMockMode
      ? result.data
      : {
          ...result.data,
          pointsSpent: sumOrderPoints(result.data.items, products),
          items: result.data.items.map(({ productId, quantity }) => ({
            productId: products.find(({ id }) => id === productId).productId,
            variantId: productId,
            quantity,
          })),
        };
    const fingerprint = JSON.stringify(input);
    if (attempt.current?.fingerprint !== fingerprint)
      attempt.current = { fingerprint, key: crypto.randomUUID() };
    onSave(input, attempt.current.key, {
      onError: (error) => setErrors(error.fields ?? {}),
    });
  }

  return (
    <form className="min-w-0 space-y-4" onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>إضافة طلب</DialogTitle>
        <DialogDescription>
          اختر العميل والمنتجات والكميات. يُحسب المجموع تلقائياً بالنقاط.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-3 sm:grid-cols-2">
        {isMockMode ? (
          <>
            <label className="grid gap-1 text-label">
              اسم العميل
              <Input
                maxLength={100}
                value={customerName}
                aria-invalid={Boolean(errors["customer.name"])}
                aria-describedby={
                  errors["customer.name"]
                    ? "order-customer-name-error"
                    : undefined
                }
                onChange={(event) => {
                  setCustomerName(event.target.value);
                  clearError("customer.name");
                }}
              />
              <FieldError id="order-customer-name-error">
                {errors["customer.name"]}
              </FieldError>
            </label>
            <label className="grid gap-1 text-label">
              رقم الهاتف
              <Input
                type="tel"
                maxLength={32}
                value={customerPhone}
                aria-invalid={Boolean(errors["customer.phone"])}
                aria-describedby={
                  errors["customer.phone"]
                    ? "order-customer-phone-error"
                    : undefined
                }
                onChange={(event) => {
                  setCustomerPhone(event.target.value);
                  clearError("customer.phone");
                }}
              />
              <FieldError id="order-customer-phone-error">
                {errors["customer.phone"]}
              </FieldError>
            </label>
          </>
        ) : (
          <div className="grid gap-2 sm:col-span-2">
            <label className="grid gap-1 text-label">
              البحث عن عميل
              <Input
                type="search"
                placeholder="الاسم أو البريد الإلكتروني أو رقم الهاتف"
                value={customerSearch}
                maxLength={255}
                disabled={busy}
                onChange={(event) => {
                  setCustomerSearch(event.target.value);
                  setCustomerId("");
                  clearError("userId");
                }}
              />
            </label>
            <Select
              dir={getDashboardDirection()}
              value={customerId}
              disabled={busy || !customers.data?.length}
              onValueChange={(value) => {
                setCustomerId(value);
                clearError("userId");
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-label="العميل المسجّل"
                aria-invalid={Boolean(errors.userId)}
                aria-describedby="order-customer-error"
              >
                <SelectValue placeholder="اختر العميل المسجّل" />
              </SelectTrigger>
              <SelectContent>
                {customers.data?.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {[user.name, user.email ?? user.phoneNumber]
                      .filter(Boolean)
                      .join(" · ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {customerSearch.trim().length >= 2 && (
              <p role="status" className="text-sm text-muted-foreground">
                {customers.isError
                  ? "تعذّر البحث عن العملاء."
                  : customers.isFetching
                    ? "جارٍ البحث…"
                    : customers.data?.length === 0
                      ? "ما في حسابات نشطة مطابقة."
                      : null}
              </p>
            )}
            <FieldError id="order-customer-error">{errors.userId}</FieldError>
          </div>
        )}
        {isMockMode ? (
          <label className="grid gap-1 text-label sm:col-span-2">
            الحالة
            <Select
              dir={getDashboardDirection()}
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                clearError("status");
              }}
            >
              <SelectTrigger
                className="w-full"
                aria-invalid={Boolean(errors.status)}
                aria-describedby={
                  errors.status ? "order-status-error" : undefined
                }
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(mockOrderStatusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="order-status-error">{errors.status}</FieldError>
          </label>
        ) : (
          <div className="grid gap-2 sm:col-span-2">
            <label htmlFor="order-fulfillment" className="text-label">
              طريقة الحصول على الطلب
            </label>
            <Select
              dir={getDashboardDirection()}
              value={fulfillment}
              disabled={busy}
              onValueChange={(value) => {
                setFulfillment(value);
                clearError("pickupLocationId");
                clearError("deliveryAddress");
              }}
            >
              <SelectTrigger id="order-fulfillment" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pickup">استلام من نقطة لوبي</SelectItem>
                <SelectItem value="delivery">توصيل إلى عنوان العميل</SelectItem>
              </SelectContent>
            </Select>
            {fulfillment === "delivery" ? (
              <label className="grid gap-1 text-label">
                عنوان التوصيل
                <Input
                  value={deliveryAddress}
                  maxLength={500}
                  disabled={busy}
                  aria-invalid={Boolean(errors.deliveryAddress)}
                  aria-describedby={
                    errors.deliveryAddress
                      ? "order-delivery-address-error"
                      : undefined
                  }
                  onChange={(event) => {
                    setDeliveryAddress(event.target.value);
                    clearError("deliveryAddress");
                  }}
                />
                <FieldError id="order-delivery-address-error">
                  {errors.deliveryAddress}
                </FieldError>
              </label>
            ) : (
              <>
                <label htmlFor="order-pickup-location" className="text-label">
                  نقطة الاستلام
                </label>
                <Select
                  dir={getDashboardDirection()}
                  value={pickupLocationId}
                  disabled={busy || !pickupLocations.data?.length}
                  onValueChange={(value) => {
                    setPickupLocationId(value);
                    clearError("pickupLocationId");
                  }}
                >
                  <SelectTrigger
                    id="order-pickup-location"
                    className="w-full"
                    aria-invalid={Boolean(errors.pickupLocationId)}
                    aria-describedby={
                      errors.pickupLocationId ? "order-pickup-error" : undefined
                    }
                  >
                    <SelectValue
                      placeholder={
                        pickupLocations.isPending
                          ? "جارٍ تحميل نقاط الاستلام…"
                          : "اختر نقطة الاستلام"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {pickupLocations.data?.map(({ id, name, address }) => (
                      <SelectItem key={id} value={id}>
                        {[name, address].filter(Boolean).join(" · ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {pickupLocations.isError && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center gap-2 text-sm text-error"
                  >
                    تعذّر تحميل نقاط الاستلام.
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => pickupLocations.refetch()}
                    >
                      إعادة المحاولة
                    </Button>
                  </div>
                )}
                {pickupLocations.data?.length === 0 && (
                  <p role="status" className="text-sm text-muted-foreground">
                    ما في نقاط استلام متاحة. فعّل نقطة من الإعدادات.
                  </p>
                )}
                <FieldError id="order-pickup-error">
                  {errors.pickupLocationId}
                </FieldError>
              </>
            )}
            <p className="text-sm text-muted-foreground">
              يتأكّد الطلب عند نجاح الدفع.
            </p>
          </div>
        )}
      </div>
      <fieldset className="min-w-0 space-y-3">
        <legend className="text-label font-semibold">المنتجات</legend>
        {items.map((item, index) => {
          const selected = products.find(
            (product) => product.id === item.productId,
          );
          return (
            <div
              className="grid min-w-0 gap-3 rounded-md border p-3 md:grid-cols-[minmax(0,1fr)_7rem_auto]"
              key={index}
            >
              <label className="grid gap-1 text-label">
                المنتج
                <Select
                  dir={getDashboardDirection()}
                  value={item.productId}
                  onValueChange={(productId) =>
                    updateItem(index, { productId })
                  }
                >
                  <SelectTrigger
                    className="w-full"
                    aria-invalid={Boolean(errors[`items.${index}.productId`])}
                    aria-describedby={
                      errors[`items.${index}.productId`]
                        ? `order-product-${index}-error`
                        : undefined
                    }
                  >
                    <SelectValue placeholder="اختر منتجاً" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem
                        key={product.id}
                        value={product.id}
                        disabled={
                          !product.stock && product.id !== item.productId
                        }
                      >
                        {product.name} · {formatNumber(product.price)} نقطة
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError id={`order-product-${index}-error`}>
                  {errors[`items.${index}.productId`]}
                </FieldError>
              </label>
              <label className="grid gap-1 text-label">
                الكمية
                <Input
                  type="number"
                  min="1"
                  max={selected?.stock}
                  step="1"
                  value={item.quantity}
                  aria-invalid={Boolean(errors[`items.${index}.quantity`])}
                  aria-describedby={
                    errors[`items.${index}.quantity`]
                      ? `order-quantity-${index}-error`
                      : undefined
                  }
                  onChange={(event) =>
                    updateItem(index, { quantity: event.target.value })
                  }
                />
                <FieldError id={`order-quantity-${index}-error`}>
                  {errors[`items.${index}.quantity`]}
                </FieldError>
              </label>
              <Button
                type="button"
                variant="ghost"
                className="min-h-11 w-full md:w-auto md:self-end"
                disabled={items.length === 1}
                onClick={() => {
                  clearItemErrors();
                  setItems((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  );
                }}
              >
                إزالة
              </Button>
            </div>
          );
        })}
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-full sm:w-auto"
          onClick={() => {
            clearItemErrors();
            setItems((current) => [...current, emptyItem()]);
          }}
        >
          <Plus aria-hidden="true" />
          إضافة منتج
        </Button>
      </fieldset>
      <p className="text-label font-semibold">
        المجموع: <bdi>{formatNumber(total)} نقطة</bdi>
      </p>
      <FieldError id="order-total-error">{errors.pointsSpent}</FieldError>
      <DialogFooter className="sm:items-center">
        <Button
          className="min-h-11 w-full sm:w-auto"
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          إلغاء
        </Button>
        <Button
          className="min-h-11 w-full sm:w-auto"
          type="submit"
          loading={busy}
        >
          إنشاء الطلب
        </Button>
      </DialogFooter>
    </form>
  );
}

function OrderDetails({ order, products, query, onAssignDelivery }) {
  return (
    <DialogContent
      dir={getDashboardDirection()}
      className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto p-4 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:p-6"
    >
      <DialogHeader>
        <DialogTitle>تفاصيل الطلب</DialogTitle>
        <DialogDescription>
          رقم الطلب: <bdi>{order.id}</bdi>
        </DialogDescription>
      </DialogHeader>
      {query.isPending && <LoadingIndicator label="جارٍ تحميل التفاصيل…" />}
      {query.isError && <p role="alert">{query.error.message}</p>}
      <OrderSummary order={order} products={products} />
      {!isMockMode && order.status === "pending_delivery" && (
        <DialogFooter>
          <Button type="button" onClick={() => onAssignDelivery(order)}>
            تعيين عامل توصيل
          </Button>
        </DialogFooter>
      )}
    </DialogContent>
  );
}

function OrderSummary({ order, products }) {
  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-caption text-muted-foreground">العميل</dt>
          <dd>{order.customer.name}</dd>
        </div>
        <div>
          <dt className="text-caption text-muted-foreground">الهاتف</dt>
          <dd>
            <bdi>{order.customer.phone}</bdi>
          </dd>
        </div>
        <div>
          <dt className="text-caption text-muted-foreground">التاريخ</dt>
          <dd>{formatDate(order.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-caption text-muted-foreground">الحالة</dt>
          <dd>{orderStatusLabels[order.status]}</dd>
        </div>
        {order.pickupAddressSnapshot && (
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-caption text-muted-foreground">
              {order.pickupLocationId ? "نقطة الاستلام" : "عنوان التسليم"}
            </dt>
            <dd className="wrap-anywhere">{order.pickupAddressSnapshot}</dd>
          </div>
        )}
      </dl>
      <ul className="space-y-2 border-t pt-3">
        {order.items.map((item) => (
          <li
            className="flex flex-wrap justify-between gap-2"
            key={item.id ?? item.productId}
          >
            <span>
              {products.find((product) => product.id === item.productId)
                ?.name ?? item.name}
              {" · "}
              {formatNumber(item.quantity)} × {formatNumber(item.unitPoints)}{" "}
              نقطة
            </span>
            <bdi>
              {formatNumber(
                item.subtotalPoints ?? item.quantity * item.unitPoints,
              )}{" "}
              نقطة
            </bdi>
          </li>
        ))}
      </ul>
      <p className="text-end font-semibold">
        المجموع: <bdi>{formatNumber(order.pointsSpent)} نقطة</bdi>
      </p>
    </>
  );
}

function OrderStatusForm({ order, busy, onCancel, onSave }) {
  const [status, setStatus] = useState(order.status);
  const allowed = isMockMode
    ? Object.keys(orderStatusLabels)
    : [order.status, nextOrderStatus[order.status]].filter(Boolean);
  return (
    <form
      className="min-w-0 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!busy && status !== order.status) onSave({ status });
      }}
    >
      <DialogHeader>
        <DialogTitle>تعديل حالة الطلب</DialogTitle>
        <DialogDescription>
          رقم الطلب: <bdi>{order.id}</bdi>
        </DialogDescription>
      </DialogHeader>
      <Select
        dir={getDashboardDirection()}
        value={status}
        onValueChange={setStatus}
        disabled={busy}
      >
        <SelectTrigger aria-label="حالة الطلب">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {allowed.map((value) => (
            <SelectItem value={value} key={value}>
              {orderStatusLabels[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onCancel}
        >
          إلغاء
        </Button>
        <Button type="submit" disabled={status === order.status} loading={busy}>
          حفظ التغييرات
        </Button>
      </DialogFooter>
    </form>
  );
}

export function OrdersPage() {
  const [activeTab, setActiveTab] = useState("purchase");
  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const requestedStatus = params.get("status");
  const statusFilter = Object.hasOwn(orderStatusLabels, requestedStatus)
    ? requestedStatus
    : "all";
  const requestedDays = params.get("days");
  const period = ["7", "30", "90"].includes(requestedDays)
    ? requestedDays
    : "30";
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const pageSize = getTablePageSize(params.get("size") ?? 5);

  function updateFilters(values) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (!Object.hasOwn(values, "page")) next.delete("page");
        for (const [key, value] of Object.entries(values)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: Object.hasOwn(values, "q") },
    );
  }
  const setPage = (next) => updateFilters({ page: next === 1 ? null : next });
  const [listingSearch, setListingSearch] = useState("");
  const [listingStatusFilter, setListingStatusFilter] = useState("");
  const [listingStockFilter, setListingStockFilter] = useState("all");
  const [listingPage, setListingPage] = useState(1);
  const [listingPageSize, setListingPageSize] = useState(5);
  const [dialog, setDialog] = useState(null);
  const [saleReview, setSaleReview] = useState(null);
  const [deliveryOrder, setDeliveryOrder] = useState(null);
  const [listingDialog, setListingDialog] = useState(null);
  const [detailsOrder, setDetailsOrder] = useState(null);
  const [detailsListing, setDetailsListing] = useState(null);
  const [deletingOrderId, setDeletingOrderId] = useState(null);
  const [deletingListingId, setDeletingListingId] = useState(null);
  const client = useQueryClient();
  const sales = useQuery({
    queryKey: ["admin", "orders", "sale-listings"],
    queryFn: listOrderProducts,
    enabled: isMockMode || activeTab === "sale",
  });
  const pendingSales = useQuery({
    queryKey: ["admin", "orders", "sale-listings", "pending-count"],
    queryFn: countPendingSaleListings,
    enabled: !isMockMode,
  });
  const saleDetailId = detailsListing?.id;
  const saleDetail = useQuery({
    queryKey: ["admin", "orders", "sale-listings", saleDetailId],
    queryFn: ({ signal }) => getSaleListing(saleDetailId, signal),
    enabled: !isMockMode && Boolean(saleDetailId),
  });
  const currentListing = saleDetail.data ?? detailsListing;
  const purchases = usePurchaseOrders(
    {
      q: search.trim() || undefined,
      status: statusFilter === "all" ? undefined : statusFilter,
      ...(isMockMode && { days: Number(period) }),
      page,
      size: pageSize,
    },
    isMockMode || activeTab === "purchase",
  );
  const options = usePurchasableProducts(
    isMockMode ||
      Boolean(dialog && !dialog.order) ||
      Boolean(detailsOrder) ||
      (activeTab === "purchase" &&
        Boolean(
          purchases.data?.rows?.some((order) => order.items[0]?.productId),
        )),
  );
  const orderDetail = usePurchaseOrder(detailsOrder?.id);
  const query = activeTab === "sale" ? sales : purchases;
  const refresh = () =>
    Promise.all(
      ["orders", "products", "notifications", "notification-tasks"].map((key) =>
        client.invalidateQueries({ queryKey: ["admin", key] }),
      ),
    );
  const mutationOptions = {
    onSuccess: async () => {
      setDialog(null);
      toast.success(
        dialog?.order ? "تم تحديث الطلب بنجاح." : "تم إنشاء الطلب بنجاح.",
      );
    },
    onError: (error) => toast.error(error.message),
  };
  const saveMutation = useSavePurchaseOrder(mutationOptions);
  const saveListingMutation = useMutation({
    mutationFn: ({ id, input }) => updateSaleListing(id, input),
    onSuccess: (_listing, variables) => {
      void refresh();
      setListingDialog(null);
      toast.success(
        variables.id ? "تم تحديث العرض بنجاح." : "تمت إضافة العرض بنجاح.",
      );
    },
    onError: (error) => toast.error(error.message),
  });
  const deleteMutation = useDeletePurchaseOrder({
    onSuccess: () => {
      setDeletingOrderId(null);
      setPage(1);
      toast.success("تم حذف الطلب.");
    },
    onError: (error) => toast.error(error.message),
  });
  const workers = useQuery({
    queryKey: adminQueryKeys.deliveryWorkers,
    queryFn: listDeliveryWorkers,
    enabled: saleReview?.action === "assign",
  });
  const reviewMutation = useMutation({
    mutationFn: ({ action, id, input }) =>
      ({
        approve: approveSaleListing,
        reject: rejectSaleListing,
        assign: assignSaleWorker,
        prepare: prepareSaleListing,
        publish: publishSaleListing,
      })[action](id, input),
    onSuccess: async () => {
      await Promise.all([
        refresh(),
        client.invalidateQueries({ queryKey: ["admin", "products"] }),
        client.invalidateQueries({ queryKey: ["sale-requests"] }),
        client.invalidateQueries({ queryKey: ["delivery-tasks"] }),
        client.invalidateQueries({ queryKey: ["admin", "delivery-tasks"] }),
        client.invalidateQueries({ queryKey: ["wallet"] }),
        client.invalidateQueries({ queryKey: ["product-rentals"] }),
      ]);
      setSaleReview(null);
      toast.success("تم تحديث العرض.");
    },
    onError: (error) => toast.error(error.message),
  });
  const deleteListingMutation = useMutation({
    mutationFn: deleteSaleListing,
    onSuccess: () => {
      void refresh();
      setDeletingListingId(null);
      setListingPage(1);
      toast.success("تم حذف العرض.");
    },
    onError: (error) => toast.error(error.message),
  });
  const listings = useMemo(() => {
    const term = listingSearch.trim().toLocaleLowerCase();
    return (sales.data ?? []).filter((product) => {
      const matchesSearch = [product.id, product.name, product.sellerName]
        .join(" ")
        .toLocaleLowerCase()
        .includes(term);
      const matchesStock =
        listingStockFilter === "all" ||
        (listingStockFilter === "available" && product.stock > 0) ||
        (listingStockFilter === "out" && product.stock === 0);
      return (
        matchesSearch &&
        matchesStock &&
        (!listingStatusFilter || product.status === listingStatusFilter)
      );
    });
  }, [sales.data, listingSearch, listingStockFilter, listingStatusFilter]);
  const listingPageCount = Math.max(
    1,
    Math.ceil(listings.length / listingPageSize),
  );
  const currentListingPage = Math.min(listingPage, listingPageCount);
  const pageListings = listings.slice(
    (currentListingPage - 1) * listingPageSize,
    currentListingPage * listingPageSize,
  );
  const pageOrders = purchases.data?.rows ?? [];
  const purchaseStats = purchases.data?.stats;
  const pendingSaleCount = isMockMode
    ? sales.data?.filter(({ status }) => status === "pending_review").length
    : pendingSales.data;
  const productImages = new Map(
    (options.data ?? []).map(({ id, image, images }) => [
      id,
      image ?? images?.[0],
    ]),
  );

  return (
    <>
      <PageHeader
        divided
        title="الطلبات"
        description="استعراض وإدارة طلبات الشراء وعروض البيع."
        icon={Package}
        breadcrumbs={[{ label: "لوحة الإدارة", to: "/admin" }]}
        action={
          activeTab !== "sale" && (
            <Button
              icon={Plus}
              disabled={!purchases.data}
              onClick={() => {
                setDialog({ order: null });
              }}
            >
              إضافة طلب
            </Button>
          )
        }
      />
      <DashboardPanel animated dir={getDashboardDirection()}>
        {purchaseStats && (
          <SummaryMetrics
            label="ملخّص السوق"
            className="grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 [&_dt]:whitespace-normal"
            items={[
              {
                label: "إجمالي طلبات الشراء",
                value: formatNumber(purchaseStats.count),
                icon: Package,
                tone: "primary",
                className: "h-full px-3 sm:px-4",
              },
              {
                label: "عروض بانتظار المراجعة",
                value:
                  pendingSaleCount == null
                    ? "—"
                    : formatNumber(pendingSaleCount),
                icon: ShieldCheck,
                tone: "review",
                className: "h-full px-3 sm:px-4",
              },
              {
                label: "طلبات قيد الانتظار",
                value: formatNumber(purchaseStats.pending),
                icon: Clock3,
                tone: "warning",
                className: "h-full px-3 sm:px-4",
              },
              {
                label: "إجمالي النقاط",
                value: formatNumber(purchaseStats.pointsSpent),
                icon: CircleDollarSign,
                tone: "success",
                className: "h-full px-3 sm:px-4",
              },
            ]}
          />
        )}
        <Tabs
          dir={getDashboardDirection()}
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-4"
        >
          <TabsList aria-label="التنقل بين العروض والطلبات">
            <TabsTrigger value="purchase">
              <Package aria-hidden="true" />
              طلبات الشراء
              <Badge variant="outline">
                {formatNumber(
                  purchaseStats?.count ?? purchases.data?.total ?? 0,
                )}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="sale">
              <ShoppingBag aria-hidden="true" />
              عروض البيع
              {sales.data && (
                <Badge variant="outline">
                  {formatNumber(sales.data.length)}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
          {!query.data ? (
            query.isError ? (
              <EmptyState
                role="alert"
                title="تعذّر تحميل الطلبات والعروض"
                action={
                  <Button onClick={() => query.refetch()}>
                    إعادة المحاولة
                  </Button>
                }
              />
            ) : (
              <LoadingIndicator layout="page" label="جارٍ تحميل الطلبات…" />
            )
          ) : (
            <>
              <TabsContent
                dir={getDashboardDirection()}
                value="sale"
                className="space-y-3"
              >
                <section
                  aria-labelledby="sale-listings-heading"
                  className="space-y-3 text-start [&_[data-slot=input]]:rounded-full [&_[data-slot=select-trigger]]:rounded-full [&_[data-slot=table-container]]:[scrollbar-width:none] [&_[data-slot=table-container]::-webkit-scrollbar]:hidden [&_th:last-child]:sticky [&_th:last-child]:end-0 [&_th:last-child]:bg-muted [&_td:last-child:not([colspan])]:sticky [&_td:last-child:not([colspan])]:end-0 [&_td:last-child:not([colspan])]:bg-card"
                >
                  <div>
                    <h2
                      id="sale-listings-heading"
                      className="text-heading-md text-primary"
                    >
                      معروض للبيع
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      المنتجات المسجلة في كتالوج السوق وحالة توفرها.
                    </p>
                  </div>
                  <RecordListPanel>
                    <RecordListToolbar layout="two-filters">
                      <RecordSearch
                        layout="two-filters"
                        value={listingSearch}
                        placeholder="اسم المنتج أو البائع أو المرجع"
                        onChange={(event) => {
                          setListingSearch(event.target.value);
                          setListingPage(1);
                        }}
                      />
                      <Filter
                        label="التوفر"
                        icon={ListFilter}
                        compact
                        value={listingStockFilter}
                        options={[
                          ["all", "جميع العروض"],
                          ["available", "متوفر"],
                          ["out", "نفد المخزون"],
                        ]}
                        onChange={(value) => {
                          setListingStockFilter(value || "all");
                          setListingPage(1);
                        }}
                      />
                      <Filter
                        compact
                        label="الحالة"
                        icon={CircleCheck}
                        value={listingStatusFilter}
                        options={[
                          ["all", "جميع الحالات"],
                          ...Object.entries(listingStatusLabels),
                        ]}
                        onChange={(value) => {
                          setListingStatusFilter(value);
                          setListingPage(1);
                        }}
                      />
                      <RecordClearFilters
                        layout="two-filters"
                        disabled={
                          !listingSearch &&
                          !listingStatusFilter &&
                          listingStockFilter === "all"
                        }
                        onClick={() => {
                          setListingStatusFilter("");
                          setListingSearch("");
                          setListingStockFilter("all");
                          setListingPage(1);
                        }}
                      />
                    </RecordListToolbar>
                    <ProductsTable
                      rows={pageListings}
                      t={productText}
                      label="المنتجات المعروضة للبيع"
                      onAction={(_, product) => setDetailsListing(product)}
                      renderStatus={(product) => (
                        <ListingStatus status={product.status} />
                      )}
                      emptyMessage="لا توجد عروض مطابقة."
                      showPrice={false}
                      showActionsLabel
                      extraColumns={[
                        {
                          label: "نطاق النقاط المقدّرة",
                          render: ({ estimate }) =>
                            estimate ? (
                              <bdi>
                                {formatNumber(estimate.minPoints)}–
                                {formatNumber(estimate.maxPoints)}
                              </bdi>
                            ) : (
                              "—"
                            ),
                        },
                        {
                          label: "النقاط النهائية",
                          render: ({ finalPoints }) =>
                            finalPoints == null ? (
                              "—"
                            ) : (
                              <bdi>{formatNumber(finalPoints)}</bdi>
                            ),
                        },
                      ]}
                      renderActions={(product) => {
                        const pending = product.status === "pending_review";
                        const review = (action) =>
                          setSaleReview({ action, listing: product });
                        return (
                          <DropdownMenu dir={getDashboardDirection()}>
                            <DropdownMenuTrigger asChild>
                              <RowActionButton
                                label={"إجراءات العرض · " + product.name}
                                icon={MoreHorizontal}
                              />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onSelect={() => setDetailsListing(product)}
                              >
                                <Eye />
                                عرض التفاصيل
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={!pending}
                                onSelect={() =>
                                  setListingDialog({ listing: product })
                                }
                              >
                                <Pencil />
                                تعديل العرض
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={!pending}
                                onSelect={() => review("approve")}
                              >
                                <Check />
                                موافقة مبدئية
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={!pending}
                                onSelect={() => review("reject")}
                              >
                                <X />
                                رفض العرض
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={
                                  product.status !== "awaiting_receipt" ||
                                  (product.task &&
                                    product.task.status !== "pending")
                                }
                                onSelect={() => review("assign")}
                              >
                                <PackageCheck />
                                تعيين عامل توصيل
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={
                                  !pending || deleteListingMutation.isPending
                                }
                                onSelect={() =>
                                  setDeletingListingId(product.id)
                                }
                              >
                                <Trash2 />
                                حذف العرض
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        );
                      }}
                    />
                    <RecordListFooter>
                      <TablePagination
                        data={{
                          page: currentListingPage,
                          pages: listingPageCount,
                          size: listingPageSize,
                          total: listings.length,
                          rows: pageListings,
                        }}
                        format={formatNumber}
                        onPageChange={setListingPage}
                        onSizeChange={(size) => {
                          setListingPageSize(size);
                          setListingPage(1);
                        }}
                      />
                    </RecordListFooter>
                  </RecordListPanel>
                </section>
              </TabsContent>
              <TabsContent
                dir={getDashboardDirection()}
                value="purchase"
                className="space-y-3"
              >
                <section
                  aria-labelledby="purchase-orders-heading"
                  className="space-y-3 text-start [&_[data-slot=input]]:rounded-full [&_[data-slot=select-trigger]]:rounded-full"
                >
                  <div>
                    <h2
                      id="purchase-orders-heading"
                      className="text-heading-md text-primary"
                    >
                      مطلوب شراؤها
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      الطلبات التي تم إنشاؤها لشراء منتجات السوق.
                    </p>
                  </div>
                  <RecordListPanel>
                    <RecordListToolbar layout="two-filters">
                      <RecordSearch
                        layout="two-filters"
                        value={search}
                        placeholder="رقم الطلب أو العميل أو المنتج"
                        onChange={(event) =>
                          updateFilters({ q: event.target.value })
                        }
                      />
                      <Filter
                        label="الحالة"
                        icon={CircleCheck}
                        compact
                        value={statusFilter}
                        options={[
                          ["all", "جميع الحالات"],
                          ...Object.entries(orderStatusLabels),
                        ]}
                        onChange={(value) =>
                          updateFilters({
                            status: value === "all" ? null : value,
                          })
                        }
                      />
                      {isMockMode && (
                        <Filter
                          label="الفترة"
                          icon={CalendarDays}
                          compact
                          value={period}
                          options={[
                            ["7", "آخر أسبوع"],
                            ["30", "آخر شهر"],
                            ["90", "آخر ثلاثة أشهر"],
                          ]}
                          onChange={(value) =>
                            updateFilters({
                              days: value === "30" ? null : value,
                            })
                          }
                        />
                      )}
                      <RecordClearFilters
                        layout="two-filters"
                        disabled={
                          !search &&
                          statusFilter === "all" &&
                          (!isMockMode || period === "30")
                        }
                        onClick={() =>
                          updateFilters({ q: null, status: null, days: null })
                        }
                      />
                    </RecordListToolbar>
                    <RecordListTable
                      dir={getDashboardDirection()}
                      scrollLabel="تمرير جدول الطلبات"
                      aria-label="الطلبات"
                    >
                      <TableHeader>
                        <TableRow>
                          {[
                            "رقم الطلب",
                            "المنتجات",
                            "الزبون",
                            "التاريخ",
                            "قيمة الطلب",
                            "الحالة",
                            "الإجراءات",
                          ].map((heading) => (
                            <TableHead key={heading}>{heading}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pageOrders.length ? (
                          pageOrders.map((order) => (
                            <TableRow key={order.id}>
                              <TableCell>
                                <bdi className="block max-w-40 break-all font-bold text-primary">
                                  #{order.id}
                                </bdi>
                              </TableCell>
                              <TableCell className="max-w-64 whitespace-normal">
                                <div className="flex min-w-32 items-center gap-2 text-start">
                                  {productImages.get(
                                    order.items[0]?.productId,
                                  ) ? (
                                    <img
                                      src={productImages.get(
                                        order.items[0].productId,
                                      )}
                                      alt=""
                                      loading="lazy"
                                      className="size-9 shrink-0 rounded-lg bg-loopie-pink-100/25 object-cover"
                                    />
                                  ) : (
                                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-loopie-soft-blue text-primary">
                                      <Shirt
                                        aria-hidden="true"
                                        className="size-4"
                                      />
                                    </span>
                                  )}
                                  <span className="wrap-anywhere text-sm font-semibold">
                                    {order.items.length
                                      ? order.items
                                          .map(
                                            (item) =>
                                              `${item.name} × ${formatNumber(item.quantity)}`,
                                          )
                                          .join("، ")
                                      : `${formatNumber(order.itemCount ?? 0)} قطعة`}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="inline-flex items-center gap-2 text-start">
                                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-loopie-soft-blue text-primary">
                                    <UserRound
                                      aria-hidden="true"
                                      className="size-4"
                                    />
                                  </span>
                                  <span>
                                    <span className="block font-semibold">
                                      {order.customer.name}
                                    </span>
                                    <bdi className="text-caption text-muted-foreground">
                                      {order.customer.phone}
                                    </bdi>
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                {formatDate(order.createdAt)}
                              </TableCell>
                              <TableCell className="font-bold">
                                <bdi>
                                  {formatNumber(order.pointsSpent)} نقطة
                                </bdi>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  className="rounded-full px-2.5"
                                  variant={
                                    statusVariants[order.status] ?? "secondary"
                                  }
                                >
                                  {["completed", "picked_up"].includes(
                                    order.status,
                                  ) ? (
                                    <Check aria-hidden="true" />
                                  ) : order.status === "cancelled" ? (
                                    <X aria-hidden="true" />
                                  ) : (
                                    <Clock3 aria-hidden="true" />
                                  )}
                                  {orderStatusLabels[order.status] ??
                                    order.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <DropdownMenu dir={getDashboardDirection()}>
                                  <DropdownMenuTrigger asChild>
                                    <RowActionButton
                                      label={"إجراءات الطلب " + order.id}
                                      icon={MoreHorizontal}
                                    />
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                      onSelect={() => setDetailsOrder(order)}
                                    >
                                      <Eye /> عرض التفاصيل
                                    </DropdownMenuItem>
                                    {!isMockMode &&
                                      order.status === "pending_delivery" && (
                                        <DropdownMenuItem
                                          onSelect={() =>
                                            setDeliveryOrder(order)
                                          }
                                        >
                                          تعيين عامل توصيل
                                        </DropdownMenuItem>
                                      )}
                                    {(isMockMode ||
                                      nextOrderStatus[order.status]) && (
                                      <DropdownMenuItem
                                        onSelect={() => setDialog({ order })}
                                      >
                                        <Pencil /> تعديل الطلب
                                      </DropdownMenuItem>
                                    )}
                                    {isMockMode && (
                                      <DropdownMenuItem
                                        disabled={deleteMutation.isPending}
                                        onSelect={() =>
                                          setDeletingOrderId(order.id)
                                        }
                                      >
                                        <Trash2 /> حذف الطلب
                                      </DropdownMenuItem>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableState colSpan={7}>
                            لا توجد طلبات مطابقة.
                          </TableState>
                        )}
                      </TableBody>
                    </RecordListTable>
                    <RecordListFooter>
                      <TablePagination
                        data={purchases.data}
                        format={formatNumber}
                        onPageChange={setPage}
                        onSizeChange={(size) => updateFilters({ size })}
                      />
                    </RecordListFooter>
                  </RecordListPanel>
                </section>
              </TabsContent>
            </>
          )}
        </Tabs>
        <ConfirmationDialog
          dir={getDashboardDirection()}
          open={Boolean(deletingOrderId)}
          onOpenChange={(open) => {
            if (!open && !deleteMutation.isPending) setDeletingOrderId(null);
          }}
          title="حذف الطلب؟"
          description={
            "سيتم حذف الطلب " + (deletingOrderId ?? "") + " نهائياً من القائمة."
          }
          confirmLabel="حذف الطلب"
          confirmIcon={Trash2}
          pending={deleteMutation.isPending}
          onConfirm={(event) => {
            event.preventDefault();
            if (deletingOrderId && !deleteMutation.isPending)
              deleteMutation.mutate(deletingOrderId);
          }}
        />
        <ConfirmationDialog
          dir={getDashboardDirection()}
          open={Boolean(deletingListingId)}
          onOpenChange={(open) => {
            if (!open && !deleteListingMutation.isPending)
              setDeletingListingId(null);
          }}
          title="حذف العرض؟"
          description={`سيتم حذف العرض ${deletingListingId ?? ""} نهائياً من القائمة.`}
          confirmLabel="حذف العرض"
          confirmIcon={Trash2}
          pending={deleteListingMutation.isPending}
          onConfirm={(event) => {
            event.preventDefault();
            if (deletingListingId && !deleteListingMutation.isPending)
              deleteListingMutation.mutate(deletingListingId);
          }}
        />
        {saleReview && (
          <SaleReviewDialog
            key={saleReview.action + saleReview.listing.id}
            {...saleReview}
            workers={workers.data ?? []}
            pending={reviewMutation.isPending}
            onClose={() => setSaleReview(null)}
            onSave={(input) =>
              reviewMutation.mutate({
                action: saleReview.action,
                id: saleReview.listing.id,
                input,
              })
            }
          />
        )}
        {listingDialog && (
          <ProductForm
            key={listingDialog.listing?.id ?? "new-listing"}
            product={listingDialog.listing}
            requireApproval
            t={listingFormText}
            onClose={() => setListingDialog(null)}
            onSave={async (input) => {
              try {
                await saveListingMutation.mutateAsync({
                  id: listingDialog.listing?.id,
                  input,
                });
              } catch {
                // The mutation reports the error and keeps the form open.
              }
            }}
          />
        )}
        {currentListing && (
          <ProductDetails
            showPrice={false}
            product={currentListing}
            query={isMockMode ? undefined : saleDetail}
            t={productText}
            description="تفاصيل العرض"
            renderStatus={(product) => (
              <ListingStatus status={product.status} />
            )}
            onClose={() => setDetailsListing(null)}
          >
            <SaleWorkflowDetails listing={currentListing} />
            {!isMockMode && saleDetail.isSuccess && (
              <SalePreparationActions
                key={currentListing.id}
                status={currentListing.status}
                pending={reviewMutation.isPending}
                onSave={(action, input) =>
                  reviewMutation.mutate({
                    action,
                    id: currentListing.id,
                    input,
                  })
                }
              />
            )}
            {currentListing.status === "awaiting_receipt" &&
              (!currentListing.task ||
                currentListing.task.status === "pending") && (
                <Button
                  icon={PackageCheck}
                  onClick={() => {
                    setSaleReview({
                      action: "assign",
                      listing: currentListing,
                    });
                    setDetailsListing(null);
                  }}
                >
                  تعيين عامل توصيل
                </Button>
              )}
          </ProductDetails>
        )}
        <Dialog
          open={Boolean(dialog)}
          onOpenChange={(open) => {
            if (!saveMutation.isPending && !open) setDialog(null);
          }}
        >
          {dialog && (
            <DialogContent
              dir={getDashboardDirection()}
              className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto p-4 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:p-6"
            >
              {dialog.order ? (
                <OrderStatusForm
                  key={dialog.order.id}
                  order={dialog.order}
                  busy={saveMutation.isPending}
                  onCancel={() => setDialog(null)}
                  onSave={(input) =>
                    saveMutation.mutate({ id: dialog.order.id, input })
                  }
                />
              ) : options.data ? (
                <OrderForm
                  products={options.data}
                  busy={saveMutation.isPending}
                  onCancel={() => setDialog(null)}
                  onSave={(input, creationKey, callbacks) =>
                    saveMutation.mutate({ input, creationKey }, callbacks)
                  }
                />
              ) : (
                <>
                  <DialogHeader>
                    <DialogTitle>إضافة طلب</DialogTitle>
                  </DialogHeader>
                  {options.isError ? (
                    <EmptyState
                      role="alert"
                      title="تعذّر تحميل المنتجات المتاحة"
                      action={
                        <Button onClick={() => options.refetch()}>
                          إعادة المحاولة
                        </Button>
                      }
                    />
                  ) : (
                    <LoadingIndicator label="جارٍ تحميل المنتجات المتاحة…" />
                  )}
                </>
              )}
            </DialogContent>
          )}
        </Dialog>
        <Dialog
          open={Boolean(deliveryOrder)}
          onOpenChange={(open) => !open && setDeliveryOrder(null)}
        >
          {deliveryOrder && (
            <DialogContent dir={getDashboardDirection()}>
              <DialogHeader>
                <DialogTitle>تعيين عامل لتوصيل الطلب</DialogTitle>
                <DialogDescription>
                  {deliveryOrder.customer.name}
                </DialogDescription>
              </DialogHeader>
              <DeliveryAssignmentForm
                id={deliveryOrder.id}
                kind="order_delivery"
                label="عامل التوصيل"
                onSaved={() => setDeliveryOrder(null)}
              />
            </DialogContent>
          )}
        </Dialog>
        <Dialog
          open={Boolean(detailsOrder)}
          onOpenChange={(open) => !open && setDetailsOrder(null)}
        >
          {detailsOrder && (
            <OrderDetails
              order={orderDetail.data ?? detailsOrder}
              products={options.data ?? []}
              query={orderDetail}
              onAssignDelivery={(order) => {
                setDetailsOrder(null);
                setDeliveryOrder(order);
              }}
            />
          )}
        </Dialog>
      </DashboardPanel>
    </>
  );
}
