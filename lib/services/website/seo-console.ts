/**
 * Website SEO / Search Console — scan + 404 monitor (Sprint 13).
 */

import type { Prisma, WebsiteSeoIssueKind } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { MARKETING_PATHS } from "@/lib/website/routes";

import { assertWebsiteCmsAccess } from "./permissions";
import { notDeleted } from "./repository";

export async function recordWebsiteNotFoundHit(input: {
  path: string;
  referrer?: string | null;
}) {
  const path = input.path.slice(0, 500);
  if (!path.startsWith("/")) return null;

  return prisma.websiteNotFoundHit.upsert({
    where: { path },
    create: {
      path,
      hitCount: 1,
      referrer: input.referrer?.slice(0, 500) ?? null,
    },
    update: {
      hitCount: { increment: 1 },
      lastSeenAt: new Date(),
      ...(input.referrer
        ? { referrer: input.referrer.slice(0, 500) }
        : {}),
    },
  });
}

export async function runWebsiteSeoScan(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  const issues: {
    kind: WebsiteSeoIssueKind;
    severity: string;
    path: string | null;
    message: string;
    metadata?: Record<string, unknown>;
  }[] = [];

  const [pages, posts, media] = await Promise.all([
    prisma.websitePage.findMany({
      where: { ...notDeleted, status: "PUBLISHED" },
      include: { seo: true },
    }),
    prisma.websitePost.findMany({
      where: { ...notDeleted, status: "PUBLISHED" },
      include: { seo: true },
      take: 500,
    }),
    prisma.websiteMedia.findMany({
      where: { ...notDeleted, kind: "IMAGE" },
      select: { id: true, filename: true, altText: true, folder: true },
      take: 500,
    }),
  ]);

  const titles = new Map<string, string[]>();

  for (const page of pages) {
    const path =
      page.pageKind === "LANDING"
        ? `/lp/${page.slug}`
        : page.slug === "home"
          ? "/"
          : `/${page.slug}`;
    const metaTitle = page.seo?.metaTitle?.trim() || page.title;
    const metaDesc = page.seo?.metaDescription?.trim();
    if (!page.seo?.metaTitle?.trim() || !metaDesc) {
      issues.push({
        kind: "MISSING_META",
        severity: "warn",
        path,
        message: `متادیتای ناقص برای صفحه «${page.title}»`,
        metadata: { pageId: page.id },
      });
    }
    const bucket = titles.get(metaTitle) ?? [];
    bucket.push(path);
    titles.set(metaTitle, bucket);
  }

  for (const post of posts) {
    const path =
      post.kind === "BLOG" ? `/blog/${post.slug}` : `/news/${post.slug}`;
    const metaTitle = post.seo?.metaTitle?.trim() || post.title;
    const metaDesc = post.seo?.metaDescription?.trim() || post.summary;
    if (!post.seo?.metaTitle?.trim() || !post.seo?.metaDescription?.trim()) {
      issues.push({
        kind: "MISSING_META",
        severity: "info",
        path,
        message: `سئوی ناقص برای مطلب «${post.title}»`,
        metadata: { postId: post.id },
      });
    }
    void metaDesc;
    const bucket = titles.get(metaTitle) ?? [];
    bucket.push(path);
    titles.set(metaTitle, bucket);
  }

  for (const [title, paths] of titles) {
    if (paths.length > 1) {
      issues.push({
        kind: "DUPLICATE_TITLE",
        severity: "warn",
        path: paths[0] ?? null,
        message: `عنوان تکراری: «${title}»`,
        metadata: { paths },
      });
    }
  }

  for (const item of media) {
    if (!item.altText?.trim()) {
      issues.push({
        kind: "MISSING_ALT",
        severity: "info",
        path: `/api/website/media/${item.id}`,
        message: `متن جایگزین خالی برای رسانه ${item.folder}/${item.filename}`,
        metadata: { mediaId: item.id },
      });
    }
  }

  // Soft check: known marketing paths without matching published SYSTEM page
  // (informational — static fallback still serves many of these).
  const systemSlugs = new Set(
    pages.filter((p) => p.pageKind === "SYSTEM").map((p) => p.slug),
  );
  for (const path of MARKETING_PATHS) {
    const slug = path === "/" ? "home" : path.slice(1);
    if (slug.includes("/")) continue;
    if (!systemSlugs.has(slug) && path !== "/site-search") {
      // skip — static fallback is intentional; only note privacy/terms placeholders
      if (path === "/privacy" || path === "/terms") {
        issues.push({
          kind: "OTHER",
          severity: "info",
          path,
          message: `صفحه ${path} هنوز placeholder است — محتوای CMS توصیه می‌شود`,
        });
      }
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.websiteSeoIssue.updateMany({
      where: { resolvedAt: null },
      data: { resolvedAt: new Date() },
    });
    if (issues.length > 0) {
      await tx.websiteSeoIssue.createMany({
        data: issues.map((issue) => ({
          kind: issue.kind,
          severity: issue.severity,
          path: issue.path,
          message: issue.message,
          metadata: (issue.metadata ?? null) as Prisma.InputJsonValue,
        })),
      });
    }
  });

  return { created: issues.length };
}

export async function getWebsiteSeoConsole(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  const [openIssues, notFound, issueCounts] = await Promise.all([
    prisma.websiteSeoIssue.findMany({
      where: { resolvedAt: null },
      orderBy: { occurredAt: "desc" },
      take: 100,
    }),
    prisma.websiteNotFoundHit.findMany({
      orderBy: [{ hitCount: "desc" }, { lastSeenAt: "desc" }],
      take: 50,
    }),
    prisma.websiteSeoIssue.groupBy({
      by: ["kind"],
      where: { resolvedAt: null },
      _count: { _all: true },
    }),
  ]);

  return {
    openIssues,
    notFound,
    byKind: Object.fromEntries(
      issueCounts.map((row) => [row.kind, row._count._all]),
    ),
  };
}

export async function resolveWebsiteSeoIssue(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteSeoIssue.update({
    where: { id },
    data: { resolvedAt: new Date() },
  });
}
