"use server";

import { revalidatePath } from "next/cache";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import { RecruitmentReviewError } from "@/lib/services/recruitment/review/errors";
import { getRecruitmentCounters } from "@/lib/services/recruitment/review/counters";
import {
  cancelInterview,
  scheduleInterview,
  updateInterview,
} from "@/lib/services/recruitment/review/interviews";
import { addNote, updateNote } from "@/lib/services/recruitment/review/notes";
import { assignReviewer } from "@/lib/services/recruitment/review/reviewer";
import { changeSubmissionStatus } from "@/lib/services/recruitment/review/status";

export type ReviewActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  LIFECYCLE: "تغییر وضعیت مجاز نیست.",
  ARCHIVED: "این درخواست بایگانی شده و فقط خواندنی است.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function mapError(error: unknown): ReviewActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof RecruitmentReviewError) {
    return { ok: false, code: error.code, message: FA[error.code] ?? FA.INTERNAL };
  }
  console.error("[recruitment.review.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function revalidateSubmission(id: string) {
  revalidatePath(`/admin/recruitment/${id}`);
  revalidatePath("/admin/recruitment");
  revalidatePath("/admin/recruitment/pipeline");
  revalidateDashboardCache();
}

export async function changeStatusAction(submissionId: string, status: string) {
  try {
    const a = await actor();
    const data = await changeSubmissionStatus(a, submissionId, { status });
    revalidateSubmission(submissionId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function assignReviewerAction(
  submissionId: string,
  assignedReviewerId: string | null,
) {
  try {
    const a = await actor();
    const data = await assignReviewer(a, submissionId, { assignedReviewerId });
    revalidateSubmission(submissionId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function addNoteAction(submissionId: string, body: string) {
  try {
    const a = await actor();
    const data = await addNote(a, submissionId, { body });
    revalidateSubmission(submissionId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateNoteAction(
  submissionId: string,
  noteId: string,
  body: string,
) {
  try {
    const a = await actor();
    const data = await updateNote(a, submissionId, noteId, { body });
    revalidateSubmission(submissionId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function scheduleInterviewAction(
  submissionId: string,
  input: { scheduledAt: string; location?: string | null; notes?: string | null },
) {
  try {
    const a = await actor();
    const data = await scheduleInterview(a, submissionId, input);
    revalidateSubmission(submissionId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateInterviewAction(
  submissionId: string,
  interviewId: string,
  input: { scheduledAt?: string; location?: string | null; notes?: string | null },
) {
  try {
    const a = await actor();
    const data = await updateInterview(a, submissionId, interviewId, input);
    revalidateSubmission(submissionId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function cancelInterviewAction(
  submissionId: string,
  interviewId: string,
) {
  try {
    const a = await actor();
    const data = await cancelInterview(a, submissionId, interviewId);
    revalidateSubmission(submissionId);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function getCountersAction() {
  try {
    const a = await actor();
    const data = await getRecruitmentCounters(a);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
