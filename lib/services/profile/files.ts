import { randomUUID } from "node:crypto";
import type { UserProfileFileKind } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { ActiveSessionUser } from "@/lib/auth/active-user";
import { getStorageProvider } from "@/lib/providers/storage";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import {
  PROFILE_FILE_MAX_BYTES,
  PROFILE_RESUME_ALLOWED_MIME,
  profileFileKindSchema,
} from "@/lib/validations/profile";

import { profilePublicSelect, toProfilePublic } from "./dto";
import { ProfileServiceError } from "./errors";

function normalizeMime(raw: string | undefined | null): string | null {
  if (!raw) return null;
  return raw.split(";")[0]?.trim().toLowerCase() ?? null;
}

function safeFileName(name: string | null | undefined): string {
  const base = (name ?? "file")
    .replace(/[^\w.\-()\u0600-\u06FF]+/g, "_")
    .slice(0, 120);
  return base || "file";
}

export async function uploadSelfProfileFile(
  actor: ActiveSessionUser,
  input: {
    kind: unknown;
    bytes: Buffer;
    mimeType?: string | null;
    fileName?: string | null;
  },
) {
  const kindParsed = profileFileKindSchema.safeParse(input.kind);
  if (!kindParsed.success) {
    throw new ProfileServiceError("Invalid file kind", "VALIDATION");
  }
  const kind = kindParsed.data as UserProfileFileKind;

  if (!input.bytes.length) {
    throw new ProfileServiceError("Empty file", "VALIDATION");
  }
  if (input.bytes.length > PROFILE_FILE_MAX_BYTES) {
    throw new ProfileServiceError("File too large", "VALIDATION");
  }

  const mime = normalizeMime(input.mimeType);
  if (
    !mime ||
    !(PROFILE_RESUME_ALLOWED_MIME as readonly string[]).includes(mime)
  ) {
    throw new ProfileServiceError("Unsupported file type", "VALIDATION");
  }

  const fileName = safeFileName(input.fileName);
  const ext =
    mime === "application/pdf"
      ? "pdf"
      : mime.includes("wordprocessingml")
        ? "docx"
        : "doc";
  const relativePath = `profile-files/${actor.id}/${kind.toLowerCase()}-${randomUUID()}.${ext}`;
  const storage = getStorageProvider();

  await storage.save(relativePath, input.bytes);

  try {
    return await prisma.$transaction(async (tx) => {
      if (kind === "RESUME") {
        const existing = await tx.userProfileFile.findMany({
          where: { userId: actor.id, kind: "RESUME" },
          select: { id: true, storageKey: true },
        });
        for (const row of existing) {
          await tx.userProfileFile.delete({ where: { id: row.id } });
          try {
            await storage.delete(row.storageKey);
          } catch {
            // best-effort
          }
        }
      }

      await tx.userProfileFile.create({
        data: {
          userId: actor.id,
          kind,
          storageKey: relativePath,
          fileName,
          mimeType: mime,
          sizeBytes: input.bytes.length,
        },
      });

      await appendGapAuditEvent(tx, {
        module: "USER_ADMIN",
        eventType: "PROFILE_FILE_UPLOADED",
        entityType: "User",
        entityId: actor.id,
        actorId: actor.id,
        metadata: { kind, fileName, mime, sizeBytes: input.bytes.length },
      });

      const user = await tx.user.findUnique({
        where: { id: actor.id },
        select: profilePublicSelect,
      });
      if (!user) {
        throw new ProfileServiceError("User not found", "NOT_FOUND");
      }
      return toProfilePublic(user);
    });
  } catch (error) {
    try {
      await storage.delete(relativePath);
    } catch {
      // ignore
    }
    throw error;
  }
}

export async function deleteSelfProfileFile(
  actor: ActiveSessionUser,
  fileId: string,
) {
  const file = await prisma.userProfileFile.findFirst({
    where: { id: fileId, userId: actor.id },
  });
  if (!file) {
    throw new ProfileServiceError("File not found", "NOT_FOUND");
  }

  const storage = getStorageProvider();

  const profile = await prisma.$transaction(async (tx) => {
    await tx.userProfileFile.delete({ where: { id: file.id } });
    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "PROFILE_FILE_DELETED",
      entityType: "User",
      entityId: actor.id,
      actorId: actor.id,
      metadata: { kind: file.kind, fileId: file.id },
    });
    const user = await tx.user.findUnique({
      where: { id: actor.id },
      select: profilePublicSelect,
    });
    if (!user) {
      throw new ProfileServiceError("User not found", "NOT_FOUND");
    }
    return toProfilePublic(user);
  });

  try {
    await storage.delete(file.storageKey);
  } catch {
    // best-effort
  }

  return profile;
}

export async function getDownloadableProfileFile(
  actor: ActiveSessionUser,
  fileId: string,
) {
  const file = await prisma.userProfileFile.findFirst({
    where: { id: fileId, userId: actor.id },
  });
  if (!file) {
    throw new ProfileServiceError("File not found", "NOT_FOUND");
  }

  const storage = getStorageProvider();
  return {
    relativePath: file.storageKey,
    absolutePath: storage.resolveAbsolute(file.storageKey),
    fileName: file.fileName,
    mimeType: file.mimeType,
    sizeBytes: file.sizeBytes,
  };
}
