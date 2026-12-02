import { paths } from "@/routes/paths.js";
import { Leaf, RefreshCw, ShieldCheck, Shirt } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
import brandPhoto from "../assets/loopie-brand.jpg";

const values = [
  {
    title: "العناية أولًا",
    Icon: ShieldCheck,
    description:
      "كل قطعة إلها رحلة واضحة، من الفحص لحد ما توصل لعيلتها الجديدة.",
  },
  {
    title: "اختيارات أذكى",
    Icon: RefreshCw,
    description: "حاجات الصغار بتتغيّر، وخزانة ملابسهم فيا تتغيّر معهم.",
  },
  {
    title: "عمر أطول للقطع",
    Icon: Leaf,
    description:
      "إعادة الاستخدام بتعطي فرصة جديدة للملابس، وبتساعدنا نخفّف الهدر.",
  },
];

export default function StoryPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Navbar sellHref="/#sale-request-title" />
      <main className="bg-background text-foreground">
        <SectionContainer
          as="div"
          className="max-w-6xl space-y-4 pt-5 pb-2 sm:pt-8"
        >
          <nav
            aria-label="مسار الصفحة"
            className="text-label text-muted-foreground"
          >
            <ol className="flex items-center gap-2">
              <li>
                <Link to={paths.home} className="text-primary hover:underline">
                  الرئيسية
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">قصّة لوبي</li>
            </ol>
          </nav>
          <section
            aria-labelledby="story-title"
            className="grid items-center gap-4 rounded-3xl border border-primary/15 bg-loopie-soft-blue p-4 sm:p-6 md:grid-cols-2 lg:gap-8"
          >
            <div className="space-y-3">
              <h1 id="story-title" className="text-heading-lg text-primary">
                قصّة لوبي
              </h1>
              <p className="text-muted-foreground">
                لأن الصغار بيكبروا بسرعة… بس الحكايات الحلوة ما لازم تخلص.
              </p>
              <h2 className="pt-1 text-heading-sm">
                قطعة صغيرة. فرحة أكبر من عمرها.
              </h2>
              <p className="text-muted-foreground">
                كل بيت فيه قطع حلوة صغرت على أصحابه الصغار، ولسّا فيها كتير حياة.
                من هون إجت فكرة لوبي: نخلّي هالقطع تكمّل حكايتها.
              </p>
              <p className="text-muted-foreground">
                لوبي مساحة لاختيار ملابس الأطفال، واستئجارها، وعرض القطع اللي ما
                عدنا بحاجة إلها مقابل نقاط. منركّز على وضوح حالة كل قطعة،
                والعناية فيها، وتجربة سهلة للعيلة.
              </p>
              <Link
                to={paths.products}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-2 text-button text-primary-foreground hover:bg-primary/90"
              >
                اكتشف عالم لوبي
                <Shirt aria-hidden="true" className="size-5 shrink-0" />
              </Link>
            </div>
            <img
              src={brandPhoto}
              alt="بطاقات هوية لوبي على قطعة قطنية"
              width={1280}
              height={853}
              className="h-auto w-full rounded-2xl"
            />
          </section>
          <ul className="grid gap-3 md:grid-cols-3">
            {values.map(({ title, description, Icon }) => (
              <li
                key={title}
                className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary-foreground p-4 lg:gap-4 lg:p-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-loopie-soft-blue text-primary lg:size-12">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-heading-sm text-primary">{title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
