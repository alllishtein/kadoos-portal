import { cache } from "react";
import type { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type ActiveSessionUser = {
  id: string;
  mobile: string;
  role: Role;
  name: string | null;
  appRoleId: string | null;
  hasAvatar: boolean;
  passwordLoginEnabled: boolean;
};

/**
 * Live DB identity used for session freshness (zero-migration).
 * Returns null when the user is missing or inactive.
 *
 * React `cache` dedupes identical lookups within a single server request
 * (JWT callback + getCurrentUser + layout/page guards).
 */
export const loadActiveSessionUser = cache(
  async (userId: string): Promise<ActiveSessionUser | null> => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        mobile: true,
        role: true,
        name: true,
        isActive: true,
        appRoleId: true,
        avatarStorageKey: true,
        passwordLoginEnabled: true,
      },
    });

    if (!user || !user.isActive) {
      return null;
    }

    return {
      id: user.id,
      mobile: user.mobile,
      role: user.role,
      name: user.name,
      appRoleId: user.appRoleId,
      hasAvatar: Boolean(user.avatarStorageKey),
      passwordLoginEnabled: user.passwordLoginEnabled,
    };
  },
);
