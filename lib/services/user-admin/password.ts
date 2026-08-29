import { prisma } from "@/lib/db/prisma";
import type { ActiveSessionUser } from "@/lib/auth/active-user";
import {
  hashPassword,
  PasswordCryptoError,
  probeArgon2,
  verifyPassword,
} from "@/lib/auth/password";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  profilePublicSelect,
  toProfilePublic,
} from "@/lib/services/profile/dto";
import { ProfileServiceError } from "@/lib/services/profile/errors";
import { UserAdminServiceError } from "@/lib/services/user-admin/errors";
import { findUserById, userDetailSelect } from "@/lib/services/user-admin/repository";
import {
  passwordChangeSchema,
  passwordLoginEnabledSchema,
  passwordSetSchema,
} from "@/lib/validations/profile";

async function assertSuperAdmin(actor: Actor) {
  if (actor.role !== "SUPER_ADMIN") {
    throw new UserAdminServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function setUserPasswordLoginEnabled(
  actor: Actor,
  userId: string,
  raw: unknown,
) {
  await assertSuperAdmin(actor);
  const parsed = passwordLoginEnabledSchema.safeParse(raw);
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid input", "VALIDATION");
  }

  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }

  const enabled = parsed.data.enabled;
  if (enabled && !existing.passwordHash) {
    throw new UserAdminServiceError(
      "Set a password before enabling password login",
      "VALIDATION",
    );
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: { passwordLoginEnabled: enabled },
      select: userDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: enabled ? "PASSWORD_LOGIN_ENABLED" : "PASSWORD_LOGIN_DISABLED",
      entityType: "User",
      entityId: userId,
      actorId: actor.id,
      metadata: { enabled },
      sensitivity: "SENSITIVE",
    });

    return { ...user, hasPassword: Boolean(existing.passwordHash) };
  });
}

export async function adminSetUserPassword(
  actor: Actor,
  userId: string,
  raw: unknown,
) {
  await assertSuperAdmin(actor);
  const parsed = passwordSetSchema.safeParse(raw);
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid input", "VALIDATION");
  }

  const existing = await findUserById(prisma, userId);
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }

  const cryptoOk = await probeArgon2();
  if (!cryptoOk) {
    throw new UserAdminServiceError(
      "موتور رمزنگاری رمز عبور در دسترس نیست. بعداً دوباره تلاش کنید.",
      "INTERNAL",
    );
  }

  let passwordHash: string;
  try {
    passwordHash = await hashPassword(parsed.data.password);
  } catch (error) {
    if (error instanceof PasswordCryptoError) {
      throw new UserAdminServiceError(
        "ذخیره رمز عبور ممکن نشد. پورتال را ری‌استارت نکنید؛ بعداً دوباره تلاش کنید.",
        "INTERNAL",
      );
    }
    throw error;
  }

  const enableByDefault = existing.role === "SUPER_ADMIN";

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        passwordUpdatedAt: new Date(),
        passwordFailedCount: 0,
        passwordLockedUntil: null,
        ...(enableByDefault ? { passwordLoginEnabled: true } : {}),
      },
      select: userDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "PASSWORD_SET",
      entityType: "User",
      entityId: userId,
      actorId: actor.id,
      metadata: { enableByDefault },
      sensitivity: "SENSITIVE",
    });

    return { ...user, hasPassword: true };
  });
}

export async function changeOwnPassword(
  actor: ActiveSessionUser,
  raw: unknown,
) {
  const parsed = passwordChangeSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ProfileServiceError("Invalid input", "VALIDATION");
  }

  const user = await prisma.user.findUnique({
    where: { id: actor.id },
    select: {
      passwordLoginEnabled: true,
      passwordHash: true,
    },
  });

  if (!user?.passwordLoginEnabled || !user.passwordHash) {
    throw new ProfileServiceError("Password login not enabled", "FORBIDDEN");
  }

  const ok = await verifyPassword(
    user.passwordHash,
    parsed.data.currentPassword,
  );
  if (!ok) {
    throw new ProfileServiceError("Current password incorrect", "VALIDATION");
  }

  let passwordHash: string;
  try {
    passwordHash = await hashPassword(parsed.data.password);
  } catch (error) {
    if (error instanceof PasswordCryptoError) {
      throw new ProfileServiceError(
        "ذخیره رمز عبور ممکن نشد. بعداً دوباره تلاش کنید.",
        "INTERNAL",
      );
    }
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id: actor.id },
      data: {
        passwordHash,
        passwordUpdatedAt: new Date(),
        passwordFailedCount: 0,
        passwordLockedUntil: null,
      },
      select: profilePublicSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "PASSWORD_CHANGED",
      entityType: "User",
      entityId: actor.id,
      actorId: actor.id,
      metadata: { selfService: true },
      sensitivity: "SENSITIVE",
    });

    return toProfilePublic(updated);
  });
}
