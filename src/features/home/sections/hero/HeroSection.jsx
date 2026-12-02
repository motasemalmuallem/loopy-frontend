import { Heart, Shirt } from "lucide-react";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { HomeReveal } from "../../components/HomeReveal";
import { HeroJourney } from "./HeroJourney";

export function HeroSection() {
  return (
    <HeroJourney>
      <div className="overflow-x-clip bg-linear-to-br from-loopie-blue-100/25 via-background to-background">
        <SectionContainer
          as="div"
          className="grid gap-6 home-section-spacing lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16"
        >
          <HomeReveal immediate from="right" delay={0.1} duration={0.75}>
            <p className="mb-4 flex items-center gap-3 text-sm font-bold text-primary before:h-px before:w-6 before:bg-current lg:text-base">
              صغار بيكبروا... وحكايات بتكمل
            </p>
            <h1
              id="hero-title"
              className="text-[clamp(2rem,3.5vw,3.75rem)] leading-[1.45] font-extrabold"
            >
              ملابس بتكبر مع طفلك،
              <span className="block text-primary">والفرحة بتكمل.</span>
            </h1>
          </HomeReveal>
          <HomeReveal
            immediate
            from="left"
            delay={0.22}
            duration={0.75}
            className="lg:justify-self-center"
          >
            <p className="text-base leading-loose text-muted-foreground lg:text-xl">
              بيكبروا بسرعة، وبتصغر القطع الحلوة.
              <br />
              مع لوبي، كل قطعة بتلاقي فرحة جديدة.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#products"
                className="group inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground hover:bg-primary/90 lg:px-7"
              >
                اكتشف قطع لوبي
                <Shirt
                  className="size-5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-rotate-12 motion-safe:group-focus-visible:-rotate-12"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#piece-journey"
                className="inline-flex min-h-12 items-center rounded-xl border border-loopie-gold-300 bg-loopie-gold-100/35 px-5 py-3 font-bold hover:bg-loopie-gold-100/65 lg:px-7"
              >
                كيف بتشتغل؟
              </a>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
              <Heart
                className="size-4 fill-loopie-pink-200"
                aria-hidden="true"
              />
              بحب منختارها، وبعناية منوصّلها.
            </p>
          </HomeReveal>
        </SectionContainer>
      </div>
    </HeroJourney>
  );
}
