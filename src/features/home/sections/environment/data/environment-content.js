import { Recycle, Sprout } from "lucide-react";
import { IconHanger } from "@tabler/icons-react";
import illustrationBackdrop from "../assets/illustration-backdrop.svg";

export const environmentContent = {
  badge: "فرصة صغيرة، أثر أجمل",
  title: ["بيكبر صغيرك.", "وبيضل بكرا أخضر."],
  description:
    "مع Loopie نساهم معاً في تقليل الهدر ودعم الاستدامة من خلال إعادة الاستخدام",
  illustrationBackdrop,
  illustrationAlt: "لوبي يحتضن الكرة الأرضية",
  benefits: [
    {
      id: "reuse",
      label: "استخدام من جديد",
      description: "نمنح القطع حياة أطول",
      icon: Recycle,
      tone: "green",
    },
    {
      id: "waste",
      label: "هدر أقل",
      description: "استهلاك أكثر وعياً",
      icon: IconHanger,
    },
    {
      id: "impact",
      label: "أثر أكبر",
      description: "لمستقبل أكثر استدامة",
      icon: Sprout,
      tone: "green",
    },
  ],
};
