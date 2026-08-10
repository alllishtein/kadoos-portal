import { GalleryGrid } from "@/components/website/gallery-grid";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSection } from "@/components/website/website-section";
import { getGalleryContent } from "@/lib/services/website/gallery-loader";
import { buildBreadcrumbJsonLd } from "@/lib/website/seo";

/**
 * Engineering photo gallery — CMS-driven via gallery-loader (static fallback).
 */
export async function GalleryPageView() {
  const {
    hero: galleryHero,
    albumsIntro,
    categories: galleryCategories,
    items: websiteGallery,
    finalCta: galleryFinalCta,
  } = await getGalleryContent();

  return (
    <>
      <WebsiteJsonLd
        data={buildBreadcrumbJsonLd([{ name: "گالری", path: "/gallery" }])}
      />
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
        eyebrow={albumsIntro.eyebrow}
        title={albumsIntro.title}
        description={albumsIntro.description}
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
