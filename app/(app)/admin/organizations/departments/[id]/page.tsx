import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DepartmentDeactivateButton } from "@/components/organizations/department-deactivate-button";
import { DepartmentForm } from "@/components/organizations/department-form";
import { DepartmentOperatorPanel } from "@/components/organizations/department-operator-panel";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listAssignableManagers } from "@/lib/services/crm-admin/departments/queries";
import {
  getDepartment,
  listAssignableOperatorUsers,
  listDepartmentOperators,
} from "@/lib/services/crm-admin/operators/queries";
import { hasCrmAdminAccess } from "@/lib/services/crm-admin/permissions";

export const metadata: Metadata = { title: "دپارتمان" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DepartmentDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasCrmAdminAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  const [department, operatorResult, users, managers] = await Promise.all([
    getDepartment(actor, id),
    listDepartmentOperators(actor, id),
    listAssignableOperatorUsers(actor, id),
    listAssignableManagers(actor),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="ORGANIZATIONS"
          title={department.nameFa}
          dwgNo="ORG-03-D"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/organizations/departments"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 p-4">
        <div>
          <p className="text-sm font-semibold">{department.nameFa}</p>
          <p
            className="mt-1 font-mono text-xs text-ink-soft"
            data-latin-nums="true"
          >
            {department.slug}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            مدیر:{" "}
            {department.manager
              ? (department.manager.name ?? department.manager.mobile)
              : "تعیین نشده"}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Badge>{department.isActive ? "فعال" : "غیرفعال"}</Badge>
          <DepartmentDeactivateButton
            departmentId={department.id}
            departmentName={department.nameFa}
            isActive={department.isActive}
          />
        </div>
      </section>

      {department.isActive ? (
        <section className="border border-ink/20 p-4">
          <h2 className="mb-4 text-sm font-semibold">ویرایش دپارتمان و مدیر</h2>
          <DepartmentForm
            mode="edit"
            managers={managers}
            initial={{
              id: department.id,
              nameFa: department.nameFa,
              slug: department.slug,
              managerId: department.managerId,
              defaultSlaHours: department.defaultSlaHours,
            }}
          />
        </section>
      ) : null}

      <DepartmentOperatorPanel
        departmentId={department.id}
        departmentIsActive={department.isActive}
        canManage={await hasCrmAdminAccess(actor)}
        operators={operatorResult.items}
        users={users}
      />
    </div>
  );
}
