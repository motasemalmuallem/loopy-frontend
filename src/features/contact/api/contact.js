import apiClient from "@/shared/api/apiClient.js";
import { isMockMode } from "@/shared/api/apiConfig.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { saveMockContactMessage } from "../mocks/contact.mock.js";

const submitPath =
  import.meta.env.VITE_CONTACT_SUBMIT_PATH?.trim() || "/contact";

export async function saveContactMessage(message) {
  if (isMockMode) {
    return mockRequest(() => saveMockContactMessage(message));
  }
  const { name, email, message: body } = message;
  const response = await apiClient.post(
    submitPath,
    { name, email, message: body },
    { skipAuthToken: true, skipAuthRefresh: true },
  );
  return response.data?.data ?? response.data;
}
