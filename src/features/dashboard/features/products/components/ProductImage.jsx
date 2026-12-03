import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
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
  alt = "",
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
  const [failedSrc, setFailedSrc] = useState(null);
  const { data: blob } = useQuery({
    queryKey: ["admin", "product-image", accountId, product.id, reference],
    queryFn: ({ signal }) => getProductImage(product.id, reference, signal),
    enabled: Boolean(reference && accountId),
    retry: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    const element = img.current;
    if (!blob || !element) return;
    const url = URL.createObjectURL(blob);
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  const imageKey = reference || src;
  if (!imageKey || failedSrc === imageKey || (reference && !blob)) {
    return (
      <span
        className={cn("text-muted-foreground", className)}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
      >
        <span className="grid size-full place-items-center">
          <Package className="size-6" aria-hidden="true" />
        </span>
      </span>
    );
  }

  return (
    <img
      ref={img}
      src={reference ? undefined : src}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(imageKey)}
    />
  );
}
