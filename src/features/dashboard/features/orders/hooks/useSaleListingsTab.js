import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  approveSaleListing,
  assignSaleWorker,
  listDeliveryWorkers,
  rejectSaleListing,
  deleteSaleListing,
  countPendingSaleListings,
  getSaleListing,
  listOrderProducts,
  prepareSaleListing,
  publishSaleListing,
  updateSaleListing,
} from "../api/orders-api.js";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import { isMockMode } from "@/lib/api/apiConfig.js";

export function useSaleListingsTab(activeTab) {
  const [listingSearch, setListingSearch] = useState("");
  const [listingStatusFilter, setListingStatusFilter] = useState("");
  const [listingStockFilter, setListingStockFilter] = useState("all");
  const [listingPage, setListingPage] = useState(1);
  const [listingPageSize, setListingPageSize] = useState(5);
  const [saleReview, setSaleReview] = useState(null);
  const [listingDialog, setListingDialog] = useState(null);
  const [detailsListing, setDetailsListing] = useState(null);
  const [preparingListing, setPreparingListing] = useState(false);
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
  const refresh = () =>
    Promise.all(
      ["orders", "products", "notifications", "notification-tasks"].map((key) =>
        client.invalidateQueries({ queryKey: ["admin", key] }),
      ),
    );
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
  const pendingSaleCount = isMockMode
    ? sales.data?.filter(({ status }) => status === "pending_review").length
    : pendingSales.data;
  return {
    sales,
    pendingSaleCount,
    listingSearch,
    setListingSearch,
    listingStatusFilter,
    setListingStatusFilter,
    listingStockFilter,
    setListingStockFilter,
    listingPageSize,
    setListingPageSize,
    setListingPage,
    listings,
    pageListings,
    listingPageCount,
    currentListingPage,
    detailsListing,
    setDetailsListing,
    setPreparingListing,
    setListingDialog,
    setSaleReview,
    deleteListingMutation,
    setDeletingListingId,
    currentListing,
    preparingListing,
    saleDetail,
    reviewMutation,
    listingDialog,
    saveListingMutation,
    saleReview,
    workers,
    deletingListingId,
  };
}
