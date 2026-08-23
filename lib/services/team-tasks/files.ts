import path from "node:path";
import { randomBytes } from "node:crypto";

import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  TEAM_TASK_ALLOWED_EXTENSIONS,
  TEAM_TASK_ALLOWED_MIMES,
  TEAM_TASK_FILE_MAX_BYTES,
} from "@/lib/validations/team-tasks";

import { TeamTasksServiceError } from "./errors";
import { canCommentOrAttach } from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

function extensionOf(fileName: string): string {
  return path.extname(fileName).replace(".", "").toLowerCase();
}

export async function uploadTeamTaskFile(
  actor: Actor,
  taskId: string,
  input: { fileName: string; mimeType: string | null; buffer: Buffer },
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  if (!(await canCommentOrAttach(actor, existing))) {
    throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
  }

  if (input.buffer.byteLength > TEAM_TASK_FILE_MAX_BYTES) {
    throw new TeamTasksServiceError("File too large", "VALIDATION");
  }

  const ext = extensionOf(input.fileName);
  if (
    !(TEAM_TASK_ALLOWED_EXTENSIONS as readonly string[]).includes(ext) ||
    (input.mimeType && !TEAM_TASK_ALLOWED_MIMES.has(input.mimeType))
  ) {
    throw new TeamTasksServiceError("Invalid file type", "VALIDATION");
  }

  const token = randomBytes(8).toString("hex");
  const relativePath = `team-tasks/${taskId}/file-${token}.${ext || "bin"}`;
  const storage = getStorageProvider();
  const stored = await storage.save(relativePath, input.buffer);

  try {
    await prisma.teamTaskFile.create({
      data: {
        taskId,
        path: stored.relativePath,
        fileName: input.fileName.slice(0, 255),
        mimeType: input.mimeType,
        sizeBytes: stored.sizeBytes,
        uploadedById: actor.id,
      },
    });
  } catch (error) {
    await storage.delete(stored.relativePath);
    throw error;
  }

  return getTeamTask(actor, taskId);
}

export async function deleteTeamTaskFile(
  actor: Actor,
  taskId: string,
  fileId: string,
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  if (!(await canCommentOrAttach(actor, existing))) {
    throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
  }

  const file = existing.files.find((row) => row.id === fileId);
  if (!file) throw new TeamTasksServiceError("File not found", "NOT_FOUND");

  await prisma.teamTaskFile.delete({ where: { id: fileId } });
  try {
    await getStorageProvider().delete(file.path);
  } catch (error) {
    console.error(`[team-tasks.files] delete ${file.path}`, error);
  }

  return getTeamTask(actor, taskId);
}

export async function getDownloadableTeamTaskFile(
  actor: Actor,
  taskId: string,
  fileId: string,
) {
  const existing = await getTeamTask(actor, taskId);
  const file = existing.files.find((row) => row.id === fileId);
  if (!file) throw new TeamTasksServiceError("File not found", "NOT_FOUND");

  const storage = getStorageProvider();
  if (!(await storage.exists(file.path))) {
    throw new TeamTasksServiceError("File not found", "NOT_FOUND");
  }

  return {
    relativePath: file.path,
    absolutePath: storage.resolveAbsolute(file.path),
    fileName: file.fileName,
    mimeType: file.mimeType ?? "application/octet-stream",
    sizeBytes: file.sizeBytes,
  };
}
