"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import { OperationsServiceError } from "@/lib/services/operations/errors";
import {
  addMissionComment,
  updateMissionComment,
} from "@/lib/services/operations/missions/comments";
import {
  createMission,
  updateMission,
} from "@/lib/services/operations/missions/missions";
import {
  addMissionParticipant,
  removeMissionParticipant,
} from "@/lib/services/operations/missions/participants";
import { transitionMissionStatus } from "@/lib/services/operations/missions/status";

export type MissionActionResult =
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

function mapError(error: unknown): MissionActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof OperationsServiceError) {
    return { ok: false, code: error.code, message: FA[error.code] ?? FA.INTERNAL };
  }
  console.error("[missions.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role };
}

function revalidateMissions(id?: string) {
  revalidatePath("/admin/missions");
  revalidateDashboardCache();
  if (id) revalidatePath(`/admin/missions/${id}`);
}

export async function createMissionAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createMission(a, raw);
    id = row?.id;
    revalidateMissions(id);
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/missions/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updateMissionAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateMission(a, id, raw);
    revalidateMissions(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function transitionMissionStatusAction(id: string, status: string) {
  try {
    const a = await actor();
    const data = await transitionMissionStatus(a, id, { status });
    revalidateMissions(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function addMissionParticipantAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await addMissionParticipant(a, id, raw);
    revalidateMissions(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function removeMissionParticipantAction(
  id: string,
  userId: string,
) {
  try {
    const a = await actor();
    const data = await removeMissionParticipant(a, id, userId);
    revalidateMissions(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function addMissionCommentAction(id: string, body: string) {
  try {
    const a = await actor();
    const data = await addMissionComment(a, id, { body });
    revalidateMissions(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateMissionCommentAction(
  id: string,
  commentId: string,
  body: string,
) {
  try {
    const a = await actor();
    const data = await updateMissionComment(a, id, commentId, { body });
    revalidateMissions(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
