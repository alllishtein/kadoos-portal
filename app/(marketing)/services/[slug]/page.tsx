import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServiceDetailView } from "@/components/website/services/service-detail-view";
import {
  getPublicServiceBySlug,
  getPublicServiceSlugs,
} from "@/lib/services/website/services-loader";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";
import { buildWebsiteMetadata } from "@/lib/website/seo";

type ServiceDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  try {
    const slugs = await getPublicServiceSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPublicServiceBySlug(slug);
  if (!content) {
    return buildWebsiteMetadata({
      title: "خدمت یافت نشد",
      path: `/services/${slug}`,
      noIndex: true,
    });
  }

  return buildCmsMetadata({
    title: content.service.title,
    description: content.service.summary,
    path: `/services/${content.service.slug}`,
  });
}

export default async function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  const { slug } = await params;
  const content = await getPublicServiceBySlug(slug);
  if (!content) {
    notFound();
  }

  return (
    <ServiceDetailView
      service={content.service}
      method={content.method}
      finalCta={content.finalCta}
    />
  );
}
