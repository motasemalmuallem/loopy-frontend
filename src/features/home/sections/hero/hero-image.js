import sweater from "./assets/blue-cloud-sweater.webp";
import sweaterSmall from "./assets/blue-cloud-sweater-640w.webp";
import sweaterMedium from "./assets/blue-cloud-sweater-960w.webp";

export const heroImage = {
  src: sweater,
  srcSet: `${sweaterSmall} 640w, ${sweaterMedium} 960w, ${sweater} 1280w`,
  sizes: "(min-width: 768px) min(50vw, 768px), 100vw",
};
