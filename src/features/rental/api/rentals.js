import apiClient from "@/lib/api/apiClient.js";

const adminRoot = "/admin/rentals";

const config = { mockContract: true };

export async function listRentalCatalog(signal, params) {
  const { data } = await apiClient.get("/rentals/catalog", {
    ...config,
    signal,
    params,
    skipAuthToken: true,
    skipAuthRefresh: true,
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

export async function getAdminRental(id, signal) {
  const { data } = await apiClient.get(
    adminRoot + "/" + encodeURIComponent(id),
    { signal },
  );
  return data;
}

export async function listRentalInventory(resource, signal) {
  const { data } = await apiClient.get(`${adminRoot}/${resource}`, { signal });
  return data;
}

export async function saveRentalInventory({ resource, input, unitId }) {
  const unitPath = unitId ? `units/${encodeURIComponent(unitId)}/` : "";
  const { data } = await apiClient.request({
    method: resource === "keep-price" ? "patch" : "post",
    url: `${adminRoot}/${unitPath}${resource}`,
    data: input,
  });
  return data;
}

export async function uploadRentalModelImage(modelId, image) {
  const body = new FormData();
  body.append("image", image);
  const { data } = await apiClient.put(
    `${adminRoot}/models/${encodeURIComponent(modelId)}/image`,
    body,
  );
  return data;
}
