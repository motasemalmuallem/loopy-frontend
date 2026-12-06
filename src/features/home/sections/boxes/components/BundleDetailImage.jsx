import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn.js";

export function BundleDetailImage({ src, alt, className }) {
  const [failedSrc, setFailedSrc] = useState(null);

  return (
    <div
      className={cn(
        "relative grid min-w-0 place-items-center overflow-hidden rounded-2xl",
        className,
      )}
    >
      {src && src !== failedSrc ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <ImageOff aria-hidden="true" className="size-7 text-muted-foreground" />
      )}
    </div>
  );
}
