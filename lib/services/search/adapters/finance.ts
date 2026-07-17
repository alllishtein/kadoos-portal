import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchFinance } from "../permissions";

export async function searchFinance(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchFinance(actor.role)) return [];

  const rows = await prisma.transaction.findMany({
    where: {
      voidedAt: null,
      OR: [
        { id: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { companyLabel: { contains: q, mode: "insensitive" } },
        { transactionNumber: { contains: q, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      transactionNumber: true,
      description: true,
      companyLabel: true,
      type: true,
      amount: true,
      updatedAt: true,
      company: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => ({
    id: row.id,
    type: "TRANSACTION" as const,
    title: row.transactionNumber,
    subtitle: `${row.type} · ${row.amount.toString()}`,
    description: snippet(
      row.description ?? row.company?.name ?? row.companyLabel,
    ),
    href: `/admin/financial/${row.id}`,
    score: scoreHit("TRANSACTION", q, row.transactionNumber, [
      row.description,
      row.companyLabel,
      row.company?.name,
    ]),
  }));
}
