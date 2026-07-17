import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchProjects } from "../permissions";

export async function searchProjects(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchProjects(actor.role)) return [];

  const rows = await prisma.project.findMany({
    where: {
      OR: [
        { id: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
        { code: { contains: q, mode: "insensitive" } },
        { caseNumber: { contains: q, mode: "insensitive" } },
        { zone: { contains: q, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      name: true,
      code: true,
      caseNumber: true,
      zone: true,
      isActive: true,
      updatedAt: true,
      company: { select: { name: true } },
    },
    orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => ({
    id: row.id,
    type: "PROJECT" as const,
    title: row.name,
    subtitle: [
      row.code,
      row.company?.name,
      row.isActive ? null : "غیرفعال",
    ]
      .filter(Boolean)
      .join(" · "),
    description: snippet(
      [row.caseNumber, row.zone].filter(Boolean).join(" · ") || null,
    ),
    href: `/admin/organizations/projects/${row.id}`,
    score: scoreHit("PROJECT", q, row.name, [
      row.code,
      row.caseNumber,
      row.zone,
    ]),
  }));
}
