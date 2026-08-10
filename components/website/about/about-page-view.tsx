import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteTimeline } from "@/components/website/website-timeline";
import { getAboutContent } from "@/lib/services/website/about-loader";
import { buildBreadcrumbJsonLd } from "@/lib/website/seo";

/**
 * About page composition — CMS-driven via about-loader (static fallback).
 */
export async function AboutPageView() {
  const {
    hero: aboutHero,
    story: aboutStory,
    timeline: aboutTimeline,
    missionVision: aboutMissionVision,
    values: aboutValues,
    philosophy: aboutPhilosophy,
    management: aboutManagement,
    milestones: aboutMilestones,
    finalCta: aboutFinalCta,
  } = await getAboutContent();

  return (
    <>
      <WebsiteJsonLd
        data={buildBreadcrumbJsonLd([{ name: "درباره ما", path: "/about" }])}
      />
      <WebsiteBreadcrumb code="ABT" items={[{ label: "درباره ما" }]} />

      <WebsiteHero
        eyebrow={aboutHero.eyebrow}
        title={aboutHero.title}
        description={aboutHero.description}
        ctas={[
          {
            href: aboutHero.primaryCta.href,
            label: aboutHero.primaryCta.label,
            variant: "primary",
          },
          {
            href: aboutHero.secondaryCta.href,
            label: aboutHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      {/* Company story */}
      <WebsiteSection
        eyebrow={aboutStory.eyebrow}
        title={aboutStory.title}
        description={aboutStory.description}
        tone="paper"
        containerWidth="content"
      >
        <div className="space-y-5">
          {aboutStory.paragraphs.map((paragraph, index) => (
            <p key={index} className="website-body text-ink-soft">
              {paragraph}
            </p>
          ))}
        </div>
      </WebsiteSection>

      {/* History timeline */}
      <WebsiteSection
        eyebrow="// HISTORY"
        title="خط زمان تاریخچه"
        description="مراحل شکل‌گیری و رشد گروه مهندسین کادوس."
        tone="paper-dim"
      >
        <WebsiteTimeline items={aboutTimeline} />
      </WebsiteSection>

      {/* Mission & Vision */}
      <WebsiteSection
        eyebrow={aboutMissionVision.eyebrow}
        title={aboutMissionVision.title}
        description={aboutMissionVision.description}
        tone="paper"
      >
        <div className="grid gap-6 md:grid-cols-2">
          {[aboutMissionVision.mission, aboutMissionVision.vision].map((block) => (
            <div key={block.title} className="border-s-2 border-line/60 ps-4">
              <h3 className="website-h3 text-ink">{block.title}</h3>
              <p className="website-body mt-3 text-ink-soft">{block.body}</p>
            </div>
          ))}
        </div>
      </WebsiteSection>

      {/* Core values */}
      <WebsiteSection
        eyebrow="// VALUES"
        title="ارزش‌های محوری"
        description="اصولی که تصمیم‌گیری و رفتار حرفه‌ای تیم را شکل می‌دهد."
        tone="blueprint"
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {aboutValues.map((value) => (
            <li
              key={value.id}
              className="border border-paper/15 bg-blueprint/40 p-5"
            >
              <p className="website-eyebrow mb-3 text-line" data-latin-nums="true">
                {`// ${value.code}`}
              </p>
              <h3 className="website-h3 text-paper">{value.title}</h3>
              <p className="website-small mt-2 text-paper/75">{value.body}</p>
            </li>
          ))}
        </ul>
      </WebsiteSection>

      {/* Engineering philosophy */}
      <WebsiteSection
        eyebrow={aboutPhilosophy.eyebrow}
        title={aboutPhilosophy.title}
        description={aboutPhilosophy.description}
        tone="paper-dim"
      >
        <ol className="grid gap-4 sm:grid-cols-2">
          {aboutPhilosophy.principles.map((principle, index) => (
            <li key={principle.id} className="border border-ink/15 bg-paper p-5">
              <p className="website-eyebrow mb-3 text-ink-soft" data-latin-nums="true">
                {`// ${String(index + 1).padStart(2, "0")}`}
              </p>
              <h3 className="website-h3 text-ink">{principle.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{principle.body}</p>
            </li>
          ))}
        </ol>
      </WebsiteSection>

      {/* Management message */}
      <WebsiteSection
        eyebrow={aboutManagement.eyebrow}
        title={aboutManagement.title}
        description={aboutManagement.description}
        tone="paper"
        containerWidth="content"
      >
        <blockquote className="border border-ink/15 bg-paper-dim p-6 sm:p-8">
          <p className="website-body text-ink leading-relaxed">
            «{aboutManagement.quote}»
          </p>
          <footer className="mt-6 border-t border-ink/10 pt-4">
            <p className="website-h3 text-ink">{aboutManagement.author}</p>
            <p className="website-caption mt-1 text-ink-soft">{aboutManagement.role}</p>
          </footer>
        </blockquote>
      </WebsiteSection>

      {/* Company milestones */}
      <WebsiteSection
        eyebrow="// MILESTONES"
        title="دستاوردهای کلیدی"
        description="نقاط عطف تحریریه‌ای — نه شاخص‌های زندهٔ پرتال."
        tone="paper-dim"
      >
        <ul className="grid gap-4 sm:grid-cols-2">
          {aboutMilestones.map((milestone) => (
            <li key={milestone.id} className="border-s-2 border-blueprint ps-4">
              <p className="website-eyebrow mb-2" data-latin-nums="true">
                {`// ${milestone.code}`}
              </p>
              <h3 className="website-h3 text-ink">{milestone.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{milestone.body}</p>
            </li>
          ))}
        </ul>
      </WebsiteSection>

      {/* CTA */}
      <WebsiteSection
        eyebrow={aboutFinalCta.eyebrow}
        title={aboutFinalCta.title}
        description={aboutFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...aboutFinalCta.ctas]} />
      </WebsiteSection>
    </>
  );
}
