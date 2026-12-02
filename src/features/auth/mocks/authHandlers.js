import { authEndpoints } from "../api/authEndpoints.js";
import { useAuthStore } from "../authStore.js";
import { mockAccount } from "@/shared/mocks/storefrontState.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { registerMock, signInMock } from "./auth.mock.js";

function route(method, endpoint, handle) {
  const pathname = new URL(endpoint, "http://loopie.mock").pathname;
  return {
    method,
    path: pathname,
    handle: async ({ config }) => {
      try {
        return await mockRequest(() => handle(config));
      } catch (error) {
        if (!error.response) throw error;
        const { status, data, headers } = error.response;
        return { status, data, headers };
      }
    },
  };
}

function credentials(config) {
  const body = JSON.parse(config.data);
  const identifierType = body.email === undefined ? "phone" : "email";
  return { ...body, identifier: body[identifierType], identifierType };
}

const unauthenticated = {
  status: 401,
  data: { error: { code: "UNAUTHENTICATED", message: "الجلسة غير صالحة." } },
};

export const authHandlers = [
  route("POST", authEndpoints.signIn, async (config) => {
    const { identifier, password, identifierType } = credentials(config);
    return {
      status: 200,
      data: await signInMock(identifier, password, identifierType),
    };
  }),
  route("POST", authEndpoints.register, async (config) => ({
    status: 201,
    data: await registerMock(credentials(config)),
  })),
  route("POST", authEndpoints.refresh, (config) => {
    const { accessToken, refreshToken, user } = useAuthStore.getState();
    const body = JSON.parse(config.data);
    if (!accessToken || !user || body.refreshToken !== refreshToken)
      return unauthenticated;
    return {
      status: 200,
      data: {
        data: { accessToken: accessToken + "-refreshed", refreshToken, user },
      },
    };
  }),
  route("GET", authEndpoints.me, (config) => {
    const { user, accessToken } = useAuthStore.getState();
    if (
      !user ||
      !accessToken ||
      config.headers.get("Authorization") !== `Bearer ${accessToken}`
    )
      return unauthenticated;
    return {
      status: 200,
      data: {
        data: user.role === "user" ? { ...mockAccount().profile } : user,
      },
    };
  }),
  route("POST", authEndpoints.signOut, () => ({ status: 204 })),
];
