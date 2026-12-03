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
  updateProfileMock,
  requestContactChangeMock,
  completeContactChangeMock,
  changePasswordMock,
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
  return {
    ...body,
    fullName: body.name,
    identifier:
      identifierType === "phone"
        ? (body.phoneNumber ?? body.phone)
        : body.email,
    identifierType,
  };
}

const unauthenticated = {
  status: 401,
  data: { error: { code: "UNAUTHENTICATED", message: "الجلسة غير صالحة." } },
};

function protectedRoute(method, endpoint, handle) {
  return route(method, endpoint, (config) => {
    const { user, accessToken } = useAuthStore.getState();
    if (
      !user ||
      !accessToken ||
      config.headers.get("Authorization") !== `Bearer ${accessToken}`
    ) {
      return unauthenticated;
    }
    return handle(config, user);
  });
}

export const authHandlers = [
  ...[authEndpoints.signInEmail, authEndpoints.signInPhone].map((endpoint) =>
    route("POST", endpoint, (config) => {
      const { identifier, password, identifierType } = credentials(config);
      return {
        status: 200,
        data: signInMock(identifier, password, identifierType),
      };
    }),
  ),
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
    status: 201,
    data: forgotMock(credentials(config)),
  })),
  route("POST", authEndpoints.resetPassword, (config) => {
    return { status: 200, data: resetMock(JSON.parse(config.data)) };
  }),
  route("POST", authEndpoints.verify, (config) => ({
    status: 200,
    data: verifyMock(JSON.parse(config.data)),
  })),
  route("POST", authEndpoints.resendVerification, (config) => ({
    status: 201,
    data: resendMock(JSON.parse(config.data)),
  })),
  protectedRoute("POST", authEndpoints.passwordChange, (config, user) => ({
    status: 200,
    data: changePasswordMock(user, JSON.parse(config.data)),
  })),
  protectedRoute("PATCH", authEndpoints.me, (config, user) => {
    const updated = updateProfileMock(user, JSON.parse(config.data));
    if (user.role === "user") {
      Object.assign(mockAccount().profile, {
        fullName: updated.fullName,
        city: updated.city,
      });
    }
    useAuthStore.getState().setUser(updated);
    return { status: 200, data: updated };
  }),
  ...[
    ["email", authEndpoints.emailChange],
    ["phoneNumber", authEndpoints.phoneChange],
  ].flatMap(([field, endpoint]) => [
    protectedRoute("POST", endpoint + "/request", (config, user) => ({
      status: 201,
      data: requestContactChangeMock(user, field, JSON.parse(config.data)),
    })),
    protectedRoute("POST", endpoint + "/complete", (config, user) => {
      const updated = completeContactChangeMock(
        user,
        field,
        JSON.parse(config.data),
      );
      if (user.role === "user") {
        Object.assign(mockAccount().profile, {
          email: updated.email,
          phone: updated.phone,
        });
      }
      return { status: 200, data: { changed: true, signInRequired: true } };
    }),
  ]),
  route("POST", authEndpoints.signOut, () => ({ status: 204 })),
];
