import { Leaf, RefreshCw, ShieldCheck } from "lucide-react";
import { SectionContainer } from "@/shared/components/SectionContainer";

const benefits = [
  { label: "عناية بكل قطعة", Icon: ShieldCheck },
  { label: "بتكبروا، منبدّل", Icon: RefreshCw },
  { label: "ألطف على الكوكب", Icon: Leaf },
];

export function HeroBenefits() {
  return (
    <SectionContainer as="div" dir="rtl" className="home-section-spacing">
      <ul className="flex flex-wrap justify-center gap-x-6 gap-y-4 text-sm text-muted-foreground sm:gap-x-14">
        {benefits.map(({ label, Icon }) => (
          <li key={label} className="inline-flex items-center gap-2.5">
            <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
            {label}
          </li>
        ))}
      </ul>
    </SectionContainer>
  );
}
