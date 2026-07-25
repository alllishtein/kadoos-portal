import { createHash, randomBytes } from "node:crypto";
import path from "node:path";

import {
  CooperationSubmissionFileType,
  type Role,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import type { Actor } from "@/lib/services/crm/visibility";
import { RecruitmentServiceError } from "@/lib/services/recruitment/errors";
import { assertRecruitmentOwner } from "@/lib/services/recruitment/permissions";
import {
  countFilesOfType,
  createFileRecord,
  deleteFileRecord,
  findFileById,
  findSubmissionById,
} from "@/lib/services/recruitment/repository";
import { assertReviewAdmin } from "@/lib/services/recruitment/review/permissions";
import {
  ALLOWED_UPLOAD_EXTENSIONS,
  ALLOWED_UPLOAD_MIMES,
  FILE_LIMITS,
} from "@/lib/validations/recruitment";

function canDownload(actor: Actor, submissionUserId: string | null): boolean {
  if (actor.role === "SUPER_ADMIN" || actor.role === "CRM_SUPPORT_AGENT") {
    return true;
  }
  return Boolean(submissionUserId && submissionUserId === actor.id);
}

function extensionOf(fileName: string): string {
  const ext = path.extname(fileName).replace(".", "").toLowerCase();
  return ext;
}

export async function uploadSubmissionFile(
  actor: Actor,
  submissionId: string,
  input: {
    type: CooperationSubmissionFileType;
    fileName: string;
    mimeType: string | null;
    buffer: Buffer;
  },
) {
  const submission = await findSubmissionById(prisma, submissionId);
  if (!submission) {
    throw new RecruitmentServiceError("Not found", "NOT_FOUND");
  }
  await assertRecruitmentOwner(actor, submission.userId);
  if (submission.status !== "DRAFT") {
    throw new RecruitmentServiceError("Submission is immutable", "IMMUTABLE");
  }

  const limits = FILE_LIMITS[input.type];
  if (input.buffer.byteLength > limits.maxBytes) {
    throw new RecruitmentServiceError("File too large", "FILE_LIMIT");
  }

  const count = await countFilesOfType(prisma, submissionId, input.type);
  if (count >= limits.maxCount) {
    throw new RecruitmentServiceError("File count limit", "FILE_LIMIT");
  }

  const ext = extensionOf(input.fileName);
  if (
    !(ALLOWED_UPLOAD_EXTENSIONS as readonly string[]).includes(ext) ||
    (input.mimeType && !ALLOWED_UPLOAD_MIMES.has(input.mimeType))
  ) {
    throw new RecruitmentServiceError("Invalid file type", "FILE_TYPE");
  }

  const safeExt = ext || "bin";
  const token = randomBytes(8).toString("hex");
  const relativePath = `recruitment/${submissionId}/${input.type.toLowerCase()}-${token}.${safeExt}`;

  const storage = getStorageProvider();
  const stored = await storage.save(relativePath, input.buffer);

  try {
    return await createFileRecord(prisma, {
      submissionId,
      type: input.type,
      path: stored.relativePath,
      fileName: input.fileName.slice(0, 255),
      mimeType: input.mimeType,
      sizeBytes: stored.sizeBytes,
    });
  } catch (error) {
    await storage.delete(stored.relativePath);
    throw error;
  }
}

export async function deleteSubmissionFile(
  actor: Actor,
  submissionId: string,
  fileId: string,
) {
  const file = await findFileById(prisma, fileId);
  if (!file || file.submissionId !== submissionId) {
    throw new RecruitmentServiceError("Not found", "NOT_FOUND");
  }
  await assertRecruitmentOwner(actor, file.submission.userId);
  if (file.submission.status !== "DRAFT") {
    throw new RecruitmentServiceError("Submission is immutable", "IMMUTABLE");
  }

  const storage = getStorageProvider();
  await deleteFileRecord(prisma, fileId);
  await storage.delete(file.path);
}

export async function getDownloadableFile(actor: Actor, fileId: string) {
  const file = await findFileById(prisma, fileId);
  if (!file) {
    throw new RecruitmentServiceError("Not found", "NOT_FOUND");
  }
  if (isAdminRecruitmentRole(actor.role)) {
    await assertReviewAdmin(actor);
  } else if (!canDownload(actor, file.submission.userId)) {
    throw new RecruitmentServiceError("Forbidden", "FORBIDDEN");
  } else {
    await assertRecruitmentOwner(actor, file.submission.userId);
  }

  const storage = getStorageProvider();
  const absolutePath = storage.resolveAbsolute(file.path);
  const exists = await storage.exists(file.path);
  if (!exists) {
    throw new RecruitmentServiceError("Not found", "NOT_FOUND");
  }

  return {
    relativePath: file.path,
    absolutePath,
    fileName: file.fileName,
    mimeType: file.mimeType ?? "application/octet-stream",
    sizeBytes: file.sizeBytes,
  };
}

/** Exported for tests / documentation — etag helper unused for now */
export function contentHash(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex").slice(0, 16);
}

export function isAdminRecruitmentRole(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "CRM_SUPPORT_AGENT";
}
