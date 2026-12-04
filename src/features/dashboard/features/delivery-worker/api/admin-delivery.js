import apiClient from "@/lib/api/apiClient.js";

const workersPath = "/admin/delivery-workers";

export async function listAdminDeliveryWorkers(signal) {
  const { data } = await apiClient.get(workersPath, { signal });
  return data;
}

export async function provisionDeliveryWorker(email) {
  const { data } = await apiClient.post(workersPath, { email });
  return data;
}

export async function listAdminDeliveryTasks(params, signal) {
  const { data } = await apiClient.get("/admin/delivery-tasks", {
    params,
    signal,
  });
  return data;
}

const assignmentPaths = {
  sale_pickup: ["sale-requests", "assignment"],
  order_delivery: ["orders", "assignment"],
  rental_delivery: ["rentals", "assignment"],
  rental_return: ["rentals", "return-assignment"],
};

export async function assignDeliveryWorker({ kind, id, workerId }) {
  const [resource, action] = assignmentPaths[kind];
  const { data } = await apiClient.put(
    `/admin/${resource}/${encodeURIComponent(id)}/${action}`,
    { workerId },
  );
  return data;
}
