/**
 * N4 production-readiness verification script.
 * Run: npx tsx scripts/verify-n4-dispatch.ts
 */
import "dotenv/config";

import { Role } from "@prisma/client";

import { prisma } from "../lib/db/prisma";
import { resetEmailProviderCache } from "../lib/providers/email";
import { resetSmsProviderCache } from "../lib/providers/sms";
import { emitNotification } from "../lib/services/notifications/emit";
import { processDispatchBatch } from "../lib/services/notifications/dispatch/process";
import { runDispatchAsAdmin } from "../lib/services/notifications/dispatch/run";
import { NotificationServiceError } from "../lib/services/notifications/errors";

type StatusCounts = Record<string, number>;

async function countByStatus(): Promise<StatusCounts> {
  const rows = await prisma.notificationDelivery.groupBy({
    by: ["status"],
    where: { channel: { in: ["SMS", "EMAIL"] } },
    _count: { _all: true },
  });
  const out: StatusCounts = {
    PENDING: 0,
    SENDING: 0,
    SENT: 0,
    FAILED: 0,
    SKIPPED: 0,
    CANCELLED: 0,
  };
  for (const row of rows) {
    out[row.status] = row._count._all;
  }
  return out;
}

function redactDelivery(row: Record<string, unknown>) {
  return {
    id: row.id,
    notificationId: row.notificationId,
    channel: row.channel,
    status: row.status,
    attemptCount: row.attemptCount,
    maxAttempts: row.maxAttempts,
    nextAttemptAt: row.nextAttemptAt,
    sentAt: row.sentAt,
    lastError: row.lastError,
    provider: row.provider,
    providerMessageId: row.providerMessageId,
    destination: row.destination,
    updatedAt: row.updatedAt,
    createdAt: row.createdAt,
  };
}

async function getSuperAdmin() {
  const user = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN, isActive: true },
    select: { id: true, mobile: true, email: true },
  });
  if (!user) throw new Error("No SUPER_ADMIN user found");
  return user;
}

async function getNonAdmin() {
  const user = await prisma.user.findFirst({
    where: { role: Role.FIELD_INSPECTOR, isActive: true },
    select: { id: true, role: true },
  });
  if (!user) throw new Error("No FIELD_INSPECTOR user found");
  return user;
}

async function createPendingDeliveries(
  userId: string,
  count: number,
): Promise<string[]> {
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    const result = await emitNotification({
      recipientUserIds: [userId],
      eventKey: "SYSTEM_TEST",
      vars: { message: `N4 verify batch ${Date.now()}-${i}` },
      channels: ["SMS", "EMAIL"],
      href: "/notifications",
    });
    ids.push(...result.created);
  }
  return ids;
}

async function countPendingSmsEmail(): Promise<number> {
  return prisma.notificationDelivery.count({
    where: {
      channel: { in: ["SMS", "EMAIL"] },
      status: "PENDING",
    },
  });
}

async function runWithEnv(
  env: Record<string, string | undefined>,
  fn: () => Promise<void>,
) {
  const saved: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(env)) {
    saved[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  resetSmsProviderCache();
  resetEmailProviderCache();
  try {
    await fn();
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    resetSmsProviderCache();
    resetEmailProviderCache();
  }
}

async function testCronAuth(): Promise<{
  invalidSecret: number;
  missingSecret: number;
}> {
  if (!process.env.CRON_SECRET?.trim()) {
    process.env.CRON_SECRET = "verify-n4-test-secret";
  }
  const { POST } = await import("../app/api/cron/notifications/dispatch/route");
  const bad = await POST(
    new Request("http://localhost/api/cron/notifications/dispatch", {
      method: "POST",
      headers: { Authorization: "Bearer wrong-secret" },
    }),
  );
  const missing = await POST(
    new Request("http://localhost/api/cron/notifications/dispatch", {
      method: "POST",
    }),
  );
  return { invalidSecret: bad.status, missingSecret: missing.status };
}

async function testAdminAuth(): Promise<{ forbidden: boolean }> {
  const inspector = await getNonAdmin();
  try {
    await runDispatchAsAdmin(
      { id: inspector.id, role: inspector.role },
      { batchSize: 1 },
    );
    return { forbidden: false };
  } catch (error) {
    return {
      forbidden:
        error instanceof NotificationServiceError && error.code === "FORBIDDEN",
    };
  }
}

async function checkMaskedDestinations(): Promise<{
  total: number;
  rawLeaks: number;
  samples: string[];
}> {
  const deliveries = await prisma.notificationDelivery.findMany({
    where: { channel: { in: ["SMS", "EMAIL"] }, destination: { not: null } },
    select: { destination: true, channel: true },
    take: 100,
  });
  const users = await prisma.user.findMany({
    select: { mobile: true, email: true },
  });
  const rawMobiles = new Set(users.map((u) => u.mobile).filter(Boolean));
  const rawEmails = new Set(
    users.map((u) => u.email?.toLowerCase()).filter(Boolean) as string[],
  );

  let rawLeaks = 0;
  for (const d of deliveries) {
    if (!d.destination) continue;
    if (d.channel === "SMS" && rawMobiles.has(d.destination)) rawLeaks += 1;
    if (
      d.channel === "EMAIL" &&
      rawEmails.has(d.destination.toLowerCase())
    ) {
      rawLeaks += 1;
    }
  }
  return {
    total: deliveries.length,
    rawLeaks,
    samples: deliveries.slice(0, 5).map((d) => d.destination!),
  };
}

async function main() {
  const report: Record<string, unknown> = {};

  if (!process.env.CRON_SECRET?.trim()) {
    process.env.CRON_SECRET = "verify-n4-test-secret";
  }
  if (!process.env.DISPATCH_STALE_SENDING_SEC) {
    process.env.DISPATCH_STALE_SENDING_SEC = "300";
  }

  const admin = await getSuperAdmin();

  // ── 1. Backlog drain ─────────────────────────────────────────────────────
  report.backlogBefore = await countByStatus();
  const manualStats = await runDispatchAsAdmin(
    { id: admin.id, role: Role.SUPER_ADMIN },
    { batchSize: 100, channel: "ALL" },
  );
  report.manualDispatch = manualStats;
  report.backlogAfterDrain = await countByStatus();

  // ── 2. Concurrent dispatch ───────────────────────────────────────────────
  await createPendingDeliveries(admin.id, 6);
  const concurrentBefore = await countByStatus();
  const pendingBefore = await prisma.notificationDelivery.findMany({
    where: { status: "PENDING", channel: { in: ["SMS", "EMAIL"] } },
    select: { id: true, notificationId: true, channel: true },
  });
  const [runA, runB] = await Promise.all([
    processDispatchBatch({ batchSize: 50, channel: "ALL" }),
    processDispatchBatch({ batchSize: 50, channel: "ALL" }),
  ]);
  const pendingAfter = await prisma.notificationDelivery.findMany({
    where: {
      id: { in: pendingBefore.map((r) => r.id) },
    },
    select: { id: true, status: true, channel: true, attemptCount: true },
  });
  const statusTally = pendingAfter.reduce<Record<string, number>>((acc, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1;
    return acc;
  }, {});
  const duplicateClaims = pendingAfter.filter((r) => r.attemptCount > 1);
  report.concurrent = {
    runA,
    runB,
    countsBefore: concurrentBefore,
    countsAfter: await countByStatus(),
    trackedRows: pendingBefore.length,
    finalStatusTally: statusTally,
    rowsWithAttemptCountGt1: duplicateClaims.length,
    duplicateClaimsSample: duplicateClaims.slice(0, 3),
  };

  // ── 3. Retry verification ────────────────────────────────────────────────
  await createPendingDeliveries(admin.id, 1);
  const transientDelivery = await prisma.notificationDelivery.findFirst({
    where: { status: "PENDING", channel: "EMAIL" },
    orderBy: { createdAt: "desc" },
  });

  let transientSnapshot: Record<string, unknown> | null = null;
  if (transientDelivery) {
    await runWithEnv(
      {
        SMTP_HOST: "127.0.0.1",
        SMTP_PORT: "19999",
        SMTP_USER: "test",
        SMTP_PASS: "test",
        SMS_PROVIDER: "console",
      },
      async () => {
        await processDispatchBatch({ batchSize: 5, channel: "EMAIL" });
      },
    );
    const row = await prisma.notificationDelivery.findUnique({
      where: { id: transientDelivery.id },
    });
    transientSnapshot = row ? redactDelivery(row as Record<string, unknown>) : null;
  }

  await createPendingDeliveries(admin.id, 1);
  const permanentDelivery = await prisma.notificationDelivery.findFirst({
    where: { status: "PENDING", channel: "EMAIL" },
    orderBy: { createdAt: "desc" },
  });

  let permanentSnapshot: Record<string, unknown> | null = null;
  if (permanentDelivery) {
    const savedEmail = admin.email;
    await prisma.user.update({
      where: { id: admin.id },
      data: { email: null },
    });
    try {
      await runWithEnv(
        { SMS_PROVIDER: "console", SMTP_HOST: "" },
        async () => {
          await processDispatchBatch({ batchSize: 5, channel: "EMAIL" });
        },
      );
    } finally {
      if (savedEmail) {
        await prisma.user.update({
          where: { id: admin.id },
          data: { email: savedEmail },
        });
      }
    }
    const row = await prisma.notificationDelivery.findUnique({
      where: { id: permanentDelivery.id },
    });
    permanentSnapshot = row ? redactDelivery(row as Record<string, unknown>) : null;
  }

  report.retry = {
    transient: transientSnapshot,
    permanent: permanentSnapshot,
  };

  // ── 4. Stale recovery ────────────────────────────────────────────────────
  await createPendingDeliveries(admin.id, 1);
  const staleCandidate = await prisma.notificationDelivery.findFirst({
    where: { status: "PENDING", channel: "SMS" },
    orderBy: { createdAt: "desc" },
  });
  if (staleCandidate) {
    const staleSec = Number(process.env.DISPATCH_STALE_SENDING_SEC ?? "300");
    const staleAt = new Date(Date.now() - (staleSec + 60) * 1000);
    await prisma.notificationDelivery.update({
      where: { id: staleCandidate.id },
      data: {
        status: "SENDING",
        attemptCount: 1,
        updatedAt: staleAt,
      },
    });
    const recoverStats = await processDispatchBatch({ batchSize: 5, channel: "SMS" });
    const row = await prisma.notificationDelivery.findUnique({
      where: { id: staleCandidate.id },
    });
    report.staleRecovery = {
      recoverStats,
      row: row ? redactDelivery(row as Record<string, unknown>) : null,
      forcedStaleAt: staleAt.toISOString(),
    };
  }

  // ── 5. Provider verification ─────────────────────────────────────────────
  const providerSamples: Record<string, unknown> = {};

  await createPendingDeliveries(admin.id, 1);
  await runWithEnv({ SMS_PROVIDER: "console", SMTP_HOST: "" }, async () => {
    await processDispatchBatch({ batchSize: 4, channel: "ALL" });
  });
  providerSamples.console = await prisma.notificationDelivery.findMany({
    where: {
      status: "SENT",
      provider: "console",
      channel: { in: ["SMS", "EMAIL"] },
    },
    orderBy: { sentAt: "desc" },
    take: 4,
    select: {
      channel: true,
      provider: true,
      providerMessageId: true,
      destination: true,
    },
  });

  const hasMelipayamak =
    Boolean(process.env.MELIPAYAMAK_API_KEY?.trim()) ||
    (Boolean(process.env.MELIPAYAMAK_USERNAME?.trim()) &&
      Boolean(process.env.MELIPAYAMAK_PASSWORD?.trim()));
  providerSamples.melipayamakCredentialsPresent = hasMelipayamak;
  providerSamples.melipayamakSenderConfigured = Boolean(
    process.env.SMS_SENDER_NUMBER?.trim(),
  );
  if (hasMelipayamak && process.env.SMS_SENDER_NUMBER?.trim()) {
    await createPendingDeliveries(admin.id, 1);
    await runWithEnv({ SMS_PROVIDER: "melipayamak", SMTP_HOST: "" }, async () => {
      await processDispatchBatch({ batchSize: 2, channel: "SMS" });
    });
    providerSamples.melipayamak = await prisma.notificationDelivery.findFirst({
      where: { channel: "SMS", provider: "melipayamak" },
      orderBy: { updatedAt: "desc" },
      select: {
        channel: true,
        provider: true,
        status: true,
        lastError: true,
        destination: true,
      },
    });
  } else {
    providerSamples.melipayamak = "skipped — credentials not configured in .env";
  }

  const hasSmtp = Boolean(process.env.SMTP_HOST?.trim());
  providerSamples.smtpConfiguredInEnv = hasSmtp;
  if (hasSmtp) {
    await createPendingDeliveries(admin.id, 1);
    await runWithEnv({ SMS_PROVIDER: "console" }, async () => {
      await processDispatchBatch({ batchSize: 2, channel: "EMAIL" });
    });
    providerSamples.smtp = await prisma.notificationDelivery.findFirst({
      where: { channel: "EMAIL", provider: "smtp" },
      orderBy: { updatedAt: "desc" },
      select: {
        channel: true,
        provider: true,
        status: true,
        lastError: true,
        destination: true,
      },
    });
  } else {
    providerSamples.smtp = "skipped — SMTP_HOST not configured in .env";
  }

  report.providers = providerSamples;

  // ── 6. Security ──────────────────────────────────────────────────────────
  report.security = {
    maskedDestinations: await checkMaskedDestinations(),
    cronAuth: await testCronAuth(),
    adminAuth: await testAdminAuth(),
    cronSecretConfigured: Boolean(process.env.CRON_SECRET?.trim()),
  };

  // ── 7. Performance ───────────────────────────────────────────────────────
  const perf: Record<string, unknown> = {};
  for (const size of [10, 50, 100] as const) {
    await createPendingDeliveries(admin.id, size);
    const pending = await countPendingSmsEmail();
    const stats = await processDispatchBatch({
      batchSize: size * 2,
      channel: "ALL",
    });
    perf[`notifications_${size}`] = {
      notificationsCreated: size,
      deliveryRowsExpected: size * 2,
      pendingBeforeRun: pending,
      stats,
    };
  }
  report.performance = perf;

  report.backlogFinal = await countByStatus();

  console.log(JSON.stringify(report, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
