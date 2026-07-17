import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import { payslipStoragePath } from "./storage";

/**
 * Delete cached PDF file + PayslipArtifact row for one line.
 * Does not touch PayrollAccessEvent history.
 * Failures are logged by callers; this function swallows file-missing errors.
 */
export async function cleanupPayslipArtifact(lineId: string): Promise<void> {
  const storage = getStorageProvider();
  const artifact = await prisma.payslipArtifact.findUnique({
    where: { lineId },
    select: { id: true, storagePath: true },
  });

  const relativePath = artifact?.storagePath ?? payslipStoragePath(lineId);

  try {
    await storage.delete(relativePath);
  } catch (error) {
    console.warn(
      `[payroll.payslip.cleanup] storage delete failed for line ${lineId}`,
      error,
    );
  }

  if (artifact) {
    await prisma.payslipArtifact.delete({
      where: { lineId },
    });
  }
}

/**
 * Best-effort cleanup of all payslip artifacts for a payroll run.
 * Used after PAID → VOIDED. Individual line failures are logged; others continue.
 */
export async function cleanupRunPayslipArtifacts(runId: string): Promise<{
  attempted: number;
  failed: number;
}> {
  const lines = await prisma.payrollLine.findMany({
    where: { runId },
    select: { id: true },
  });

  let failed = 0;
  for (const line of lines) {
    try {
      await cleanupPayslipArtifact(line.id);
    } catch (error) {
      failed += 1;
      console.warn(
        `[payroll.payslip.cleanup] failed for line ${line.id} (run ${runId})`,
        error,
      );
    }
  }

  return { attempted: lines.length, failed };
}
