"use server";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import {
  getMyPayrollLine,
  listMyPayrollHistory,
} from "@/lib/services/payroll/employee/queries";
import { PayrollServiceError } from "@/lib/services/payroll/errors";
import { ensureMyPayslipArtifact } from "@/lib/services/payroll/pdf/download";

export type PayrollEmployeeActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی به فیش حقوقی مجاز نیست.",
  NOT_FOUND: "فیش حقوقی یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function mapError(error: unknown) {
  if (error instanceof UnauthorizedError) {
    return { ok: false as const, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof PayrollServiceError) {
    return {
      ok: false as const,
      code: error.code,
      message: FA[error.code] ?? FA.INTERNAL,
    };
  }
  console.error("[payroll.employee.action]", error);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role };
}

export async function listMyPayrollHistoryAction(raw: unknown) {
  try {
    const data = await listMyPayrollHistory(await actor(), raw);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function getMyPayrollLineAction(lineId: string) {
  try {
    const data = await getMyPayrollLine(await actor(), lineId, {
      source: "ACTION",
    });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

/**
 * Ensure payslip PDF artifact exists, then return authenticated download URL.
 * Actual byte stream + PAYSLIP_DOWNLOADED audit happen on the download route.
 */
export async function downloadPayslipAction(lineId: string) {
  try {
    const data = await ensureMyPayslipArtifact(await actor(), lineId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
