import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "../errors";
import { assertLockPayroll } from "../permissions";
import { payrollRunDetailInclude } from "./repository";
import { appendPayrollRunEvent } from "./events";
import {
  assertPayrollRunTransition,
  canLock,
} from "./transitions";

/** APPROVED → LOCKED. FINANCE_MANAGER + SUPER_ADMIN. */
export async function lockPayrollRun(actor: Actor, runId: string) {
  await assertLockPayroll(actor);

  await prisma.$transaction(async (tx) => {
    const run = await tx.payrollRun.findUnique({
      where: { id: runId },
      select: { id: true, status: true },
    });
    if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

    if (!canLock(actor.role, run.status)) {
      throw new PayrollServiceError("Forbidden for this status", "FORBIDDEN");
    }
    assertPayrollRunTransition(run.status, "LOCKED");

    const now = new Date();
    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: "APPROVED" },
      data: {
        status: "LOCKED",
        lockedAt: now,
        lockedById: actor.id,
        updatedAt: now,
      },
    });
    if (locked.count !== 1) {
      throw new PayrollServiceError(
        "Run is not APPROVED or concurrent update",
        "CONFLICT",
      );
    }

    await appendPayrollRunEvent(tx, {
        runId,
        actorId: actor.id,
        type: "LOCKED",
        meta: { from: "APPROVED", to: "LOCKED" },
      });
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}
