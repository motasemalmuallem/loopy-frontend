import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getDashboardDirection } from "@/features/dashboard/dashboard-sections.js";
import { Badge } from "@/features/dashboard/ui/badge.jsx";
import { Button } from "@/features/dashboard/ui/button.jsx";
import { Card, CardContent } from "@/features/dashboard/ui/card.jsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/features/dashboard/ui/dialog.jsx";
import { EmptyState } from "@/features/dashboard/ui/empty-state.jsx";
import { Input } from "@/features/dashboard/ui/input.jsx";
import { ConfirmationDialog } from "@/features/dashboard/ui/confirmation-dialog.jsx";
import { Skeleton } from "@/features/dashboard/ui/skeleton.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/features/dashboard/ui/select.jsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/features/dashboard/ui/table.jsx";
import { Pagination } from "@/features/dashboard/ui/pagination.jsx";
import {
  createOrder,
  deleteOrder,
  listOrderProducts,
  listOrders,
  orderStatusLabels,
  updateOrder,
} from "./orders-api.js";
import { createOrderSchema } from "./orders-schema.js";

const statusVariants = {
  pending: "warning",
  processing: "secondary",
  completed: "success",
  cancelled: "destructive",
  confirmed: "success",
};
const emptyItem = () => ({ productId: "", quantity: 1 });
const formatNumber = (value) => new Intl.NumberFormat("ar-SY").format(value);
const referenceTime = Date.now();
const confirmationDialogClassName =
  "max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] overflow-y-auto p-4 [&_[data-slot=button]]:min-h-11 [&_[data-slot=button]]:w-full sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:p-6 sm:[&_[data-slot=button]]:w-auto";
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

function OrderForm({ order, products, busy, onCancel, onSave }) {
  const [customerName, setCustomerName] = useState(order?.customer.name ?? "");
  const [customerPhone, setCustomerPhone] = useState(
    order?.customer.phone ?? "",
  );
  const [status, setStatus] = useState(order?.status ?? "pending");
  const [items, setItems] = useState(
    order?.items.map(({ productId, quantity }) => ({
      productId,
      quantity,
    })) ?? [emptyItem()],
  );
  const [errors, setErrors] = useState({});
  const schema = createOrderSchema(products);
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
      customer: { name: customerName, phone: customerPhone },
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
    onSave(result.data);
  }

  return (
    <form className="min-w-0 space-y-4" onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>{order ? "تعديل الطلب" : "إضافة طلب"}</DialogTitle>
        <DialogDescription>
          أدخل بيانات العميل واختر المنتجات والكميات؛ يُحسب المجموع تلقائياً
          بالنقاط.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-label">
          اسم العميل
          <Input
            maxLength={100}
            value={customerName}
            aria-invalid={Boolean(errors["customer.name"])}
            aria-describedby={
              errors["customer.name"] ? "order-customer-name-error" : undefined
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
              {Object.entries(orderStatusLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError id="order-status-error">{errors.status}</FieldError>
        </label>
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
          {order ? "حفظ التعديلات" : "إنشاء الطلب"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function OrderDetails({ order, products }) {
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
      </dl>
      <ul className="space-y-2 border-t pt-3">
        {order.items.map((item) => (
          <li
            className="flex flex-wrap justify-between gap-2"
            key={item.productId}
          >
            <span>
              {products.find((product) => product.id === item.productId)
                ?.name ?? item.name}
              {" · "}
              {formatNumber(item.quantity)} × {formatNumber(item.unitPoints)}{" "}
              نقطة
            </span>
            <bdi>{formatNumber(item.quantity * item.unitPoints)} نقطة</bdi>
          </li>
        ))}
      </ul>
      <p className="text-end font-semibold">
        المجموع: <bdi>{formatNumber(order.pointsSpent)} نقطة</bdi>
      </p>
    </DialogContent>
  );
}

export function OrdersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [period, setPeriod] = useState("30");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [detailsOrder, setDetailsOrder] = useState(null);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: async () => {
      const [orders, products] = await Promise.all([
        listOrders(),
        listOrderProducts(),
      ]);
      return { orders, products };
    },
  });
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["admin", "orders"] });
  const mutationOptions = {
    onSuccess: async () => {
      await refresh();
      setDialog(null);
      toast.success(
        dialog?.order ? "تم تحديث الطلب بنجاح." : "تم إنشاء الطلب بنجاح.",
      );
    },
    onError: (error) => toast.error(error.message),
  };
  const saveMutation = useMutation({
    mutationFn: ({ id, input }) =>
      id ? updateOrder(id, input) : createOrder(input),
    ...mutationOptions,
  });
  const deleteMutation = useMutation({
    mutationFn: deleteOrder,
    onSuccess: async () => {
      await refresh();
      toast.success("تم حذف الطلب.");
    },
    onError: (error) => toast.error(error.message),
  });
  const orders = useMemo(() => {
    const all = query.data?.orders ?? [];
    const term = search.trim().toLocaleLowerCase();
    const cutoff = referenceTime - Number(period) * 24 * 60 * 60 * 1000;
    return all.filter((order) => {
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;
      const matchesPeriod = new Date(order.createdAt).getTime() >= cutoff;
      const searchable = [
        order.id,
        order.customer.name,
        order.customer.phone,
        ...order.items.map((item) => item.name),
      ]
        .join(" ")
        .toLocaleLowerCase();
      return (
        matchesStatus && matchesPeriod && (!term || searchable.includes(term))
      );
    });
  }, [query.data, search, statusFilter, period]);
  const pageCount = Math.max(1, Math.ceil(orders.length / 5));
  const currentPage = Math.min(page, pageCount);
  const pageOrders = orders.slice((currentPage - 1) * 5, currentPage * 5);

  if (!query.data) {
    if (query.isError)
      return (
        <EmptyState
          role="alert"
          title="تعذّر تحميل الطلبات"
          action={
            <Button onClick={() => query.refetch()}>إعادة المحاولة</Button>
          }
        />
      );
    return (
      <div role="status" className="space-y-2">
        جارٍ تحميل الطلبات…
        <Skeleton className="h-20" />
      </div>
    );
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardContent className="min-w-0 space-y-4 px-3 sm:px-6">
        <div className="grid min-w-0 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap">
          <label className="grid min-w-0 gap-1 text-label sm:col-span-2 lg:min-w-48 lg:grow">
            بحث عن رقم الطلب أو العميل أو المنتج
            <span className="relative">
              <Search
                aria-hidden="true"
                className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                className="ps-9"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </span>
          </label>
          <label className="grid min-w-0 gap-1 text-label lg:min-w-40">
            الحالة
            <Select
              dir={getDashboardDirection()}
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                {Object.entries(orderStatusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="grid min-w-0 gap-1 text-label lg:min-w-40">
            الفترة
            <Select
              dir={getDashboardDirection()}
              value={period}
              onValueChange={(value) => {
                setPeriod(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">آخر أسبوع</SelectItem>
                <SelectItem value="30">آخر شهر</SelectItem>
                <SelectItem value="90">آخر ثلاثة أشهر</SelectItem>
              </SelectContent>
            </Select>
          </label>
          <div className="sm:col-span-2 lg:flex lg:flex-wrap">
            <Button
              className="min-h-11 w-full lg:w-auto"
              onClick={() => setDialog({ order: null })}
            >
              <Plus aria-hidden="true" />
              إضافة طلب
            </Button>
          </div>
        </div>
        {orders.length ? (
          <>
            <ul className="grid min-w-0 gap-3 lg:hidden">
              {pageOrders.map((order) => (
                <li
                  key={order.id}
                  className="min-w-0 space-y-3 overflow-hidden rounded-md border bg-card p-3 sm:p-4"
                >
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-caption text-muted-foreground">
                        المرجع
                      </p>
                      <bdi className="block break-all font-medium">
                        {order.id}
                      </bdi>
                    </div>
                    <Badge
                      className="max-w-full whitespace-normal text-center"
                      variant={statusVariants[order.status] ?? "secondary"}
                    >
                      {orderStatusLabels[order.status] ?? order.status}
                    </Badge>
                  </div>
                  <dl className="grid min-w-0 grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div className="min-w-0">
                      <dt className="text-caption text-muted-foreground">
                        العميل
                      </dt>
                      <dd className="break-words">{order.customer.name}</dd>
                      <dd className="break-all text-caption text-muted-foreground">
                        <bdi>{order.customer.phone}</bdi>
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-caption text-muted-foreground">
                        الكمية والمنتجات
                      </dt>
                      <dd>
                        {formatNumber(
                          order.items.reduce(
                            (total, item) => total + item.quantity,
                            0,
                          ),
                        )}{" "}
                        قطعة
                      </dd>
                      <dd className="break-words text-caption text-muted-foreground">
                        {order.items
                          .map(
                            (item) =>
                              `${item.name} × ${formatNumber(item.quantity)}`,
                          )
                          .join("، ")}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-caption text-muted-foreground">
                        التاريخ
                      </dt>
                      <dd>{formatDate(order.createdAt)}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-caption text-muted-foreground">
                        المجموع
                      </dt>
                      <dd className="font-semibold">
                        <bdi>{formatNumber(order.pointsSpent)} نقطة</bdi>
                      </dd>
                    </div>
                  </dl>
                  <div className="grid grid-cols-3 gap-2 border-t pt-3">
                    <Button
                      className="min-h-11 px-2 text-xs sm:text-sm"
                      variant="outline"
                      onClick={() => setDetailsOrder(order)}
                    >
                      التفاصيل
                    </Button>
                    <Button
                      className="min-h-11 gap-1 px-2 text-xs sm:text-sm"
                      variant="outline"
                      onClick={() => setDialog({ order })}
                    >
                      <Pencil aria-hidden="true" />
                      تعديل
                    </Button>
                    <ConfirmationDialog
                      dir={getDashboardDirection()}
                      title="حذف الطلب؟"
                      className={confirmationDialogClassName}
                      description={`سيتم حذف الطلب ${order.id} نهائياً من القائمة.`}
                      confirmLabel="حذف الطلب"
                      trigger={
                        <Button
                          className="min-h-11 w-full gap-1 px-2 text-xs sm:text-sm"
                          variant="outline"
                        >
                          <Trash2 aria-hidden="true" />
                          حذف
                        </Button>
                      }
                      onConfirm={() => deleteMutation.mutate(order.id)}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden min-w-0 lg:block">
              <Table scrollLabel="تمرير قائمة الطلبات" aria-label="الطلبات">
                <TableHeader>
                  <TableRow>
                    {[
                      "المرجع",
                      "العميل",
                      "الكمية / المنتجات",
                      "التاريخ",
                      "المجموع",
                      "الحالة",
                      "التفاصيل والإجراءات",
                    ].map((heading) => (
                      <TableHead className="text-start" key={heading}>
                        {heading}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <bdi className="block max-w-40 break-all">
                          {order.id}
                        </bdi>
                      </TableCell>
                      <TableCell>
                        <span className="block">{order.customer.name}</span>
                        <bdi className="text-caption text-muted-foreground">
                          {order.customer.phone}
                        </bdi>
                      </TableCell>
                      <TableCell className="max-w-64 whitespace-normal">
                        <span className="block">
                          {formatNumber(
                            order.items.reduce(
                              (total, item) => total + item.quantity,
                              0,
                            ),
                          )}{" "}
                          قطعة
                        </span>
                        <span className="text-caption text-muted-foreground">
                          {order.items
                            .map(
                              (item) =>
                                `${item.name} × ${formatNumber(item.quantity)}`,
                            )
                            .join("، ")}
                        </span>
                      </TableCell>
                      <TableCell>{formatDate(order.createdAt)}</TableCell>
                      <TableCell>
                        <bdi>{formatNumber(order.pointsSpent)} نقطة</bdi>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={statusVariants[order.status] ?? "secondary"}
                        >
                          {orderStatusLabels[order.status] ?? order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex min-w-max flex-wrap items-center gap-1">
                          <Button
                            className="min-h-10"
                            variant="outline"
                            size="sm"
                            onClick={() => setDetailsOrder(order)}
                          >
                            التفاصيل
                          </Button>
                          <Button
                            className="min-h-10"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`تعديل الطلب ${order.id}`}
                            onClick={() => setDialog({ order })}
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                          <ConfirmationDialog
                            dir={getDashboardDirection()}
                            title="حذف الطلب؟"
                            className={confirmationDialogClassName}
                            description={`سيتم حذف الطلب ${order.id} نهائياً من القائمة.`}
                            confirmLabel="حذف الطلب"
                            trigger={
                              <Button
                                className="min-h-10"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`حذف الطلب ${order.id}`}
                              >
                                <Trash2 aria-hidden="true" />
                              </Button>
                            }
                            onConfirm={() => deleteMutation.mutate(order.id)}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        ) : (
          <EmptyState title="لا توجد طلبات مطابقة" />
        )}
        <div className="flex min-w-0 flex-col items-stretch justify-between gap-3 border-t pt-3 sm:flex-row sm:items-center">
          <span className="text-center text-caption sm:text-start">
            {formatNumber(orders.length)} سجل
          </span>
          <Pagination
            className="w-full justify-between sm:w-auto sm:justify-start"
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </div>
        <Dialog
          open={Boolean(dialog)}
          onOpenChange={(open) => !open && setDialog(null)}
        >
          {dialog && (
            <DialogContent
              dir={getDashboardDirection()}
              className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto p-4 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:p-6"
            >
              <OrderForm
                key={dialog.order?.id ?? "new-order"}
                order={dialog.order}
                products={query.data.products}
                busy={saveMutation.isPending}
                onCancel={() => setDialog(null)}
                onSave={(input) =>
                  saveMutation.mutate({ id: dialog.order?.id, input })
                }
              />
            </DialogContent>
          )}
        </Dialog>
        <Dialog
          open={Boolean(detailsOrder)}
          onOpenChange={(open) => !open && setDetailsOrder(null)}
        >
          {detailsOrder && (
            <OrderDetails order={detailsOrder} products={query.data.products} />
          )}
        </Dialog>
      </CardContent>
    </Card>
  );
}
