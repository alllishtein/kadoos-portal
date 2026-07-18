/**
 * Newsletter subscription — double opt-in + unsubscribe (Sprint 13).
 */

import { randomBytes } from "node:crypto";

import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import { websiteLog } from "@/lib/website/log";

import { recordWebsiteAnalyticsEvent } from "./analytics";
import { createWebsiteLeadFromIntake } from "./leads";
import { WebsiteServiceError } from "./errors";
import { assertWebsiteCmsAccess } from "./permissions";
import {
  assertHoneypotEmpty,
  assertNewsletterRateLimit,
} from "./public-security";
import { notDeleted } from "./repository";

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().email().max(200),
  name: z.string().trim().max(120).optional().nullable(),
  locale: z.string().trim().min(2).max(10).default("fa"),
  source: z.string().trim().max(200).optional().nullable(),
  segment: z.string().trim().max(80).optional().nullable(),
  website_hp: z.string().optional(),
});

function newConfirmToken() {
  return randomBytes(24).toString("hex");
}

/**
 * Start double opt-in: subscriber inactive until confirm link visited.
 * Confirmation email is logged (console/ESP placeholder) — no notification redesign.
 */
export async function subscribeWebsiteNewsletter(
  raw: unknown,
  ipHash: string,
) {
  const parsed = newsletterSubscribeSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  assertHoneypotEmpty(parsed.data.website_hp);
  await assertNewsletterRateLimit(ipHash);

  const email = parsed.data.email.toLowerCase();
  const token = newConfirmToken();
  const existing = await prisma.websiteNewsletterSubscriber.findUnique({
    where: { email },
  });

  let subscriber;
  if (existing) {
    subscriber = await prisma.websiteNewsletterSubscriber.update({
      where: { id: existing.id },
      data: {
        deletedAt: null,
        isActive: existing.confirmedAt != null && !existing.unsubscribedAt,
        name: parsed.data.name ?? existing.name,
        source: parsed.data.source ?? existing.source,
        segment: parsed.data.segment ?? existing.segment,
        locale: parsed.data.locale,
        confirmToken: existing.confirmedAt ? existing.confirmToken : token,
        unsubscribedAt: null,
      },
    });
  } else {
    subscriber = await prisma.websiteNewsletterSubscriber.create({
      data: {
        email,
        name: parsed.data.name ?? null,
        locale: parsed.data.locale,
        source: parsed.data.source ?? null,
        segment: parsed.data.segment ?? null,
        isActive: false,
        confirmToken: token,
      },
    });
  }

  // Template placeholder — ESP wiring deferred; log for ops visibility.
  websiteLog("info", "newsletter.confirm_email_queued", {
    emailDomain: email.split("@")[1] ?? "unknown",
    tokenPresent: Boolean(subscriber.confirmToken),
    source: parsed.data.source ?? null,
  });

  try {
    await createWebsiteLeadFromIntake({
      source: "NEWSLETTER",
      email,
      name: parsed.data.name ?? null,
      metadata: {
        segment: parsed.data.segment ?? null,
        source: parsed.data.source ?? null,
        pendingConfirm: !subscriber.confirmedAt,
      },
      ipHash,
    });
  } catch {
    // ignore
  }

  await recordWebsiteAnalyticsEvent({
    eventType: "newsletter_subscribe",
    path: parsed.data.source ?? "/newsletter",
    label: parsed.data.segment ?? "default",
    metadata: { pendingConfirm: !subscriber.confirmedAt },
    ipHash,
  });

  return {
    id: subscriber.id,
    pendingConfirm: !subscriber.confirmedAt,
    confirmToken:
      process.env.NODE_ENV === "development" ? subscriber.confirmToken : undefined,
  };
}

export async function confirmWebsiteNewsletter(token: string) {
  const subscriber = await prisma.websiteNewsletterSubscriber.findFirst({
    where: { confirmToken: token, deletedAt: null },
  });
  if (!subscriber) {
    throw new WebsiteServiceError("Invalid token", "NOT_FOUND");
  }
  return prisma.websiteNewsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      confirmedAt: new Date(),
      isActive: true,
      unsubscribedAt: null,
      confirmToken: null,
    },
  });
}

export async function unsubscribeWebsiteNewsletter(input: {
  email?: string;
  token?: string;
}) {
  const subscriber = input.token
    ? await prisma.websiteNewsletterSubscriber.findFirst({
        where: { confirmToken: input.token, deletedAt: null },
      })
    : input.email
      ? await prisma.websiteNewsletterSubscriber.findUnique({
          where: { email: input.email.trim().toLowerCase() },
        })
      : null;

  if (!subscriber || subscriber.deletedAt) {
    throw new WebsiteServiceError("Subscriber not found", "NOT_FOUND");
  }

  return prisma.websiteNewsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      isActive: false,
      unsubscribedAt: new Date(),
      confirmToken: null,
    },
  });
}

export async function listWebsiteNewsletterSubscribers(
  actor: Actor,
  input?: {
    includeInactive?: boolean;
    page?: number;
    pageSize?: number;
    segment?: string;
  },
) {
  await assertWebsiteCmsAccess(actor);
  const page = Math.max(1, input?.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, input?.pageSize ?? 50));
  const resolvedWhere = {
    ...notDeleted,
    ...(input?.includeInactive ? {} : { isActive: true }),
    ...(input?.segment ? { segment: input.segment } : {}),
  };

  const [total, items] = await Promise.all([
    prisma.websiteNewsletterSubscriber.count({ where: resolvedWhere }),
    prisma.websiteNewsletterSubscriber.findMany({
      where: resolvedWhere,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { total, page, pageSize, items };
}

export async function updateWebsiteNewsletterSubscriber(
  actor: Actor,
  raw: unknown,
) {
  await assertWebsiteCmsAccess(actor);
  const schema = z.object({
    id: z.string().cuid(),
    isActive: z.boolean().optional(),
    segment: z.string().trim().max(80).optional().nullable(),
    name: z.string().trim().max(120).optional().nullable(),
  });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  return prisma.$transaction(async (tx) => {
    const updated = await tx.websiteNewsletterSubscriber.update({
      where: { id: data.id },
      data: {
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.segment !== undefined ? { segment: data.segment } : {}),
        ...(data.name !== undefined ? { name: data.name } : {}),
      },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "NEWSLETTER_UPDATED",
      entityType: "WebsiteSetting",
      entityId: updated.id,
      actorId: actor.id,
    });
    return updated;
  });
}

export async function softDeleteWebsiteNewsletterSubscriber(
  actor: Actor,
  id: string,
) {
  await assertWebsiteCmsAccess(actor);
  return prisma.$transaction(async (tx) => {
    const updated = await tx.websiteNewsletterSubscriber.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "NEWSLETTER_DELETED",
      entityType: "WebsiteSetting",
      entityId: id,
      actorId: actor.id,
    });
    return updated;
  });
}

/** Simple email template placeholders for future ESP (no send pipeline). */
export const NEWSLETTER_EMAIL_TEMPLATES = [
  {
    id: "confirm",
    title: "تأیید عضویت",
    subject: "تأیید عضویت در خبرنامه کادوس",
    body: "برای تأیید عضویت روی لینک زیر کلیک کنید: {{confirmUrl}}",
  },
  {
    id: "welcome",
    title: "خوش‌آمد",
    subject: "به خبرنامه کادوس خوش آمدید",
    body: "عضویت شما تأیید شد. برای لغو: {{unsubscribeUrl}}",
  },
] as const;
