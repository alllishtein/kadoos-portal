import {
  AdvanceStatus,
  CompensationComponentType,
  PayrollLineItemKind,
  PayrollLineItemSource,
  PayrollPeriodStatus,
  PayrollRunStatus,
} from "@prisma/client";
import { z } from "zod";

const decimalAmount = z.coerce.number().finite().nonnegative().max(1e15);

/** ADJUSTMENT items may be signed; other kinds stay non-negative. */
const signedDecimalAmount = z.coerce.number().finite().max(1e15).min(-1e15);

export const employeeProfileCreateSchema = z.object({
  userId: z.string().cuid(),
  employeeNumber: z.string().trim().min(1).max(50),
  departmentId: z.string().cuid().nullable().optional(),
  hireDate: z.string().datetime().nullable().optional(),
  terminationDate: z.string().datetime().nullable().optional(),
  bankAccountMasked: z.string().trim().max(64).nullable().optional(),
  isPayrollActive: z.boolean().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const employeeProfileUpdateSchema = z.object({
  employeeNumber: z.string().trim().min(1).max(50).optional(),
  departmentId: z.string().cuid().nullable().optional(),
  hireDate: z.string().datetime().nullable().optional(),
  terminationDate: z.string().datetime().nullable().optional(),
  bankAccountMasked: z.string().trim().max(64).nullable().optional(),
  isPayrollActive: z.boolean().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const employeeListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().trim().max(100).optional(),
  isPayrollActive: z
    .enum(["true", "false", "all"])
    .optional()
    .default("all"),
});

export const compensationComponentSchema = z.object({
  type: z.nativeEnum(CompensationComponentType),
  label: z.string().trim().min(1).max(200),
  amount: decimalAmount,
  isTaxable: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
});

export const compensationProfileCreateSchema = z.object({
  employeeId: z.string().cuid(),
  effectiveFrom: z.string().datetime(),
  effectiveTo: z.string().datetime().nullable().optional(),
  baseSalary: decimalAmount,
  currency: z.string().trim().min(3).max(8).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  components: z.array(compensationComponentSchema).max(50).optional(),
});

export const compensationProfileUpdateSchema = z.object({
  effectiveFrom: z.string().datetime().optional(),
  effectiveTo: z.string().datetime().nullable().optional(),
  baseSalary: decimalAmount.optional(),
  currency: z.string().trim().min(3).max(8).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  components: z.array(compensationComponentSchema).max(50).optional(),
});

export const salaryAdvanceCreateSchema = z.object({
  employeeId: z.string().cuid(),
  amount: decimalAmount.refine((n) => n > 0, "Amount must be positive"),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const salaryAdvanceUpdateSchema = z.object({
  status: z.nativeEnum(AdvanceStatus).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  issuedAt: z.string().datetime().nullable().optional(),
});

export const advanceListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  employeeId: z.string().cuid().optional(),
  status: z.nativeEnum(AdvanceStatus).optional(),
});

/** year/month are Jalali business keys (ADR-022). */
export const payrollPeriodCreateSchema = z.object({
  label: z.string().trim().min(1).max(100),
  year: z.coerce.number().int().min(1300).max(1500),
  month: z.coerce.number().int().min(1).max(12),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const payrollPeriodUpdateSchema = z.object({
  label: z.string().trim().min(1).max(100).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  status: z.nativeEnum(PayrollPeriodStatus).optional(),
});

export const periodListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  status: z.nativeEnum(PayrollPeriodStatus).optional(),
});

// ─── P2 runs / lines ─────────────────────────────────────────────────────────

export const payrollRunCreateSchema = z.object({
  periodId: z.string().cuid(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const payrollRunUpdateNotesSchema = z.object({
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const runListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  periodId: z.string().cuid().optional(),
  status: z.nativeEnum(PayrollRunStatus).optional(),
});

export const runLineListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
  q: z.string().trim().max(100).optional(),
});

export const payrollLineNotesSchema = z.object({
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const payrollLineItemCreateSchema = z
  .object({
    kind: z.nativeEnum(PayrollLineItemKind),
    source: z.nativeEnum(PayrollLineItemSource),
    label: z.string().trim().min(1).max(200),
    amount: signedDecimalAmount,
    isTaxable: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.source !== "MANUAL" &&
      data.kind !== "ADJUSTMENT"
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Only MANUAL or ADJUSTMENT items can be created via API",
        path: ["source"],
      });
    }
    if (data.kind !== "ADJUSTMENT" && data.amount < 0) {
      ctx.addIssue({
        code: "custom",
        message: "Amount must be non-negative for non-ADJUSTMENT items",
        path: ["amount"],
      });
    }
  });

export const payrollLineItemUpdateSchema = z
  .object({
    label: z.string().trim().min(1).max(200).optional(),
    amount: signedDecimalAmount.optional(),
    isTaxable: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field required",
  });

// ─── P3 approval workflow ─────────────────────────────────────────────────────

/** Reject requires a reason (returns run to GENERATED). */
export const payrollRunRejectSchema = z.object({
  reason: z.string().trim().min(1).max(2000),
});

/** Void reason is optional. */
export const payrollRunVoidSchema = z.object({
  reason: z.string().trim().max(2000).nullable().optional(),
});
