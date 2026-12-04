import apiClient from "@/lib/api/apiClient.js";

const path = "/admin/point-topups";

export async function listTopupsForReview(params, signal) {
  const { data } = await apiClient.get(path, { params, signal });
  return data;
}

export async function reviewTopup({ id, decision, input }) {
  const { data } = await apiClient.post(
    `${path}/${encodeURIComponent(id)}/${decision}`,
    input,
  );
  return data;
}
