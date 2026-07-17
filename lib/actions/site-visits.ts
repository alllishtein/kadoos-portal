"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import { OperationsServiceError } from "@/lib/services/operations/errors";
import {
  removeSiteVisitFile,
  uploadSiteVisitFile,
} from "@/lib/services/operations/site-visits/files";
import {
  addSiteVisitParticipant,
  removeSiteVisitParticipant,
} from "@/lib/services/operations/site-visits/participants";
import { upsertSiteVisitReport } from "@/lib/services/operations/site-visits/reports";
import { transitionSiteVisitStatus } from "@/lib/services/operations/site-visits/status";
import {
  createSiteVisit,
  updateSiteVisit,
} from "@/lib/services/operations/site-visits/visits";

export type SiteVisitActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تداخل داده.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function mapError(error: unknown): SiteVisitActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof OperationsServiceError) {
    return { ok: false, code: error.code, message: FA[error.code] ?? FA.INTERNAL };
  }
  console.error("[site-visits.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role };
}

function revalidateSiteVisits(id?: string) {
  revalidatePath("/admin/site-visits");
  revalidateDashboardCache();
  if (id) revalidatePath(`/admin/site-visits/${id}`);
}

export async function createSiteVisitAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createSiteVisit(a, raw);
    id = row?.id;
    revalidateSiteVisits(id);
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/site-visits/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updateSiteVisitAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateSiteVisit(a, id, raw);
    revalidateSiteVisits(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function transitionSiteVisitStatusAction(
  id: string,
  status: string,
) {
  try {
    const a = await actor();
    const data = await transitionSiteVisitStatus(a, id, { status });
    revalidateSiteVisits(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function addSiteVisitParticipantAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await addSiteVisitParticipant(a, id, raw);
    revalidateSiteVisits(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function removeSiteVisitParticipantAction(
  id: string,
  userId: string,
) {
  try {
    const a = await actor();
    const data = await removeSiteVisitParticipant(a, id, userId);
    revalidateSiteVisits(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertSiteVisitReportAction(id: string, notes: string) {
  try {
    const a = await actor();
    const data = await upsertSiteVisitReport(a, id, { notes });
    revalidateSiteVisits(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function uploadSiteVisitFileAction(
  id: string,
  formData: FormData,
) {
  try {
    const a = await actor();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false as const, code: "VALIDATION", message: FA.VALIDATION };
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const data = await uploadSiteVisitFile(a, id, {
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    revalidateSiteVisits(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteSiteVisitFileAction(
  id: string,
  attachmentId: string,
) {
  try {
    const a = await actor();
    const data = await removeSiteVisitFile(a, id, attachmentId);
    revalidateSiteVisits(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
