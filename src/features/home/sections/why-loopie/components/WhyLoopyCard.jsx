import { useState } from "react";
import backdrop from "../assets/card-rect.svg";

export function WhyLoopyCard({ title, description, image }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="relative isolate flex h-full flex-col items-center px-8 pb-8 text-center">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 top-14 -z-10 bg-loopie-pink-100/30 mask-size-[100%_100%] mask-no-repeat"
        style={{ maskImage: `url("${backdrop}")` }}
      />
      <div className="mb-2 grid size-24 place-items-center">
        {image && !imageFailed && (
          <img
            loading="lazy"
            src={image}
            alt=""
            className="size-full object-contain"
            onError={() => setImageFailed(true)}
          />
        )}
      </div>
      <h3 className="mb-2 text-heading-sm">{title}</h3>
      <p className="max-w-64 text-body text-center!">{description}</p>
    </article>
  );
}
