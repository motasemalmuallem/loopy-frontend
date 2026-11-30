import { SectionContainer } from "@/shared/components/SectionContainer";
import { EnvironmentBenefitCard } from "./components/EnvironmentBenefitCard";
import { EnvironmentIllustration } from "./components/EnvironmentIllustration";
import { EnvironmentIntro } from "./components/EnvironmentIntro";
import { environmentContent } from "./data/environment-content";

export function EnvironmentSection({ content = environmentContent }) {
  if (!content?.title?.length) return null;

  return (
    <div className="text-foreground">
      <SectionContainer
        id="environment"
        dir="rtl"
        aria-labelledby="environment-title"
        className="grid gap-6 home-section-spacing font-sans sm:gap-8 lg:grid-cols-2"
      >
        <EnvironmentIntro
          badge={content.badge}
          title={content.title}
          description={content.description}
        />
        <EnvironmentIllustration
          src={content.illustration}
          alt={content.illustrationAlt}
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
