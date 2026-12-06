import earth from "@/features/home/sections/environment/assets/earth.webp";
import leaf from "@/features/home/sections/environment/assets/leaf.svg";
import recycle from "@/features/home/sections/environment/assets/recycle.svg";
import illustration from "@/features/home/sections/environment/assets/new-chance-photo.webp";
import illustrationBackdrop from "../assets/illustration-backdrop.svg";
import illustrationBadge from "../assets/newchance.svg";

export const environmentContent = {
  badge: "فرحة صغيرة، أثر أجمل",
  title: ["بيكبر صغيرك.", "وبيضل بكرا أخضر."],
  description:
    "مع Loopie نساهم معاً في تقليل الهدر ودعم الاستدامة من خلال إعادة الاستخدام",
  illustration,
  illustrationBackdrop,
  illustrationBadge,
  illustrationBadgeAlt: "لكل قطعة فرصة جديدة",
  illustrationAlt: "لوبي يحتضن الكرة الأرضية",
  benefits: [
    { id: "reuse", label: "استخدم من جديد", icon: recycle },
    { id: "waste", label: "هدر أقل", icon: leaf },
    { id: "impact", label: "أثر أكبر", icon: earth },
  ],
};
