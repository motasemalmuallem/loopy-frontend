import { Leaf, RefreshCw, ShieldCheck } from "lucide-react";
import { SectionContainer } from "@/shared/components/SectionContainer";

const benefits = [
  {
    label: "عناية بكل قطعة",
    Icon: ShieldCheck,
    color: "bg-loopie-blue-100/60 text-primary",
  },
  {
    label: "بتكبروا، منبدّل",
    Icon: RefreshCw,
    color: "bg-loopie-gold-100/50",
  },
  {
    label: "ألطف على الكوكب",
    Icon: Leaf,
    color: "bg-loopie-pink-100/45",
  },
];

export function HeroBenefits() {
  return (
    <SectionContainer as="div" dir="rtl" className="home-section-spacing">
      <ul className="mx-auto grid max-w-3xl grid-cols-3 divide-x divide-primary/15 rounded-2xl border border-primary/20 bg-background py-3 text-center text-xs font-semibold text-foreground sm:rounded-full sm:text-sm">
        {benefits.map(({ label, Icon, color }) => (
          <li
            key={label}
            className="flex min-w-0 flex-col items-center justify-center gap-1.5 px-2 sm:flex-row sm:gap-2.5 sm:px-4"
          >
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full sm:size-9 ${color}`}
            >
              <Icon aria-hidden="true" className="size-4" />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </SectionContainer>
  );
}
