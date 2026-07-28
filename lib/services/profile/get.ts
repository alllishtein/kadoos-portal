import { prisma } from "@/lib/db/prisma";
import type { ActiveSessionUser } from "@/lib/auth/active-user";

import { profilePublicSelect, toProfilePublic } from "./dto";
import { ProfileServiceError } from "./errors";

export async function getSelfProfile(actor: ActiveSessionUser) {
  const user = await prisma.user.findUnique({
    where: { id: actor.id },
    select: profilePublicSelect,
  });
  if (!user) {
    throw new ProfileServiceError("User not found", "NOT_FOUND");
  }
  return toProfilePublic(user);
}

export async function getUserAvatarMeta(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      isActive: true,
      avatarStorageKey: true,
    },
  });
  if (!user || !user.isActive || !user.avatarStorageKey) {
    return null;
  }
  return {
    userId: user.id,
    relativePath: user.avatarStorageKey,
  };
}
