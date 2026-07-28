import { prisma } from "@/lib/db/prisma";
import { assertIranMobile } from "@/lib/utils/mobile";

import { verifyPassword } from "./password";

const MAX_FAILED = 5;
const LOCK_MS = 15 * 60 * 1000;

export type PasswordAuthErrorCode =
  | "INVALID_MOBILE"
  | "INVALID_CREDENTIALS"
  | "USER_INACTIVE"
  | "PASSWORD_DISABLED"
  | "RATE_LIMITED";

export class PasswordAuthError extends Error {
  constructor(public readonly code: PasswordAuthErrorCode) {
    super(code);
    this.name = "PasswordAuthError";
  }
}

/**
 * Verify mobile+password for secondary login (ADR-040).
 * Returns Auth.js-shaped user on success. Generic INVALID_CREDENTIALS when
 * user missing / wrong password / entitlement off (anti-enumeration).
 */
export async function authenticateWithPassword(mobileRaw: string, password: string) {
  let mobile: string;
  try {
    mobile = assertIranMobile(mobileRaw);
  } catch {
    throw new PasswordAuthError("INVALID_MOBILE");
  }

  if (!password || password.length < 1) {
    throw new PasswordAuthError("INVALID_CREDENTIALS");
  }

  const user = await prisma.user.findUnique({
    where: { mobile },
    select: {
      id: true,
      mobile: true,
      name: true,
      role: true,
      isActive: true,
      passwordLoginEnabled: true,
      passwordHash: true,
      passwordFailedCount: true,
      passwordLockedUntil: true,
    },
  });

  if (!user) {
    throw new PasswordAuthError("INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw new PasswordAuthError("USER_INACTIVE");
  }

  if (user.passwordLockedUntil && user.passwordLockedUntil > new Date()) {
    throw new PasswordAuthError("RATE_LIMITED");
  }

  if (!user.passwordLoginEnabled || !user.passwordHash) {
    throw new PasswordAuthError("INVALID_CREDENTIALS");
  }

  const ok = await verifyPassword(user.passwordHash, password);
  if (!ok) {
    const nextCount = user.passwordFailedCount + 1;
    const locked =
      nextCount >= MAX_FAILED
        ? new Date(Date.now() + LOCK_MS)
        : null;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordFailedCount: nextCount,
        ...(locked ? { passwordLockedUntil: locked } : {}),
      },
    });
    if (locked) {
      throw new PasswordAuthError("RATE_LIMITED");
    }
    throw new PasswordAuthError("INVALID_CREDENTIALS");
  }

  if (user.passwordFailedCount > 0 || user.passwordLockedUntil) {
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordFailedCount: 0, passwordLockedUntil: null },
    });
  }

  return {
    id: user.id,
    mobile: user.mobile,
    role: user.role,
    name: user.name,
  };
}
