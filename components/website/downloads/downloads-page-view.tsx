import { DownloadCard } from "@/components/website/download-card";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import {
  downloadCategories,
  downloadsFinalCta,
  downloadsHero,
  getDownloadsByCategory,
} from "@/lib/website/downloads-content";

/**
 * Public downloads index — cards only; no storage integration.
 */
export function DownloadsPageView() {
  return (
    <>
      <WebsiteBreadcrumb code="DL" items={[{ label: "دانلودها" }]} />

      <WebsiteHero
        eyebrow={downloadsHero.eyebrow}
        title={downloadsHero.title}
        description={downloadsHero.description}
        ctas={[
          {
            href: downloadsHero.primaryCta.href,
            label: downloadsHero.primaryCta.label,
            variant: "primary",
          },
          {
            href: downloadsHero.secondaryCta.href,
            label: downloadsHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      {downloadCategories.map((category, index) => {
        const items = getDownloadsByCategory(category.id);
        if (items.length === 0) {
          return null;
        }

        return (
          <WebsiteSection
            key={category.id}
            eyebrow={`// ${category.code}`}
            title={category.title}
            description={category.description}
            tone={index % 2 === 0 ? "paper" : "paper-dim"}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((item) => (
                <DownloadCard key={item.id} item={item} />
              ))}
            </div>
          </WebsiteSection>
        );
      })}

      <WebsiteSection
        eyebrow={downloadsFinalCta.eyebrow}
        title={downloadsFinalCta.title}
        description={downloadsFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...downloadsFinalCta.ctas]} />
      </WebsiteSection>
    </>
  );
}
