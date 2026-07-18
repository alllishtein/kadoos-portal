import { cache } from "react";

import { auth } from "@/auth";
import {
  loadActiveSessionUser,
  type ActiveSessionUser,
} from "@/lib/auth/active-user";

export class UnauthorizedError extends Error {
  constructor(message = "UNAUTHORIZED") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export async function getSession() {
  return auth();
}

/**
 * Returns the authenticated user with live DB role/isActive.
 * Inactive or missing users are treated as unauthenticated.
 *
 * Per-request memoized so layout + page + nested guards share one resolution.
 * `auth()` JWT callback already reloads from DB; `loadActiveSessionUser` is
 * also cached so the belt-and-suspenders re-check does not hit Prisma twice.
 */
export const getCurrentUser = cache(
  async (): Promise<ActiveSessionUser | null> => {
    const session = await auth();
    if (!session?.user?.id) {
      return null;
    }

    return loadActiveSessionUser(session.user.id);
  },
);

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError();
  }
  return user;
}
