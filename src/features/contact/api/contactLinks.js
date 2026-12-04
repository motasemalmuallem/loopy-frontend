import { z } from "zod";
import { storefrontRequest } from "@/shared/api/storefrontRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { readMockContactLinks } from "../mocks/contactLinks.mock.js";

const contactLinksSchema = z.array(
  z.object({
    id: z.string(),
    platform: z.enum([
      "WHATSAPP",
      "INSTAGRAM",
      "FACEBOOK",
      "TIKTOK",
      "TELEGRAM",
      "WEBSITE",
      "EMAIL",
    ]),
    url: z.string(),
    isActive: z.boolean(),
    displayOrder: z.number(),
  }),
);

function isPublicLink({ platform, url }) {
  try {
    const { protocol } = new URL(url);
    return (
      protocol === "https:" ||
      protocol === "http:" ||
      (platform === "EMAIL" && protocol === "mailto:")
    );
  } catch {
    return false;
  }
}

export async function listContactLinks(signal) {
  const preview =
    isMockMode &&
    import.meta.env.DEV &&
    import.meta.env.VITE_CONTACT_LINKS_MOCK === "true";
  const result = preview
    ? await mockRequest(() => readMockContactLinks())
    : await storefrontRequest(
        "/contact-links",
        { publicAccess: true, signal },
        () => readMockContactLinks(),
      );
  return contactLinksSchema
    .parse(result)
    .filter((link) => link.isActive && isPublicLink(link))
    .sort((first, second) => first.displayOrder - second.displayOrder);
}
