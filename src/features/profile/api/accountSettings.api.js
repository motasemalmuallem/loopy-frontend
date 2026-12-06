import apiClient from "@/lib/api/apiClient.js";
import { endpoints } from "@/lib/api/endpoints.js";
import { authTransport } from "@/features/auth/api/authApi.js";
import {
  contactChangeCompleteSchema,
  emailChangeRequestSchema,
  phoneChangeRequestSchema,
} from "../schemas/accountSettings.js";

const contactPaths = {
  email: {
    request: endpoints.auth.emailChangeRequest,
    complete: endpoints.auth.emailChangeComplete,
  },
  phoneNumber: {
    request: endpoints.auth.phoneChangeRequest,
    complete: endpoints.auth.phoneChangeComplete,
  },
};

export async function changePassword(data) {
  const response = await apiClient.post(endpoints.auth.passwordChange, data, {
    ...authTransport,
  });
  return response.data;
}

export async function updateAccountProfile(data) {
  const response = await apiClient.patch(endpoints.auth.me, data, {
    ...authTransport,
  });
  return response.data;
}

export async function changeContact({ field, step, data }) {
  const endpoint = contactPaths[field]?.[step];
  if (!endpoint) throw new Error("طلب تغيير بيانات التواصل غير صالح.");
  const schema =
    step === "request"
      ? field === "email"
        ? emailChangeRequestSchema
        : phoneChangeRequestSchema
      : contactChangeCompleteSchema;
  const response = await apiClient.post(
    endpoint,
    schema.parse(data),
    {
      ...authTransport,
    },
  );
  return response.data;
}
