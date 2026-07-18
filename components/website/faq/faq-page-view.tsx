import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteFaq } from "@/components/website/website-faq";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSection } from "@/components/website/website-section";
import { getFaqContent } from "@/lib/services/website/faq-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
} from "@/lib/website/seo";

/**
 * Grouped FAQ page — CMS-driven + FAQPage JSON-LD.
 */
export async function FaqPageView() {
  const {
    hero: faqHero,
    categories: faqCategories,
    finalCta: faqFinalCta,
  } = await getFaqContent();

  const faqLdItems = faqCategories.flatMap((category) =>
    category.items.map((item) => ({
      question: item.question,
      answer: item.answer,
    })),
  );

  return (
    <>
      <WebsiteJsonLd
        data={[
          buildBreadcrumbJsonLd([{ name: "پرسش‌های متداول", path: "/faq" }]),
          buildFaqPageJsonLd(faqLdItems),
        ]}
      />
      <WebsiteBreadcrumb code="FAQ" items={[{ label: "پرسش‌های متداول" }]} />

      <WebsiteHero
        eyebrow={faqHero.eyebrow}
        title={faqHero.title}
        description={faqHero.description}
        ctas={[
          {
            href: faqHero.primaryCta.href,
            label: faqHero.primaryCta.label,
            variant: "primary",
          },
          {
            href: faqHero.secondaryCta.href,
            label: faqHero.secondaryCta.label,
            variant: "signal",
          },
        ]}
      />

      {faqCategories.map((category, index) => (
        <WebsiteSection
          key={category.id}
          eyebrow={`// ${category.code}`}
          title={category.title}
          description={category.description}
          tone={index % 2 === 0 ? "paper" : "paper-dim"}
        >
          <WebsiteFaq items={category.items} idPrefix={category.id} />
        </WebsiteSection>
      ))}

      <WebsiteSection
        eyebrow={faqFinalCta.eyebrow}
        title={faqFinalCta.title}
        description={faqFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...faqFinalCta.ctas]} />
      </WebsiteSection>
    </>
  );
}
