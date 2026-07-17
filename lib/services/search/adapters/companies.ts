import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchCompanies } from "../permissions";

export async function searchCompanies(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchCompanies(actor.role)) return [];

  const rows = await prisma.company.findMany({
    where: {
      OR: [
        { id: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
        { nameEn: { contains: q, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      name: true,
      nameEn: true,
      kind: true,
      isActive: true,
      updatedAt: true,
    },
    orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => ({
    id: row.id,
    type: "COMPANY" as const,
    title: row.name,
    subtitle: `${row.kind}${row.isActive ? "" : " · غیرفعال"}`,
    description: snippet(row.nameEn),
    href: `/admin/organizations/companies/${row.id}`,
    score: scoreHit("COMPANY", q, row.name, [row.nameEn]),
  }));
}
