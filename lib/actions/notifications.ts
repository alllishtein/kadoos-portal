"use server";

import { revalidatePath } from "next/cache";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import {
  cancelDelivery,
  recoverDeliveries,
  retryDelivery,
} from "@/lib/services/notifications/deliveries/operations";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { updatePreferences } from "@/lib/services/notifications/preferences";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/services/notifications/queries";
import {
  patchTemplate,
  upsertTemplate,
} from "@/lib/services/notifications/templates";

export type NotificationActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  CONFLICT: "وضعیت تحویل تغییر کرده است؛ صفحه را تازه‌سازی کنید.",
  VALIDATION: "اطلاعات نامعتبر است.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function mapError(error: unknown): NotificationActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof NotificationServiceError) {
    return {
      ok: false,
      code: error.code,
      message: FA[error.code] ?? FA.INTERNAL,
    };
  }
  console.error("[notifications.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role };
}

function revalidateInbox() {
  revalidatePath("/notifications");
  revalidatePath("/notifications/preferences");
  revalidatePath("/dashboard");
}

function revalidateDeliveries(id?: string) {
  revalidatePath("/admin/notifications/deliveries");
  if (id) {
    revalidatePath(`/admin/notifications/deliveries/${id}`);
  }
}

export async function markNotificationReadAction(id: string) {
  try {
    const a = await actor();
    const data = await markNotificationRead(a, id);
    revalidateInbox();
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function markAllNotificationsReadAction() {
  try {
    const a = await actor();
    const data = await markAllNotificationsRead(a);
    revalidateInbox();
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updatePreferencesAction(raw: unknown) {
  try {
    const a = await actor();
    const data = await updatePreferences(a, raw);
    revalidatePath("/notifications/preferences");
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function upsertTemplateAction(raw: unknown) {
  try {
    const a = await actor();
    const data = await upsertTemplate(a, raw);
    revalidatePath("/admin/notifications/templates");
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function patchTemplateAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await patchTemplate(a, id, raw);
    revalidatePath("/admin/notifications/templates");
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function retryDeliveryAction(id: string) {
  try {
    const a = await actor();
    const data = await retryDelivery(a, id);
    revalidateDeliveries(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function cancelDeliveryAction(id: string) {
  try {
    const a = await actor();
    const data = await cancelDelivery(a, id);
    revalidateDeliveries(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function recoverDeliveriesAction(raw: unknown = {}) {
  try {
    const a = await actor();
    const data = await recoverDeliveries(a, raw);
    revalidateDeliveries();
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
