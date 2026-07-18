/**
 * Website QA dashboard + diagnostics (Sprint 14).
 */

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertWebsiteCapability, assertWebsiteCmsAccess } from "./permissions";
import { notDeleted } from "./repository";
import { processWebsiteSchedule } from "./schedule";
import { getWebsiteSeoConsole } from "./seo-console";

export type WebsiteQaDiagnostic = {
  id: string;
  severity: "info" | "warn" | "error";
  category: string;
  message: string;
  href?: string;
  count?: number;
};

export type WebsiteQaDashboard = {
  generatedAt: string;
  diagnostics: WebsiteQaDiagnostic[];
  counts: {
    pagesDraft: number;
    pagesInReview: number;
    pagesApproved: number;
    pagesScheduled: number;
    pagesPublished: number;
    postsDraft: number;
    postsInReview: number;
    postsScheduled: number;
    postsPublished: number;
    mediaMissingAlt: number;
    mediaTotal: number;
    formsActive: number;
    localesActive: number;
    memberships: number;
    openSeoIssues: number;
    notFoundPaths: number;
    scheduledDue: number;
    expiredPublished: number;
  };
  scheduleDryRun?: {
    duePages: number;
    duePosts: number;
    expiredPages: number;
    expiredPosts: number;
  };
};

export async function getWebsiteQaDashboard(
  actor: Actor,
): Promise<WebsiteQaDashboard> {
  await assertWebsiteCmsAccess(actor);
  await assertWebsiteCapability(actor, "MANAGE_QA");

  const now = new Date();

  const [
    pagesDraft,
    pagesInReview,
    pagesApproved,
    pagesScheduled,
    pagesPublished,
    postsDraft,
    postsInReview,
    postsScheduled,
    postsPublished,
    mediaTotal,
    mediaMissingAlt,
    formsActive,
    localesActive,
    memberships,
    scheduledDuePages,
    scheduledDuePosts,
    expiredPages,
    expiredPosts,
    seoConsole,
  ] = await Promise.all([
    prisma.websitePage.count({ where: { ...notDeleted, status: "DRAFT" } }),
    prisma.websitePage.count({ where: { ...notDeleted, status: "IN_REVIEW" } }),
    prisma.websitePage.count({ where: { ...notDeleted, status: "APPROVED" } }),
    prisma.websitePage.count({ where: { ...notDeleted, status: "SCHEDULED" } }),
    prisma.websitePage.count({ where: { ...notDeleted, status: "PUBLISHED" } }),
    prisma.websitePost.count({ where: { ...notDeleted, status: "DRAFT" } }),
    prisma.websitePost.count({ where: { ...notDeleted, status: "IN_REVIEW" } }),
    prisma.websitePost.count({ where: { ...notDeleted, status: "SCHEDULED" } }),
    prisma.websitePost.count({ where: { ...notDeleted, status: "PUBLISHED" } }),
    prisma.websiteMedia.count({ where: notDeleted }),
    prisma.websiteMedia.count({
      where: {
        ...notDeleted,
        kind: "IMAGE",
        OR: [{ altText: null }, { altText: "" }],
      },
    }),
    prisma.websiteForm.count({ where: { ...notDeleted, isActive: true } }),
    prisma.websiteLocale.count({ where: { isActive: true } }),
    prisma.websiteCmsMembership.count({
      where: { ...notDeleted, isActive: true },
    }),
    prisma.websitePage.count({
      where: {
        ...notDeleted,
        status: "SCHEDULED",
        scheduledAt: { lte: now },
      },
    }),
    prisma.websitePost.count({
      where: {
        ...notDeleted,
        status: "SCHEDULED",
        scheduledAt: { lte: now },
      },
    }),
    prisma.websitePage.count({
      where: {
        ...notDeleted,
        status: "PUBLISHED",
        expiresAt: { lte: now },
      },
    }),
    prisma.websitePost.count({
      where: {
        ...notDeleted,
        status: "PUBLISHED",
        expiresAt: { lte: now },
      },
    }),
    getWebsiteSeoConsole(actor),
  ]);

  const diagnostics: WebsiteQaDiagnostic[] = [];

  if (mediaMissingAlt > 0) {
    diagnostics.push({
      id: "media-missing-alt",
      severity: "warn",
      category: "media",
      message: `${mediaMissingAlt} تصویر بدون متن جایگزین (alt)`,
      href: "/admin/website/media",
      count: mediaMissingAlt,
    });
  }

  if (pagesInReview > 0) {
    diagnostics.push({
      id: "pages-in-review",
      severity: "info",
      category: "workflow",
      message: `${pagesInReview} صفحه در انتظار بازبینی`,
      href: "/admin/website/pages",
      count: pagesInReview,
    });
  }

  if (scheduledDuePages + scheduledDuePosts > 0) {
    diagnostics.push({
      id: "schedule-due",
      severity: "warn",
      category: "schedule",
      message: `${scheduledDuePages + scheduledDuePosts} محتوای زمان‌بندی‌شده آماده انتشار`,
      href: "/admin/website/qa",
      count: scheduledDuePages + scheduledDuePosts,
    });
  }

  if (expiredPages + expiredPosts > 0) {
    diagnostics.push({
      id: "expired-published",
      severity: "error",
      category: "schedule",
      message: `${expiredPages + expiredPosts} محتوای منقضی هنوز منتشر است`,
      href: "/admin/website/qa",
      count: expiredPages + expiredPosts,
    });
  }

  if (localesActive < 1) {
    diagnostics.push({
      id: "no-locales",
      severity: "error",
      category: "i18n",
      message: "هیچ زبان فعالی در CMS تعریف نشده",
      href: "/admin/website/locales",
    });
  }

  const openSeo = seoConsole.openIssues.filter((i) => !i.resolvedAt).length;
  if (openSeo > 0) {
    diagnostics.push({
      id: "seo-issues",
      severity: "warn",
      category: "seo",
      message: `${openSeo} مورد باز در کنسول سئو`,
      href: "/admin/website/seo-console",
      count: openSeo,
    });
  }

  const notFoundPaths = seoConsole.notFound.length;
  if (notFoundPaths > 0) {
    diagnostics.push({
      id: "not-found",
      severity: "info",
      category: "seo",
      message: `${notFoundPaths} مسیر ۴۰۴ ثبت‌شده`,
      href: "/admin/website/seo-console",
      count: notFoundPaths,
    });
  }

  return {
    generatedAt: now.toISOString(),
    diagnostics,
    counts: {
      pagesDraft,
      pagesInReview,
      pagesApproved,
      pagesScheduled,
      pagesPublished,
      postsDraft,
      postsInReview,
      postsScheduled,
      postsPublished,
      mediaMissingAlt,
      mediaTotal,
      formsActive,
      localesActive,
      memberships,
      openSeoIssues: openSeo,
      notFoundPaths,
      scheduledDue: scheduledDuePages + scheduledDuePosts,
      expiredPublished: expiredPages + expiredPosts,
    },
    scheduleDryRun: {
      duePages: scheduledDuePages,
      duePosts: scheduledDuePosts,
      expiredPages,
      expiredPosts,
    },
  };
}

export async function runWebsiteQaSchedule(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  await assertWebsiteCapability(actor, "PUBLISH");
  return processWebsiteSchedule(actor);
}
