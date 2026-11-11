import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContentBlocksView } from "@/components/website/content-blocks-view";
import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import { resolveContentBlocks } from "@/lib/services/website/content-blocks";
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

  const blocks = await resolveContentBlocks(
    content.sections.map((section) => ({
      key: section.key,
      title: section.title,
      data: section.data as never,
    })),
  );
  const unknownSections = content.sections.filter(
    (section) => !blocks.some((block) => block.key === section.key),
  );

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

      <ContentBlocksView
        blocks={blocks}
        emptyMessage="بخش محتوایی برای این فرود ثبت نشده است."
      />

      {unknownSections.length > 0 ? (
        <WebsiteSection
          eyebrow="// DATA"
          title="بخش‌های تخصصی"
          tone="paper"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4">
            {unknownSections.map((section) => (
              <details
                key={section.key}
                className="border border-ink/10 bg-paper-dim p-3"
              >
                <summary className="cursor-pointer text-sm font-semibold">
                  {section.title ?? section.key}
                </summary>
                <pre
                  className="mt-3 overflow-auto font-mono text-xs text-ink-soft"
                  dir="ltr"
                >
                  {JSON.stringify(section.data, null, 2)}
                </pre>
              </details>
            ))}
          </div>
        </WebsiteSection>
      ) : null}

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
