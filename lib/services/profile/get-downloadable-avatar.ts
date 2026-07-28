import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import { mimeFromAvatarPath } from "@/lib/validations/profile";

import { ProfileServiceError } from "./errors";

/** Download path only — no sharp (safe for route page-data collection). */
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
