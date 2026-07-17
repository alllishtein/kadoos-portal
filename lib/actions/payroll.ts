"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import { createAdvance, updateAdvance } from "@/lib/services/payroll/advances";
import {
  createCompensationProfile,
  updateCompensationProfile,
} from "@/lib/services/payroll/compensation";
import {
  createEmployee,
  updateEmployee,
} from "@/lib/services/payroll/employees";
import { PayrollServiceError } from "@/lib/services/payroll/errors";
import {
  closePeriod,
  createPeriod,
  reopenPeriod,
  updatePeriod,
} from "@/lib/services/payroll/periods";
import {
  addPayrollLineItem,
  deletePayrollLineItem,
  updatePayrollLineItem,
  updatePayrollLineNotes,
} from "@/lib/services/payroll/runs/adjust";
import { createPayrollRun } from "@/lib/services/payroll/runs/create";
import { generatePayrollRun } from "@/lib/services/payroll/runs/generate";
import { approvePayrollRun } from "@/lib/services/payroll/runs/approve";
import { lockPayrollRun } from "@/lib/services/payroll/runs/lock";
import { payPayrollRun } from "@/lib/services/payroll/runs/pay";
import { regeneratePayrollRun } from "@/lib/services/payroll/runs/regenerate";
import { rejectPayrollRun } from "@/lib/services/payroll/runs/reject";
import { reopenPayrollRun } from "@/lib/services/payroll/runs/reopen";
import { resetPayrollRunToDraft } from "@/lib/services/payroll/runs/reset-to-draft";
import { submitForReview } from "@/lib/services/payroll/runs/submit-for-review";
import { voidPayrollRun } from "@/lib/services/payroll/runs/void";

export type PayrollActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تعارض داده — رکورد تکراری یا وضعیت غیرمجاز.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function mapError(error: unknown): PayrollActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof PayrollServiceError) {
    return { ok: false, code: error.code, message: FA[error.code] ?? FA.INTERNAL };
  }
  console.error("[payroll.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role };
}

function revalidatePayroll(employeeId?: string) {
  revalidatePath("/admin/payroll");
  revalidatePath("/admin/payroll/employees");
  revalidatePath("/admin/payroll/periods");
  revalidatePath("/admin/payroll/advances");
  revalidatePath("/admin/payroll/runs");
  revalidateDashboardCache();
  if (employeeId) revalidatePath(`/admin/payroll/employees/${employeeId}`);
}

function revalidateRun(runId?: string) {
  revalidatePath("/admin/payroll");
  revalidatePath("/admin/payroll/runs");
  revalidateDashboardCache();
  if (runId) revalidatePath(`/admin/payroll/runs/${runId}`);
}

export async function createEmployeeAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createEmployee(a, raw);
    id = row.id;
    revalidatePayroll(id);
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/payroll/employees/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updateEmployeeAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateEmployee(a, id, raw);
    revalidatePayroll(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function createCompensationAction(raw: unknown) {
  try {
    const a = await actor();
    const data = await createCompensationProfile(a, raw);
    revalidatePayroll(data.employeeId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateCompensationAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateCompensationProfile(a, id, raw);
    revalidatePayroll(data.employeeId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function createAdvanceAction(raw: unknown) {
  try {
    const a = await actor();
    const data = await createAdvance(a, raw);
    revalidatePayroll(data.employeeId);
    revalidatePath("/admin/payroll/advances");
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateAdvanceAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateAdvance(a, id, raw);
    revalidatePath("/admin/payroll/advances");
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function createPeriodAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createPeriod(a, raw);
    id = row.id;
    revalidatePath("/admin/payroll/periods");
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/payroll/periods`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updatePeriodAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updatePeriod(a, id, raw);
    revalidatePath("/admin/payroll/periods");
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function closePeriodAction(id: string) {
  try {
    const a = await actor();
    const data = await closePeriod(a, id);
    revalidatePath("/admin/payroll/periods");
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function reopenPeriodAction(id: string) {
  try {
    const a = await actor();
    const data = await reopenPeriod(a, id);
    revalidatePath("/admin/payroll/periods");
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function createPayrollRunAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createPayrollRun(a, raw);
    id = row.id;
    revalidateRun(id);
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/payroll/runs/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function generatePayrollRunAction(runId: string) {
  try {
    const a = await actor();
    const data = await generatePayrollRun(a, runId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function regeneratePayrollRunAction(runId: string) {
  try {
    const a = await actor();
    const data = await regeneratePayrollRun(a, runId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function resetPayrollRunToDraftAction(runId: string) {
  try {
    const a = await actor();
    const data = await resetPayrollRunToDraft(a, runId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function submitPayrollRunForReviewAction(runId: string) {
  try {
    const a = await actor();
    const data = await submitForReview(a, runId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function approvePayrollRunAction(runId: string) {
  try {
    const a = await actor();
    const data = await approvePayrollRun(a, runId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function rejectPayrollRunAction(runId: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await rejectPayrollRun(a, runId, raw);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function lockPayrollRunAction(runId: string) {
  try {
    const a = await actor();
    const data = await lockPayrollRun(a, runId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function payPayrollRunAction(runId: string) {
  try {
    const a = await actor();
    const data = await payPayrollRun(a, runId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function voidPayrollRunAction(runId: string, raw?: unknown) {
  try {
    const a = await actor();
    const data = await voidPayrollRun(a, runId, raw);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function reopenPayrollRunAction(runId: string) {
  try {
    const a = await actor();
    const data = await reopenPayrollRun(a, runId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updatePayrollLineNotesAction(
  runId: string,
  lineId: string,
  raw: unknown,
) {
  try {
    const a = await actor();
    const data = await updatePayrollLineNotes(a, runId, lineId, raw);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function addPayrollLineItemAction(
  runId: string,
  lineId: string,
  raw: unknown,
) {
  try {
    const a = await actor();
    const data = await addPayrollLineItem(a, runId, lineId, raw);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updatePayrollLineItemAction(
  runId: string,
  lineId: string,
  itemId: string,
  raw: unknown,
) {
  try {
    const a = await actor();
    const data = await updatePayrollLineItem(a, runId, lineId, itemId, raw);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deletePayrollLineItemAction(
  runId: string,
  lineId: string,
  itemId: string,
) {
  try {
    const a = await actor();
    const data = await deletePayrollLineItem(a, runId, lineId, itemId);
    revalidateRun(runId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
