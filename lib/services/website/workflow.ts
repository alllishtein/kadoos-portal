/**
 * Draft / schedule / publish / archive date resolution for Website CMS.
 * Shared by pages and posts — no Prisma here.
 */

import type { WebsitePublishStatus } from "@prisma/client";

import { WebsiteServiceError } from "./errors";

export function resolvePublishDates(input: {
  status: WebsitePublishStatus;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
}): { publishedAt: Date | null; scheduledAt: Date | null } {
  if (input.status === "PUBLISHED") {
    return {
      publishedAt: input.publishedAt ?? new Date(),
      scheduledAt: null,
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
    };
  }
  // DRAFT / ARCHIVED — clear schedule; keep publishedAt only if ARCHIVED historically published
  if (input.status === "ARCHIVED") {
    return {
      publishedAt: input.publishedAt ?? null,
      scheduledAt: null,
    };
  }
  return {
    publishedAt: null,
    scheduledAt: null,
  };
}

export function isPublishTransition(
  previous: WebsitePublishStatus,
  next: WebsitePublishStatus,
): boolean {
  return previous !== "PUBLISHED" && next === "PUBLISHED";
}

export function assertTransitionAllowed(
  previous: WebsitePublishStatus,
  next: WebsitePublishStatus,
) {
  // All transitions allowed for SUPER_ADMIN CMS; reserved for future review gate.
  void previous;
  void next;
}
