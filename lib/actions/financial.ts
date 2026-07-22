"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import { FinancialServiceError } from "@/lib/services/financial/errors";
import {
  deleteTransactionFile,
  uploadTransactionFile,
} from "@/lib/services/financial/files";
import {
  addTransactionNote,
  updateTransactionNote,
} from "@/lib/services/financial/notes";
import { getFinanceCounters } from "@/lib/services/financial/queries";
import { getFinanceReports } from "@/lib/services/financial/reports";
import {
  createTransaction,
  updateTransaction,
  voidTransaction,
} from "@/lib/services/financial/transactions";

export type FinanceActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  VOIDED: "این تراکنش ابطال شده و قابل تغییر نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function mapError(error: unknown): FinanceActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof FinancialServiceError) {
    return { ok: false, code: error.code, message: FA[error.code] ?? FA.INTERNAL };
  }
  console.error("[financial.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function revalidateFinance(id?: string) {
  revalidatePath("/admin/financial");
  revalidatePath("/admin/financial-reports");
  revalidateDashboardCache();
  if (id) revalidatePath(`/admin/financial/${id}`);
}

export async function createTransactionAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createTransaction(a, raw);
    id = row?.id;
    revalidateFinance(id);
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/financial/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updateTransactionAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateTransaction(a, id, raw);
    revalidateFinance(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function voidTransactionAction(id: string) {
  try {
    const a = await actor();
    const data = await voidTransaction(a, id);
    revalidateFinance(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function addFinanceNoteAction(id: string, body: string) {
  try {
    const a = await actor();
    const data = await addTransactionNote(a, id, { body });
    revalidateFinance(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateFinanceNoteAction(
  id: string,
  noteId: string,
  body: string,
) {
  try {
    const a = await actor();
    const data = await updateTransactionNote(a, id, noteId, { body });
    revalidateFinance(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function uploadFinanceFileAction(id: string, formData: FormData) {
  try {
    const a = await actor();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false as const, code: "VALIDATION", message: FA.VALIDATION };
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const data = await uploadTransactionFile(a, id, {
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    revalidateFinance(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteFinanceFileAction(id: string, fileId: string) {
  try {
    const a = await actor();
    const data = await deleteTransactionFile(a, id, fileId);
    revalidateFinance(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function getFinanceCountersAction() {
  try {
    const a = await actor();
    const data = await getFinanceCounters(a);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function getFinanceReportsAction(rawFilters?: unknown) {
  try {
    const a = await actor();
    const data = await getFinanceReports(a, rawFilters ?? {});
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
