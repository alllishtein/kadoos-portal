import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "../errors";
import { notifyPayrollPaid } from "../notify";
import { notifyPayrollPayslipReady } from "../notify-payslip";
import { assertPayPayrollRun } from "../permissions";
import { createPayrollTransaction } from "./posting";
import { payrollRunDetailInclude } from "./repository";
import { appendPayrollRunEvent } from "./events";
import {
  assertPayrollRunTransition,
  canPay,
} from "./transitions";

/**
 * LOCKED → PAID. FINANCE_MANAGER + SUPER_ADMIN.
 * Creates one aggregate STAFF_SALARY / PAYROLL Transaction (idempotent fail on retry).
 */
export async function payPayrollRun(actor: Actor, runId: string) {
  await assertPayPayrollRun(actor);

  await prisma.$transaction(async (tx) => {
    const run = await tx.payrollRun.findUnique({
      where: { id: runId },
      select: {
        id: true,
        runNumber: true,
        status: true,
        netTotal: true,
        period: { select: { year: true, month: true, label: true } },
      },
    });
    if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

    if (!canPay(actor.role, run.status)) {
      throw new PayrollServiceError("Forbidden for this status", "FORBIDDEN");
    }
    assertPayrollRunTransition(run.status, "PAID");

    const now = new Date();
    const locked = await tx.payrollRun.updateMany({
      where: { id: runId, status: "LOCKED" },
      data: {
        status: "PAID",
        paidAt: now,
        paidById: actor.id,
        updatedAt: now,
      },
    });
    if (locked.count !== 1) {
      throw new PayrollServiceError(
        "Run is not LOCKED or concurrent update",
        "CONFLICT",
      );
    }

    const ledger = await createPayrollTransaction(tx, run, actor.id);

    await appendPayrollRunEvent(tx, {
        runId,
        actorId: actor.id,
        type: "PAID",
        meta: {
          from: "LOCKED",
          to: "PAID",
          transactionId: ledger.id,
          transactionNumber: ledger.transactionNumber,
          amount: String(ledger.amount),
        },
      });
  });

  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: {
      ...payrollRunDetailInclude,
      ledgerTransaction: {
        select: {
          id: true,
          transactionNumber: true,
          amount: true,
          voidedAt: true,
        },
      },
    },
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");

  notifyPayrollPaid(row, actor);
  notifyPayrollPayslipReady(runId, actor);
  return row;
}
