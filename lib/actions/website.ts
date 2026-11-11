"use server";

import { revalidatePath } from "next/cache";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { bootstrapWebsiteCms, getWebsiteCmsDashboard } from "@/lib/services/website/bootstrap";
import { WebsiteServiceError } from "@/lib/services/website/errors";
import {
  softDeleteWebsiteFormSubmission,
  updateWebsiteFormSubmission,
} from "@/lib/services/website/forms/mutations";
import {
  softDeleteWebsiteNewsletterSubscriber,
  updateWebsiteNewsletterSubscriber,
} from "@/lib/services/website/newsletter";
import {
  registerWebsiteMedia,
  replaceWebsiteMedia,
  softDeleteWebsiteMedia,
  updateWebsiteMedia,
  uploadWebsiteMedia,
} from "@/lib/services/website/media/mutations";
import {
  softDeleteWebsitePage,
  upsertWebsitePage,
  upsertWebsiteSection,
} from "@/lib/services/website/pages/mutations";
import {
  createWebsitePost,
  publishWebsitePost,
  softDeleteWebsitePost,
  transitionWebsitePost,
  updateWebsitePost,
} from "@/lib/services/website/posts/mutations";
import {
  ensureWebsiteMenu,
  softDeleteWebsiteForm,
  softDeleteWebsiteMenuItem,
  softDeleteWebsiteRedirect,
  upsertWebsiteForm,
  upsertWebsiteMenuItem,
  upsertWebsiteRedirect,
  upsertWebsiteSeo,
  upsertWebsiteSetting,
} from "@/lib/services/website/settings/mutations";
import { restoreWebsiteRevision } from "@/lib/services/website/revisions/mutations";
import { listWebsiteRevisions } from "@/lib/services/website/revisions/queries";
import {
  createWebsiteLead,
  updateWebsiteLead,
} from "@/lib/services/website/leads";
import {
  softDeleteWebsiteCampaign,
  upsertWebsiteCampaign,
} from "@/lib/services/website/campaigns";
import {
  resolveWebsiteSeoIssue,
  runWebsiteSeoScan,
} from "@/lib/services/website/seo-console";
import { upsertWebsiteLocale } from "@/lib/services/website/i18n";
import {
  softDeleteWebsiteCmsMembership,
  upsertWebsiteCmsMembership,
} from "@/lib/services/website/memberships";
import { buildWebsiteForm } from "@/lib/services/website/forms/builder";
import { runWebsiteQaSchedule } from "@/lib/services/website/qa";
import {
  softDeleteWebsiteAnnouncement,
  upsertWebsiteAnnouncement,
} from "@/lib/services/website/announcements";
import { saveCertificatesCatalog } from "@/lib/services/website/certificates-admin";
import { websiteLog } from "@/lib/website/log";

type ActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string };

function mapError(error: unknown): ActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: "نشست معتبر نیست." };
  }
  if (error instanceof WebsiteServiceError) {
    const messages: Record<string, string> = {
      FORBIDDEN: "دسترسی مجاز نیست.",
      NOT_FOUND: "مورد یافت نشد.",
      VALIDATION: "ورودی نامعتبر است.",
      CONFLICT: "تداخل داده (مثلاً اسلاگ تکراری).",
      INVALID_STATE: "وضعیت نامعتبر است.",
      RATE_LIMITED: "تعداد درخواست بیش از حد مجاز است.",
    };
    if (error.message === "Reserved slug") {
      return {
        ok: false,
        code: error.code,
        message: "این اسلاگ رزرو سیستم است — اسلاگ دیگری انتخاب کنید.",
      };
    }
    return {
      ok: false,
      code: error.code,
      message: messages[error.code] ?? error.message,
    };
  }
  console.error("[website-action]", error);
  websiteLog("error", "action.failed", {
    message: error instanceof Error ? error.message : "unknown",
  });
  return { ok: false, code: "INTERNAL", message: "خطای داخلی رخ داد." };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role };
}

function revalidateContentPaths() {
  revalidatePath("/admin/website");
  revalidatePath("/admin/website/blog");
  revalidatePath("/admin/website/news");
  revalidatePath("/blog");
  revalidatePath("/news");
}

export async function bootstrapWebsiteCmsAction(): Promise<ActionResult> {
  try {
    const data = await bootstrapWebsiteCms(await actor());
    revalidateContentPaths();
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function getWebsiteCmsDashboardAction(): Promise<ActionResult> {
  try {
    const data = await getWebsiteCmsDashboard(await actor());
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function createWebsitePostAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await createWebsitePost(await actor(), raw);
    revalidateContentPaths();
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateWebsitePostAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await updateWebsitePost(await actor(), raw);
    revalidateContentPaths();
    if (data.slug) {
      revalidatePath(`/blog/${data.slug}`);
      revalidatePath(`/news/${data.slug}`);
    }
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function publishWebsitePostAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await publishWebsitePost(await actor(), id);
    revalidateContentPaths();
    if (data.slug) {
      revalidatePath(`/blog/${data.slug}`);
      revalidatePath(`/news/${data.slug}`);
    }
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function transitionWebsitePostAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await transitionWebsitePost(await actor(), raw);
    revalidateContentPaths();
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsitePostAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsitePost(await actor(), id);
    revalidateContentPaths();
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsitePageAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsitePage(await actor(), raw);
    revalidatePath("/admin/website/pages");
    if (
      data &&
      typeof data === "object" &&
      "slug" in data &&
      typeof (data as { slug?: unknown }).slug === "string"
    ) {
      const slug = (data as { slug: string }).slug;
      const pageKind =
        "pageKind" in data
          ? String((data as { pageKind?: string }).pageKind ?? "SYSTEM")
          : "SYSTEM";
      revalidatePath(pageKind === "LANDING" ? `/lp/${slug}` : `/${slug}`);
    }
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsitePageAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsitePage(await actor(), id);
    revalidatePath("/admin/website/pages");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteSectionAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteSection(await actor(), raw);
    revalidatePath("/admin/website/pages");
    if (
      data &&
      typeof data === "object" &&
      "pageId" in data &&
      typeof (data as { pageId?: unknown }).pageId === "string"
    ) {
      const page = await prisma.websitePage.findUnique({
        where: { id: (data as { pageId: string }).pageId },
        select: { slug: true, pageKind: true },
      });
      if (page) {
        revalidatePath(
          page.pageKind === "LANDING" ? `/lp/${page.slug}` : `/${page.slug}`,
        );
      }
    }
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function saveCertificatesCatalogAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await saveCertificatesCatalog(await actor(), raw);
    revalidatePath("/admin/website/certificates");
    revalidatePath("/certificates");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function registerWebsiteMediaAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await registerWebsiteMedia(await actor(), raw);
    revalidatePath("/admin/website/media");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function uploadWebsiteMediaAction(
  formData: FormData,
): Promise<ActionResult> {
  try {
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, code: "VALIDATION", message: "فایل نامعتبر است." };
    }
    if (file.size > 15 * 1024 * 1024) {
      return {
        ok: false,
        code: "VALIDATION",
        message: "حداکثر حجم فایل ۱۵ مگابایت است.",
      };
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const data = await uploadWebsiteMedia(await actor(), {
      filename: file.name,
      mimeType: file.type || "application/octet-stream",
      bytes,
      folder: String(formData.get("folder") ?? "/") || "/",
      altText: String(formData.get("altText") ?? "").trim() || null,
      caption: String(formData.get("caption") ?? "").trim() || null,
    });
    revalidatePath("/admin/website/media");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteMediaAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteMedia(await actor(), id);
    revalidatePath("/admin/website/media");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteSettingAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteSetting(await actor(), raw);
    revalidatePath("/admin/website/settings");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteSeoAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteSeo(await actor(), raw);
    revalidatePath("/admin/website/seo");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function ensureWebsiteMenuAction(
  location:
    | "HEADER"
    | "FOOTER"
    | "FOOTER_COMPANY"
    | "FOOTER_CONTENT"
    | "FOOTER_CONNECT",
  title: string,
): Promise<ActionResult> {
  try {
    const data = await ensureWebsiteMenu(await actor(), location, title);
    revalidatePath("/admin/website/menus");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteMenuItemAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteMenuItem(await actor(), raw);
    revalidatePath("/admin/website/menus");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteMenuItemAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteMenuItem(await actor(), id);
    revalidatePath("/admin/website/menus");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteRedirectAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteRedirect(await actor(), raw);
    revalidatePath("/admin/website/redirects");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteRedirectAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteRedirect(await actor(), id);
    revalidatePath("/admin/website/redirects");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteFormAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteForm(await actor(), raw);
    revalidatePath("/admin/website/forms");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteFormAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteForm(await actor(), id);
    revalidatePath("/admin/website/forms");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateWebsiteFormSubmissionAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await updateWebsiteFormSubmission(await actor(), raw);
    revalidatePath("/admin/website/forms");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteFormSubmissionAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteFormSubmission(await actor(), id);
    revalidatePath("/admin/website/forms");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateWebsiteNewsletterSubscriberAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await updateWebsiteNewsletterSubscriber(await actor(), raw);
    revalidatePath("/admin/website/newsletter");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteNewsletterSubscriberAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteNewsletterSubscriber(await actor(), id);
    revalidatePath("/admin/website/newsletter");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function listWebsiteRevisionsAction(
  input: { postId?: string; pageId?: string; take?: number },
): Promise<ActionResult> {
  try {
    const data = await listWebsiteRevisions(await actor(), input);
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function restoreWebsiteRevisionAction(
  revisionId: string,
): Promise<ActionResult> {
  try {
    const data = await restoreWebsiteRevision(await actor(), revisionId);
    revalidateContentPaths();
    revalidatePath("/admin/website/pages");
    revalidatePath("/admin/website/blog");
    revalidatePath("/admin/website/news");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function createWebsiteLeadAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await createWebsiteLead(await actor(), raw);
    revalidatePath("/admin/website/leads");
    revalidatePath("/admin/website/analytics");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateWebsiteLeadAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await updateWebsiteLead(await actor(), raw);
    revalidatePath("/admin/website/leads");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteCampaignAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteCampaign(await actor(), raw);
    revalidatePath("/admin/website/campaigns");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteCampaignAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteCampaign(await actor(), id);
    revalidatePath("/admin/website/campaigns");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function runWebsiteSeoScanAction(): Promise<ActionResult> {
  try {
    const data = await runWebsiteSeoScan(await actor());
    revalidatePath("/admin/website/seo-console");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function resolveWebsiteSeoIssueAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await resolveWebsiteSeoIssue(await actor(), id);
    revalidatePath("/admin/website/seo-console");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

/* ── Sprint 14 — Enterprise experience ─────────────────────────────── */

export async function updateWebsiteMediaAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await updateWebsiteMedia(await actor(), raw);
    revalidatePath("/admin/website/media");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function replaceWebsiteMediaAction(
  formData: FormData,
): Promise<ActionResult> {
  try {
    const mediaId = String(formData.get("mediaId") ?? "");
    const file = formData.get("file");
    if (!mediaId || !(file instanceof File) || file.size === 0) {
      return { ok: false, code: "VALIDATION", message: "فایل نامعتبر است." };
    }
    if (file.size > 15 * 1024 * 1024) {
      return {
        ok: false,
        code: "VALIDATION",
        message: "حداکثر حجم فایل ۱۵ مگابایت است.",
      };
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const data = await replaceWebsiteMedia(await actor(), mediaId, {
      filename: file.name,
      mimeType: file.type || "application/octet-stream",
      bytes,
      note: String(formData.get("note") ?? "").trim() || "replace",
    });
    revalidatePath("/admin/website/media");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteLocaleAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteLocale(await actor(), raw);
    revalidatePath("/admin/website/locales");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteCmsMembershipAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteCmsMembership(await actor(), raw);
    revalidatePath("/admin/website/members");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteCmsMembershipAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteCmsMembership(await actor(), id);
    revalidatePath("/admin/website/members");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function buildWebsiteFormAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await buildWebsiteForm(await actor(), raw);
    revalidatePath("/admin/website/forms");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function runWebsiteQaScheduleAction(): Promise<ActionResult> {
  try {
    const data = await runWebsiteQaSchedule(await actor());
    revalidatePath("/admin/website/qa");
    revalidatePath("/admin/website/pages");
    revalidatePath("/admin/website/blog");
    revalidatePath("/admin/website/news");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertWebsiteAnnouncementAction(
  raw: unknown,
): Promise<ActionResult> {
  try {
    const data = await upsertWebsiteAnnouncement(await actor(), raw);
    revalidatePath("/admin/website/announcements");
    revalidatePath("/");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteWebsiteAnnouncementAction(
  id: string,
): Promise<ActionResult> {
  try {
    const data = await softDeleteWebsiteAnnouncement(await actor(), id);
    revalidatePath("/admin/website/announcements");
    revalidatePath("/");
    return { ok: true, data };
  } catch (error) {
    return mapError(error);
  }
}
