"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import { activateUser } from "@/lib/services/user-admin/activate-user";
import { changeUserRole } from "@/lib/services/user-admin/change-role";
import { createStaffUser } from "@/lib/services/user-admin/create-user";
import { deactivateUser } from "@/lib/services/user-admin/deactivate-user";
import { UserAdminServiceError } from "@/lib/services/user-admin/errors";
import {
  adminSetUserPassword,
  setUserPasswordLoginEnabled,
} from "@/lib/services/user-admin/password";
import { promoteExternalUser } from "@/lib/services/user-admin/promote-external";
import { updateUserProfile } from "@/lib/services/user-admin/update-user";

export type UsersActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تعارض داده — امکان انجام عملیات نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function conflictFa(message: string): string {
  if (message.includes("Mobile already registered")) {
    return "این شماره موبایل از قبل ثبت شده است.";
  }
  if (message.includes("already active")) {
    return "کاربر از قبل فعال است.";
  }
  if (message.includes("already inactive")) {
    return "کاربر از قبل غیرفعال است.";
  }
  if (message.includes("Cannot deactivate your own")) {
    return "غیرفعال‌سازی حساب خودتان مجاز نیست.";
  }
  if (message.includes("Cannot demote your own")) {
    return "تنزل نقش مدیر ارشد خودتان مجاز نیست.";
  }
  if (message.includes("last active SUPER_ADMIN")) {
    return "تغییر آخرین مدیر ارشد فعال مجاز نیست.";
  }
  if (message.includes("inactive user")) {
    return "کاربر غیرفعال است؛ ابتدا فعال‌سازی کنید.";
  }
  if (message.includes("Use promote for external portal")) {
    return "برای کاربر بیرونی / مهندس همکار از مسیر ارتقا استفاده کنید.";
  }
  if (message.includes("Role unchanged")) {
    return "نقش تغییری نکرده است.";
  }
  if (message.includes("Only external portal users can be promoted")) {
    return "فقط کاربر بیرونی یا مهندس همکار قابل ارتقا به پرسنل است.";
  }
  if (message.includes("Cannot promote an inactive")) {
    return "کاربر غیرفعال قابل ارتقا نیست.";
  }
  if (message.includes("Set a password before enabling")) {
    return "ابتدا رمز عبور را تنظیم کنید، سپس ورود با رمز را فعال کنید.";
  }
  if (message.includes("Super Admin role cannot be assigned")) {
    return "نقش مدیر ارشد قابل انتساب نیست.";
  }
  if (message.includes("Role not found or inactive")) {
    return "نقش یافت نشد یا غیرفعال است.";
  }
  return FA.CONFLICT;
}

function mapError(error: unknown): UsersActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof UserAdminServiceError) {
    return {
      ok: false,
      code: error.code,
      message:
        error.code === "CONFLICT"
          ? conflictFa(error.message)
          : error.code === "INTERNAL" && /[\u0600-\u06FF]/.test(error.message)
            ? error.message
            : (FA[error.code] ?? FA.INTERNAL),
    };
  }
  console.error("[users.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function revalidateUsers(userId?: string) {
  revalidatePath("/admin/users");
  if (userId) {
    revalidatePath(`/admin/users/${userId}`);
  }
  revalidateDashboardCache();
}

export async function createUserAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createStaffUser(a, raw);
    id = row.id;
    revalidateUsers(id);
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/users/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updateUserAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateUserProfile(a, id, raw);
    revalidateUsers(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function activateUserAction(id: string) {
  try {
    const a = await actor();
    const data = await activateUser(a, id);
    revalidateUsers(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deactivateUserAction(id: string) {
  try {
    const a = await actor();
    const data = await deactivateUser(a, id);
    revalidateUsers(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function changeUserRoleAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await changeUserRole(a, id, raw);
    revalidateUsers(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function promoteExternalUserAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await promoteExternalUser(a, id, raw);
    revalidateUsers(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function setUserPasswordAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await adminSetUserPassword(a, id, raw);
    revalidateUsers(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function setPasswordLoginEnabledAction(
  id: string,
  enabled: boolean,
) {
  try {
    const a = await actor();
    const data = await setUserPasswordLoginEnabled(a, id, { enabled });
    revalidateUsers(id);
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
