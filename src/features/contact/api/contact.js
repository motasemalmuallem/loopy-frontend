import apiClient from "@/lib/api/apiClient.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { saveMockContactMessage } from "../mocks/contact.mock.js";

const submitPath =
  import.meta.env.VITE_CONTACT_SUBMIT_PATH?.trim() || "/contact";

export async function saveContactMessage(message) {
  if (isMockMode) {
    return mockRequest(() => saveMockContactMessage(message));
  }
  const { name, email, subject: topic, message: body } = message;
  const response = await apiClient.post(
    submitPath,
    { name, email, topic, message: body },
    { skipAuthToken: true, skipAuthRefresh: true },
  );
  return response.data?.data ?? response.data;
}
