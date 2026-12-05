import { useState } from "react";

export function EnvironmentIllustration({ src, alt, backdrop, badge, badgeAlt }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) return null;

  return (
    <div className="relative isolate mx-auto w-full max-w-lg lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
      {backdrop && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-loopie-gold-100/55 mask-size-[100%_100%] mask-no-repeat"
          style={{ maskImage: `url("${backdrop}")` }}
        />
      )}
      <img
        src={src}
        alt={alt}
        width={669}
        height={669}
        loading="lazy"
        className="h-auto w-full"
        onError={() => setFailedSrc(src)}
      />
      {badge && (
        <img
          src={badge}
          alt={badgeAlt ?? ""}
          width={201}
          height={117}
          loading="lazy"
          className="pointer-events-none absolute end-2 bottom-6 h-auto w-1/3 sm:end-4 sm:bottom-10"
        />
      )}
    </div>
  );
}
