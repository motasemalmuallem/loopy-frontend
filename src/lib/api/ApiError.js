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
  constructor({ status, code, message, fields, cause }) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    if (fields) this.fields = fields;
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
  const detail = payload?.error ?? payload;
  const fields = detail?.fields;

  return new ApiError({
    status,
    code:
      detail?.code ??
      codes[status] ??
      (status ? "REQUEST_FAILED" : "NETWORK_ERROR"),
    message:
      detail?.message ??
      payload?.detail ??
      error?.message ??
      "تعذّر إتمام الطلب.",
    fields:
      fields && typeof fields === "object" && !Array.isArray(fields)
        ? fields
        : undefined,
    cause: error,
  });
}
