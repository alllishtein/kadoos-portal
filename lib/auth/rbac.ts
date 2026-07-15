import type { Role } from "@prisma/client";

import { getCurrentUser, UnauthorizedError } from "@/lib/auth/session";

export class ForbiddenError extends Error {
  constructor(message = "FORBIDDEN") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Server-side role guard for actions/route handlers.
 * Not used by middleware in Milestone 2 (auth gate only).
 */
export async function requireRoles(allowed: Role[]) {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError();
  }
  if (!allowed.includes(user.role)) {
    throw new ForbiddenError();
  }
  return user;
}

export function hasRole(
  user: { role: Role } | null | undefined,
  allowed: Role[],
): boolean {
  if (!user) return false;
  return allowed.includes(user.role);
}
