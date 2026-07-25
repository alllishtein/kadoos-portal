import { createHash, randomBytes } from "node:crypto";
import path from "node:path";

import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import type { Actor } from "@/lib/services/crm/visibility";
import { appendTransactionEvent } from "./events";
import { FinancialServiceError } from "./errors";
import { assertFinanceAccess } from "./permissions";
import { findTransactionById } from "./repository";
import {
  FINANCE_ALLOWED_EXTENSIONS,
  FINANCE_ALLOWED_MIMES,
  FINANCE_FILE_MAX_BYTES,
} from "@/lib/validations/finance";

function extensionOf(fileName: string): string {
  return path.extname(fileName).replace(".", "").toLowerCase();
}

export async function uploadTransactionFile(
  actor: Actor,
  transactionId: string,
  input: { fileName: string; mimeType: string | null; buffer: Buffer },
) {
  await assertFinanceAccess(actor);

  const row = await findTransactionById(prisma, transactionId);
  if (!row) throw new FinancialServiceError("Not found", "NOT_FOUND");
  if (row.voidedAt) {
    throw new FinancialServiceError("Transaction is voided", "VOIDED");
  }

  if (input.buffer.byteLength > FINANCE_FILE_MAX_BYTES) {
    throw new FinancialServiceError("File too large", "VALIDATION");
  }

  const ext = extensionOf(input.fileName);
  if (
    !(FINANCE_ALLOWED_EXTENSIONS as readonly string[]).includes(ext) ||
    (input.mimeType && !FINANCE_ALLOWED_MIMES.has(input.mimeType))
  ) {
    throw new FinancialServiceError("Invalid file type", "VALIDATION");
  }

  const token = randomBytes(8).toString("hex");
  const relativePath = `finance/${transactionId}/file-${token}.${ext || "bin"}`;
  const storage = getStorageProvider();
  const stored = await storage.save(relativePath, input.buffer);

  try {
    const file = await prisma.transactionFile.create({
      data: {
        transactionId,
        path: stored.relativePath,
        fileName: input.fileName.slice(0, 255),
        mimeType: input.mimeType,
        sizeBytes: stored.sizeBytes,
        uploadedById: actor.id,
      },
    });

    await appendTransactionEvent(prisma, {
      transactionId,
      actorId: actor.id,
      type: "FILE_ADDED",
      meta: { fileId: file.id, fileName: file.fileName },
    });

    return findTransactionById(prisma, transactionId);
  } catch (error) {
    await storage.delete(stored.relativePath);
    throw error;
  }
}

export async function deleteTransactionFile(
  actor: Actor,
  transactionId: string,
  fileId: string,
) {
  await assertFinanceAccess(actor);

  return prisma.$transaction(async (tx) => {
    const row = await findTransactionById(tx, transactionId);
    if (!row) throw new FinancialServiceError("Not found", "NOT_FOUND");
    if (row.voidedAt) {
      throw new FinancialServiceError("Transaction is voided", "VOIDED");
    }

    const file = await tx.transactionFile.findFirst({
      where: { id: fileId, transactionId },
    });
    if (!file) throw new FinancialServiceError("Not found", "NOT_FOUND");

    await tx.transactionFile.delete({ where: { id: fileId } });
    await appendTransactionEvent(tx, {
      transactionId,
      actorId: actor.id,
      type: "FILE_REMOVED",
      meta: { fileId, fileName: file.fileName },
    });

    const storage = getStorageProvider();
    await storage.delete(file.path);

    return findTransactionById(tx, transactionId);
  });
}

export async function getDownloadableFinanceFile(actor: Actor, fileId: string) {
  await assertFinanceAccess(actor);

  const file = await prisma.transactionFile.findUnique({
    where: { id: fileId },
  });
  if (!file) throw new FinancialServiceError("Not found", "NOT_FOUND");

  const storage = getStorageProvider();
  if (!(await storage.exists(file.path))) {
    throw new FinancialServiceError("Not found", "NOT_FOUND");
  }

  return {
    relativePath: file.path,
    absolutePath: storage.resolveAbsolute(file.path),
    fileName: file.fileName,
    mimeType: file.mimeType ?? "application/octet-stream",
    sizeBytes: file.sizeBytes,
  };
}

export function unusedHash(buffer: Buffer) {
  return createHash("sha256").update(buffer).digest("hex").slice(0, 12);
}
