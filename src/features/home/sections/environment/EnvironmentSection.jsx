import { SectionContainer } from "@/shared/components/SectionContainer";
import { EnvironmentBenefitCard } from "./components/EnvironmentBenefitCard";
import { EnvironmentIllustration } from "./components/EnvironmentIllustration";
import { EnvironmentIntro } from "./components/EnvironmentIntro";
import { environmentContent } from "./data/environment-content";

export function EnvironmentSection({ content = environmentContent }) {
  if (!content?.title?.length) return null;

  return (
    <SectionContainer
      id="environment"
      dir="rtl"
      aria-labelledby="environment-title"
      className="home-section-spacing font-sans"
    >
      <div className="grid items-center gap-4 rounded-3xl bg-linear-to-l from-loopie-soft-blue via-background to-loopie-gold-100/20 px-5 py-5 text-foreground md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-6 md:p-7 lg:px-12">
        <div className="grid min-w-0 justify-items-center gap-3 sm:justify-items-start">
          <EnvironmentIntro
            badge={content.badge}
            title={content.title}
            description={content.description}
          />
          {content.benefits?.length > 0 && (
            <ul className="grid w-full grid-cols-3 py-1">
              {content.benefits.map((benefit) => (
                <EnvironmentBenefitCard key={benefit.id} {...benefit} />
              ))}
            </ul>
          )}
        </div>
        <EnvironmentIllustration
          alt={content.illustrationAlt}
          backdrop={content.illustrationBackdrop}
        />
      </div>
    </SectionContainer>
  );
}
