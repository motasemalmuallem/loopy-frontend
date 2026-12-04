import apiClient from "@/lib/api/apiClient.js";

const root = "/delivery/tasks";
const taskPath = (id) => root + "/" + encodeURIComponent(id);

export async function listWorkerTasks(params, signal) {
  const { data } = await apiClient.get(root, { params, signal });
  return data;
}

export async function getWorkerTask(id, signal) {
  const { data } = await apiClient.get(taskPath(id), { signal });
  return data;
}

export async function getWorkerTaskImage(id, imageId) {
  const { data } = await apiClient.get(
    taskPath(id) + "/images/" + encodeURIComponent(imageId),
    { responseType: "blob" },
  );
  return data;
}

export async function performWorkerTask({ id, action, input }) {
  const { data } = await apiClient.post(taskPath(id) + "/" + action, input);
  return data;
}
