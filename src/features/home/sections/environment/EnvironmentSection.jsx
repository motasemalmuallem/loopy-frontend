import { SectionContainer } from "@/shared/components/SectionContainer";
import bottomCloud from "../boxes/assets/bottom-cloud.svg";
import topCloud from "../boxes/assets/top-cloud.svg";
import { EnvironmentBenefitCard } from "./components/EnvironmentBenefitCard";
import { EnvironmentIllustration } from "./components/EnvironmentIllustration";
import { EnvironmentIntro } from "./components/EnvironmentIntro";
import { environmentContent } from "./data/environment-content";

export function EnvironmentSection({ content = environmentContent }) {
  if (!content?.title?.length) return null;

  return (
    <div className="text-foreground bg-linear-to-bl from-loopie-blue-100/30 via-background to-loopie-gold-100/30">
      <SectionContainer
        id="environment"
        dir="rtl"
        aria-labelledby="environment-title"
        className="home-section-spacing relative isolate grid gap-6 py-10 font-sans sm:gap-8 sm:py-14 lg:grid-cols-2"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 inset-x-2 -z-10 overflow-hidden rounded-3xl"
        >
          {/* <div
            className="absolute start-0 top-0 size-24 bg-loopie-blue-100/50 mask-contain mask-top-right mask-no-repeat sm:size-44"
            style={{ maskImage: `url("${topCloud}")` }}
          />
          <div
            className="absolute end-0 bottom-0 size-28 bg-loopie-pink-100/40 mask-contain mask-bottom-left mask-no-repeat sm:size-48"
            style={{ maskImage: `url("${bottomCloud}")` }}
          /> */}
        </div>
        <EnvironmentIntro
          badge={content.badge}
          title={content.title}
          description={content.description}
        />
        <EnvironmentIllustration
          src={content.illustration}
          alt={content.illustrationAlt}
          backdrop={content.illustrationBackdrop}
        />
        {content.benefits?.length > 0 && (
          <ul className="mx-auto grid w-full max-w-lg grid-cols-3 gap-2 sm:gap-3 lg:col-start-1 lg:row-start-2 lg:mx-0">
            {content.benefits.map((benefit) => (
              <EnvironmentBenefitCard key={benefit.id} {...benefit} />
            ))}
          </ul>
        )}
      </SectionContainer>
    </div>
  );
}
