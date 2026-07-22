import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { siteVisitStatusSchema } from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import {
  assertInspectorCanAccessProject,
  assertSiteVisitAccess,
} from "../permissions";
import {
  assertSiteVisitTransition,
} from "../transitions";
import { appendSiteVisitEvent } from "./events";
import {
  findSiteVisitById,
  findSiteVisitForMutation,
  updateSiteVisitRecord,
} from "./repository";
import { notifySiteVisitStatusChanged } from "../notify";

export { assertSiteVisitTransition, isSiteVisitTerminal } from "../transitions";

export async function transitionSiteVisitStatus(
  actor: Actor,
  siteVisitId: string,
  raw: unknown,
) {
  await assertSiteVisitAccess(actor);
  const parsed = siteVisitStatusSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid status", "VALIDATION");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const existing = await findSiteVisitForMutation(tx, siteVisitId);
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

    return {
      visit: await findSiteVisitById(tx, siteVisitId),
      from,
      to,
    };
  });

  if (outcome.visit) {
    notifySiteVisitStatusChanged(outcome.visit, outcome.from, outcome.to, actor);
  }
  return outcome.visit;
}
