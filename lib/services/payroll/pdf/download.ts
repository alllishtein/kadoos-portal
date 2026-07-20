import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import type { PrivateFileDescriptor } from "@/lib/providers/storage/download";
import type { Actor } from "@/lib/services/crm/visibility";
import { payslipLineIdParamSchema } from "@/lib/validations/payroll";
import { recordPayslipDownloaded } from "../employee/access";
import { requireEmployeePayrollProfile } from "../employee/permissions";
import { PayrollServiceError } from "../errors";
import { generatePayslipPdf } from "./generator";
import {
  buildPayslipFileName,
  findPayslipArtifact,
  readPayslipArtifactBytes,
  savePayslipArtifact,
} from "./storage";

const pdfLineSelect = {
  id: true,
  employeeNumber: true,
  employeeName: true,
  currency: true,
  baseSalary: true,
  earningsTotal: true,
  deductionsTotal: true,
  advanceRecoveryTotal: true,
  grossAmount: true,
  netAmount: true,
  notes: true,
  items: {
    orderBy: [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }],
    select: {
      kind: true,
      label: true,
      amount: true,
    },
  },
  employee: {
    select: {
      bankAccountMasked: true,
    },
  },
  run: {
    select: {
      runNumber: true,
      status: true,
      paidAt: true,
      period: {
        select: {
          label: true,
          year: true,
          month: true,
        },
      },
    },
  },
} satisfies Prisma.PayrollLineSelect;

export type PayslipDownloadResult = PrivateFileDescriptor & {
  cached: boolean;
};

/**
 * Owner-only PAID payslip download.
 * Lazily generates + caches PDF on first request; reuses artifact thereafter.
 */
export async function downloadMyPayslip(
  actor: Actor,
  lineId: string,
): Promise<PayslipDownloadResult> {
  const parsed = payslipLineIdParamSchema.safeParse({ lineId });
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid payroll line id", "VALIDATION");
  }

  const profile = await requireEmployeePayrollProfile(prisma, actor);

  const line = await prisma.payrollLine.findFirst({
    where: {
      id: parsed.data.lineId,
      employeeId: profile.id,
      run: { status: "PAID" },
    },
    select: pdfLineSelect,
  });
  if (!line) {
    throw new PayrollServiceError("Payroll line not found", "NOT_FOUND");
  }

  const fileName = buildPayslipFileName({
    employeeNumber: line.employeeNumber,
    year: line.run.period.year,
    month: line.run.period.month,
  });

  const storage = getStorageProvider();
  let cached = false;
  let artifact = await findPayslipArtifact(prisma, line.id);

  if (artifact) {
    if (await storage.exists(artifact.storagePath)) {
      cached = true;
    } else {
      artifact = null;
    }
  }

  if (!artifact) {
    const buffer = await generatePayslipPdf({
      employeeNumber: line.employeeNumber,
      employeeName: line.employeeName,
      bankAccountMasked: line.employee.bankAccountMasked,
      runNumber: line.run.runNumber,
      periodLabel: line.run.period.label,
      periodYear: line.run.period.year,
      periodMonth: line.run.period.month,
      currency: line.currency,
      paidAt: line.run.paidAt,
      baseSalary: line.baseSalary.toString(),
      earningsTotal: line.earningsTotal.toString(),
      deductionsTotal: line.deductionsTotal.toString(),
      advanceRecoveryTotal: line.advanceRecoveryTotal.toString(),
      grossAmount: line.grossAmount.toString(),
      netAmount: line.netAmount.toString(),
      notes: line.notes,
      items: line.items.map((item) => ({
        kind: item.kind,
        label: item.label,
        amount: item.amount.toString(),
      })),
    });

    artifact = await savePayslipArtifact(prisma, {
      lineId: line.id,
      buffer,
      fileName,
      generatedById: actor.id,
    });
    cached = false;
  }

  await recordPayslipDownloaded(prisma, {
    lineId: line.id,
    actorId: actor.id,
    source: "API",
    meta: {
      cached,
      fileName: artifact.fileName,
      sizeBytes: artifact.sizeBytes,
    },
  });

  return {
    relativePath: artifact.storagePath,
    absolutePath: storage.resolveAbsolute(artifact.storagePath),
    fileName: artifact.fileName,
    mimeType: artifact.mimeType ?? "application/pdf",
    sizeBytes: artifact.sizeBytes,
    cached,
  };
}

/**
 * Ensure a cached artifact exists for the owner (no download audit).
 * Used by server actions that only need a ready download URL.
 */
export async function ensureMyPayslipArtifact(actor: Actor, lineId: string) {
  const parsed = payslipLineIdParamSchema.safeParse({ lineId });
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid payroll line id", "VALIDATION");
  }

  const profile = await requireEmployeePayrollProfile(prisma, actor);
  const line = await prisma.payrollLine.findFirst({
    where: {
      id: parsed.data.lineId,
      employeeId: profile.id,
      run: { status: "PAID" },
    },
    select: pdfLineSelect,
  });
  if (!line) {
    throw new PayrollServiceError("Payroll line not found", "NOT_FOUND");
  }

  const fileName = buildPayslipFileName({
    employeeNumber: line.employeeNumber,
    year: line.run.period.year,
    month: line.run.period.month,
  });

  let artifact = await findPayslipArtifact(prisma, line.id);
  if (artifact) {
    const existing = await readPayslipArtifactBytes(artifact);
    if (existing) {
      return {
        lineId: line.id,
        fileName: artifact.fileName,
        sizeBytes: artifact.sizeBytes,
        downloadPath: `/api/payroll/${line.id}/download`,
        cached: true,
      };
    }
  }

  const buffer = await generatePayslipPdf({
    employeeNumber: line.employeeNumber,
    employeeName: line.employeeName,
    bankAccountMasked: line.employee.bankAccountMasked,
    runNumber: line.run.runNumber,
    periodLabel: line.run.period.label,
    periodYear: line.run.period.year,
    periodMonth: line.run.period.month,
    currency: line.currency,
    paidAt: line.run.paidAt,
    baseSalary: line.baseSalary.toString(),
    earningsTotal: line.earningsTotal.toString(),
    deductionsTotal: line.deductionsTotal.toString(),
    advanceRecoveryTotal: line.advanceRecoveryTotal.toString(),
    grossAmount: line.grossAmount.toString(),
    netAmount: line.netAmount.toString(),
    notes: line.notes,
    items: line.items.map((item) => ({
      kind: item.kind,
      label: item.label,
      amount: item.amount.toString(),
    })),
  });

  artifact = await savePayslipArtifact(prisma, {
    lineId: line.id,
    buffer,
    fileName,
    generatedById: actor.id,
  });

  return {
    lineId: line.id,
    fileName: artifact.fileName,
    sizeBytes: artifact.sizeBytes,
    downloadPath: `/api/payroll/${line.id}/download`,
    cached: false,
  };
}
