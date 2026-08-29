import { createHash, randomBytes } from "node:crypto";
import path from "node:path";

import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  PROJECT_MEDIA_ALLOWED_EXTENSIONS,
  PROJECT_MEDIA_ALLOWED_MIMES,
  PROJECT_MEDIA_FILE_MAX_BYTES,
} from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { findProjectById } from "./repository";

function extensionOf(fileName: string): string {
  return path.extname(fileName).replace(".", "").toLowerCase();
}

const EXT_TO_MIME: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  mp4: "video/mp4",
  webm: "video/webm",
};

export async function uploadProjectFile(
  actor: Actor,
  projectId: string,
  input: { fileName: string; mimeType: string | null; buffer: Buffer },
) {
  await assertCrmAdminAccess(actor);

  const project = await findProjectById(prisma, projectId);
  if (!project) {
    throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
  }

  if (input.buffer.byteLength > PROJECT_MEDIA_FILE_MAX_BYTES) {
    throw new CrmAdminServiceError("File too large", "VALIDATION");
  }

  const ext = extensionOf(input.fileName);
  if (!(PROJECT_MEDIA_ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    throw new CrmAdminServiceError("Invalid file type", "VALIDATION");
  }

  const providedMime = input.mimeType?.trim() || null;
  const inferredMime = EXT_TO_MIME[ext] ?? null;
  const effectiveMime = providedMime ?? inferredMime;
  if (!effectiveMime || !PROJECT_MEDIA_ALLOWED_MIMES.has(effectiveMime)) {
    throw new CrmAdminServiceError("Invalid file MIME type", "VALIDATION");
  }
  if (providedMime && !PROJECT_MEDIA_ALLOWED_MIMES.has(providedMime)) {
    throw new CrmAdminServiceError("Invalid file MIME type", "VALIDATION");
  }

  const token = randomBytes(8).toString("hex");
  const checksum = createHash("sha256")
    .update(input.buffer)
    .digest("hex")
    .slice(0, 12);
  const relativePath = `projects/${projectId}/file-${token}-${checksum}.${ext || "bin"}`;
  const storage = getStorageProvider();
  const stored = await storage.save(relativePath, input.buffer);

  try {
    await prisma.projectAttachment.create({
      data: {
        projectId,
        path: stored.relativePath,
        fileName: input.fileName.slice(0, 255),
        mimeType: providedMime ?? effectiveMime,
        sizeBytes: stored.sizeBytes,
        uploadedById: actor.id,
      },
    });
    return findProjectById(prisma, projectId);
  } catch (error) {
    await storage.delete(stored.relativePath);
    throw error;
  }
}

export async function removeProjectFile(
  actor: Actor,
  projectId: string,
  fileId: string,
) {
  await assertCrmAdminAccess(actor);

  return prisma.$transaction(async (tx) => {
    const project = await findProjectById(tx, projectId);
    if (!project) {
      throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
    }

    const file = await tx.projectAttachment.findFirst({
      where: { id: fileId, projectId },
    });
    if (!file) {
      throw new CrmAdminServiceError("Not found", "NOT_FOUND");
    }

    await tx.projectAttachment.delete({ where: { id: fileId } });

    const storage = getStorageProvider();
    await storage.delete(file.path).catch(() => undefined);

    return findProjectById(tx, projectId);
  });
}

export async function getProjectFileForDownload(actor: Actor, fileId: string) {
  await assertCrmAdminAccess(actor);

  const file = await prisma.projectAttachment.findUnique({
    where: { id: fileId },
    select: {
      id: true,
      path: true,
      fileName: true,
      mimeType: true,
      projectId: true,
    },
  });
  if (!file) {
    throw new CrmAdminServiceError("Not found", "NOT_FOUND");
  }

  const storage = getStorageProvider();
  if (!(await storage.exists(file.path))) {
    throw new CrmAdminServiceError("Not found", "NOT_FOUND");
  }

  return {
    relativePath: file.path,
    absolutePath: storage.resolveAbsolute(file.path),
    fileName: file.fileName,
    mimeType: file.mimeType ?? "application/octet-stream",
    projectId: file.projectId,
  };
}

/** Collect storage paths before project hard-delete (attachments cascade). */
export async function listProjectAttachmentPaths(projectId: string) {
  const rows = await prisma.projectAttachment.findMany({
    where: { projectId },
    select: { path: true },
  });
  return rows.map((r) => r.path);
}
