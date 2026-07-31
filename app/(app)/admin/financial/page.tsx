import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { FinanceCountersStrip } from "@/components/financial/counters";
import { LedgerExportLink } from "@/components/financial/ledger-export-link";
import { TransactionFilters } from "@/components/financial/transaction-filters";
import { TransactionTable } from "@/components/financial/transaction-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  getFinanceCounters,
  listTransactions,
} from "@/lib/services/financial/queries";
import {
  hasFinanceAccess,
  hasFinanceExportAccess,
} from "@/lib/services/financial/permissions";

export const metadata: Metadata = { title: "مالی" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function FinancialListPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasFinanceAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const filters = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v != null && v !== ""),
  );

  const [list, counters, companies, projects, canExport] = await Promise.all([
    listTransactions(actor, filters),
    getFinanceCounters(actor),
    prisma.company.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.project.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    hasFinanceExportAccess(actor),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="FINANCE"
          title="دفتر مالی"
          dwgNo="FIN-01"
          description={`${list.total} تراکنش`}
          className="border-b-0 pb-0"
        />
        <div className="flex flex-wrap gap-2">
          {canExport ? <LedgerExportLink values={filters} /> : null}
          <Link
            href="/admin/financial/forecast"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            پیش‌بینی نقدینگی
          </Link>
          <Link
            href="/admin/financial-reports"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            گزارش‌ها
          </Link>
          <Link
            href="/admin/financial/new"
            className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
          >
            تراکنش جدید
          </Link>
        </div>
      </div>
      <FinanceCountersStrip counters={counters} />
      <TransactionFilters
        values={filters}
        companies={companies}
        projects={projects}
      />
      <TransactionTable items={list.items} />
    </div>
  );
}
