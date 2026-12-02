const assets = import.meta.glob("/src/assets/images/admin/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

export function productFixtureImages(image) {
  const src = assets["/src/assets/images/admin/" + image + ".webp"];
  return src ? [src] : [];
}
