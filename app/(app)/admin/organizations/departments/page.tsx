import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DepartmentForm } from "@/components/organizations/department-form";
import { DepartmentTable } from "@/components/organizations/department-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listAssignableManagers } from "@/lib/services/crm-admin/departments/queries";
import { listDepartments } from "@/lib/services/crm-admin/operators/queries";
import { hasCrmAdminAccess } from "@/lib/services/crm-admin/permissions";

export const metadata: Metadata = { title: "دپارتمان‌ها" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function DepartmentsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasCrmAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const createMode = params.create === "1";
  const [departments, managers] = await Promise.all([
    listDepartments(actor),
    createMode ? listAssignableManagers(actor) : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="ORGANIZATIONS"
          title="دپارتمان‌ها"
          dwgNo="ORG-03"
          description="ایجاد دپارتمان، انتساب مدیر و مدیریت اپراتورهای مسیریابی تیکت."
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
              href="/admin/organizations/departments"
              className="border border-ink/25 px-3 py-2 text-sm"
            >
              لغو ایجاد
            </Link>
          ) : (
            <Link
              href="/admin/organizations/departments?create=1"
              className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
            >
              دپارتمان جدید
            </Link>
          )}
        </div>
      </div>

      {createMode ? (
        <section className="border border-ink/20 p-4">
          <h2 className="mb-4 text-sm font-semibold">ایجاد دپارتمان</h2>
          <DepartmentForm mode="create" managers={managers} />
        </section>
      ) : null}

      <DepartmentTable departments={departments} />
    </div>
  );
}
