import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";

export const listFavorites = (signal) =>
  storefrontRequest("/favorites", { signal });

export const saveFavorite = (id) =>
  storefrontRequest(`/favorites/${resourceId(id)}`, { method: "put" });

export const removeFavorite = (id) =>
  storefrontRequest(`/favorites/${resourceId(id)}`, { method: "delete" });

export const isFavoriteProductId = (id) =>
  typeof id === "string" &&
  /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id);
export const listRentalFavorites = (signal) =>
  storefrontRequest("/favorites/rentals", { signal });

export const setRentalFavorite = (id, saved) =>
  storefrontRequest(`/favorites/rentals/${resourceId(id)}`, {
    method: saved ? "put" : "delete",
  });
