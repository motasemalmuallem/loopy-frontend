import { toast } from "sonner";
import { toApiError } from "../api/ApiError.js";

export async function reportMutationError(error, { setError } = {}) {
  const failure = await toApiError(error);
  if (failure.code === "ERR_CANCELED") return;

  if (setError) {
    for (const [field, message] of Object.entries(failure.fields ?? {})) {
      if (typeof message === "string")
        setError(field, { type: "server", message });
    }
  }
  toast.error(failure.message);
}
