import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  AUDIT_MODULE_LABELS_FA,
  buildAuditHref,
} from "@/lib/services/audit/dto";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchAudit } from "../permissions";

export async function searchAudit(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchAudit(actor.role)) return [];

  const rows = await prisma.auditEvent.findMany({
    where: {
      OR: [
        { id: { contains: q, mode: "insensitive" } },
        { summary: { contains: q, mode: "insensitive" } },
        { searchText: { contains: q, mode: "insensitive" } },
        { entityId: { contains: q, mode: "insensitive" } },
        { actorName: { contains: q, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      summary: true,
      searchText: true,
      module: true,
      entityType: true,
      entityId: true,
      actorName: true,
      occurredAt: true,
      metadata: true,
      sensitivity: true,
    },
    orderBy: { occurredAt: "desc" },
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => ({
    id: row.id,
    type: "AUDIT_EVENT" as const,
    title: row.summary,
    subtitle: `${AUDIT_MODULE_LABELS_FA[row.module]} · ${row.entityType}`,
    description: snippet(
      row.sensitivity === "SENSITIVE"
        ? row.actorName
        : (row.searchText ?? row.actorName),
    ),
    href: buildAuditHref(row.entityType, row.entityId, row.metadata),
    score: scoreHit("AUDIT_EVENT", q, row.summary, [
      row.searchText,
      row.entityId,
      row.actorName,
    ]),
  }));
}
