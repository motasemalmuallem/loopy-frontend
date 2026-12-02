import axios, { AxiosError, CanceledError } from "axios";

function requestUrl(value) {
  return new URL(value || "/", "http://loopie.mock");
}

function waitForResponse(config, delay) {
  return new Promise((resolve, reject) => {
    const signal = config.signal;
    if (signal?.aborted) {
      reject(new CanceledError(null, config));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
      reject(new CanceledError(null, config));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, delay);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export function createMockAdapter({ fallback, getRoutes, delay = 400 }) {
  return async (config) => {
    const url = requestUrl(axios.getUri(config));
    const basePath = requestUrl(config.baseURL).pathname.replace(/\/$/, "");
    const pathname =
      basePath && url.pathname.startsWith(basePath + "/")
        ? url.pathname.slice(basePath.length)
        : url.pathname;
    const method = (config.method ?? "get").toUpperCase();
    const route = (await getRoutes()).find(
      (entry) =>
        entry.method === method &&
        (typeof entry.path === "string"
          ? entry.path === pathname
          : entry.path.test(pathname)),
    );

    // Requests outside migrated features still use their existing transport.
    if (!route && !config.mockContract) return fallback(config);

    await waitForResponse(config, delay);
    const result = route
      ? await route.handle({
          config,
          params:
            route.path instanceof RegExp
              ? (pathname.match(route.path)?.groups ?? {})
              : {},
          searchParams: url.searchParams,
        })
      : {
          status: 404,
          data: { error: { code: "NOT_FOUND", message: "المسار غير موجود." } },
        };

    const response = {
      data: result.data,
      status: result.status,
      statusText: "",
      headers: result.headers ?? {},
      config,
    };
    if (config.validateStatus && !config.validateStatus(response.status)) {
      const code =
        response.status >= 500
          ? AxiosError.ERR_BAD_RESPONSE
          : AxiosError.ERR_BAD_REQUEST;
      throw new AxiosError(
        "Mock request failed",
        code,
        config,
        undefined,
        response,
      );
    }
    return response;
  };
}
