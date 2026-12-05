import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ImageOff, Package } from "lucide-react";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { cn } from "@/lib/cn.js";
import { getProductImage } from "../api/products-service.js";

function adminImageReference(src) {
  const match =
    /(?:^|\/)(?:admin\/products\/[^/]+\/images\/)([^/?#]+)(?:[?#].*)?$/.exec(
      src ?? "",
    );
  if (!match) return undefined;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function ProductImage({
  product,
  index = 0,
  admin = false,
  defer = false,
  alt = "",
  fallbackText,
  className,
}) {
  const src = product.images?.[index];
  const entry =
    product.imageDetails?.find(({ storageKey }) => storageKey === src) ??
    product.imageDetails?.[index];
  const storageKey = src?.startsWith("products/") ? src : undefined;
  const reference =
    admin && (adminImageReference(src) ?? entry?.id ?? storageKey);
  const accountId = useAuthStore((state) => state.user?.id);
  const img = useRef(null);
  const placeholder = useRef(null);
  const [nearViewport, setNearViewport] = useState(false);
  const observe = defer && typeof IntersectionObserver !== "undefined";
  const [failedSrc, setFailedSrc] = useState(null);
  const { data: blob } = useQuery({
    queryKey: ["admin", "product-image", accountId, product.id, reference],
    queryFn: ({ signal }) => getProductImage(product.id, reference, signal),
    enabled: Boolean(reference && accountId && (!observe || nearViewport)),
    retry: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    const element = placeholder.current;
    if (!observe || !element || nearViewport) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNearViewport(true);
        observer.disconnect();
      },
      { rootMargin: "240px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [observe, nearViewport, reference, blob]);

  useEffect(() => {
    const element = img.current;
    if (!blob || !element) return;
    const url = URL.createObjectURL(blob);
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  const imageKey = reference || src;
  const showError = fallbackText && (!imageKey || failedSrc === imageKey);
  if (!imageKey || failedSrc === imageKey || (reference && !blob)) {
    return (
      <span
        ref={placeholder}
        className={cn("text-muted-foreground", className)}
        role={showError ? "status" : alt ? "img" : undefined}
        aria-label={showError ? undefined : alt || undefined}
      >
        <span className="grid size-full place-items-center text-center text-sm">
          {showError ? (
            <span className="flex flex-col items-center gap-2 p-2">
              <ImageOff className="size-5" aria-hidden="true" />
              {fallbackText}
            </span>
          ) : (
            <Package className="size-6" aria-hidden="true" />
          )}
        </span>
      </span>
    );
  }

  return (
    <img
      ref={img}
      src={reference ? undefined : src}
      alt={alt}
      loading={defer && !reference ? "lazy" : undefined}
      decoding="async"
      className={className}
      onError={() => setFailedSrc(imageKey)}
    />
  );
}
