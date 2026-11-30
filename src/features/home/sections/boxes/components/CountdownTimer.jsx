import { boxOfferText } from "../data/box-offer";
import { useCountdown } from "../hooks/useCountdown";

function CountdownUnit({ value, label }) {
  return (
    <li className="grid aspect-square min-w-0 place-content-center rounded-xl border border-foreground text-center">
      <span className="text-base tabular-nums lg:text-xl">{value}</span>
      <span dir="rtl" className="text-xs lg:text-lg">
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
      className="grid grid-cols-4 gap-2 lg:gap-3"
    >
      {boxOfferText.units.map((label, index) => (
        <CountdownUnit key={label} label={label} value={values[index]} />
      ))}
    </ul>
  );
}
