import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import {
  mockAccount,
  owned,
  paginate,
} from "@/shared/mocks/storefrontState.js";
import {
  changePriceDecision,
  createMockSubmission,
  pickupPoints,
} from "../mocks/submissions.mock.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import apiClient from "@/lib/api/apiClient.js";
import { saleRequestInput, saleRequestView } from "../schemas/saleRequest.js";
import { listPickupLocations } from "@/features/dashboard/features/subscriptions/api/subscriptions.api.js";

const path = "/me/sale-requests";

export function isSaleReadRouteMissing(error) {
  const message = error?.response?.data?.message;
  const detail = typeof message === "string" ? message : message?.message;
  return (
    error?.status === 404 &&
    typeof detail === "string" &&
    detail.startsWith(`Cannot GET ${path}/`)
  );
}

export async function submitSale({
  images,
  hasDamage,
  name,
  description,
  condition,
  ageMonths,
  heightCm,
  stock,
  minAge,
  maxAge,
  minHeight,
  maxHeight,
}) {
  const fields = isMockMode
    ? { hasDamage, name, description, condition, ageMonths, heightCm }
    : saleRequestInput.safeParse({
        name,
        description,
        condition,
        stock,
        minAge,
        maxAge,
        minHeight,
        maxHeight,
      });
  if (
    !isMockMode &&
    (!fields.success || !images?.length || images.length > 5)
  ) {
    throw new Error(
      "راجع عدد القطع ونطاقات العمر والطول وأضف من صورة إلى خمس صور.",
    );
  }
  const data = new FormData();
  for (const file of images ?? []) data.append("images", file);
  for (const [field, value] of Object.entries(
    isMockMode ? fields : fields.data,
  )) {
    if (value != null) data.append(field, String(value));
  }
  const response = await storefrontRequest(path, { method: "post", data }, () =>
    createMockSubmission(data),
  );
  return isMockMode ? response : saleRequestView.parse(response);
}

export const listSubmissions = (params, signal) =>
  storefrontRequest(
    path,
    { params: isMockMode ? params : undefined, signal, paginated: isMockMode },
    () =>
      paginate(
        mockAccount().submissions.filter(
          ({ status }) => !params?.status || status === params.status,
        ),
        params,
      ),
  );

export const getSubmission = (id, signal) =>
  storefrontRequest(`${path}/${resourceId(id)}`, { signal }, () =>
    owned(mockAccount().submissions, id),
  );

export async function getSubmissionImage(id, imageId, signal) {
  const { data } = await apiClient.get(
    `${path}/${resourceId(id)}/images/${resourceId(imageId)}`,
    { responseType: "blob", signal },
  );
  return data;
}

export const acceptPrice = (id, data) =>
  storefrontRequest(
    `${path}/${resourceId(id)}/accept-price`,
    { method: "post", data },
    () => changePriceDecision(id, data),
  );

export async function submitSaleDelivery(id, { method, information }) {
  const details = information.trim();
  if (
    !["pickup", "dropoff"].includes(method) ||
    !details ||
    details.length > 500
  ) {
    throw new Error("أدخل تفاصيل التسليم بحد أقصى 500 حرف.");
  }
  const response = await storefrontRequest(
    `${path}/${resourceId(id)}/delivery`,
    { method: "put", data: { method, information: details } },
  );
  return saleRequestView.parse(response);
}

export const rejectPrice = (id) =>
  storefrontRequest(
    `${path}/${resourceId(id)}/reject-price`,
    { method: "post" },
    () => changePriceDecision(id),
  );

export const listPickupPoints = (signal) =>
  isMockMode
    ? storefrontRequest("/pickup-locations", { signal }, () => {
        mockAccount();
        return pickupPoints;
      })
    : listPickupLocations({ signal });

export const getSubmissionHistory = (id, signal) =>
  storefrontRequest(
    `${path}/${resourceId(id)}/history`,
    { signal },
    () => owned(mockAccount().submissions, id).statusHistory,
  );
