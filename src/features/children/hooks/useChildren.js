import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  archiveChild,
  createChild,
  listMyChildren,
  updateChild,
} from "../api/children.api.js";
import { childrenKeys } from "../api/children.keys.js";

export function useChildren(userId) {
  const client = useQueryClient();
  const queryKey = childrenKeys.list(userId);
  const query = useQuery({
    queryKey,
    queryFn: listMyChildren,
    enabled: Boolean(userId),
  });
  const refresh = () => client.invalidateQueries({ queryKey });
  const save = useMutation({
    mutationFn: ({ id, data }) =>
      id ? updateChild(id, data) : createChild(data),
    onSuccess: refresh,
  });
  const archive = useMutation({ mutationFn: archiveChild, onSuccess: refresh });
  return { query, save, archive };
}
