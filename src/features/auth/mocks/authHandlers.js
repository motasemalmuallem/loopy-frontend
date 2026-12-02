import { authEndpoints } from "../api/authEndpoints.js";
import { useAuthStore } from "../store/authStore.js";
import { mockAccount } from "@/shared/mocks/storefrontState.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import {
  registerMock,
  signInMock,
  refreshMock,
  forgotMock,
  resetMock,
  verifyMock,
  resendMock,
} from "./auth.mock.js";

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
  route("POST", authEndpoints.refresh, (config) => ({
    status: 200,
    data: refreshMock(
      JSON.parse(config.data).refreshToken,
      useAuthStore.getState().user,
    ),
  })),
  route("GET", authEndpoints.me, (config) => {
    const { user, accessToken } = useAuthStore.getState();
    if (
      !user ||
      !accessToken ||
      config.headers.get("Authorization") !== `Bearer ${accessToken}`
    )
      return unauthenticated;
    refreshMock(undefined, user);
    return {
      status: 200,
      data: {
        data: user.role === "user" ? { ...mockAccount().profile } : user,
      },
    };
  }),
  route("POST", authEndpoints.forgotPassword, (config) => ({
    status: 200,
    data: forgotMock(JSON.parse(config.data)),
  })),
  route("POST", authEndpoints.resetPassword, (config) => {
    resetMock(JSON.parse(config.data));
    return { status: 204 };
  }),
  route("POST", authEndpoints.verify, (config) => {
    verifyMock(JSON.parse(config.data));
    return { status: 204 };
  }),
  route("POST", authEndpoints.resendVerification, (config) => ({
    status: 200,
    data: resendMock(JSON.parse(config.data)),
  })),
  route("POST", authEndpoints.signOut, () => ({ status: 204 })),
];
