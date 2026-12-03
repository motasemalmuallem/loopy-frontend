import axios from "axios";

const codes = {
  400: "INVALID_REQUEST",
  401: "UNAUTHENTICATED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  422: "VALIDATION_ERROR",
};

export class ApiError extends Error {
  constructor({ status, code, message, fields, requestId, cause }) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    if (fields) this.fields = fields;
    if (requestId) this.requestId = requestId;
    // Keep the response available to existing consumers during migration.
    if (cause?.response) this.response = cause.response;
  }
}

export async function toApiError(error) {
  if (error instanceof ApiError || axios.isCancel(error)) return error;

  const status = error?.response?.status ?? error?.status ?? 0;
  let payload = error?.response?.data;
  if (typeof Blob !== "undefined" && payload instanceof Blob) {
    try {
      payload = JSON.parse(await payload.text());
    } catch {
      payload = undefined;
    }
  }
  const detail =
    payload?.error ??
    (typeof payload?.message === "object" ? payload.message : payload);
  const fields = detail?.fields;
  const message = [
    detail?.message,
    payload?.message,
    payload?.detail,
    error?.message,
  ]
    .flat()
    .find((value) => typeof value === "string" && value.trim());

  return new ApiError({
    status,
    code:
      detail?.code ??
      codes[status] ??
      (status ? "REQUEST_FAILED" : "NETWORK_ERROR"),
    message: message ?? "تعذّر إتمام الطلب.",
    requestId: payload?.requestId ?? error?.response?.headers?.["x-request-id"],
    fields:
      fields && typeof fields === "object" && !Array.isArray(fields)
        ? fields
        : undefined,
    cause: error,
  });
}
