const messagesByCode = {
  INVALID_REQUEST: "الطلب غير صالح. تحقق من البيانات وحاول مجدداً.",
  UNAUTHENTICATED: "يرجى تسجيل الدخول مجدداً.",
  FORBIDDEN: "لا تملك صلاحية تنفيذ هذا الإجراء.",
  NOT_FOUND: "العنصر المطلوب غير متاح حالياً.",
  CONFLICT: "تعذّر إتمام العملية بسبب تعارض. حاول مجدداً.",
  VALIDATION_ERROR: "تحقق من البيانات المدخلة وحاول مجدداً.",
  REQUEST_FAILED: "تعذّر إتمام الطلب. حاول مجدداً.",
  NETWORK_ERROR: "تعذّر الاتصال بالخدمة. تحقق من اتصالك وحاول مجدداً.",
};

const messagesByStatus = {
  400: messagesByCode.INVALID_REQUEST,
  401: messagesByCode.UNAUTHENTICATED,
  403: messagesByCode.FORBIDDEN,
  404: messagesByCode.NOT_FOUND,
  409: messagesByCode.CONFLICT,
  422: messagesByCode.VALIDATION_ERROR,
};

export function getErrorMessage(error, fallback = "حدث خطأ غير متوقع. حاول مجدداً.") {
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";
  const status = Number(error?.status ?? error?.response?.status);

  if (messagesByCode[code]) return messagesByCode[code];
  if (messagesByStatus[status]) return messagesByStatus[status];
  if (status >= 500) return "حدث خطأ في الخادم. حاول لاحقاً.";
  if (!status && code === "NETWORK_ERROR")
    return messagesByCode.NETWORK_ERROR;
  return fallback;
}
