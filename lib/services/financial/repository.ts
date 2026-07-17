import type {
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  Prisma,
  TransactionSource,
  TransactionType,
} from "@prisma/client";
import { Prisma as PrismaNS } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export const transactionDetailInclude = {
  company: true,
  project: { select: { id: true, name: true, code: true } },
  createdBy: { select: { id: true, name: true, mobile: true, role: true } },
  voidedBy: { select: { id: true, name: true, mobile: true, role: true } },
  files: {
    orderBy: { createdAt: "asc" as const },
    include: {
      uploadedBy: { select: { id: true, name: true, mobile: true } },
    },
  },
  notes: {
    orderBy: { createdAt: "asc" as const },
    include: {
      author: { select: { id: true, name: true, mobile: true } },
    },
  },
  events: {
    orderBy: [{ createdAt: "asc" as const }, { id: "asc" as const }],
    include: {
      actor: { select: { id: true, name: true, mobile: true, role: true } },
    },
  },
} satisfies Prisma.TransactionInclude;

export async function findTransactionById(db: DbClient, id: string) {
  return db.transaction.findUnique({
    where: { id },
    include: transactionDetailInclude,
  });
}

export async function nextTransactionNumber(db: DbClient): Promise<string> {
  const last = await db.transaction.findFirst({
    orderBy: { transactionNumber: "desc" },
    select: { transactionNumber: true },
  });
  let next = 1;
  if (last?.transactionNumber) {
    const match = /^TRX-(\d+)$/.exec(last.transactionNumber);
    if (match) next = Number(match[1]) + 1;
  }
  return `TRX-${String(next).padStart(6, "0")}`;
}

export type TransactionCreateData = {
  transactionNumber: string;
  type: TransactionType;
  source: TransactionSource;
  incomeCategory: IncomeCategory | null;
  expenseCategory: ExpenseCategory | null;
  amount: PrismaNS.Decimal | number | string;
  checkDueDate: Date | null;
  paymentMethod: PaymentMethod;
  companyId: string | null;
  companyLabel: string | null;
  projectId: string | null;
  description: string | null;
  createdById: string;
  payrollRunId?: string | null;
};

export async function createTransactionRecord(
  db: DbClient,
  data: TransactionCreateData,
) {
  return db.transaction.create({
    data: {
      transactionNumber: data.transactionNumber,
      type: data.type,
      source: data.source,
      incomeCategory: data.incomeCategory,
      expenseCategory: data.expenseCategory,
      amount: data.amount,
      checkDueDate: data.checkDueDate,
      paymentMethod: data.paymentMethod,
      companyId: data.companyId,
      companyLabel: data.companyLabel,
      projectId: data.projectId,
      description: data.description,
      createdById: data.createdById,
      ...(data.payrollRunId != null
        ? { payrollRunId: data.payrollRunId }
        : {}),
    },
  });
}

export async function updateTransactionRecord(
  db: DbClient,
  id: string,
  data: Prisma.TransactionUncheckedUpdateInput,
) {
  return db.transaction.update({ where: { id }, data });
}
