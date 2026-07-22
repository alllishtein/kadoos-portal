import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CompanyFilters } from "@/components/organizations/company-filters";
import { CompanyForm } from "@/components/organizations/company-form";
import { CompanyTable } from "@/components/organizations/company-table";
import { OrganizationsPagination } from "@/components/organizations/organizations-pagination";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listCompanies } from "@/lib/services/crm-admin/companies/queries";
import { hasCrmAdminAccess } from "@/lib/services/crm-admin/permissions";

export const metadata: Metadata = { title: "شرکت‌ها" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function CompaniesPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasCrmAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const createMode = params.create === "1";
  const list = await listCompanies(actor, {
    page: params.page,
    pageSize: params.pageSize,
    q: params.q,
    kind: params.kind,
    isActive: params.isActive,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="ORGANIZATIONS"
          title="شرکت‌ها"
          dwgNo="ORG-01"
          description={`${list.total} شرکت`}
          className="border-b-0 pb-0"
        />
        <div className="flex gap-2">
          <Link
            href="/admin/organizations"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            بازگشت
          </Link>
          {createMode ? (
            <Link
              href="/admin/organizations/companies"
              className="border border-ink/25 px-3 py-2 text-sm"
            >
              لغو ایجاد
            </Link>
          ) : (
            <Link
              href="/admin/organizations/companies?create=1"
              className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
            >
              شرکت جدید
            </Link>
          )}
        </div>
      </div>

      {createMode ? (
        <section className="border border-ink/20 p-4">
          <h2 className="mb-4 text-sm font-semibold">ایجاد شرکت</h2>
          <CompanyForm mode="create" />
        </section>
      ) : null}

      <CompanyFilters values={params} />
      <CompanyTable items={list.items} />
      <OrganizationsPagination
        basePath="/admin/organizations/companies"
        total={list.total}
        page={list.page}
        pageSize={list.pageSize}
        params={params}
      />
    </div>
  );
}
