import type { SiteVisitStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { siteVisitStatusSchema } from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import {
  assertInspectorCanAccessProject,
  assertSiteVisitAccess,
} from "../permissions";
import { appendSiteVisitEvent } from "./events";
import { findSiteVisitById, updateSiteVisitRecord } from "./repository";

const ALLOWED: Record<SiteVisitStatus, SiteVisitStatus[]> = {
  SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["REPORTED", "CANCELLED"],
  REPORTED: ["CLOSED", "CANCELLED"],
  CLOSED: [],
  CANCELLED: [],
};

export function assertSiteVisitTransition(
  from: SiteVisitStatus,
  to: SiteVisitStatus,
) {
  if (from === to) {
    throw new OperationsServiceError("Status unchanged", "VALIDATION");
  }
  if (!ALLOWED[from].includes(to)) {
    throw new OperationsServiceError(
      `Invalid transition ${from} → ${to}`,
      "VALIDATION",
    );
  }
}

export function isSiteVisitTerminal(status: SiteVisitStatus): boolean {
  return status === "CLOSED" || status === "CANCELLED";
}

export async function transitionSiteVisitStatus(
  actor: Actor,
  siteVisitId: string,
  raw: unknown,
) {
  assertSiteVisitAccess(actor);
  const parsed = siteVisitStatusSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid status", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const existing = await findSiteVisitById(tx, siteVisitId);
    if (!existing) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    await assertInspectorCanAccessProject(actor, existing.projectId, tx);

    const from = existing.status;
    const to = parsed.data.status;
    assertSiteVisitTransition(from, to);

    if (to === "REPORTED" && !existing.report) {
      throw new OperationsServiceError(
        "Report required before REPORTED status",
        "VALIDATION",
      );
    }

    const patch: {
      status: typeof to;
      visitedAt?: Date;
    } = { status: to };

    if (
      (to === "IN_PROGRESS" || to === "REPORTED") &&
      !existing.visitedAt
    ) {
      patch.visitedAt = new Date();
    }

    await updateSiteVisitRecord(tx, siteVisitId, patch);

    await appendSiteVisitEvent(tx, {
      siteVisitId,
      actorId: actor.id,
      type: "STATUS_CHANGED",
      meta: { from, to },
    });

    if (to === "CLOSED") {
      await appendSiteVisitEvent(tx, {
        siteVisitId,
        actorId: actor.id,
        type: "CLOSED",
        meta: { from },
      });
    }
    if (to === "CANCELLED") {
      await appendSiteVisitEvent(tx, {
        siteVisitId,
        actorId: actor.id,
        type: "CANCELLED",
        meta: { from },
      });
    }

    return findSiteVisitById(tx, siteVisitId);
  });
}
