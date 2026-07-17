/**
 * Ops runbook entrypoint for AuditEvent retention (Search M4).
 *
 * Usage:
 *   npx tsx scripts/audit-retention.ts --dry-run
 *   npx tsx scripts/audit-retention.ts --execute
 *   npx tsx scripts/audit-retention.ts --dry-run --months=36
 *
 * Requires DATABASE_URL and AUDIT_RETENTION_ACTOR_ID (a SUPER_ADMIN user id).
 * Never touches domain *Event tables. No cron.
 */
import "dotenv/config";

import { prisma } from "../lib/db/prisma";
import { runAuditRetention } from "../lib/services/audit/retention";

function flag(name: string): boolean {
  return process.argv.includes(name);
}

function argValue(prefix: string): string | undefined {
  const hit = process.argv.find((part) => part.startsWith(prefix));
  if (!hit) return undefined;
  return hit.slice(prefix.length) || undefined;
}

async function main() {
  const dryRun = !flag("--execute");
  const monthsRaw = argValue("--months=");
  const retainMonths = monthsRaw ? Number(monthsRaw) : undefined;
  const actorId = process.env.AUDIT_RETENTION_ACTOR_ID?.trim();

  if (!actorId) {
    throw new Error("Set AUDIT_RETENTION_ACTOR_ID to a SUPER_ADMIN user id");
  }

  const actor = await prisma.user.findUnique({
    where: { id: actorId },
    select: { id: true, role: true, isActive: true },
  });
  if (!actor?.isActive) {
    throw new Error("AUDIT_RETENTION_ACTOR_ID user not found or inactive");
  }

  const result = await runAuditRetention(
    { id: actor.id, role: actor.role },
    { dryRun, retainMonths },
  );

  console.info(
    JSON.stringify(
      {
        ...result,
        cutoff: result.cutoff.toISOString(),
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error("[audit-retention]", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
