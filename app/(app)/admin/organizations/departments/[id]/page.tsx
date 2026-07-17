import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DepartmentOperatorPanel } from "@/components/organizations/department-operator-panel";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  getDepartment,
  listAssignableOperatorUsers,
  listDepartmentOperators,
} from "@/lib/services/crm-admin/operators/queries";
import { canAccessCrmAdmin } from "@/lib/services/crm-admin/permissions";

export const metadata: Metadata = { title: "اپراتورهای دپارتمان" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DepartmentDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  if (!canAccessCrmAdmin(user.role)) redirect("/dashboard");

  const { id } = await params;
  const actor = { id: user.id, role: user.role };
  const [department, operatorResult, users] = await Promise.all([
    getDepartment(actor, id),
    listDepartmentOperators(actor, id),
    listAssignableOperatorUsers(actor, id),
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
        </div>
        <Badge>{department.isActive ? "فعال" : "غیرفعال"}</Badge>
      </section>

      <DepartmentOperatorPanel
        departmentId={department.id}
        departmentIsActive={department.isActive}
        canManage={canAccessCrmAdmin(user.role)}
        operators={operatorResult.items}
        users={users}
      />
    </div>
  );
}
