import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContentBlocksView } from "@/components/website/content-blocks-view";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import {
  getCustomPageContent,
  isCustomPageSlug,
} from "@/lib/services/website/custom-page-loader";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";
import { buildBreadcrumbJsonLd } from "@/lib/website/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isCustomPageSlug(slug)) {
    return { title: "صفحه", robots: { index: false, follow: false } };
  }
  const content = await getCustomPageContent(slug);
  if (!content) {
    return { title: "صفحه", robots: { index: false, follow: false } };
  }
  return buildCmsMetadata({
    title: content.title,
    description: content.blocks[0]?.paragraphs[0] ?? content.title,
    path: `/${slug}`,
    pageSlug: slug,
  });
}

/**
 * Catch-all for CMS custom SYSTEM pages at `/{slug}`.
 * Static marketing folders (about, blog, …) take precedence in the App Router.
 */
export default async function CustomCmsPage({ params }: Props) {
  const { slug } = await params;
  if (!isCustomPageSlug(slug)) notFound();

  const content = await getCustomPageContent(slug);
  if (!content) notFound();

  return (
    <>
      <WebsiteJsonLd
        data={buildBreadcrumbJsonLd([{ name: content.title, path: `/${slug}` }])}
      />
      <WebsiteBreadcrumb
        code="PG"
        items={[{ label: content.title }]}
      />
      <WebsiteHero
        size="page"
        brandFirst
        brand="گروه مهندسین کادوس"
        title={content.title}
        description={content.blocks[0]?.paragraphs[0]}
      />
      <ContentBlocksView blocks={content.blocks} />
    </>
  );
}
