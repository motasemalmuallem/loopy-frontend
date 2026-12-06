import { useState } from "react";
import backdrop from "../assets/card-rect.svg";
import { cn } from "@/lib/cn.js";

const backgrounds = {
  pink: "bg-loopie-pink-100/65",
  gold: "bg-loopie-gold-100/55",
  blue: "bg-loopie-blue-100/65",
};

export function WhyLoopyCard({
  title,
  description,
  closing,
  image,
  tone = "pink",
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="relative isolate flex h-full flex-col items-center px-7 pb-7 text-center xl:px-9">
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 bottom-0 top-12 -z-10 mask-size-[100%_100%] mask-no-repeat",
          backgrounds[tone],
        )}
        style={{ maskImage: `url("${backdrop}")` }}
      />
      <div className="mb-2 grid size-22 place-items-center sm:size-24">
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
      {closing && (
        <p className="mt-auto pt-2 text-center! text-label font-bold">
          «{closing}»
        </p>
      )}
    </article>
  );
}
