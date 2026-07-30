import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectDetailView } from "@/components/website/projects/project-detail-view";
import {
  getPublicProjectBySlug,
  getPublicProjectSlugs,
  getProjectsContent,
} from "@/lib/services/website/projects-loader";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";
import { buildWebsiteMetadata } from "@/lib/website/seo";

type ProjectDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  try {
    const slugs = await getPublicProjectSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) {
    return buildWebsiteMetadata({
      title: "پروژه یافت نشد",
      path: `/projects/${slug}`,
      noIndex: true,
    });
  }

  return buildCmsMetadata({
    title: project.title,
    description: project.summary,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const [project, content] = await Promise.all([
    getPublicProjectBySlug(slug),
    getProjectsContent(),
  ]);
  if (!project) {
    notFound();
  }

  return <ProjectDetailView project={project} finalCta={content.finalCta} />;
}
