import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "../errors";
import { notifyPayrollGenerated } from "../notify";
import { assertGeneratePayroll } from "../permissions";
import { generatePayrollRunInTransaction } from "./generate";
import { payrollRunDetailInclude } from "./repository";
import { assertCanRegenerate } from "./status";

/** Rebuild lines from DRAFT only (call resetToDraft first if GENERATED). */
export async function regeneratePayrollRun(actor: Actor, runId: string) {
  await assertGeneratePayroll(actor);

  const existing = await prisma.payrollRun.findUnique({
    where: { id: runId },
    select: { id: true, status: true },
  });
  if (!existing) throw new PayrollServiceError("Not found", "NOT_FOUND");
  assertCanRegenerate(existing.status);

  await prisma.$transaction(async (tx) => {
    await generatePayrollRunInTransaction(tx, runId, actor.id);
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  notifyPayrollGenerated(row, actor);
  return row;
}
