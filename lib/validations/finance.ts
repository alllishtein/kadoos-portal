import {
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  TransactionSource,
  TransactionType,
} from "@prisma/client";
import { z } from "zod";

const paymentFields = {
  paymentMethod: z.nativeEnum(PaymentMethod),
  checkDueDate: z.string().datetime().or(z.string().min(1)).optional().nullable(),
};

function refinePayment(
  data: { paymentMethod: PaymentMethod; checkDueDate?: string | null },
  ctx: z.RefinementCtx,
) {
  if (data.paymentMethod === PaymentMethod.CHECK) {
    if (!data.checkDueDate) {
      ctx.addIssue({
        code: "custom",
        message: "CHECK_DUE_REQUIRED",
        path: ["checkDueDate"],
      });
    }
  }
  if (data.paymentMethod === PaymentMethod.CASH && data.checkDueDate) {
    ctx.addIssue({
      code: "custom",
      message: "CASH_NO_DUE_DATE",
      path: ["checkDueDate"],
    });
  }
}

function refineCategories(
  data: {
    type: TransactionType;
    incomeCategory?: IncomeCategory | null;
    expenseCategory?: ExpenseCategory | null;
  },
  ctx: z.RefinementCtx,
) {
  if (data.type === TransactionType.INCOME) {
    if (!data.incomeCategory) {
      ctx.addIssue({
        code: "custom",
        message: "INCOME_CATEGORY_REQUIRED",
        path: ["incomeCategory"],
      });
    }
    if (data.expenseCategory) {
      ctx.addIssue({
        code: "custom",
        message: "EXPENSE_CATEGORY_NOT_ALLOWED",
        path: ["expenseCategory"],
      });
    }
  }
  if (data.type === TransactionType.EXPENSE) {
    if (!data.expenseCategory) {
      ctx.addIssue({
        code: "custom",
        message: "EXPENSE_CATEGORY_REQUIRED",
        path: ["expenseCategory"],
      });
    }
    if (data.incomeCategory) {
      ctx.addIssue({
        code: "custom",
        message: "INCOME_CATEGORY_NOT_ALLOWED",
        path: ["incomeCategory"],
      });
    }
  }
}

export const createTransactionSchema = z
  .object({
    type: z.nativeEnum(TransactionType),
    source: z.literal(TransactionSource.MANUAL).default(TransactionSource.MANUAL),
    incomeCategory: z.nativeEnum(IncomeCategory).optional().nullable(),
    expenseCategory: z.nativeEnum(ExpenseCategory).optional().nullable(),
    amount: z.number().positive().max(1_000_000_000_000),
    companyId: z.string().cuid().optional().nullable(),
    companyLabel: z.string().trim().max(200).optional().nullable(),
    projectId: z.string().cuid().optional().nullable(),
    description: z.string().trim().max(5_000).optional().nullable(),
    ...paymentFields,
  })
  .superRefine((data, ctx) => {
    refineCategories(data, ctx);
    refinePayment(data, ctx);
  });

export const updateTransactionSchema = z
  .object({
    type: z.nativeEnum(TransactionType).optional(),
    incomeCategory: z.nativeEnum(IncomeCategory).optional().nullable(),
    expenseCategory: z.nativeEnum(ExpenseCategory).optional().nullable(),
    amount: z.number().positive().max(1_000_000_000_000).optional(),
    companyId: z.string().cuid().optional().nullable(),
    companyLabel: z.string().trim().max(200).optional().nullable(),
    projectId: z.string().cuid().optional().nullable(),
    description: z.string().trim().max(5_000).optional().nullable(),
    paymentMethod: z.nativeEnum(PaymentMethod).optional(),
    checkDueDate: z.string().datetime().or(z.string().min(1)).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.type !== undefined || data.incomeCategory !== undefined || data.expenseCategory !== undefined) {
      // Full XOR checked in service against merged row
    }
    if (data.paymentMethod !== undefined || data.checkDueDate !== undefined) {
      if (data.paymentMethod === PaymentMethod.CHECK && data.checkDueDate === null) {
        ctx.addIssue({
          code: "custom",
          message: "CHECK_DUE_REQUIRED",
          path: ["checkDueDate"],
        });
      }
      if (data.paymentMethod === PaymentMethod.CASH && data.checkDueDate) {
        ctx.addIssue({
          code: "custom",
          message: "CASH_NO_DUE_DATE",
          path: ["checkDueDate"],
        });
      }
    }
  });

export const transactionNoteSchema = z.object({
  body: z.string().trim().min(1).max(10_000),
});

export const financialFilterSchema = z.object({
  type: z.nativeEnum(TransactionType).optional(),
  incomeCategory: z.nativeEnum(IncomeCategory).optional(),
  expenseCategory: z.nativeEnum(ExpenseCategory).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).optional(),
  companyId: z.string().cuid().optional(),
  projectId: z.string().cuid().optional(),
  createdFrom: z.string().optional(),
  createdTo: z.string().optional(),
  checkDueFrom: z.string().optional(),
  checkDueTo: z.string().optional(),
  includeVoided: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  q: z.string().trim().max(100).optional(),
  skip: z.coerce.number().int().min(0).optional(),
  take: z.coerce.number().int().min(1).max(100).optional(),
});

const incomeCategoryValues = new Set<string>(Object.values(IncomeCategory));
const expenseCategoryValues = new Set<string>(Object.values(ExpenseCategory));

/**
 * Shared report/export query params. Aliases (`from`/`to`/`category`/`status`)
 * map onto list-filter fields; `source` is report-scoped.
 */
export const financeReportFilterSchema = z
  .object({
    from: z.string().optional(),
    to: z.string().optional(),
    createdFrom: z.string().optional(),
    createdTo: z.string().optional(),
    type: z.nativeEnum(TransactionType).optional(),
    category: z.string().trim().optional(),
    incomeCategory: z.nativeEnum(IncomeCategory).optional(),
    expenseCategory: z.nativeEnum(ExpenseCategory).optional(),
    status: z.enum(["ACTIVE", "VOIDED", "ALL"]).optional(),
    includeVoided: z.enum(["true", "false"]).optional(),
    source: z.nativeEnum(TransactionSource).optional(),
    paymentMethod: z.nativeEnum(PaymentMethod).optional(),
    companyId: z.string().cuid().optional(),
    projectId: z.string().cuid().optional(),
    checkDueFrom: z.string().optional(),
    checkDueTo: z.string().optional(),
    q: z.string().trim().max(100).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.category) return;
    const ok =
      incomeCategoryValues.has(data.category) ||
      expenseCategoryValues.has(data.category);
    if (!ok) {
      ctx.addIssue({
        code: "custom",
        message: "INVALID_CATEGORY",
        path: ["category"],
      });
    }
  })
  .transform((data) => {
    let incomeCategory = data.incomeCategory;
    let expenseCategory = data.expenseCategory;
    if (data.category) {
      if (incomeCategoryValues.has(data.category)) {
        incomeCategory = data.category as IncomeCategory;
      } else if (expenseCategoryValues.has(data.category)) {
        expenseCategory = data.category as ExpenseCategory;
      }
    }

    const status =
      data.status ??
      (data.includeVoided === "true" ? ("ALL" as const) : ("ACTIVE" as const));

    return {
      type: data.type,
      incomeCategory,
      expenseCategory,
      paymentMethod: data.paymentMethod,
      companyId: data.companyId,
      projectId: data.projectId,
      createdFrom: data.from ?? data.createdFrom,
      createdTo: data.to ?? data.createdTo,
      checkDueFrom: data.checkDueFrom,
      checkDueTo: data.checkDueTo,
      includeVoided: status === "ALL" || status === "VOIDED",
      q: data.q,
      source: data.source,
      status,
    };
  });

/** @deprecated Prefer financeReportFilterSchema — same schema (M1 alias). */
export const financeExportFilterSchema = financeReportFilterSchema;

export const FINANCE_ALLOWED_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "jpg",
  "jpeg",
  "png",
] as const;

export const FINANCE_ALLOWED_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

export const FINANCE_FILE_MAX_BYTES = 10 * 1024 * 1024;

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type FinancialFilters = z.infer<typeof financialFilterSchema>;
export type FinanceReportFilters = z.infer<typeof financeReportFilterSchema>;
export type FinanceExportFilters = FinanceReportFilters;
