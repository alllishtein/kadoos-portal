/**
 * Lightweight personalization — no AI, no consent cookies (Sprint 13/15).
 * Uses first-party sessionStorage / localStorage signals only.
 */

import { getSmartRecommendations } from "@/lib/services/website/recommendations";
import { publishedVisibleWhere } from "@/lib/services/website/repository";
import { prisma } from "@/lib/db/prisma";

export type VisitorKind = "new" | "returning" | "campaign";

export type PersonalizedHomeBlocks = {
  visitorKind: VisitorKind;
  recommendedArticles: {
    slug: string;
    title: string;
    summary: string;
    kind: "BLOG" | "NEWS";
  }[];
  relatedServices: { title: string; href: string; summary: string }[];
  relatedProjects: { title: string; href: string; summary: string }[];
  dynamicCta: { title: string; description: string; href: string; label: string };
};

/**
 * Server-side recommendations. Visitor kind is refined client-side;
 * campaign UTM can be passed from the request.
 */
export async function getPersonalizedHomeBlocks(input?: {
  visitorKind?: VisitorKind;
  utmCampaign?: string | null;
}): Promise<PersonalizedHomeBlocks> {
  const visitorKind: VisitorKind = input?.utmCampaign
    ? "campaign"
    : (input?.visitorKind ?? "new");

  const [recs, posts] = await Promise.all([
    getSmartRecommendations({ limit: 4 }),
    prisma.websitePost.findMany({
      where: publishedVisibleWhere(),
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
      take: 4,
      select: {
        kind: true,
        slug: true,
        title: true,
        summary: true,
      },
    }),
  ]);

  const recommendedArticles =
    posts.length > 0
      ? posts.map((post) => ({
          slug: post.slug,
          title: post.title,
          summary: post.summary,
          kind: post.kind as "BLOG" | "NEWS",
        }))
      : [
          ...recs.blog.map((item) => ({
            slug: item.href.replace("/blog/", ""),
            title: item.title,
            summary: item.summary,
            kind: "BLOG" as const,
          })),
          ...recs.news.map((item) => ({
            slug: item.href.replace("/news/", ""),
            title: item.title,
            summary: item.summary,
            kind: "NEWS" as const,
          })),
        ].slice(0, 4);

  const dynamicCta =
    visitorKind === "returning"
      ? {
          title: "دوباره خوش آمدید",
          description: "ادامه مسیر همکاری یا پیگیری مشاوره قبلی.",
          href: "/consultation",
          label: "ادامه مشاوره",
        }
      : visitorKind === "campaign"
        ? {
            title: "پیشنهاد ویژه کمپین",
            description: "از همین صفحه درخواست مشاوره ثبت کنید.",
            href: "/consultation",
            label: "ثبت درخواست کمپین",
          }
        : {
            title: "شروع همکاری",
            description: "برای پروژه‌های مهندسی با ما در تماس باشید.",
            href: "/contact",
            label: "تماس با ما",
          };

  return {
    visitorKind,
    recommendedArticles,
    relatedServices: recs.services.map((s) => ({
      title: s.title,
      href: s.href,
      summary: s.summary,
    })),
    relatedProjects: recs.projects.map((p) => ({
      title: p.title,
      href: p.href,
      summary: p.summary,
    })),
    dynamicCta,
  };
}
