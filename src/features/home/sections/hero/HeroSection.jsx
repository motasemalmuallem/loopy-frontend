import { Button } from "@/shared/components/ui/button";
import { CircleHelp, Shirt } from "lucide-react";
import { ContentReveal } from "@/shared/components/ContentReveal";
import sweater from "./assets/blue-cloud-sweater.webp";
import { HeroJourney } from "./HeroJourney";

export function HeroSection() {
  return (
    <HeroJourney>
      <div className="overflow-x-clip bg-background">
        <div className="mx-auto grid max-w-screen-2xl items-center md:grid-cols-2">
          <ContentReveal
            immediate
            from="right"
            delay={0.1}
            duration={0.75}
            className="min-w-0 px-5 pt-9 pb-6 text-center sm:px-8 md:py-8 md:text-start lg:py-4 lg:ps-16 lg:pe-4 xl:ps-24"
          >
            <h1
              id="hero-title"
              className="text-[clamp(1.75rem,min(4vw,7.5svh),3.5rem)] leading-snug font-extrabold"
            >
              ملابس بتكبر مع طفلك،
              <span className="block text-primary">وفرحة بين الكل بتدور</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-foreground lg:text-base xl:text-lg">
              بيكبروا بسرعة، وبتصغر القطع الحلوة. مع لوبي، كل قطعة بتلاقي فرحة
              جديدة.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start lg:mt-6 lg:grid lg:max-w-xl lg:grid-cols-[0.94fr_1.06fr]">
              <Button
                asChild
                variant="storefront"
                size="lg"
                className="shadow-none hover:shadow-none focus-visible:shadow-none lg:min-w-0 lg:text-base"
              >
                <a href="#products">
                  <Shirt aria-hidden="true" />
                  اكتشف قطع لوبي
                </a>
              </Button>
              <Button
                asChild
                variant="storefrontSecondary"
                size="lg"
                className="border-primary bg-transparent shadow-none hover:border-primary hover:bg-loopie-soft-blue hover:shadow-none focus-visible:shadow-none lg:min-w-0 lg:text-base"
              >
                <a href="#piece-journey">
                  <CircleHelp aria-hidden="true" />
                  شو مصير كل قطعة عنا؟
                </a>
              </Button>
            </div>
          </ContentReveal>
          <ContentReveal
            immediate
            from="left"
            delay={0.22}
            duration={0.75}
            className="min-w-0 self-stretch lg:flex lg:items-end lg:justify-end"
          >
            <img
              src={sweater}
              alt="كنزة زرقاء برسمة غيمة فوق كنزة كريمية"
              width={1280}
              height={853}
              fetchPriority="high"
              className="block h-full w-full object-cover md:[mask-image:linear-gradient(to_right,currentColor_88%,transparent)] lg:aspect-video lg:h-[clamp(14rem,calc(100svh-21rem),30rem)] lg:w-auto lg:max-w-full lg:object-[center_40%]"
            />
          </ContentReveal>
        </div>
      </div>
    </HeroJourney>
  );
}
