import { useEffect } from "react";

function ensureMeta(name) {
  let tag = document.head.querySelector(`meta[name="${name}"]`);
  let created = false;
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute("name", name);
    document.head.appendChild(tag);
    created = true;
  }
  return { tag, created, prev: tag.getAttribute("content") };
}

/** Updates page title, description, and noindex robots meta for dashboard views. */
export function DashboardHead({
  title,
  description = "لوحة تحكم وإدارة منصة لوبي لملابس الأطفال.",
  robots = "noindex, nofollow",
}) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title ? `${title} | لوحة لوبي` : "لوحة لوبي";

    const descMeta = ensureMeta("description");
    descMeta.tag.setAttribute("content", description);

    const robotsMeta = ensureMeta("robots");
    robotsMeta.tag.setAttribute("content", robots);

    return () => {
      document.title = prevTitle;
      if (descMeta.created) descMeta.tag.remove();
      else if (descMeta.prev !== null)
        descMeta.tag.setAttribute("content", descMeta.prev);
      if (robotsMeta.created) robotsMeta.tag.remove();
      else if (robotsMeta.prev !== null)
        robotsMeta.tag.setAttribute("content", robotsMeta.prev);
    };
  }, [title, description, robots]);

  return null;
}
