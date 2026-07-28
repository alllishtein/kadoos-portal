import { prisma } from "@/lib/db/prisma";

const ONLINE_WINDOW_MS = 2 * 60 * 1000;

export type PresenceDto = {
  userId: string;
  status: "ONLINE" | "OFFLINE";
  lastSeenAt: string;
};

function deriveStatus(
  storedStatus: "ONLINE" | "OFFLINE",
  lastSeenAt: Date,
  now: Date,
): "ONLINE" | "OFFLINE" {
  if (storedStatus !== "ONLINE") {
    return "OFFLINE";
  }
  return now.getTime() - lastSeenAt.getTime() <= ONLINE_WINDOW_MS
    ? "ONLINE"
    : "OFFLINE";
}

export async function heartbeat(actorId: string): Promise<PresenceDto> {
  const now = new Date();
  const row = await prisma.userPresence.upsert({
    where: { userId: actorId },
    create: {
      userId: actorId,
      status: "ONLINE",
      lastSeenAt: now,
    },
    update: {
      status: "ONLINE",
      lastSeenAt: now,
    },
  });

  return {
    userId: row.userId,
    status: deriveStatus(row.status, row.lastSeenAt, now),
    lastSeenAt: row.lastSeenAt.toISOString(),
  };
}

/** Best-effort offline marker; never throws when the row is missing. */
export async function setOffline(actorId: string): Promise<void> {
  try {
    await prisma.userPresence.updateMany({
      where: { userId: actorId },
      data: { status: "OFFLINE" },
    });
  } catch {
    // Fire-and-forget for beforeunload clients.
  }
}

export async function getPresenceBatch(
  userIds: string[],
): Promise<PresenceDto[]> {
  const uniqueIds = [...new Set(userIds)].filter(Boolean);
  if (uniqueIds.length === 0) {
    return [];
  }

  const now = new Date();
  const rows = await prisma.userPresence.findMany({
    where: { userId: { in: uniqueIds } },
    select: { userId: true, status: true, lastSeenAt: true },
  });

  const byUserId = new Map(rows.map((row) => [row.userId, row]));

  return uniqueIds.map((userId) => {
    const row = byUserId.get(userId);
    if (!row) {
      return {
        userId,
        status: "OFFLINE" as const,
        lastSeenAt: now.toISOString(),
      };
    }
    return {
      userId: row.userId,
      status: deriveStatus(row.status, row.lastSeenAt, now),
      lastSeenAt: row.lastSeenAt.toISOString(),
    };
  });
}
