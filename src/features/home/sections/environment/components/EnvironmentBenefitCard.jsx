import { useState } from "react";
import cardShape from "@/features/home/sections/environment/assets/card.svg";

export function EnvironmentBenefitCard({ label, icon, width, height }) {
  const [failed, setFailed] = useState(false);

  return (
    <li className="group relative isolate grid aspect-200/227 min-w-0 grid-rows-[1fr_auto] place-items-center gap-1 px-2 py-3 text-center sm:gap-2 sm:p-4">
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-loopie-gold-100/40 mask-size-[100%_100%] mask-no-repeat group-first:bg-loopie-blue-100/50 group-last:bg-loopie-pink-100/45"
        style={{ maskImage: `url("${cardShape}")` }}
      />
      <div className="grid min-h-0 w-full place-items-center">
        {icon && !failed && (
          <img
            loading="lazy"
            src={icon}
            alt=""
            width={width}
            height={height}
            className="w-full max-w-24 object-contain"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <span className="text-xs leading-tight font-bold wrap-anywhere sm:text-base">
        {label}
      </span>
    </li>
  );
}
