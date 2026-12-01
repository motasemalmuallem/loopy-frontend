import apiClient from "@/shared/api/apiClient.js";
import { isMockMode } from "@/shared/api/apiConfig.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { saveMockContactMessage } from "../mocks/contact.mock.js";

const submitPath = import.meta.env.VITE_CONTACT_SUBMIT_PATH?.trim();

export async function saveContactMessage(message) {
  if (isMockMode) {
    return mockRequest(() => saveMockContactMessage(message));
  }
  if (!submitPath) {
    throw new Error(
      "VITE_CONTACT_SUBMIT_PATH is required when mocks are disabled.",
    );
  }
  const response = await apiClient.post(submitPath, message);
  return response.data?.data ?? response.data;
}
