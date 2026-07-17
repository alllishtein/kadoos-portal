import { auth } from "@/auth";
import { loadActiveSessionUser } from "@/lib/auth/active-user";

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
 */
export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  // Belt-and-suspenders: re-check DB even if JWT already refreshed via auth().
  return loadActiveSessionUser(session.user.id);
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError();
  }
  return user;
}
