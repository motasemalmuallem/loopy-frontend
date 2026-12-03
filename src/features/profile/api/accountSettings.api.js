import apiClient from "@/lib/api/apiClient.js";
import { authEndpoints } from "@/features/auth/api/authEndpoints.js";

const contactPaths = {
  email: authEndpoints.emailChange,
  phoneNumber: authEndpoints.phoneChange,
};

export async function changePassword(data) {
  const response = await apiClient.post(authEndpoints.passwordChange, data, {
    mockContract: true,
  });
  return response.data;
}

export async function updateAccountProfile(data) {
  const response = await apiClient.patch(authEndpoints.me, data, {
    mockContract: true,
  });
  return response.data;
}

export async function changeContact({ field, step, data }) {
  const response = await apiClient.post(
    contactPaths[field] + "/" + step,
    data,
    {
      mockContract: true,
    },
  );
  return response.data;
}
