import type { PayrollRunStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";
import type { Actor } from "@/lib/services/crm/visibility";
import { payrollSummaryReportQuerySchema } from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { assertPayrollExportAccess } from "../permissions";
import { getAllAdvanceRecoveryRows } from "./advances";
import {
  buildPayrollLineReportWhere,
  getPayrollSummary,
} from "./summary";

const BOM = "\uFEFF";

function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  if (/^[=+@]/.test(text) || /^-\D/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replaceAll('"', '""')}"`;
}

function csvRow(values: unknown[]): string {
  return `${values.map(csvCell).join(",")}\r\n`;
}

export function createCsvStream(rows: Iterable<unknown[]>): ReadableStream {
  const encoder = new TextEncoder();
  const iterator = rows[Symbol.iterator]();
  let started = false;

  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (!started) {
        controller.enqueue(encoder.encode(BOM));
        started = true;
      }
      const next = iterator.next();
      if (next.done) {
        controller.close();
        return;
      }
      controller.enqueue(encoder.encode(csvRow(next.value)));
    },
  });
}

export async function exportPayrollSummaryCsv(actor: Actor, raw: unknown) {
  assertPayrollExportAccess(actor);
  const summary = await getPayrollSummary(actor, raw);

  const rows: unknown[][] = [
    [
      "سال",
      "ماه",
      "وضعیت پرداخت",
      "تعداد اجرا",
      "تعداد کارمند",
      "تعداد ردیف",
      "جمع ناخالص",
      "جمع کسورات",
      "جمع بازپرداخت مساعده",
      "جمع خالص",
    ],
    [
      summary.filters.year ?? "همه",
      summary.filters.month ?? "همه",
      summary.paymentStatus === "NONE"
        ? "بدون داده"
        : summary.paymentStatus === "MIXED"
          ? "ترکیبی"
          : PAYROLL_RUN_STATUS_LABELS_FA[
              summary.paymentStatus as PayrollRunStatus
            ],
      summary.runCount,
      summary.employeeCount,
      summary.lineCount,
      summary.grossTotal,
      summary.deductionsTotal,
      summary.advanceRecoveryTotal,
      summary.netTotal,
    ],
  ];

  return {
    fileName: "payroll-summary.csv",
    stream: createCsvStream(rows),
  };
}

export async function exportPayrollLinesCsv(actor: Actor, raw: unknown) {
  assertPayrollExportAccess(actor);
  const parsed = payrollSummaryReportQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid export filters", "VALIDATION");
  }

  const lines = await prisma.payrollLine.findMany({
    where: buildPayrollLineReportWhere(parsed.data),
    select: {
      employeeNumber: true,
      employeeName: true,
      currency: true,
      grossAmount: true,
      deductionsTotal: true,
      advanceRecoveryTotal: true,
      netAmount: true,
      run: {
        select: {
          runNumber: true,
          status: true,
          period: { select: { label: true, year: true, month: true } },
        },
      },
    },
    orderBy: [
      { run: { period: { year: "desc" } } },
      { run: { period: { month: "desc" } } },
      { employeeNumber: "asc" },
    ],
  });

  function* rows(): Generator<unknown[]> {
    yield [
      "دوره",
      "سال",
      "ماه",
      "شماره اجرا",
      "وضعیت",
      "شماره پرسنلی",
      "نام کارمند",
      "ناخالص",
      "کسورات",
      "بازپرداخت مساعده",
      "خالص",
      "واحد پول",
    ];
    for (const line of lines) {
      yield [
        line.run.period.label,
        line.run.period.year,
        line.run.period.month,
        line.run.runNumber,
        PAYROLL_RUN_STATUS_LABELS_FA[line.run.status],
        line.employeeNumber,
        line.employeeName ?? "—",
        line.grossAmount,
        line.deductionsTotal,
        line.advanceRecoveryTotal,
        line.netAmount,
        line.currency,
      ];
    }
  }

  return {
    fileName: "payroll-lines.csv",
    stream: createCsvStream(rows()),
  };
}

export async function exportAdvanceRegisterCsv(actor: Actor, raw: unknown) {
  assertPayrollExportAccess(actor);
  const advances = await getAllAdvanceRecoveryRows(actor, raw);

  function* rows(): Generator<unknown[]> {
    yield [
      "نام کارمند",
      "شماره پرسنلی",
      "شناسه مساعده",
      "مبلغ اولیه",
      "مانده فعلی",
      "مبلغ بازیافت",
      "شماره اجرا",
      "وضعیت اجرا",
      "دوره",
      "سال",
      "ماه",
    ];
    for (const row of advances) {
      yield [
        row.employeeName,
        row.employeeNumber,
        row.advanceId,
        row.originalBalance,
        row.outstandingBalance,
        row.recoveredAmount,
        row.run.runNumber,
        PAYROLL_RUN_STATUS_LABELS_FA[row.run.status],
        row.run.period.label,
        row.run.period.year,
        row.run.period.month,
      ];
    }
  }

  return {
    fileName: "advance-register.csv",
    stream: createCsvStream(rows()),
  };
}
