import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "../errors";
import { notifyPayrollApproved } from "../notify";
import { assertApprovePayroll } from "../permissions";
import { payrollRunDetailInclude } from "./repository";
import { appendPayrollRunEvent } from "./events";
import {
  assertPayrollRunTransition,
  canApprove,
} from "./transitions";

/** IN_REVIEW → APPROVED. FINANCE_MANAGER + SUPER_ADMIN. */
export async function approvePayrollRun(actor: Actor, runId: string) {
  await assertApprovePayroll(actor);

  await prisma.$transaction(async (tx) => {
    const run = await tx.payrollRun.findUnique({
      where: { id: runId },
      select: { id: true, status: true },
    });
    if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

    if (!canApprove(actor.role, run.status)) {
      throw new PayrollServiceError("Forbidden for this status", "FORBIDDEN");
    }
    assertPayrollRunTransition(run.status, "APPROVED");

    const now = new Date();
    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: "IN_REVIEW" },
      data: {
        status: "APPROVED",
        approvedAt: now,
        approvedById: actor.id,
        updatedAt: now,
      },
    });
    if (locked.count !== 1) {
      throw new PayrollServiceError(
        "Run is not IN_REVIEW or concurrent update",
        "CONFLICT",
      );
    }

    await appendPayrollRunEvent(tx, {
        runId,
        actorId: actor.id,
        type: "APPROVED",
        meta: { from: "IN_REVIEW", to: "APPROVED" },
      });
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  notifyPayrollApproved(row, actor);
  return row;
}
