import clothes from "../assets/teddy-bear-holding-clothes.svg";
import hello from "../assets/hello-pose.svg";
import hugging from "../assets/teddy-bear-hugging-pose.svg";

export const whyLoopyContent = {
  title: "ليش لوبي؟",
  cards: [
    {
      id: "variety",
      tone: "pink",
      title: "لأيّ درجة عنا تنوع؟",
      description:
        "خياراتنا متعددة لأي فصل ومناسبة وقياس وقطع بتتجدد كل ساعة ليحصّل طفلك أجمل القطع",
      closing: "دوما عنّا شي جديد",
      image: clothes,
    },
    {
      id: "savings",
      tone: "gold",
      title: "كيف منوفّر المال؟",
      description:
        "القطعة اللي بتضيق على طفلك رح تخلّيه يلبس ل 6 شهور لقدّام جوا حلقة لوبّي ونوفّر بدال ما نتكلّف دوما بالجديد",
      closing: "دوما عنا في توفير",
      image: hello,
    },
    {
      id: "cleaning",
      tone: "blue",
      title: "كيف منعقّم الملابس؟",
      description:
        "كل قطعة بتمرّ بدورة غسيل وتعقيم كامل بالبخار الآمن، وبتتغلّف بعناية لتوصل نظيفة 100%",
      closing: "دوما بشرة طفلك بأمان",
      image: hugging,
    },
  ],
};
