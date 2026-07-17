import { readFile } from "node:fs/promises";

import { Prisma } from "@prisma/client";

import { getStorageProvider } from "@/lib/providers/storage";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { PayrollServiceError } from "../errors";

export function payslipStoragePath(lineId: string): string {
  return `payroll/payslips/${lineId}.pdf`;
}

export function buildPayslipFileName(input: {
  employeeNumber: string;
  year: number;
  month: number;
}): string {
  const month = String(input.month).padStart(2, "0");
  const safeNumber = input.employeeNumber.replace(/[^\w.-]+/g, "_");
  return `payslip-${safeNumber}-${input.year}-${month}.pdf`;
}

export async function findPayslipArtifact(db: DbClient, lineId: string) {
  return db.payslipArtifact.findUnique({
    where: { lineId },
    select: {
      id: true,
      lineId: true,
      storagePath: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      generatedAt: true,
    },
  });
}

/**
 * Persist PDF bytes privately and upsert PayslipArtifact metadata.
 * Never returns absolute paths to API/UI callers.
 */
export async function savePayslipArtifact(
  db: DbClient,
  input: {
    lineId: string;
    buffer: Buffer;
    fileName: string;
    generatedById: string | null;
  },
) {
  const storage = getStorageProvider();
  const relativePath = payslipStoragePath(input.lineId);
  const stored = await storage.save(relativePath, input.buffer);

  try {
    return await db.payslipArtifact.upsert({
      where: { lineId: input.lineId },
      create: {
        lineId: input.lineId,
        storagePath: stored.relativePath,
        fileName: input.fileName.slice(0, 255),
        mimeType: "application/pdf",
        sizeBytes: stored.sizeBytes,
        generatedById: input.generatedById,
        generatedAt: new Date(),
      },
      update: {
        storagePath: stored.relativePath,
        fileName: input.fileName.slice(0, 255),
        mimeType: "application/pdf",
        sizeBytes: stored.sizeBytes,
        generatedById: input.generatedById,
        generatedAt: new Date(),
      },
      select: {
        id: true,
        lineId: true,
        storagePath: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        generatedAt: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await findPayslipArtifact(db, input.lineId);
      if (existing) return existing;
    }
    await storage.delete(stored.relativePath).catch(() => undefined);
    throw error;
  }
}

/** Read cached PDF bytes if artifact row + file both exist. */
export async function readPayslipArtifactBytes(artifact: {
  storagePath: string;
}): Promise<Buffer | null> {
  const storage = getStorageProvider();
  if (!(await storage.exists(artifact.storagePath))) {
    return null;
  }
  try {
    return await readFile(storage.resolveAbsolute(artifact.storagePath));
  } catch {
    throw new PayrollServiceError("Payslip file unreadable", "NOT_FOUND");
  }
}
