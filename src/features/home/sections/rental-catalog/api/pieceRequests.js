import apiClient from "@/shared/api/apiClient.js";
import { isMockMode } from "@/shared/api/apiConfig.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { submitDemoPieceRequest } from "../mocks/pieceRequests.mock.js";

const submitPath = import.meta.env.VITE_PIECE_REQUESTS_PATH?.trim();

export async function submitPieceRequest({ requesterId, fields, photo }) {
  if (isMockMode) {
    return mockRequest(() =>
      submitDemoPieceRequest(requesterId, fields, photo),
    );
  }
  if (!submitPath) {
    throw new Error(
      "VITE_PIECE_REQUESTS_PATH is required when mock mode is disabled.",
    );
  }
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  if (photo.size) body.append("photo", photo);
  const response = await apiClient.post(submitPath, body);
  return response.data?.data ?? response.data;
}
