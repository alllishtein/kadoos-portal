import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { findTransactionById } from "@/lib/services/financial/repository";
import { notifyTransactionVoided } from "@/lib/services/financial/notify";
import { payrollRunVoidSchema } from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { cleanupRunPayslipArtifacts } from "../pdf/cleanup";
import { assertVoidPayroll } from "../permissions";
import { voidPayrollTransaction } from "./posting";
import { appendPayrollRunEvent } from "./events";
import { payrollRunDetailInclude } from "./repository";
import {
  assertPayrollRunTransition,
  canVoid,
} from "./transitions";

/**
 * LOCKED → VOIDED (unpaid) or PAID → VOIDED (soft-voids linked ledger tx).
 * FINANCE_MANAGER + SUPER_ADMIN.
 */
export async function voidPayrollRun(
  actor: Actor,
  runId: string,
  raw?: unknown,
) {
  await assertVoidPayroll(actor);

  const parsed = payrollRunVoidSchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const voidReason = parsed.data.reason ?? null;

  let voidedLedgerId: string | null = null;
  let voidedFromPaid = false;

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

    const fromStatus = run.status;
    const now = new Date();
    voidedFromPaid = fromStatus === "PAID";

    if (fromStatus === "PAID") {
      const ledger = await voidPayrollTransaction(tx, {
        payrollRunId: runId,
        actorId: actor.id,
      });
      voidedLedgerId = ledger.id;
    }

    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: fromStatus },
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
        "Run status changed concurrently",
        "CONFLICT",
      );
    }

    await appendPayrollRunEvent(tx, {
      runId,
      actorId: actor.id,
      type: "VOIDED",
      meta: {
        from: fromStatus,
        to: "VOIDED",
        ...(voidReason ? { reason: voidReason } : {}),
        ...(voidedLedgerId ? { transactionId: voidedLedgerId } : {}),
      },
    });
  });

  if (voidedLedgerId) {
    const ledger = await findTransactionById(prisma, voidedLedgerId);
    if (ledger) notifyTransactionVoided(ledger, actor);
  }

  // Best-effort: never fail void if PDF cleanup errors.
  if (voidedFromPaid) {
    void cleanupRunPayslipArtifacts(runId)
      .then((result) => {
        if (result.failed > 0) {
          console.warn(
            `[payroll.void.payslip-cleanup] run ${runId}: ${result.failed}/${result.attempted} failed`,
          );
        }
      })
      .catch((error) => {
        console.warn(
          `[payroll.void.payslip-cleanup] run ${runId} cleanup error`,
          error,
        );
      });
  }

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}
