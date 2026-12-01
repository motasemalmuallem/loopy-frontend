import { AxiosError } from "axios";

const configuredDelay = import.meta.env.VITE_MOCK_DELAY_MS;

export async function mockRequest(request) {
  const delay = configuredDelay === undefined ? 0 : Number(configuredDelay);
  if (!Number.isFinite(delay) || delay < 0) {
    throw new Error("VITE_MOCK_DELAY_MS must be a non-negative number.");
  }
  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  if (import.meta.env.VITE_MOCK_FORCE_ERROR === "true") {
    const data = {
      error: {
        code: "MOCK_SERVICE_UNAVAILABLE",
        message: "تعذّر تنفيذ الطلب التجريبي.",
      },
    };
    const response = {
      data,
      status: 503,
      statusText: "Service Unavailable",
      headers: {},
      config: {},
    };
    throw new AxiosError(
      data.error.message,
      AxiosError.ERR_BAD_RESPONSE,
      {},
      undefined,
      response,
    );
  }
  return request();
}
