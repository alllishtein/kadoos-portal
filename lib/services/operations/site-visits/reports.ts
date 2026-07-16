import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { siteVisitReportSchema } from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import {
  assertInspectorCanAccessProject,
  assertSiteVisitAccess,
} from "../permissions";
import { appendSiteVisitEvent } from "./events";
import { findSiteVisitById, findSiteVisitForMutation } from "./repository";
import { isSiteVisitTerminal } from "../transitions";

export async function upsertSiteVisitReport(
  actor: Actor,
  siteVisitId: string,
  raw: unknown,
) {
  assertSiteVisitAccess(actor);
  const parsed = siteVisitReportSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid report", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const visit = await findSiteVisitForMutation(tx, siteVisitId);
    if (!visit) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    await assertInspectorCanAccessProject(actor, visit.projectId, tx);
    if (isSiteVisitTerminal(visit.status)) {
      throw new OperationsServiceError(
        "Terminal visit cannot be modified",
        "VALIDATION",
      );
    }

    const existing = visit.report;
    if (existing) {
      await tx.siteVisitReport.update({
        where: { id: existing.id },
        data: { notes: parsed.data.notes },
      });
      await appendSiteVisitEvent(tx, {
        siteVisitId,
        actorId: actor.id,
        type: "REPORT_UPDATED",
        meta: { reportId: existing.id },
      });
    } else {
      const report = await tx.siteVisitReport.create({
        data: {
          siteVisitId,
          notes: parsed.data.notes,
          createdById: actor.id,
        },
      });
      await appendSiteVisitEvent(tx, {
        siteVisitId,
        actorId: actor.id,
        type: "REPORT_ADDED",
        meta: { reportId: report.id },
      });
    }

    return findSiteVisitById(tx, siteVisitId);
  });
}
