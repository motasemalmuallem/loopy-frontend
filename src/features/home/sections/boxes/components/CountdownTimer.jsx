import { boxOfferText } from "../data/box-offer";
import { useCountdown } from "../hooks/useCountdown";

function CountdownUnit({ value, label }) {
  return (
    <li className="grid min-h-10 min-w-0 place-content-center rounded-lg border border-primary/20 bg-loopie-blue-100 px-0.5 py-0.5 text-center nth-2:bg-loopie-pink-100 nth-3:bg-loopie-gold-100 nth-4:bg-loopie-blue-100 sm:min-h-14 sm:py-1 lg:aspect-square lg:rounded-xl">
      <span className="text-base tabular-nums text-center lg:text-xl">{value}</span>
      <span dir="rtl" className="text-xs lg:text-lg text-center">
        {label}
      </span>
    </li>
  );
}

export function CountdownTimer({ endsAt }) {
  const values = useCountdown(endsAt);

  return (
    <ul
      dir="ltr"
      aria-label={boxOfferText.countdown}
      className="grid grid-cols-4 gap-1.5 max-sm:mx-auto max-sm:w-full max-sm:max-w-70 sm:gap-2 lg:gap-3"
    >
      {boxOfferText.units.map((label, index) => (
        <CountdownUnit key={label} label={label} value={values[index]} />
      ))}
    </ul>
  );
}
