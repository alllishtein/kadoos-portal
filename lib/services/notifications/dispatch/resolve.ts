import { prisma } from "@/lib/db/prisma";
import { NOTIFICATION_CATALOG } from "@/lib/services/notifications/catalog";
import { renderTemplate } from "@/lib/services/notifications/render";
import { toAbsoluteUrl } from "@/lib/website/seo";

import type { ClaimedDelivery, ResolvedDelivery } from "./types";

type PayloadShape = {
  vars?: Record<string, string | number>;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildEmailHtml(text: string, href: string | null): string {
  const body = escapeHtml(text).replace(/\n/g, "<br />");
  const link = href
    ? `<p><a href="${escapeHtml(href)}">مشاهده در پورتال</a></p>`
    : "";
  return `<div dir="rtl" lang="fa" style="font-family:Tahoma,sans-serif">${body}${link}</div>`;
}

export type ResolveOutcome =
  | { ok: true; resolved: ResolvedDelivery }
  | { ok: false; code: string; message: string };

/** Load notification + user contact + rendered channel content. */
export async function resolveDelivery(
  claimed: ClaimedDelivery,
): Promise<ResolveOutcome> {
  const row = await prisma.notificationDelivery.findUnique({
    where: { id: claimed.id },
    select: {
      id: true,
      status: true,
      channel: true,
      attemptCount: true,
      maxAttempts: true,
      notification: {
        select: {
          eventKey: true,
          title: true,
          body: true,
          href: true,
          payload: true,
          recipient: {
            select: {
              id: true,
              isActive: true,
              mobile: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!row || row.status !== "SENDING") {
    return { ok: false, code: "NOT_SENDING", message: "Delivery not in SENDING" };
  }

  if (row.channel !== "SMS" && row.channel !== "EMAIL") {
    return { ok: false, code: "UNSUPPORTED_CHANNEL", message: "Unsupported channel" };
  }

  const notification = row.notification;
  const user = notification.recipient;

  if (!user.isActive) {
    return { ok: false, code: "USER_INACTIVE", message: "Recipient inactive" };
  }

  const payload = notification.payload as PayloadShape | null;
  const vars = payload?.vars ?? {};
  const catalog = NOTIFICATION_CATALOG[notification.eventKey];

  const template = await prisma.notificationTemplate.findFirst({
    where: {
      eventKey: notification.eventKey,
      channel: row.channel,
      locale: "fa",
      isActive: true,
    },
  });

  const channelDefaults = catalog.defaults[row.channel];
  const bodySource =
    template?.bodyTemplate ??
    channelDefaults?.bodyTemplate ??
    notification.body;
  const text = renderTemplate(bodySource, vars, {
    eventKey: notification.eventKey,
    field: "body",
  });

  if (row.channel === "SMS") {
    if (!user.mobile?.trim()) {
      return { ok: false, code: "NO_DESTINATION", message: "No mobile on user" };
    }
    return {
      ok: true,
      resolved: {
        deliveryId: row.id,
        channel: "SMS",
        providerName: "",
        destination: user.mobile.trim(),
        text,
        attemptCount: row.attemptCount,
        maxAttempts: row.maxAttempts,
      },
    };
  }

  if (!user.email?.trim()) {
    return { ok: false, code: "NO_DESTINATION", message: "No email on user" };
  }

  const subjectSource =
    template?.subject ??
    channelDefaults?.subject ??
    template?.titleTemplate ??
    channelDefaults?.titleTemplate ??
    notification.title;
  const subject = renderTemplate(subjectSource, vars, {
    eventKey: notification.eventKey,
    field: "subject",
  });

  const absoluteHref = notification.href
    ? toAbsoluteUrl(notification.href)
    : null;

  return {
    ok: true,
    resolved: {
      deliveryId: row.id,
      channel: "EMAIL",
      providerName: "",
      destination: user.email.trim(),
      subject,
      text,
      html: buildEmailHtml(text, absoluteHref),
      attemptCount: row.attemptCount,
      maxAttempts: row.maxAttempts,
    },
  };
}
