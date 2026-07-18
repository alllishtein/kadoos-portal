import { CareerBenefitCard } from "@/components/website/career-benefit-card";
import { RecruitmentTimeline } from "@/components/website/recruitment-timeline";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteStickyCta } from "@/components/website/website-sticky-cta";
import { getCareersContent } from "@/lib/services/website/careers-loader";

/**
 * Careers hub — CMS-driven via careers-loader (static fallback).
 * Applications remain on `/cooperate`.
 */
export async function CareersPageView() {
  const {
    hero: careersHero,
    why: careersWhy,
    culture: careersCulture,
    benefits: careersBenefits,
    process: careersProcess,
    finalCta: careersFinalCta,
  } = await getCareersContent();

  return (
    <>
      <WebsiteBreadcrumb code="CAR" items={[{ label: "فرصت‌های همکاری" }]} />

      <WebsiteHero
        eyebrow={careersHero.eyebrow}
        title={careersHero.title}
        description={careersHero.description}
        ctas={[
          {
            href: careersHero.primaryCta.href,
            label: careersHero.primaryCta.label,
            variant: "signal",
          },
          {
            href: careersHero.secondaryCta.href,
            label: careersHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      <WebsiteSection
        eyebrow={careersWhy.eyebrow}
        title={careersWhy.title}
        description={careersWhy.description}
        tone="paper"
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {careersWhy.items.map((item) => (
            <li key={item.id} className="border-s-2 border-line/60 ps-4">
              <p className="website-eyebrow mb-2 text-ink-soft" data-latin-nums="true">
                {`// ${item.code}`}
              </p>
              <h3 className="website-h3 text-ink">{item.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{item.body}</p>
            </li>
          ))}
        </ul>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={careersCulture.eyebrow}
        title={careersCulture.title}
        description={careersCulture.description}
        tone="paper-dim"
      >
        <ul className="grid gap-4 sm:grid-cols-2">
          {careersCulture.items.map((item) => (
            <li key={item.id} className="border border-ink/15 bg-paper p-5">
              <h3 className="website-h3 text-ink">{item.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{item.body}</p>
            </li>
          ))}
        </ul>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={careersBenefits.eyebrow}
        title={careersBenefits.title}
        description={careersBenefits.description}
        tone="paper"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {careersBenefits.items.map((item) => (
            <CareerBenefitCard key={item.id} item={item} />
          ))}
        </div>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={careersProcess.eyebrow}
        title={careersProcess.title}
        description={careersProcess.description}
        tone="blueprint"
      >
        <RecruitmentTimeline steps={[...careersProcess.steps]} />
      </WebsiteSection>

      <WebsiteSection
        eyebrow={careersFinalCta.eyebrow}
        title={careersFinalCta.title}
        description={careersFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...careersFinalCta.ctas]} />
      </WebsiteSection>

      <WebsiteStickyCta />
    </>
  );
}
