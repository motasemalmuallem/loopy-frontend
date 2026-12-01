const storageKey = "loopie-piece-requests";

/** @typedef {"pending_review" | "approved" | "rejected" | "contacted"} PieceRequestStatus */
/** @typedef {{name: string, phone: string, product: string, age: string, link: string, code: string, details: string}} PieceRequestFields */
/** @typedef {PieceRequestFields & {id: string, requesterId: string, status: PieceRequestStatus, submittedAt: string, attachment: {name: string, preview: string} | null}} PieceRequest */

/** @returns {PieceRequest[]} */
export function listDemoPieceRequests() {
  return JSON.parse(localStorage.getItem(storageKey) ?? "[]");
}

/**
 * @param {string | number} requesterId
 * @param {PieceRequestFields} fields
 * @param {File} photo
 * @returns {Promise<PieceRequest>}
 */
export async function submitDemoPieceRequest(requesterId, fields, photo) {
  const preview = photo.size
    ? await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(photo);
      })
    : null;

  /** @type {PieceRequest} */
  const request = {
    ...fields,
    id: crypto.randomUUID(),
    requesterId: String(requesterId),
    status: "pending_review",
    submittedAt: new Date().toISOString(),
    attachment: preview ? { name: photo.name, preview } : null,
  };
  localStorage.setItem(
    storageKey,
    JSON.stringify([request, ...listDemoPieceRequests()]),
  );
  return request;
}
