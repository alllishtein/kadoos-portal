import { GalleryGrid } from "@/components/website/gallery-grid";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import {
  galleryCategories,
  galleryFinalCta,
  galleryHero,
  websiteGallery,
} from "@/lib/website/gallery-content";

/**
 * Engineering photo gallery — static placeholders; CMS media later.
 */
export function GalleryPageView() {
  return (
    <>
      <WebsiteBreadcrumb code="GAL" items={[{ label: "گالری" }]} />

      <WebsiteHero
        eyebrow={galleryHero.eyebrow}
        title={galleryHero.title}
        description={galleryHero.description}
        ctas={[
          {
            href: galleryHero.primaryCta.href,
            label: galleryHero.primaryCta.label,
            variant: "primary",
          },
          {
            href: galleryHero.secondaryCta.href,
            label: galleryHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      <WebsiteSection
        eyebrow="// ALBUMS"
        title="آرشیو تصویری"
        description="فیلتر دسته‌بندی روی محتوای ثابت اعمال می‌شود."
        tone="paper"
      >
        <GalleryGrid items={websiteGallery} categories={galleryCategories} />
      </WebsiteSection>

      <WebsiteSection
        eyebrow={galleryFinalCta.eyebrow}
        title={galleryFinalCta.title}
        description={galleryFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...galleryFinalCta.ctas]} />
      </WebsiteSection>
    </>
  );
}
