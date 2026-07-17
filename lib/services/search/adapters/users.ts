import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchUsers } from "../permissions";

export async function searchUsers(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchUsers(actor.role)) return [];

  const rows = await prisma.user.findMany({
    where: {
      OR: [
        { id: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
        { mobile: { contains: q } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      name: true,
      mobile: true,
      email: true,
      role: true,
      isActive: true,
      updatedAt: true,
    },
    orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => {
    const title = row.name?.trim() || row.mobile || row.id;
    return {
      id: row.id,
      type: "USER" as const,
      title,
      subtitle: `${row.role}${row.isActive ? "" : " · غیرفعال"}`,
      description: snippet(row.email ?? row.mobile),
      href: `/admin/users/${row.id}`,
      score: scoreHit("USER", q, title, [row.name, row.mobile, row.email]),
    };
  });
}
