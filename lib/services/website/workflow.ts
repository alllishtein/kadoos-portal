/**
 * Draft → Review → Approved → Scheduled/Published → Archive workflow.
 * Shared by pages and posts — no Prisma here (except schedule helpers elsewhere).
 */

import type { WebsitePublishStatus } from "@prisma/client";

import { WebsiteServiceError } from "./errors";
import type { WebsiteCapability } from "./permissions";

export function resolvePublishDates(input: {
  status: WebsitePublishStatus;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  expiresAt?: Date | null;
}): {
  publishedAt: Date | null;
  scheduledAt: Date | null;
  expiresAt: Date | null;
} {
  const expiresAt = input.expiresAt ?? null;

  if (input.status === "PUBLISHED") {
    return {
      publishedAt: input.publishedAt ?? new Date(),
      scheduledAt: null,
      expiresAt,
    };
  }
  if (input.status === "SCHEDULED") {
    if (!input.scheduledAt) {
      throw new WebsiteServiceError(
        "scheduledAt required for SCHEDULED content",
        "VALIDATION",
      );
    }
    return {
      publishedAt: null,
      scheduledAt: input.scheduledAt,
      expiresAt,
    };
  }
  if (input.status === "ARCHIVED") {
    return {
      publishedAt: input.publishedAt ?? null,
      scheduledAt: null,
      expiresAt,
    };
  }
  // DRAFT / IN_REVIEW / APPROVED
  return {
    publishedAt: null,
    scheduledAt: input.status === "APPROVED" ? (input.scheduledAt ?? null) : null,
    expiresAt,
  };
}

export function isPublishTransition(
  previous: WebsitePublishStatus,
  next: WebsitePublishStatus,
): boolean {
  return previous !== "PUBLISHED" && next === "PUBLISHED";
}

/** Allowed editorial transitions (Sprint 14). */
const ALLOWED: Record<WebsitePublishStatus, WebsitePublishStatus[]> = {
  DRAFT: ["DRAFT", "IN_REVIEW", "ARCHIVED"],
  IN_REVIEW: ["DRAFT", "IN_REVIEW", "APPROVED", "ARCHIVED"],
  APPROVED: ["DRAFT", "APPROVED", "SCHEDULED", "PUBLISHED", "ARCHIVED"],
  SCHEDULED: ["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"],
  PUBLISHED: ["PUBLISHED", "ARCHIVED", "DRAFT"],
  ARCHIVED: ["ARCHIVED", "DRAFT"],
};

const TRANSITION_CAPABILITY: Partial<
  Record<`${WebsitePublishStatus}->${WebsitePublishStatus}`, WebsiteCapability>
> = {
  "DRAFT->IN_REVIEW": "SUBMIT_REVIEW",
  "IN_REVIEW->APPROVED": "APPROVE",
  "IN_REVIEW->DRAFT": "EDIT",
  "APPROVED->PUBLISHED": "PUBLISH",
  "APPROVED->SCHEDULED": "PUBLISH",
  "SCHEDULED->PUBLISHED": "PUBLISH",
  "PUBLISHED->ARCHIVED": "PUBLISH",
  "APPROVED->ARCHIVED": "PUBLISH",
  "SCHEDULED->ARCHIVED": "PUBLISH",
  "PUBLISHED->DRAFT": "PUBLISH",
};

export function assertTransitionAllowed(
  previous: WebsitePublishStatus,
  next: WebsitePublishStatus,
) {
  if (previous === next) return;
  const allowed = ALLOWED[previous] ?? [];
  if (!allowed.includes(next)) {
    throw new WebsiteServiceError(
      `Transition ${previous} → ${next} not allowed`,
      "INVALID_STATE",
    );
  }
}

export function capabilityForTransition(
  previous: WebsitePublishStatus,
  next: WebsitePublishStatus,
): WebsiteCapability | null {
  if (previous === next) return "EDIT";
  return (
    TRANSITION_CAPABILITY[`${previous}->${next}` as keyof typeof TRANSITION_CAPABILITY] ??
    "EDIT"
  );
}

export function isPubliclyVisible(
  status: WebsitePublishStatus,
  opts?: { now?: Date; expiresAt?: Date | null },
): boolean {
  if (status !== "PUBLISHED") return false;
  const now = opts?.now ?? new Date();
  if (opts?.expiresAt && opts.expiresAt.getTime() <= now.getTime()) {
    return false;
  }
  return true;
}
