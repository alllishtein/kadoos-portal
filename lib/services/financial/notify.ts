import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  recipientIds,
  safeEmitNotification,
} from "@/lib/services/notifications/safe-emit";

type TransactionNotifyShape = {
  id: string;
  transactionNumber: string;
  createdById: string;
};

function transactionHref(id: string) {
  return `/admin/financial/${id}`;
}

async function listSuperAdminUserIds(): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: { isActive: true, role: "SUPER_ADMIN" },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

export function notifyTransactionVoided(
  transaction: TransactionNotifyShape,
  actor: Actor,
) {
  void (async () => {
    const adminIds = await listSuperAdminUserIds();
    const recipients = recipientIds(
      [...adminIds, transaction.createdById],
      actor.id,
    );
    if (recipients.length === 0) return;

    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "TRANSACTION_VOIDED",
      vars: { transactionNumber: transaction.transactionNumber },
      entityType: "Transaction",
      entityId: transaction.id,
      href: transactionHref(transaction.id),
      actorUserId: actor.id,
      payload: { transactionNumber: transaction.transactionNumber },
    });
  })().catch((err) => console.error("[financial.notify.voided]", err));
}
