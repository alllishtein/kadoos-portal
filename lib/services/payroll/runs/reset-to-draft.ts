import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "../errors";
import { assertGeneratePayroll } from "../permissions";
import {
  clearedRunTotalsData,
  payrollRunDetailInclude,
} from "./repository";
import { assertCanResetToDraft } from "./status";
import { appendPayrollRunEvent } from "./events";

export async function resetPayrollRunToDraft(actor: Actor, runId: string) {
  await assertGeneratePayroll(actor);

  await prisma.$transaction(async (tx) => {
    const run = await tx.payrollRun.findUnique({
      where: { id: runId },
      select: { id: true, status: true },
    });
    if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");
    assertCanResetToDraft(run.status);

    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: "GENERATED" },
      data: {
        status: "DRAFT",
        ...clearedRunTotalsData(),
        updatedAt: new Date(),
      },
    });
    if (locked.count !== 1) {
      throw new PayrollServiceError(
        "Run is not GENERATED or concurrent update",
        "CONFLICT",
      );
    }

    await tx.payrollLine.deleteMany({ where: { runId } });

    await appendPayrollRunEvent(tx, {
        runId,
        actorId: actor.id,
        type: "REGENERATED",
        meta: { action: "RESET_TO_DRAFT" },
      });
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}
