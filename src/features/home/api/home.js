import { storefrontRequest } from "@/shared/api/storefrontRequest.js";
import { featuredBox } from "@/shared/mocks/storefrontState.js";
import { listProducts } from "@/features/products/api/catalog.js";

export const getHome = (signal) =>
  storefrontRequest("/home", { signal, publicAccess: true }, async () => ({
    featuredProducts: (await listProducts({ featured: true, limit: 6 }, signal))
      .data,
    featuredBox: featuredBox(),
  }));
