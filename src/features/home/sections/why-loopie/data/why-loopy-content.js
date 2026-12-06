import clothes from "../assets/teddy-bear-holding-clothes.svg";
import hello from "../assets/hello-pose.svg";
import hugging from "../assets/teddy-bear-hugging-pose.svg";

export const whyLoopyContent = {
  title: "ليش لوبي؟",
  cards: [
    {
      id: "variety",
      tone: "pink",
      title: "تنوّع يرضي ذوقك",
      description:
        "نجمع بين أحدث الموديلات الجديدة والقطع المستعملة المختارة بعناية من مصادر موثوقة.",
      image: clothes,
    },
    {
      id: "savings",
      tone: "gold",
      title: "كيف يوفر المال؟",
      description:
        "نوفر لك قطعاً مستعملة بحالة ممتازة بأسعار مخفّضة، مع خيارات جديدة تناسب ميزانيتك دون التنازل عن الجودة.",
      image: hello,
    },
    {
      id: "cleaning",
      tone: "blue",
      title: "كيف نعقّم الملابس؟",
      description:
        "تمر كل قطعة مستعملة بفحص يدوي دقيق وتعقيم بالبخار الآمن، ثم تُغلّف بعناية لتصل جاهزة لبشرة طفلك.",
      image: hugging,
    },
  ],
};
