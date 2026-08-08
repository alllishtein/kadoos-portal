"use server";

import { revalidatePath } from "next/cache";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { assignAppRoleToUser } from "@/lib/services/rbac/assign-user";
import { createAppRole } from "@/lib/services/rbac/create-role";
import { deactivateAppRole } from "@/lib/services/rbac/deactivate-role";
import { RbacServiceError } from "@/lib/services/rbac/errors";
import { setAppRolePermissions } from "@/lib/services/rbac/set-permissions";
import { updateAppRole } from "@/lib/services/rbac/update-role";

export type RbacActionResult =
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
  if (message.includes("Role code already exists")) {
    return "کد نقش تکراری است.";
  }
  if (message.includes("system. prefix")) {
    return "کد نقش سفارشی نمی‌تواند با system. شروع شود.";
  }
  if (message.includes("system role")) {
    return "تغییر نقش سیستمی مجاز نیست.";
  }
  if (message.includes("assigned users")) {
    return "نقش دارای کاربر انتساب‌شده است؛ ابتدا کاربران را جابه‌جا کنید.";
  }
  if (message.includes("already inactive")) {
    return "نقش از قبل غیرفعال است.";
  }
  if (message.includes("inactive user")) {
    return "کاربر غیرفعال است.";
  }
  if (message.includes("Super Admin role cannot be assigned")) {
    return "نقش مدیر ارشد قابل انتساب نیست.";
  }
  return FA.CONFLICT;
}

function mapError(error: unknown): RbacActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof RbacServiceError) {
    return {
      ok: false,
      code: error.code,
      message:
        error.code === "CONFLICT" ||
        error.message.includes("Super Admin role cannot be assigned")
          ? conflictFa(error.message)
          : (FA[error.code] ?? FA.INTERNAL),
    };
  }
  console.error("[rbac.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function revalidateRbac(opts?: { roleId?: string; userId?: string }) {
  revalidatePath("/admin/users/roles");
  revalidatePath("/admin/users");
  if (opts?.roleId) {
    revalidatePath(`/admin/users/roles/${opts.roleId}`);
  }
  if (opts?.userId) {
    revalidatePath(`/admin/users/${opts.userId}`);
  }
}

export async function createAppRoleAction(raw: unknown) {
  try {
    const a = await actor();
    const data = await createAppRole(a, raw);
    revalidateRbac({ roleId: data.id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateAppRoleAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateAppRole(a, id, raw);
    revalidateRbac({ roleId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function setAppRolePermissionsAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await setAppRolePermissions(a, id, raw);
    revalidateRbac({ roleId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deactivateAppRoleAction(id: string) {
  try {
    const a = await actor();
    const data = await deactivateAppRole(a, id);
    revalidateRbac({ roleId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function assignAppRoleToUserAction(userId: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await assignAppRoleToUser(a, userId, raw);
    revalidateRbac({ userId });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
