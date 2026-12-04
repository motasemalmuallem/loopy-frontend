export const mockContactLinks = [
  {
    id: "demo-whatsapp",
    platform: "WHATSAPP",
    url: "https://example.com/whatsapp",
  },
  {
    id: "demo-instagram",
    platform: "INSTAGRAM",
    url: "https://example.com/instagram",
  },
  {
    id: "demo-facebook",
    platform: "FACEBOOK",
    url: "https://example.com/facebook",
  },
  { id: "demo-email", platform: "EMAIL", url: "mailto:hello@example.com" },
].map((link, displayOrder) => ({ ...link, isActive: true, displayOrder }));
