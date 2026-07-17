import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  recipientIds,
  safeEmitNotification,
} from "@/lib/services/notifications/safe-emit";

function payslipHref(lineId: string) {
  return `/payroll/${lineId}`;
}

/**
 * Option A — call only after payPayrollRun TX commits successfully.
 * Emits one PAYROLL_PAYSLIP_READY per participating employee line.
 * Skips inactive users and orphaned profiles without a linked userId.
 */
export function notifyPayrollPayslipReady(runId: string, actor: Actor) {
  void (async () => {
    const run = await prisma.payrollRun.findUnique({
      where: { id: runId },
      select: {
        id: true,
        runNumber: true,
        status: true,
        period: { select: { label: true } },
        lines: {
          select: {
            id: true,
            employeeName: true,
            netAmount: true,
            employee: {
              select: {
                userId: true,
                user: {
                  select: { id: true, name: true, isActive: true },
                },
              },
            },
          },
        },
      },
    });

    if (!run || run.status !== "PAID") return;

    for (const line of run.lines) {
      const user = line.employee?.user;
      const userId = line.employee?.userId;
      if (!userId || !user?.isActive) continue;

      const recipients = recipientIds([userId], actor.id);
      if (recipients.length === 0) continue;

      const employeeName =
        line.employeeName?.trim() || user.name?.trim() || "کارمند";
      const netAmount = String(line.netAmount);

      safeEmitNotification({
        recipientUserIds: recipients,
        eventKey: "PAYROLL_PAYSLIP_READY",
        vars: {
          runNumber: run.runNumber,
          periodLabel: run.period.label,
          netAmount,
          employeeName,
        },
        entityType: "PayrollLine",
        entityId: line.id,
        href: payslipHref(line.id),
        actorUserId: actor.id,
        payload: {
          runNumber: run.runNumber,
          periodLabel: run.period.label,
          netAmount,
          employeeName,
          lineId: line.id,
        },
      });
    }
  })().catch((err) => console.error("[payroll.notify.payslip-ready]", err));
}
