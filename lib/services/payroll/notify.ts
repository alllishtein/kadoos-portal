import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  recipientIds,
  safeEmitNotification,
} from "@/lib/services/notifications/safe-emit";

type PayrollRunNotifyShape = {
  id: string;
  runNumber: string;
  employeeCount: number;
  netTotal: { toString(): string } | number | string;
  period: { label: string };
};

function runHref(id: string) {
  return `/admin/payroll/runs/${id}`;
}

async function listPayrollNotifyRecipientIds(): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: {
      isActive: true,
      role: { in: ["SUPER_ADMIN", "HR_MANAGER", "FINANCE_MANAGER"] },
    },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

/** Option A — call only after generate TX commits successfully. */
export function notifyPayrollGenerated(
  run: PayrollRunNotifyShape,
  actor: Actor,
) {
  void (async () => {
    const roleIds = await listPayrollNotifyRecipientIds();
    const recipients = recipientIds(roleIds, actor.id);
    if (recipients.length === 0) return;

    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "PAYROLL_GENERATED",
      vars: {
        runNumber: run.runNumber,
        periodLabel: run.period.label,
        employeeCount: String(run.employeeCount),
        netTotal: String(run.netTotal),
      },
      entityType: "PayrollRun",
      entityId: run.id,
      href: runHref(run.id),
      actorUserId: actor.id,
      payload: {
        runNumber: run.runNumber,
        employeeCount: run.employeeCount,
        netTotal: String(run.netTotal),
      },
    });
  })().catch((err) => console.error("[payroll.notify.generated]", err));
}

async function listPayrollApprovedRecipientIds(
  createdById: string,
): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: {
      isActive: true,
      OR: [
        { role: { in: ["SUPER_ADMIN", "HR_MANAGER"] } },
        { id: createdById },
      ],
    },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

/**
 * Option A — call only after approve TX commits successfully.
 * Recipients: SUPER_ADMIN, HR_MANAGER, run creator (exclude actor).
 */
export function notifyPayrollApproved(
  run: PayrollRunNotifyShape & { createdById: string },
  actor: Actor,
) {
  void (async () => {
    const roleIds = await listPayrollApprovedRecipientIds(run.createdById);
    const recipients = recipientIds(roleIds, actor.id);
    if (recipients.length === 0) return;

    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "PAYROLL_APPROVED",
      vars: {
        runNumber: run.runNumber,
        periodLabel: run.period.label,
        employeeCount: String(run.employeeCount),
        netTotal: String(run.netTotal),
      },
      entityType: "PayrollRun",
      entityId: run.id,
      href: runHref(run.id),
      actorUserId: actor.id,
      payload: {
        runNumber: run.runNumber,
        employeeCount: run.employeeCount,
        netTotal: String(run.netTotal),
      },
    });
  })().catch((err) => console.error("[payroll.notify.approved]", err));
}

/**
 * Option A — call only after pay TX commits successfully.
 * Recipients: SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER (exclude actor).
 */
export function notifyPayrollPaid(run: PayrollRunNotifyShape, actor: Actor) {
  void (async () => {
    const roleIds = await listPayrollNotifyRecipientIds();
    const recipients = recipientIds(roleIds, actor.id);
    if (recipients.length === 0) return;

    const amount = String(run.netTotal);
    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "PAYROLL_PAID",
      vars: {
        runNumber: run.runNumber,
        periodLabel: run.period.label,
        amount,
      },
      entityType: "PayrollRun",
      entityId: run.id,
      href: runHref(run.id),
      actorUserId: actor.id,
      payload: {
        runNumber: run.runNumber,
        amount,
      },
    });
  })().catch((err) => console.error("[payroll.notify.paid]", err));
}
