import { randomUUID } from "node:crypto";

import { prisma } from "@/lib/db/prisma";
import type { ActiveSessionUser } from "@/lib/auth/active-user";
import { getStorageProvider } from "@/lib/providers/storage";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import { mimeFromAvatarPath } from "@/lib/validations/profile";

import { profilePublicSelect, toProfilePublic } from "./dto";
import { ProfileServiceError } from "./errors";
import { optimizeAvatarImage } from "./optimize-avatar";

export async function uploadSelfAvatar(
  actor: ActiveSessionUser,
  input: { bytes: Buffer; mimeType?: string | null; fileName?: string | null },
) {
  const optimized = await optimizeAvatarImage({
    bytes: input.bytes,
    mimeType: input.mimeType,
  });

  const relativePath = `avatars/${actor.id}/${randomUUID()}.${optimized.ext}`;
  const storage = getStorageProvider();

  const existing = await prisma.user.findUnique({
    where: { id: actor.id },
    select: { avatarStorageKey: true },
  });
  if (!existing) {
    throw new ProfileServiceError("User not found", "NOT_FOUND");
  }

  await storage.save(relativePath, optimized.bytes);

  try {
    const profile = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: actor.id },
        data: { avatarStorageKey: relativePath },
        select: profilePublicSelect,
      });

      await appendGapAuditEvent(tx, {
        module: "USER_ADMIN",
        eventType: "PROFILE_AVATAR_UPDATED",
        entityType: "User",
        entityId: user.id,
        actorId: actor.id,
        metadata: {
          relativePath,
          mime: optimized.mime,
          width: optimized.width,
          height: optimized.height,
          bytes: optimized.bytes.length,
          selfService: true,
          optimized: true,
        },
      });

      return toProfilePublic(user);
    });

    if (existing.avatarStorageKey && existing.avatarStorageKey !== relativePath) {
      try {
        await storage.delete(existing.avatarStorageKey);
      } catch {
        // best-effort
      }
    }

    return profile;
  } catch (error) {
    try {
      await storage.delete(relativePath);
    } catch {
      // ignore
    }
    throw error;
  }
}

export async function deleteSelfAvatar(actor: ActiveSessionUser) {
  const existing = await prisma.user.findUnique({
    where: { id: actor.id },
    select: { avatarStorageKey: true },
  });
  if (!existing) {
    throw new ProfileServiceError("User not found", "NOT_FOUND");
  }
  if (!existing.avatarStorageKey) {
    const user = await prisma.user.findUnique({
      where: { id: actor.id },
      select: profilePublicSelect,
    });
    if (!user) {
      throw new ProfileServiceError("User not found", "NOT_FOUND");
    }
    return toProfilePublic(user);
  }

  const storage = getStorageProvider();
  const previousKey = existing.avatarStorageKey;

  const profile = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: actor.id },
      data: { avatarStorageKey: null },
      select: profilePublicSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "PROFILE_AVATAR_DELETED",
      entityType: "User",
      entityId: user.id,
      actorId: actor.id,
      metadata: { previousKey, selfService: true },
    });

    return toProfilePublic(user);
  });

  try {
    await storage.delete(previousKey);
  } catch {
    // best-effort
  }

  return profile;
}

export async function getDownloadableAvatar(userId: string) {
  const meta = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      isActive: true,
      avatarStorageKey: true,
    },
  });
  if (!meta?.isActive || !meta.avatarStorageKey) {
    throw new ProfileServiceError("Avatar not found", "NOT_FOUND");
  }

  const storage = getStorageProvider();
  const relativePath = meta.avatarStorageKey;
  const mimeType = mimeFromAvatarPath(relativePath);
  const fileName = relativePath.split("/").pop() ?? "avatar.webp";

  return {
    relativePath,
    absolutePath: storage.resolveAbsolute(relativePath),
    fileName,
    mimeType,
  };
}
