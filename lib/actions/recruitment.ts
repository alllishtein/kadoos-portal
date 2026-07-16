"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Discipline } from "@prisma/client";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { getOrCreateDraft, saveDraft } from "@/lib/services/recruitment/drafts";
import { RecruitmentServiceError } from "@/lib/services/recruitment/errors";
import {
  deleteSubmissionFile,
  uploadSubmissionFile,
} from "@/lib/services/recruitment/files";
import { openTicketFromSubmission } from "@/lib/services/recruitment/handoff";
import {
  getSubmissionAdmin,
  listSubmissions,
} from "@/lib/services/recruitment/queries";
import { submitDraft } from "@/lib/services/recruitment/submit";
import { TicketServiceError } from "@/lib/services/tickets/errors";
import type { DraftPatchInput } from "@/lib/validations/recruitment";
import { CooperationSubmissionFileType } from "@prisma/client";

export type RecruitmentActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات واردشده نامعتبر است.",
  IMMUTABLE: "این درخواست دیگر قابل ویرایش نیست.",
  DRAFT_EXISTS: "یک پیش‌نویس فعال دارید.",
  FILE_LIMIT: "محدودیت حجم یا تعداد فایل رعایت نشده است.",
  FILE_TYPE: "نوع فایل مجاز نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور. دوباره تلاش کنید.",
};

function mapError(error: unknown): RecruitmentActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof RecruitmentServiceError || error instanceof TicketServiceError) {
    return {
      ok: false,
      code: error.code,
      message: FA[error.code] ?? FA.INTERNAL,
    };
  }
  console.error("[recruitment.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return {
    id: user.id,
    role: user.role,
    name: user.name,
    mobile: user.mobile,
  };
}

export async function ensureDraftAction(discipline: Discipline) {
  try {
    const a = await actor();
    const draft = await getOrCreateDraft(a, discipline);
    return { ok: true as const, data: draft };
  } catch (error) {
    return mapError(error);
  }
}

export async function saveDraftAction(
  submissionId: string,
  patch: DraftPatchInput,
): Promise<RecruitmentActionResult> {
  try {
    const a = await actor();
    const draft = await saveDraft(a, submissionId, patch);
    revalidatePath(`/cooperate`);
    return { ok: true, data: draft };
  } catch (error) {
    return mapError(error);
  }
}

export async function submitDraftAction(
  submissionId: string,
): Promise<RecruitmentActionResult> {
  let ticketId: string | undefined;
  try {
    const a = await actor();
    const result = await submitDraft(a, submissionId);
    ticketId = result.ticket?.id;
    revalidatePath("/admin/recruitment");
    revalidatePath("/tickets");
  } catch (error) {
    return mapError(error);
  }
  redirect(
    ticketId
      ? `/cooperate/thanks?ticketId=${ticketId}`
      : "/cooperate/thanks",
  );
}

export async function deleteFileAction(
  submissionId: string,
  fileId: string,
): Promise<RecruitmentActionResult> {
  try {
    const a = await actor();
    await deleteSubmissionFile(a, submissionId, fileId);
    return { ok: true };
  } catch (error) {
    return mapError(error);
  }
}

export async function openTicketAction(
  submissionId: string,
): Promise<RecruitmentActionResult> {
  try {
    const a = await actor();
    const ticket = await openTicketFromSubmission(a, submissionId);
    revalidatePath(`/admin/recruitment/${submissionId}`);
    revalidatePath("/tickets");
    if (!ticket) {
      return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
    }
    return { ok: true, data: { ticketId: ticket.id } };
  } catch (error) {
    return mapError(error);
  }
}

export async function listSubmissionsAction(filters: unknown) {
  try {
    const a = await actor();
    const result = await listSubmissions(a, filters);
    return { ok: true as const, data: result };
  } catch (error) {
    return mapError(error);
  }
}

export async function getSubmissionAdminAction(id: string) {
  try {
    const a = await actor();
    const submission = await getSubmissionAdmin(a, id);
    return { ok: true as const, data: submission };
  } catch (error) {
    return mapError(error);
  }
}

/** Multipart uploads go through the API route; action retained for FormData if needed later */
export async function uploadFileAction(
  submissionId: string,
  formData: FormData,
): Promise<RecruitmentActionResult> {
  try {
    const a = await actor();
    const typeRaw = String(formData.get("type") ?? "");
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false, code: "VALIDATION", message: FA.VALIDATION };
    }
    if (
      typeRaw !== CooperationSubmissionFileType.RESUME &&
      typeRaw !== CooperationSubmissionFileType.CERTIFICATE
    ) {
      return { ok: false, code: "VALIDATION", message: FA.VALIDATION };
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const record = await uploadSubmissionFile(a, submissionId, {
      type: typeRaw,
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    return { ok: true, data: record };
  } catch (error) {
    return mapError(error);
  }
}
