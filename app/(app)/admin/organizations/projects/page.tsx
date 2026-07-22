import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { OrganizationsPagination } from "@/components/organizations/organizations-pagination";
import { ProjectFilters } from "@/components/organizations/project-filters";
import { ProjectForm } from "@/components/organizations/project-form";
import { ProjectTable } from "@/components/organizations/project-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listCompanies } from "@/lib/services/crm-admin/companies/queries";
import { hasCrmAdminAccess } from "@/lib/services/crm-admin/permissions";
import { listProjects } from "@/lib/services/crm-admin/projects/queries";

export const metadata: Metadata = { title: "پروژه‌ها" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function ProjectsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasCrmAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const createMode = params.create === "1";
  const [list, companies] = await Promise.all([
    listProjects(actor, {
      page: params.page,
      pageSize: params.pageSize,
      q: params.q,
      companyId: params.companyId,
      isActive: params.isActive,
    }),
    listCompanies(actor, { page: 1, pageSize: 100 }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="ORGANIZATIONS"
          title="پروژه‌ها"
          dwgNo="ORG-02"
          description={`${list.total} پروژه`}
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
              href="/admin/organizations/projects"
              className="border border-ink/25 px-3 py-2 text-sm"
            >
              لغو ایجاد
            </Link>
          ) : (
            <Link
              href="/admin/organizations/projects?create=1"
              className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
            >
              پروژه جدید
            </Link>
          )}
        </div>
      </div>

      {createMode ? (
        <section className="border border-ink/20 p-4">
          <h2 className="mb-4 text-sm font-semibold">ایجاد پروژه</h2>
          <ProjectForm
            mode="create"
            companies={companies.items.map((c) => ({
              id: c.id,
              name: c.name,
              isActive: c.isActive,
            }))}
          />
        </section>
      ) : null}

      <ProjectFilters
        values={params}
        companies={companies.items.map((c) => ({ id: c.id, name: c.name }))}
      />
      <ProjectTable items={list.items} />
      <OrganizationsPagination
        basePath="/admin/organizations/projects"
        total={list.total}
        page={list.page}
        pageSize={list.pageSize}
        params={params}
      />
    </div>
  );
}
