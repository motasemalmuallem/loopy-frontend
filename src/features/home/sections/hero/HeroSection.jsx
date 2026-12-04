import { Button } from "@/shared/components/ui/button";
import { CircleHelp, Heart, Shirt } from "lucide-react";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { ContentReveal } from "@/shared/components/ContentReveal";
import { HeroJourney } from "./HeroJourney";

export function HeroSection() {
  return (
    <HeroJourney>
      <div className="overflow-x-clip bg-linear-to-br from-loopie-blue-100/25 via-background to-background">
        <SectionContainer
          as="div"
          className="grid gap-6 pt-6 pb-14 sm:pt-8 sm:pb-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16 lg:pb-20 2xl:pt-12"
        >
          <ContentReveal immediate from="right" delay={0.1} duration={0.75}>
            <p className="mb-4 flex items-center gap-3 text-sm font-bold text-primary before:h-px before:w-6 before:bg-current lg:text-base">
              صغار بيكبروا... وحكايات بتكمل
            </p>
            <h1
              id="hero-title"
              className="text-[clamp(2rem,3.5vw,3.75rem)] leading-[1.45] font-extrabold"
            >
              ملابس بتكبر مع طفلك،
              <span className="block text-primary">وفرحة بين الكل بتدور</span>
            </h1>
          </ContentReveal>
          <ContentReveal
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
              <Button asChild variant="storefront" size="lg" shadow="soft">
                <a href="#products">
                  <Shirt aria-hidden="true" />
                  اكتشف قطع لوبي
                </a>
              </Button>
              <Button
                asChild
                variant="storefrontSecondary"
                size="lg"
                shadow="soft"
              >
                <a href="#piece-journey">
                  <CircleHelp aria-hidden="true" />
                  شو مصير كل قطعة عنا؟
                </a>
              </Button>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
              <Heart
                className="size-4 fill-loopie-pink-200"
                aria-hidden="true"
              />
              بحب منختارها، وبعناية منوصّلها.
            </p>
          </ContentReveal>
        </SectionContainer>
      </div>
    </HeroJourney>
  );
}
