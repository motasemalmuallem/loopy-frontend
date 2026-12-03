import apiClient from "@/lib/api/apiClient.js";

const root = "/admin/users";
const config = { mockContract: true };
const pathFor = (id) => root + "/" + encodeURIComponent(id);

export async function listUsers(filters, signal) {
  const { data } = await apiClient.get(root, {
    ...config,
    params: filters,
    signal,
  });
  return data;
}

export async function getUser(id, signal) {
  const { data } = await apiClient.get(pathFor(id), { ...config, signal });
  return data;
}

export async function createAdmin({ name, email }) {
  const { data } = await apiClient.post(
    root + "/admins",
    { name, email },
    config,
  );
  return data;
}

export async function updateUser({ id, name, city }) {
  const { data } = await apiClient.patch(pathFor(id), { name, city }, config);
  return data;
}

export async function deleteUser(id) {
  await apiClient.delete(pathFor(id), config);
}
