import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { OperationsCountersStrip } from "@/components/operations/counters/operations-counters";
import { ListPagination } from "@/components/operations/list-pagination";
import { MissionFilters } from "@/components/operations/missions/mission-filters";
import { MissionTable } from "@/components/operations/missions/mission-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { getOperationsCounters } from "@/lib/services/operations/counters";
import { listMissions } from "@/lib/services/operations/missions/queries";
import { hasMissionAccess } from "@/lib/services/operations/permissions";

export const metadata: Metadata = { title: "مأموریت‌ها" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function MissionsListPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasMissionAccess(actor))) redirect("/dashboard");
  const params = await searchParams;
  const filters = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v != null && v !== ""),
  );

  const [list, counters, companies] = await Promise.all([
    listMissions(actor, filters),
    getOperationsCounters(actor),
    prisma.company.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="OPERATIONS"
          title="مأموریت‌های اداری"
          dwgNo="OPS-01"
          description={`${list.total} مأموریت`}
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/missions/new"
          className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
        >
          مأموریت جدید
        </Link>
      </div>
      <OperationsCountersStrip counters={counters} showMissions />
      <MissionFilters values={filters} companies={companies} />
      <MissionTable items={list.items} />
      <ListPagination
        basePath="/admin/missions"
        total={list.total}
        skip={list.skip}
        take={list.take}
        params={filters}
      />
    </div>
  );
}
