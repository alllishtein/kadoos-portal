import { createHash, randomBytes } from "node:crypto";
import path from "node:path";

import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  SITE_VISIT_ALLOWED_EXTENSIONS,
  SITE_VISIT_ALLOWED_MIMES,
  SITE_VISIT_FILE_MAX_BYTES,
} from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import {
  assertInspectorCanAccessProject,
  assertSiteVisitAccess,
} from "../permissions";
import { appendSiteVisitEvent } from "./events";
import { findSiteVisitById, findSiteVisitForMutation } from "./repository";
import { isSiteVisitTerminal } from "../transitions";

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

export async function uploadSiteVisitFile(
  actor: Actor,
  siteVisitId: string,
  input: { fileName: string; mimeType: string | null; buffer: Buffer },
) {
  await assertSiteVisitAccess(actor);

  const visit = await findSiteVisitForMutation(prisma, siteVisitId);
  if (!visit) {
    throw new OperationsServiceError("Not found", "NOT_FOUND");
  }
  await assertInspectorCanAccessProject(actor, visit.projectId);
  if (isSiteVisitTerminal(visit.status)) {
    throw new OperationsServiceError(
      "Terminal visit cannot be modified",
      "VALIDATION",
    );
  }
  if (!visit.report) {
    throw new OperationsServiceError(
      "Create a report before uploading files",
      "VALIDATION",
    );
  }

  if (input.buffer.byteLength > SITE_VISIT_FILE_MAX_BYTES) {
    throw new OperationsServiceError("File too large", "VALIDATION");
  }

  const ext = extensionOf(input.fileName);
  if (!(SITE_VISIT_ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    throw new OperationsServiceError("Invalid file type", "VALIDATION");
  }

  const providedMime = input.mimeType?.trim() || null;
  const inferredMime = EXT_TO_MIME[ext] ?? null;
  const effectiveMime = providedMime ?? inferredMime;
  if (!effectiveMime || !SITE_VISIT_ALLOWED_MIMES.has(effectiveMime)) {
    throw new OperationsServiceError("Invalid file MIME type", "VALIDATION");
  }
  if (providedMime && !SITE_VISIT_ALLOWED_MIMES.has(providedMime)) {
    throw new OperationsServiceError("Invalid file MIME type", "VALIDATION");
  }

  const token = randomBytes(8).toString("hex");
  const checksum = createHash("sha256").update(input.buffer).digest("hex").slice(0, 12);
  const relativePath = `site-visits/${siteVisitId}/file-${token}-${checksum}.${ext || "bin"}`;
  const storage = getStorageProvider();
  const stored = await storage.save(relativePath, input.buffer);

  try {
    return await prisma.$transaction(async (tx) => {
      const file = await tx.siteVisitAttachment.create({
        data: {
          reportId: visit.report!.id,
          path: stored.relativePath,
          fileName: input.fileName.slice(0, 255),
          mimeType: providedMime ?? effectiveMime,
        },
      });

      await appendSiteVisitEvent(tx, {
        siteVisitId,
        actorId: actor.id,
        type: "FILE_ADDED",
        meta: { fileId: file.id, fileName: file.fileName },
      });

      return findSiteVisitById(tx, siteVisitId);
    });
  } catch (error) {
    await storage.delete(stored.relativePath);
    throw error;
  }
}

export async function removeSiteVisitFile(
  actor: Actor,
  siteVisitId: string,
  fileId: string,
) {
  await assertSiteVisitAccess(actor);

  return prisma.$transaction(async (tx) => {
    const visit = await findSiteVisitForMutation(tx, siteVisitId);
    if (!visit) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    await assertInspectorCanAccessProject(actor, visit.projectId, tx);
    if (isSiteVisitTerminal(visit.status)) {
      throw new OperationsServiceError(
        "Terminal visit cannot be modified",
        "VALIDATION",
      );
    }
    if (!visit.report) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }

    const file = await tx.siteVisitAttachment.findFirst({
      where: { id: fileId, reportId: visit.report.id },
    });
    if (!file) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }

    await tx.siteVisitAttachment.delete({ where: { id: fileId } });
    await appendSiteVisitEvent(tx, {
      siteVisitId,
      actorId: actor.id,
      type: "FILE_REMOVED",
      meta: { fileId, fileName: file.fileName },
    });

    const storage = getStorageProvider();
    await storage.delete(file.path).catch(() => undefined);

    return findSiteVisitById(tx, siteVisitId);
  });
}

export async function getSiteVisitFileForDownload(
  actor: Actor,
  fileId: string,
) {
  await assertSiteVisitAccess(actor);

  const file = await prisma.siteVisitAttachment.findUnique({
    where: { id: fileId },
    include: {
      report: {
        include: {
          siteVisit: { select: { id: true, projectId: true } },
        },
      },
    },
  });
  if (!file) {
    throw new OperationsServiceError("Not found", "NOT_FOUND");
  }

  await assertInspectorCanAccessProject(actor, file.report.siteVisit.projectId);

  const storage = getStorageProvider();
  if (!(await storage.exists(file.path))) {
    throw new OperationsServiceError("Not found", "NOT_FOUND");
  }

  return {
    relativePath: file.path,
    absolutePath: storage.resolveAbsolute(file.path),
    fileName: file.fileName,
    mimeType: file.mimeType ?? "application/octet-stream",
    siteVisitId: file.report.siteVisit.id,
  };
}
