import apiClient from "../../lib/api/apiClient.js";
import { isMockMode } from "../../lib/api/apiConfig.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { isAdminSession } from "@/features/auth/hooks/useIsAdmin.js";
import { ApiError } from "@/lib/api/ApiError.js";

export const resourceId = (id) => encodeURIComponent(id);

export async function storefrontRequest(
  url,
  {
    method = "get",
    data,
    params,
    signal,
    publicAccess,
    idempotencyKey,
    paginated,
  } = {},
  mock,
) {
  if (!publicAccess && isAdminSession()) {
    throw new ApiError({
      status: 403,
      code: "FORBIDDEN",
      message: "عمليات المتجر متاحة لحسابات المستخدمين.",
    });
  }
  if (import.meta.env.LOOPIE_INCLUDE_MOCKS && isMockMode && mock)
    return mockRequest(mock);

  const response = await apiClient.request({
    url,
    method,
    data,
    params,
    signal,
    skipAuthToken: publicAccess,
    skipAuthRefresh: publicAccess,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
  });
  return paginated ? response.data : (response.data?.data ?? response.data);
}

export function requireIdempotencyKey(key) {
  if (typeof key !== "string" || !key.trim()) {
    throw new Error("مفتاح تأكيد الطلب مطلوب.");
  }
  return key;
}
