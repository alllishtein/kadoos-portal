import {
  PaymentMethod,
  TransactionSource,
  TransactionType,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { appendTransactionEvent } from "./events";
import { FinancialServiceError } from "./errors";
import { assertFinanceAccess } from "./permissions";
import {
  createTransactionRecord,
  findTransactionById,
  nextTransactionNumber,
  updateTransactionRecord,
} from "./repository";
import { notifyTransactionVoided } from "./notify";
import {
  createTransactionSchema,
  updateTransactionSchema,
} from "@/lib/validations/finance";

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || value === "") return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new FinancialServiceError("Invalid date", "VALIDATION");
  }
  return d;
}

function assertPaymentRules(
  paymentMethod: PaymentMethod,
  checkDueDate: Date | null,
) {
  if (paymentMethod === PaymentMethod.CHECK && !checkDueDate) {
    throw new FinancialServiceError("Check due date required", "VALIDATION");
  }
  if (paymentMethod === PaymentMethod.CASH && checkDueDate) {
    throw new FinancialServiceError(
      "Cash transactions cannot have check due date",
      "VALIDATION",
    );
  }
}

function assertCategoryRules(
  type: TransactionType,
  incomeCategory: string | null | undefined,
  expenseCategory: string | null | undefined,
) {
  if (type === TransactionType.INCOME) {
    if (!incomeCategory) {
      throw new FinancialServiceError("Income category required", "VALIDATION");
    }
    if (expenseCategory) {
      throw new FinancialServiceError(
        "Expense category not allowed",
        "VALIDATION",
      );
    }
  }
  if (type === TransactionType.EXPENSE) {
    if (!expenseCategory) {
      throw new FinancialServiceError("Expense category required", "VALIDATION");
    }
    if (incomeCategory) {
      throw new FinancialServiceError(
        "Income category not allowed",
        "VALIDATION",
      );
    }
  }
}

function assertNotVoided(voidedAt: Date | null) {
  if (voidedAt) {
    throw new FinancialServiceError("Transaction is voided", "VOIDED");
  }
}

/** Payroll-posted ledger rows are mutated only via payroll pay/void services. */
function assertNotPayrollSourced(source: TransactionSource) {
  if (source === TransactionSource.PAYROLL) {
    throw new FinancialServiceError(
      "Payroll transactions cannot be modified via finance API",
      "FORBIDDEN",
    );
  }
}

export async function createTransaction(actor: Actor, raw: unknown) {
  await assertFinanceAccess(actor);
  const parsed = createTransactionSchema.safeParse(raw);
  if (!parsed.success) {
    throw new FinancialServiceError("Invalid transaction", "VALIDATION");
  }
  const input = parsed.data;
  const checkDueDate = parseOptionalDate(input.checkDueDate ?? null);
  assertPaymentRules(input.paymentMethod, checkDueDate);
  assertCategoryRules(
    input.type,
    input.incomeCategory ?? null,
    input.expenseCategory ?? null,
  );

  return prisma.$transaction(async (tx) => {
    const transactionNumber = await nextTransactionNumber(tx);
    const row = await createTransactionRecord(tx, {
      transactionNumber,
      type: input.type,
      source: TransactionSource.MANUAL,
      incomeCategory:
        input.type === TransactionType.INCOME
          ? (input.incomeCategory ?? null)
          : null,
      expenseCategory:
        input.type === TransactionType.EXPENSE
          ? (input.expenseCategory ?? null)
          : null,
      amount: input.amount,
      checkDueDate,
      paymentMethod: input.paymentMethod,
      companyId: input.companyId ?? null,
      companyLabel: input.companyLabel ?? null,
      projectId: input.projectId ?? null,
      description: input.description ?? null,
      createdById: actor.id,
    });

    await appendTransactionEvent(tx, {
      transactionId: row.id,
      actorId: actor.id,
      type: "CREATED",
      meta: {
        source: row.source,
        transactionNumber: row.transactionNumber,
        type: row.type,
        amount: String(row.amount),
      },
    });

    return findTransactionById(tx, row.id);
  });
}

export async function getTransaction(actor: Actor, id: string) {
  await assertFinanceAccess(actor);
  const row = await findTransactionById(prisma, id);
  if (!row) {
    throw new FinancialServiceError("Not found", "NOT_FOUND");
  }
  return row;
}

export async function updateTransaction(
  actor: Actor,
  id: string,
  raw: unknown,
) {
  await assertFinanceAccess(actor);
  const parsed = updateTransactionSchema.safeParse(raw);
  if (!parsed.success) {
    throw new FinancialServiceError("Invalid update", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const existing = await findTransactionById(tx, id);
    if (!existing) {
      throw new FinancialServiceError("Not found", "NOT_FOUND");
    }
    assertNotVoided(existing.voidedAt);
    assertNotPayrollSourced(existing.source);

    const nextType = parsed.data.type ?? existing.type;
    const nextIncome =
      parsed.data.incomeCategory !== undefined
        ? parsed.data.incomeCategory
        : existing.incomeCategory;
    const nextExpense =
      parsed.data.expenseCategory !== undefined
        ? parsed.data.expenseCategory
        : existing.expenseCategory;
    const nextMethod = parsed.data.paymentMethod ?? existing.paymentMethod;
    let nextDue = existing.checkDueDate;
    if (parsed.data.checkDueDate !== undefined) {
      nextDue = parseOptionalDate(parsed.data.checkDueDate);
    }
    if (nextMethod === PaymentMethod.CASH) {
      nextDue = null;
    }

    assertCategoryRules(nextType, nextIncome, nextExpense);
    assertPaymentRules(nextMethod, nextDue);

    const changes: Record<string, unknown> = {};
    const data: Parameters<typeof updateTransactionRecord>[2] = {
      type: nextType,
      incomeCategory:
        nextType === TransactionType.INCOME ? nextIncome : null,
      expenseCategory:
        nextType === TransactionType.EXPENSE ? nextExpense : null,
      paymentMethod: nextMethod,
      checkDueDate: nextDue,
    };

    if (parsed.data.amount !== undefined) {
      data.amount = parsed.data.amount;
      changes.amount = { from: String(existing.amount), to: parsed.data.amount };
    }
    if (parsed.data.companyId !== undefined) {
      data.companyId = parsed.data.companyId;
      changes.companyId = {
        from: existing.companyId,
        to: parsed.data.companyId,
      };
    }
    if (parsed.data.companyLabel !== undefined) {
      data.companyLabel = parsed.data.companyLabel;
    }
    if (parsed.data.projectId !== undefined) {
      data.projectId = parsed.data.projectId;
      changes.projectId = {
        from: existing.projectId,
        to: parsed.data.projectId,
      };
    }
    if (parsed.data.description !== undefined) {
      data.description = parsed.data.description;
    }
    if (parsed.data.type !== undefined && parsed.data.type !== existing.type) {
      changes.type = { from: existing.type, to: parsed.data.type };
    }
    if (
      parsed.data.paymentMethod !== undefined &&
      parsed.data.paymentMethod !== existing.paymentMethod
    ) {
      changes.paymentMethod = {
        from: existing.paymentMethod,
        to: parsed.data.paymentMethod,
      };
    }

    await updateTransactionRecord(tx, id, data);
    await appendTransactionEvent(tx, {
      transactionId: id,
      actorId: actor.id,
      type: "UPDATED",
      meta: { changes } as import("@prisma/client").Prisma.InputJsonValue,
    });

    return findTransactionById(tx, id);
  });
}

export async function voidTransaction(actor: Actor, id: string) {
  await assertFinanceAccess(actor);

  const row = await prisma.$transaction(async (tx) => {
    const existing = await findTransactionById(tx, id);
    if (!existing) {
      throw new FinancialServiceError("Not found", "NOT_FOUND");
    }
    assertNotVoided(existing.voidedAt);
    assertNotPayrollSourced(existing.source);

    await updateTransactionRecord(tx, id, {
      voidedAt: new Date(),
      voidedById: actor.id,
    });

    await appendTransactionEvent(tx, {
      transactionId: id,
      actorId: actor.id,
      type: "VOIDED",
      meta: {
        transactionNumber: existing.transactionNumber,
        source: existing.source,
      },
    });

    return findTransactionById(tx, id);
  });

  if (row) {
    notifyTransactionVoided(row, actor);
  }
  return row;
}
