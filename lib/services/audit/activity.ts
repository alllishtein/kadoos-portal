import type { Prisma } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  AUDIT_MODULES,
  auditActorName,
  buildAuditHref,
  type AuditFeedItem,
  type AuditModule,
} from "./dto";
import {
  assertProfileActivityAccess,
  AuditServiceError,
} from "./permissions";
import { formatAuditDay, resolveAuditDateRange } from "./range";

const DEFAULT_PROFILE_ACTIVITY_DAYS = 90;

const optionalString = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().optional(),
);

const profileActivityQuerySchema = z.object({
  module: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z.enum(AUDIT_MODULES).optional(),
  ),
  from: optionalString,
  to: optionalString,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(25),
});

export type ProfileActivityFilters = {
  module?: AuditModule;
  from: string;
  to: string;
  page: number;
  pageSize: number;
};

export type ProfileActivityFeed = {
  items: AuditFeedItem[];
  total: number;
  page: number;
  pageSize: number;
  filters: ProfileActivityFilters;
  source: "ledger";
  completeHistory: false;
};

/**
 * Staff self-activity over AuditEvent only.
 * actorId is always the authenticated user — client cannot request another actor.
 */
export async function getProfileActivity(
  actor: Actor,
  raw: unknown,
): Promise<ProfileActivityFeed> {
  assertProfileActivityAccess(actor);

  const parsed = profileActivityQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new AuditServiceError("Invalid activity filters", "VALIDATION");
  }

  // Reject any attempted cross-user actor filter before parsing further.
  if (
    raw &&
    typeof raw === "object" &&
    !Array.isArray(raw) &&
    "actorId" in raw &&
    typeof (raw as { actorId?: unknown }).actorId === "string" &&
    (raw as { actorId: string }).actorId.trim() !== "" &&
    (raw as { actorId: string }).actorId !== actor.id
  ) {
    throw new AuditServiceError("Forbidden", "FORBIDDEN");
  }

  const { module, page, pageSize } = parsed.data;
  const range = resolveAuditDateRange(
    parsed.data.from,
    parsed.data.to,
    DEFAULT_PROFILE_ACTIVITY_DAYS,
  );

  const where: Prisma.AuditEventWhereInput = {
    actorId: actor.id,
    occurredAt: { gte: range.from, lte: range.to },
    ...(module ? { module } : {}),
  };

  const skip = (page - 1) * pageSize;
  const [rows, total] = await Promise.all([
    prisma.auditEvent.findMany({
      where,
      orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
      skip,
      take: pageSize,
      select: {
        id: true,
        module: true,
        eventType: true,
        entityType: true,
        entityId: true,
        actorId: true,
        actorName: true,
        occurredAt: true,
        summary: true,
        metadata: true,
      },
    }),
    prisma.auditEvent.count({ where }),
  ]);

  const items: AuditFeedItem[] = rows.map((row) => ({
    id: row.id,
    module: row.module,
    eventType: row.eventType,
    entityType: row.entityType,
    entityId: row.entityId,
    actorId: row.actorId,
    actorName: row.actorName?.trim()
      ? row.actorName
      : auditActorName(row.actorId, null),
    occurredAt: row.occurredAt,
    summary: row.summary,
    href: buildAuditHref(row.entityType, row.entityId, row.metadata),
  }));

  return {
    items,
    total,
    page,
    pageSize,
    source: "ledger",
    completeHistory: false,
    filters: {
      module,
      from: formatAuditDay(range.from),
      to: formatAuditDay(range.to),
      page,
      pageSize,
    },
  };
}
