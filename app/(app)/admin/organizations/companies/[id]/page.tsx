import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CompanyForm } from "@/components/organizations/company-form";
import { CompanyHeader } from "@/components/organizations/company-header";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getCompany } from "@/lib/services/crm-admin/companies/queries";
import { hasCrmAdminAccess } from "@/lib/services/crm-admin/permissions";

export const metadata: Metadata = { title: "جزئیات شرکت" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CompanyDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasCrmAdminAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  const company = await getCompany({ id: user.id, role: user.role }, id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="ORGANIZATIONS"
          title={company.name}
          dwgNo="ORG-01-D"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/organizations/companies"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>

      <CompanyHeader company={company} />

      <section className="border border-ink/20 p-4">
        <h2 className="mb-4 text-sm font-semibold">ویرایش شرکت</h2>
        <CompanyForm
          mode="edit"
          initial={{
            id: company.id,
            name: company.name,
            nameEn: company.nameEn,
            kind: company.kind,
            kinds: company.kinds,
            sortOrder: company.sortOrder,
          }}
        />
      </section>

      {company.projects.length > 0 ? (
        <section className="border border-ink/20">
          <h2 className="border-b border-ink/20 bg-paper-dim/60 px-3 py-2 text-sm font-semibold">
            پروژه‌های مرتبط
          </h2>
          <ul className="divide-y divide-ink/10 text-sm">
            {company.projects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/admin/organizations/projects/${project.id}`}
                  className="flex items-center justify-between px-3 py-2 hover:bg-paper-dim/40"
                >
                  <span>{project.name}</span>
                  <span className="text-xs text-ink-soft">
                    {project.isActive ? "فعال" : "غیرفعال"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
