import { useState } from "react";

export function EnvironmentIllustration({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) return null;

  return (
    <img
      src={src}
      alt={alt}
      width={551}
      height={524}
      loading="lazy"
      className="mx-auto h-auto w-full max-w-lg lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
      onError={() => setFailedSrc(src)}
    />
  );
}
