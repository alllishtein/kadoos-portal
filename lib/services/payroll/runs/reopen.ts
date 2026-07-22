import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "../errors";
import { assertReopenPayroll } from "../permissions";
import { payrollRunDetailInclude } from "./repository";
import { appendPayrollRunEvent } from "./events";
import {
  assertPayrollRunTransition,
  canReopen,
} from "./transitions";

/**
 * LOCKED → APPROVED. SUPER_ADMIN only.
 * PAID / VOIDED reopen is forbidden (CONFLICT).
 */
export async function reopenPayrollRun(actor: Actor, runId: string) {
  await assertReopenPayroll(actor);

  await prisma.$transaction(async (tx) => {
    const run = await tx.payrollRun.findUnique({
      where: { id: runId },
      select: { id: true, status: true },
    });
    if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

    if (run.status === "PAID" || run.status === "VOIDED") {
      throw new PayrollServiceError(
        "Cannot reopen a paid or voided payroll run",
        "CONFLICT",
      );
    }

    if (!canReopen(actor.role, run.status)) {
      throw new PayrollServiceError("Forbidden for this status", "FORBIDDEN");
    }
    assertPayrollRunTransition(run.status, "APPROVED");

    const now = new Date();
    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: "LOCKED" },
      data: {
        status: "APPROVED",
        lockedAt: null,
        lockedById: null,
        updatedAt: now,
      },
    });
    if (locked.count !== 1) {
      throw new PayrollServiceError(
        "Run is not LOCKED or concurrent update",
        "CONFLICT",
      );
    }

    await appendPayrollRunEvent(tx, {
        runId,
        actorId: actor.id,
        type: "REOPENED",
        meta: { from: "LOCKED", to: "APPROVED" },
      });
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}
