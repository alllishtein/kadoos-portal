/**
 * Public website security helpers — rate limit, honeypot, IP hashing.
 * Does not expose ERP internals.
 */

import { createHash } from "crypto";

import { prisma } from "@/lib/db/prisma";

import { WebsiteServiceError } from "./errors";

const FORM_MAX_PER_HOUR = 8;
const NEWSLETTER_MAX_PER_HOUR = 5;
const ANALYTICS_MAX_PER_MINUTE = 60;

function pepper(): string {
  return process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "website";
}

export function hashWebsiteClientIp(ip: string | null | undefined): string {
  const raw = (ip ?? "unknown").trim() || "unknown";
  return createHash("sha256").update(`${pepper()}:website:${raw}`).digest("hex");
}

export function assertHoneypotEmpty(value: unknown): void {
  if (typeof value === "string" && value.trim().length > 0) {
    throw new WebsiteServiceError("Rejected", "FORBIDDEN");
  }
  if (value != null && typeof value !== "string") {
    throw new WebsiteServiceError("Rejected", "FORBIDDEN");
  }
}

export async function assertFormRateLimit(ipHash: string): Promise<void> {
  const since = new Date(Date.now() - 60 * 60 * 1000);
  const count = await prisma.websiteFormSubmission.count({
    where: { ipHash, createdAt: { gte: since }, deletedAt: null },
  });
  if (count >= FORM_MAX_PER_HOUR) {
    throw new WebsiteServiceError("Too many requests", "RATE_LIMITED");
  }
}

export async function assertNewsletterRateLimit(ipHash: string): Promise<void> {
  const since = new Date(Date.now() - 60 * 60 * 1000);
  const count = await prisma.websiteAnalyticsEvent.count({
    where: {
      eventType: "newsletter_subscribe",
      ipHash,
      occurredAt: { gte: since },
    },
  });
  if (count >= NEWSLETTER_MAX_PER_HOUR) {
    throw new WebsiteServiceError("Too many requests", "RATE_LIMITED");
  }
}

export async function assertAnalyticsRateLimit(ipHash: string): Promise<void> {
  const since = new Date(Date.now() - 60 * 1000);
  const count = await prisma.websiteAnalyticsEvent.count({
    where: { ipHash, occurredAt: { gte: since } },
  });
  if (count >= ANALYTICS_MAX_PER_MINUTE) {
    throw new WebsiteServiceError("Too many requests", "RATE_LIMITED");
  }
}

export function getRequestClientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || null;
  }
  return request.headers.get("x-real-ip");
}
