import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchRecruitment } from "../permissions";

export async function searchRecruitment(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchRecruitment(actor.role)) return [];

  const rows = await prisma.cooperationSubmission.findMany({
    where: {
      status: { not: "DRAFT" },
      OR: [
        { id: { contains: q, mode: "insensitive" } },
        { fullName: { contains: q, mode: "insensitive" } },
        { mobile: { contains: q } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      fullName: true,
      mobile: true,
      email: true,
      status: true,
      discipline: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => ({
    id: row.id,
    type: "RECRUITMENT" as const,
    title: row.fullName,
    subtitle: `${row.discipline} · ${row.status}`,
    description: snippet(row.email ?? row.mobile),
    href: `/admin/recruitment/${row.id}`,
    score: scoreHit("RECRUITMENT", q, row.fullName, [row.mobile, row.email]),
  }));
}
