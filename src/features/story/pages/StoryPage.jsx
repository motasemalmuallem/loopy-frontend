import { paths } from "@/app/router/paths.js";
import {
  Heart,
  RefreshCw,
  ShieldCheck,
  Shirt,
  Sparkles,
  Target,
  UserRoundPlus,
  UsersRound,
} from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { ContentReveal } from "@/shared/components/ContentReveal";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { Button } from "@/shared/components/ui/button";
import cleanMascot from "@/assets/icons/clean.svg";
import teddyMascot from "@/assets/icons/teddy.svg";
import brandPhoto from "../assets/loopie-brand.jpg";

const values = [
  {
    title: "جودة وموثوقية",
    Icon: ShieldCheck,
    cardColor: "border-loopie-blue-200/60 bg-loopie-blue-100/30",
    iconColor: "bg-loopie-blue-100/85",
    description:
      "كل قطعة إلها رحلة واضحة، من الفحص لحد ما توصل لعيلتها الجديدة.",
  },
  {
    title: "خيارات مرنة",
    Icon: UsersRound,
    cardColor: "border-loopie-gold-200/55 bg-loopie-gold-100/25",
    iconColor: "bg-loopie-gold-100/70",
    description: "بيع أو استئجار حسب احتياجك وفترة الاستخدام.",
  },
  {
    title: "عمر أطول للقطعة",
    Icon: RefreshCw,
    cardColor: "border-loopie-pink-200/65 bg-loopie-pink-100/30",
    iconColor: "bg-loopie-pink-200/65",
    description:
      "إعادة الاستخدام بتعطي فرصة جديدة للملابس، وبتساعدنا نخفّف الهدر.",
  },
];

export default function StoryPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  return (
    <>
      <Navbar />
      <main dir="rtl" className="overflow-x-clip bg-background text-foreground">
        <SectionContainer
          as="div"
          className="space-y-6 py-6 sm:space-y-8 sm:py-10 lg:space-y-10"
        >
          <ContentReveal immediate>
            <section
              aria-labelledby="story-title"
              className="grid items-center gap-6 rounded-3xl border border-primary/10 bg-linear-to-l from-loopie-gold-100/20 via-background to-loopie-blue-100/30 p-4 shadow-sm sm:gap-8 sm:p-6 md:grid-cols-2 lg:gap-12 lg:p-9"
            >
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/80 px-3 py-1 text-label text-primary">
                  <ShieldCheck aria-hidden="true" className="size-4" />
                  قصتنا
                </p>
                <h1
                  id="story-title"
                  className="mt-3 text-4xl leading-tight font-extrabold sm:text-5xl lg:text-6xl"
                >
                  قصة لوبي
                </h1>
                <p className="mt-3 text-base leading-relaxed font-bold text-primary sm:text-lg">
                  لأن الصغار بيكبروا بسرعة… بس الحكايات الحلوة ما لازم تخلص.
                </p>
                <p className="mt-3 max-w-xl text-sm leading-loose text-foreground sm:text-base">
                  كل بيت فيه قطع حلوة صغرت على أصحابه الصغار، ولسّا فيها كتير
                  حياة. من هون إجت فكرة لوبي: مساحة لاختيار ملابس الأطفال،
                  واستئجارها، وعرض القطع اللي ما عدنا بحاجة إلها مقابل نقاط.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    asChild
                    variant="storefront"
                    size="lg"
                    shadow="soft"
                    className="max-sm:flex-1"
                  >
                    <Link to={paths.products}>
                      <Shirt aria-hidden="true" /> اكتشف منتجاتنا
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="border-primary/35 bg-background/85 text-primary hover:border-primary hover:bg-loopie-soft-blue max-sm:flex-1"
                  >
                    <Link to={paths.register}>
                      <UserRoundPlus aria-hidden="true" /> انضم إلى لوبي
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="relative isolate mx-auto w-full max-w-xl px-5 pt-1 pb-5 lg:max-w-none">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute start-1 bottom-2 -z-10 h-24 w-1/3 -rotate-12 rounded-full bg-loopie-pink-100/45 sm:h-32"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute end-0 top-5 -z-10 size-24 rotate-12 rounded-full bg-loopie-blue-100/65 sm:size-36"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-7 bottom-4 -z-10 h-9 -rotate-3 rounded-full border-b-2 border-dashed border-loopie-blue-500/60"
                />
                <img
                  loading="lazy"
                  src={brandPhoto}
                  alt="بطاقات هوية لوبي على قطعة قطنية"
                  width={1280}
                  height={853}
                  className="aspect-4/3 w-full rounded-[40%_34%_29%_35%/28%_38%_29%_36%] object-cover shadow-surface"
                />
                <img
                  loading="lazy"
                  src={cleanMascot}
                  alt=""
                  className="pointer-events-none absolute end-0 bottom-0 size-20 object-contain sm:size-28 lg:size-32"
                />
                <Sparkles
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3 top-1 size-7 text-loopie-gold-400 sm:size-9"
                />
              </div>
            </section>
          </ContentReveal>

          <ContentReveal>
            <ul
              aria-label="قيم لوبي"
              className="grid items-stretch gap-3 md:grid-cols-3 lg:gap-4"
            >
              {values.map(
                ({ title, description, Icon, cardColor, iconColor }) => (
                  <li
                    key={title}
                    className={`flex items-start gap-3 rounded-3xl border p-4 lg:gap-4 lg:p-5 ${cardColor}`}
                  >
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-full text-foreground lg:size-13 ${iconColor}`}
                    >
                      <Icon aria-hidden="true" className="size-5 lg:size-6" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-heading-sm font-extrabold">
                        {title}
                      </h2>
                      <p className="mt-1 text-sm leading-loose text-muted-foreground">
                        {description}
                      </p>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </ContentReveal>

          <ContentReveal>
            <section
              aria-labelledby="story-mission"
              className="grid items-center gap-4 rounded-3xl border border-primary/10 bg-linear-to-l from-loopie-blue-100/30 via-background to-loopie-pink-100/30 p-4 shadow-sm sm:gap-6 sm:p-6 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10 lg:px-9"
            >
              <div>
                <h2
                  id="story-mission"
                  className="flex items-center gap-2.5 text-2xl leading-tight font-extrabold sm:text-3xl lg:text-4xl"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-loopie-blue-100/70 text-primary sm:size-12">
                    <Target aria-hidden="true" className="size-5 sm:size-6" />
                  </span>
                  رسالتنا
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-loose text-foreground sm:text-base lg:text-lg">
                  نسهّل على الأهل يوصلوا لملابس أطفال حلوة وعملية وبأسعار مناسبة،
                  مع اهتمام بالعناية بكل قطعة وبإعادة استخدامها، وتجربة سهلة
                  ومريحة للعيلة.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="relative isolate mx-auto grid w-full max-w-xs place-items-center py-2"
              >
                <div className="absolute inset-x-6 bottom-4 -z-10 h-20 -rotate-6 rounded-full bg-loopie-pink-100/55 sm:h-28" />
                <Heart className="absolute start-8 top-2 size-8 rotate-12 text-loopie-pink-400 sm:size-10" />
                <img
                  src={teddyMascot}
                  alt=""
                  loading="lazy"
                  className="size-32 object-contain sm:size-40 lg:size-48"
                />
              </div>
            </section>
          </ContentReveal>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
