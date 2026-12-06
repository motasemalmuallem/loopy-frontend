import { useState } from "react";
import { toast } from "sonner";
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  useDeletePurchaseOrder,
  usePurchasableProducts,
  usePurchaseOrder,
  usePurchaseOrders,
  useSavePurchaseOrder,
} from "./usePurchaseOrders.js";

export function usePurchaseOrdersTab({
  activeTab,
  search,
  statusFilter,
  period,
  page,
  pageSize,
  updateFilters,
  setPage,
}) {
  const [dialog, setDialog] = useState(null);
  const [deliveryOrder, setDeliveryOrder] = useState(null);
  const [detailsOrder, setDetailsOrder] = useState(null);
  const [deletingOrderId, setDeletingOrderId] = useState(null);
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
  const orderDetail = usePurchaseOrder(detailsOrder?.id ?? deliveryOrder?.id);
  const currentDeliveryOrder = orderDetail.data ?? deliveryOrder;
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
  const deleteMutation = useDeletePurchaseOrder({
    onSuccess: () => {
      setDeletingOrderId(null);
      setPage(1);
      toast.success("تم حذف الطلب.");
    },
    onError: (error) => toast.error(error.message),
  });
  const pageOrders = purchases.data?.rows ?? [];
  const purchaseStats = purchases.data?.stats;
  const productImages = new Map(
    (options.data ?? []).map(({ id, image, images }) => [
      id,
      image ?? images?.[0],
    ]),
  );
  return {
    purchaseStats,
    search,
    statusFilter,
    period,
    updateFilters,
    setPage,
    purchases,
    pageOrders,
    productImages,
    setDetailsOrder,
    setDeliveryOrder,
    setDialog,
    deleteMutation,
    setDeletingOrderId,
    deletingOrderId,
    dialog,
    options,
    currentDeliveryOrder,
    deliveryOrder,
    orderDetail,
    detailsOrder,
    saveMutation,
  };
}
