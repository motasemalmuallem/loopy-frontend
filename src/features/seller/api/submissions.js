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

const path = "/seller/submissions";

export function submitSale({
  images,
  hasDamage,
  name,
  description,
  condition,
  ageMonths,
  heightCm,
}) {
  const data = new FormData();
  for (const file of images ?? []) data.append("images", file);
  for (const [field, value] of Object.entries({
    hasDamage,
    name,
    description,
    condition,
    ageMonths,
    heightCm,
  })) {
    if (value != null) data.append(field, String(value));
  }
  return storefrontRequest(path, { method: "post", data }, () =>
    createMockSubmission(data),
  );
}

export const listSubmissions = (params, signal) =>
  storefrontRequest(path, { params, signal, paginated: true }, () =>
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

export const acceptPrice = (id, data) =>
  storefrontRequest(
    `${path}/${resourceId(id)}/accept-price`,
    { method: "post", data },
    () => changePriceDecision(id, data),
  );

export const rejectPrice = (id) =>
  storefrontRequest(
    `${path}/${resourceId(id)}/reject-price`,
    { method: "post" },
    () => changePriceDecision(id),
  );

export const listPickupPoints = (signal) =>
  storefrontRequest("/pickup-points", { signal }, () => {
    mockAccount();
    return pickupPoints;
  });
