import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { OperationsCountersStrip } from "@/components/operations/counters/operations-counters";
import { ListPagination } from "@/components/operations/list-pagination";
import { SiteVisitFilters } from "@/components/operations/site-visits/site-visit-filters";
import { SiteVisitTable } from "@/components/operations/site-visits/site-visit-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { getOperationsCounters } from "@/lib/services/operations/counters";
import {
  hasSiteVisitAccess,
  hasMissionAccess,
  listAssignedProjectIds,
} from "@/lib/services/operations/permissions";
import { listSiteVisits } from "@/lib/services/operations/site-visits/queries";

export const metadata: Metadata = { title: "بازدید کارگاه" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function SiteVisitsListPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasSiteVisitAccess(actor))) redirect("/dashboard");
  const canBypassAssignment = await hasMissionAccess(actor);
  const params = await searchParams;
  const filters = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v != null && v !== ""),
  );

  let projectWhere: { isActive: true; id?: { in: string[] } } = {
    isActive: true,
  };
  if (!canBypassAssignment) {
    const ids = await listAssignedProjectIds(prisma, user.id);
    projectWhere = { isActive: true, id: { in: ids } };
  }

  const [list, counters, projects] = await Promise.all([
    listSiteVisits(actor, filters),
    getOperationsCounters(actor),
    prisma.project.findMany({
      where: projectWhere,
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="OPERATIONS"
          title="بازدیدهای کارگاهی"
          dwgNo="OPS-04"
          description={`${list.total} بازدید`}
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/site-visits/new"
          className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
        >
          بازدید جدید
        </Link>
      </div>
      <OperationsCountersStrip
        counters={counters}
        showMissions={canBypassAssignment}
      />
      <SiteVisitFilters values={filters} projects={projects} />
      <SiteVisitTable items={list.items} />
      <ListPagination
        basePath="/admin/site-visits"
        total={list.total}
        skip={list.skip}
        take={list.take}
        params={filters}
      />
    </div>
  );
}
