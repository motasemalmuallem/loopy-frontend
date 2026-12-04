import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import {
  childInputSchema,
  childUpdateSchema,
  childViewSchema,
} from "../schemas/child.js";

const path = "/me/children";

export async function listMyChildren({ signal } = {}) {
  const rows = await storefrontRequest(path, { signal });
  return childViewSchema.array().parse(rows);
}

export async function createChild(data) {
  const child = await storefrontRequest(path, {
    method: "post",
    data: childInputSchema.parse(data),
  });
  return childViewSchema.parse(child);
}

export async function updateChild(id, data) {
  const child = await storefrontRequest(`${path}/${resourceId(id)}`, {
    method: "patch",
    data: childUpdateSchema.parse(data),
  });
  return childViewSchema.parse(child);
}

export function archiveChild(id) {
  return storefrontRequest(`${path}/${resourceId(id)}`, { method: "delete" });
}
