import { useState } from "react";

export function EnvironmentIllustration({ src, alt, backdrop }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) return null;

  return (
    <div className="relative isolate mx-auto w-full max-w-lg lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
      {backdrop && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-br from-loopie-blue-100/65 via-loopie-gold-100/40 to-loopie-pink-100/50 mask-size-[100%_100%] mask-no-repeat"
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
    </div>
  );
}
