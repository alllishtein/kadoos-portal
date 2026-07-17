import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DepartmentTable } from "@/components/organizations/department-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listDepartments } from "@/lib/services/crm-admin/operators/queries";
import { canAccessCrmAdmin } from "@/lib/services/crm-admin/permissions";

export const metadata: Metadata = { title: "دپارتمان‌ها" };

export default async function DepartmentsPage() {
  const user = await requireAuth();
  if (!canAccessCrmAdmin(user.role)) redirect("/dashboard");

  const departments = await listDepartments({
    id: user.id,
    role: user.role,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="ORGANIZATIONS"
          title="دپارتمان‌ها"
          dwgNo="ORG-03"
          description="مشاهده دپارتمان‌ها و مدیریت اپراتورهای مسیریابی تیکت."
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/organizations"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>

      <DepartmentTable departments={departments} />
    </div>
  );
}
