"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { createChatRoom } from "@/lib/services/messenger/rooms/create";
import { deactivateRoom } from "@/lib/services/messenger/rooms/deactivate";
import { MessengerServiceError } from "@/lib/services/messenger/errors";
import {
  addMember,
  removeMember,
} from "@/lib/services/messenger/rooms/members";
import { updateRoom } from "@/lib/services/messenger/rooms/update";
import {
  adminCreateChatRoomSchema,
  chatRoomMemberSchema,
  updateChatRoomSchema,
} from "@/lib/validations/messenger";

export type MessengerActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "اتاق گفتگو یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تعارض داده — امکان انجام عملیات نیست.",
  ROOM_INACTIVE: "اتاق گفتگو غیرفعال است.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function conflictFa(message: string): string {
  if (message.includes("already a room member")) {
    return "این کاربر از قبل عضو اتاق است.";
  }
  if (message.includes("omnipresence")) {
    return "حذف مدیر عملیات یا مدیر ارشد از اتاق مجاز نیست.";
  }
  if (message.includes("Department rooms cannot be deactivated")) {
    return "اتاق‌های دپارتمان سیستمی هستند و غیرفعال نمی‌شوند.";
  }
  if (message.includes("already inactive")) {
    return "این اتاق از قبل غیرفعال است.";
  }
  return FA.CONFLICT;
}

function mapError(error: unknown): MessengerActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof MessengerServiceError) {
    return {
      ok: false,
      code: error.code,
      message:
        error.code === "CONFLICT"
          ? conflictFa(error.message)
          : (FA[error.code] ?? FA.INTERNAL),
    };
  }
  console.error("[messenger.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function revalidateMessenger(roomId?: string) {
  revalidatePath("/admin/messenger");
  if (roomId) {
    revalidatePath(`/admin/messenger/${roomId}`);
  }
}

export async function createMessengerRoomAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const parsed = adminCreateChatRoomSchema.parse(raw);
    const room = await createChatRoom(a, parsed);
    id = room.id;
    revalidateMessenger(id);
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/messenger/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updateMessengerRoomAction(roomId: string, raw: unknown) {
  try {
    const a = await actor();
    const parsed = updateChatRoomSchema.parse(raw);
    const room = await updateRoom(roomId, a, parsed);
    revalidateMessenger(roomId);
    return { ok: true as const, data: room };
  } catch (error) {
    return mapError(error);
  }
}

export async function deactivateMessengerRoomAction(roomId: string) {
  try {
    const a = await actor();
    const room = await deactivateRoom(roomId, a);
    revalidateMessenger(roomId);
    return { ok: true as const, data: room };
  } catch (error) {
    return mapError(error);
  }
}

export async function addMessengerRoomMemberAction(
  roomId: string,
  raw: unknown,
) {
  try {
    const a = await actor();
    const parsed = chatRoomMemberSchema.parse(raw);
    const member = await addMember(roomId, a, parsed);
    revalidateMessenger(roomId);
    return { ok: true as const, data: member };
  } catch (error) {
    return mapError(error);
  }
}

export async function removeMessengerRoomMemberAction(
  roomId: string,
  userId: string,
) {
  try {
    const a = await actor();
    await removeMember(roomId, a, userId);
    revalidateMessenger(roomId);
    return { ok: true as const };
  } catch (error) {
    return mapError(error);
  }
}
