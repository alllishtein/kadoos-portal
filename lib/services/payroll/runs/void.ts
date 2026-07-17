import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { payrollRunVoidSchema } from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { assertVoidPayroll } from "../permissions";
import { payrollRunDetailInclude } from "./repository";
import {
  assertPayrollRunTransition,
  canVoid,
} from "./transitions";

/**
 * LOCKED → VOIDED. FINANCE_MANAGER + SUPER_ADMIN.
 * No financial posting (P4).
 */
export async function voidPayrollRun(
  actor: Actor,
  runId: string,
  raw?: unknown,
) {
  assertVoidPayroll(actor);

  const parsed = payrollRunVoidSchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const voidReason = parsed.data.reason ?? null;

  await prisma.$transaction(async (tx) => {
    const run = await tx.payrollRun.findUnique({
      where: { id: runId },
      select: { id: true, status: true },
    });
    if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

    if (!canVoid(actor.role, run.status)) {
      throw new PayrollServiceError("Forbidden for this status", "FORBIDDEN");
    }
    assertPayrollRunTransition(run.status, "VOIDED");

    const now = new Date();
    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: "LOCKED" },
      data: {
        status: "VOIDED",
        voidedAt: now,
        voidedById: actor.id,
        voidReason,
        updatedAt: now,
      },
    });
    if (locked.count !== 1) {
      throw new PayrollServiceError(
        "Run is not LOCKED or concurrent update",
        "CONFLICT",
      );
    }

    await tx.payrollRunEvent.create({
      data: {
        runId,
        actorId: actor.id,
        type: "VOIDED",
        meta: {
          from: "LOCKED",
          to: "VOIDED",
          ...(voidReason ? { reason: voidReason } : {}),
        },
      },
    });
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}
