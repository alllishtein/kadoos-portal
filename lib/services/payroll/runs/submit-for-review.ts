import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "../errors";
import { assertSubmitPayrollForReview } from "../permissions";
import { payrollRunDetailInclude } from "./repository";
import { appendPayrollRunEvent } from "./events";
import {
  assertPayrollRunTransition,
  canSubmitForReview,
} from "./transitions";

/** GENERATED → IN_REVIEW. HR_MANAGER + SUPER_ADMIN. */
export async function submitForReview(actor: Actor, runId: string) {
  await assertSubmitPayrollForReview(actor);

  await prisma.$transaction(async (tx) => {
    const run = await tx.payrollRun.findUnique({
      where: { id: runId },
      select: { id: true, status: true },
    });
    if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

    if (!canSubmitForReview(actor.role, run.status)) {
      throw new PayrollServiceError("Forbidden for this status", "FORBIDDEN");
    }
    assertPayrollRunTransition(run.status, "IN_REVIEW");

    const now = new Date();
    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: "GENERATED" },
      data: {
        status: "IN_REVIEW",
        submittedAt: now,
        rejectionReason: null,
        updatedAt: now,
      },
    });
    if (locked.count !== 1) {
      throw new PayrollServiceError(
        "Run is not GENERATED or concurrent update",
        "CONFLICT",
      );
    }

    await appendPayrollRunEvent(tx, {
        runId,
        actorId: actor.id,
        type: "SUBMITTED_FOR_REVIEW",
        meta: { from: "GENERATED", to: "IN_REVIEW" },
      });
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}
