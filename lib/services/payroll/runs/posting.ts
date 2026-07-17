import {
  ExpenseCategory,
  PaymentMethod,
  Prisma,
  TransactionSource,
  TransactionType,
} from "@prisma/client";

import { appendTransactionEvent } from "@/lib/services/financial/events";
import {
  createTransactionRecord,
  nextTransactionNumber,
} from "@/lib/services/financial/repository";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { PayrollServiceError } from "../errors";

type PayrollRunForPosting = {
  id: string;
  runNumber: string;
  netTotal: Prisma.Decimal | number | string;
  period: { year: number; month: number; label: string };
};

/**
 * Create the single aggregate expense ledger row for a payroll run.
 * Caller must already hold the run status lock (LOCKED → PAID).
 */
export async function createPayrollTransaction(
  db: DbClient,
  run: PayrollRunForPosting,
  actorId: string,
) {
  const amount = Number(run.netTotal);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new PayrollServiceError(
      "Payroll netTotal must be positive to pay",
      "VALIDATION",
    );
  }

  const month = String(run.period.month).padStart(2, "0");
  const description = `پرداخت حقوق ${run.period.year}/${month}`;

  let transactionNumber = await nextTransactionNumber(db);
  let row;
  try {
    row = await createTransactionRecord(db, {
      transactionNumber,
      type: TransactionType.EXPENSE,
      source: TransactionSource.PAYROLL,
      incomeCategory: null,
      expenseCategory: ExpenseCategory.STAFF_SALARY,
      amount,
      checkDueDate: null,
      paymentMethod: PaymentMethod.CASH,
      companyId: null,
      companyLabel: null,
      projectId: null,
      description,
      createdById: actorId,
      payrollRunId: run.id,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const target = error.meta?.target;
      const fields = Array.isArray(target)
        ? target.map(String)
        : typeof target === "string"
          ? [target]
          : [];
      if (fields.some((f) => f.includes("payrollRunId"))) {
        throw new PayrollServiceError(
          "Payroll run already has a ledger transaction",
          "CONFLICT",
        );
      }
      // Numbering race — retry once with a fresh number
      transactionNumber = await nextTransactionNumber(db);
      row = await createTransactionRecord(db, {
        transactionNumber,
        type: TransactionType.EXPENSE,
        source: TransactionSource.PAYROLL,
        incomeCategory: null,
        expenseCategory: ExpenseCategory.STAFF_SALARY,
        amount,
        checkDueDate: null,
        paymentMethod: PaymentMethod.CASH,
        companyId: null,
        companyLabel: null,
        projectId: null,
        description,
        createdById: actorId,
        payrollRunId: run.id,
      });
    } else {
      throw error;
    }
  }

  await appendTransactionEvent(db, {
    transactionId: row.id,
    actorId,
    type: "CREATED",
    meta: {
      source: TransactionSource.PAYROLL,
      transactionNumber: row.transactionNumber,
      type: row.type,
      amount: String(row.amount),
      payrollRunId: run.id,
      runNumber: run.runNumber,
    },
  });

  return row;
}

/**
 * Soft-void the linked PAYROLL ledger row (ADR-017).
 * Used only from payroll void path — not the public finance void API.
 */
export async function voidPayrollTransaction(
  db: DbClient,
  input: {
    payrollRunId: string;
    actorId: string;
  },
) {
  const existing = await db.transaction.findUnique({
    where: { payrollRunId: input.payrollRunId },
    select: {
      id: true,
      source: true,
      voidedAt: true,
      transactionNumber: true,
    },
  });
  if (!existing) {
    throw new PayrollServiceError(
      "Linked payroll transaction not found",
      "NOT_FOUND",
    );
  }
  if (existing.source !== TransactionSource.PAYROLL) {
    throw new PayrollServiceError(
      "Linked transaction is not a payroll posting",
      "CONFLICT",
    );
  }
  if (existing.voidedAt) {
    return existing;
  }

  const now = new Date();
  const updated = await db.transaction.updateMany({
    where: { id: existing.id, voidedAt: null },
    data: {
      voidedAt: now,
      voidedById: input.actorId,
      updatedAt: now,
    },
  });
  if (updated.count !== 1) {
    throw new PayrollServiceError(
      "Ledger transaction already voided or concurrent update",
      "CONFLICT",
    );
  }

  await appendTransactionEvent(db, {
    transactionId: existing.id,
    actorId: input.actorId,
    type: "VOIDED",
    meta: {
      transactionNumber: existing.transactionNumber,
      source: TransactionSource.PAYROLL,
      payrollRunId: input.payrollRunId,
    },
  });

  return {
    ...existing,
    voidedAt: now,
    voidedById: input.actorId,
  };
}
