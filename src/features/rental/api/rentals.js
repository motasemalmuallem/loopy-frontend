import apiClient from "@/lib/api/apiClient.js";

const config = { mockContract: true };

export async function listRentalCatalog(signal) {
  const { data } = await apiClient.get("/rentals/catalog", {
    ...config,
    signal,
  });
  return data;
}

export async function requestRental({ productId, reference }) {
  const { data } = await apiClient.post(
    "/rentals",
    { productId, reference },
    config,
  );
  return data;
}

export async function listRentals(filters, signal) {
  const { data } = await apiClient.request({
    ...config,
    url: "/admin/rentals",
    params: filters,
    signal,
  });
  return data;
}

export async function updateRental({ id, status }) {
  const { data } = await apiClient.request({
    ...config,
    method: "patch",
    url: "/admin/rentals/" + encodeURIComponent(id),
    data: { status },
  });
  return data;
}
