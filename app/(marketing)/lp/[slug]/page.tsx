import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteContainer } from "@/components/website/website-container";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import { getLandingPageContent } from "@/lib/services/website/landing-loader";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = await getLandingPageContent(slug);
  if (!content) {
    return { title: "صفحه فرود", robots: { index: false, follow: false } };
  }
  return buildCmsMetadata({
    title: content.title,
    description: content.hero.description,
    path: `/lp/${slug}`,
    pageSlug: slug,
  });
}

export default async function LandingPage({ params }: Props) {
  const { slug } = await params;
  const content = await getLandingPageContent(slug);
  if (!content) notFound();

  return (
    <>
      <WebsiteHero
        brandFirst
        brand="گروه مهندسین کادوس"
        eyebrow={content.hero.eyebrow}
        title={content.hero.title}
        description={content.hero.description}
        ctas={[
          {
            href: content.hero.primaryCta.href,
            label: content.hero.primaryCta.label,
            variant: "signal",
          },
          ...(content.hero.secondaryCta
            ? [
                {
                  href: content.hero.secondaryCta.href,
                  label: content.hero.secondaryCta.label,
                  variant: "secondary" as const,
                },
              ]
            : []),
        ]}
      />

      {content.sections.map((section) => (
        <WebsiteSection
          key={section.key}
          eyebrow={`// ${section.key.toUpperCase()}`}
          title={section.title ?? section.key}
          tone="paper"
        >
          <WebsiteContainer>
            <pre
              className="overflow-auto border border-ink/10 bg-paper-dim p-4 font-mono text-xs text-ink-soft"
              dir="ltr"
            >
              {JSON.stringify(section.data, null, 2)}
            </pre>
          </WebsiteContainer>
        </WebsiteSection>
      ))}

      <WebsiteSection
        eyebrow="// CTA"
        title={content.cta.title}
        description={content.cta.description}
        tone="blueprint"
      >
        <WebsiteButton href={content.cta.href} variant="signal">
          {content.cta.label}
        </WebsiteButton>
      </WebsiteSection>
    </>
  );
}
