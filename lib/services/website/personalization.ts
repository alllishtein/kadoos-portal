/**
 * Lightweight personalization — no AI, no consent cookies (Sprint 13).
 * Uses first-party sessionStorage / localStorage signals only.
 */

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
  dynamicCta: { title: string; description: string; href: string; label: string };
};

const SERVICE_FALLBACK = [
  {
    title: "مشاوره مهندسی",
    href: "/consultation",
    summary: "بررسی اولیه پروژه و مسیر همکاری.",
  },
  {
    title: "خدمات",
    href: "/services",
    summary: "خدمات طراحی، نظارت و اجرا.",
  },
  {
    title: "پروژه‌ها",
    href: "/projects",
    summary: "نمونه‌کارهای منتخب.",
  },
];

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

  const posts = await prisma.websitePost.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
    take: 4,
    select: {
      kind: true,
      slug: true,
      title: true,
      summary: true,
    },
  });

  const recommendedArticles = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    kind: post.kind as "BLOG" | "NEWS",
  }));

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
    relatedServices: SERVICE_FALLBACK,
    dynamicCta,
  };
}
