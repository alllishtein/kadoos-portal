import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { EmployeeForm } from "@/components/payroll/employee-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { listEligibleUsers } from "@/lib/services/payroll/employees";
import { canManageEmployees } from "@/lib/services/payroll/permissions";

export const metadata: Metadata = { title: "پروفایل کارمند جدید" };

export default async function NewEmployeePage() {
  const user = await requireAuth();
  if (!canManageEmployees(user.role)) redirect("/admin/payroll/employees");

  const actor = { id: user.id, role: user.role };
  const [eligibleUsers, departments] = await Promise.all([
    listEligibleUsers(actor),
    prisma.department.findMany({
      orderBy: { nameFa: "asc" },
      select: { id: true, nameFa: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL"
          title="پروفایل کارمند جدید"
          dwgNo="PAY-01-N"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/payroll/employees"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>
      <EmployeeForm eligibleUsers={eligibleUsers} departments={departments} />
    </div>
  );
}
