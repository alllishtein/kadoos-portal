import {
  AdvanceStatus,
  CompensationComponentType,
  PayrollAccessEventType,
  PayrollLineItemKind,
  PayrollLineItemSource,
  PayrollPeriodStatus,
  PayrollRunStatus,
} from "@prisma/client";
import { z } from "zod";

const decimalAmount = z.coerce.number().finite().nonnegative().max(1e15);

/** ADJUSTMENT items may be signed; other kinds stay non-negative. */
const signedDecimalAmount = z.coerce.number().finite().max(1e15).min(-1e15);

/**
 * Masked bank display only (e.g. ****1234). Rejects full IBAN / long digit runs.
 * Empty string is treated as null by callers via optional/nullable.
 */
export const bankAccountMaskedSchema = z
  .string()
  .trim()
  .max(64)
  .refine(
    (value) => {
      if (value.length === 0) return true;
      if (!value.includes("*")) return false;
      const compact = value.replace(/\s/g, "");
      if (/^IR\d{24}$/i.test(compact)) return false;
      if (/\d{10,}/.test(compact)) return false;
      return true;
    },
    {
      message:
        "شماره حساب باید ماسک‌شده باشد (مثلاً ****1234)؛ IBAN کامل مجاز نیست.",
    },
  )
  .nullable()
  .optional();

export const employeeProfileCreateSchema = z.object({
  userId: z.string().cuid(),
  employeeNumber: z.string().trim().min(1).max(50),
  departmentId: z.string().cuid().nullable().optional(),
  hireDate: z.string().datetime().nullable().optional(),
  terminationDate: z.string().datetime().nullable().optional(),
  bankAccountMasked: bankAccountMaskedSchema,
  isPayrollActive: z.boolean().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const employeeProfileUpdateSchema = z.object({
  employeeNumber: z.string().trim().min(1).max(50).optional(),
  departmentId: z.string().cuid().nullable().optional(),
  hireDate: z.string().datetime().nullable().optional(),
  terminationDate: z.string().datetime().nullable().optional(),
  bankAccountMasked: bankAccountMaskedSchema,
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

// ─── P5 self-service / payslips (foundation schemas; services in later M) ─────

/** Employee payslip list — only PAID lines are returned by services later. */
export const myPayslipListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  year: z.coerce.number().int().min(1300).max(1500).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
});

export const payslipLineIdParamSchema = z.object({
  lineId: z.string().cuid(),
});

/** Admin report: period summary query. */
export const periodSummaryQuerySchema = z
  .object({
    periodId: z.string().cuid().optional(),
    year: z.coerce.number().int().min(1300).max(1500).optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
  })
  .refine(
    (data) =>
      Boolean(data.periodId) ||
      (data.year != null && data.month != null),
    { message: "periodId or year+month required" },
  );

/** Admin report: department breakdown. */
export const departmentBreakdownQuerySchema = z
  .object({
    runId: z.string().cuid().optional(),
    periodId: z.string().cuid().optional(),
  })
  .refine((data) => Boolean(data.runId) || Boolean(data.periodId), {
    message: "runId or periodId required",
  });

export const advanceRegisterQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  departmentId: z.string().cuid().optional(),
});

const payrollReportFilters = z.object({
  year: z.coerce.number().int().min(1300).max(1500).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  status: z.nativeEnum(PayrollRunStatus).optional(),
  employeeId: z.string().cuid().optional(),
});

export const payrollSummaryReportQuerySchema = payrollReportFilters;

export const payrollHistoryReportQuerySchema = payrollReportFilters.extend({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const payrollAdvanceReportQuerySchema = payrollReportFilters.extend({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

/** Metadata shape when creating a cached payslip PDF artifact. */
export const payslipArtifactCreateSchema = z.object({
  lineId: z.string().cuid(),
  storagePath: z.string().trim().min(1).max(500),
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(100).default("application/pdf"),
  sizeBytes: z.coerce.number().int().min(0).max(50_000_000),
  generatedById: z.string().cuid().nullable().optional(),
});

export const payrollAccessEventCreateSchema = z.object({
  lineId: z.string().cuid(),
  type: z.nativeEnum(PayrollAccessEventType),
  meta: z.record(z.string(), z.unknown()).nullable().optional(),
});
