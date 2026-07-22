import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CompensationForm } from "@/components/payroll/compensation-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  COMPENSATION_COMPONENT_TYPE_LABELS_FA,
} from "@/lib/constants/payroll";
import { getEmployee } from "@/lib/services/payroll/employees";
import {
  hasPayrollAdminAccess,
  canManageCompensation,
} from "@/lib/services/payroll/permissions";

export const metadata: Metadata = { title: "جزئیات کارمند" };

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EmployeeDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  const employee = await getEmployee(actor, id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL"
          title={employee.user.name ?? employee.employeeNumber}
          dwgNo="PAY-01-D"
          description={`شماره پرسنلی ${employee.employeeNumber}`}
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/payroll/employees"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>

      <dl className="grid gap-3 border border-ink/15 p-4 text-sm md:grid-cols-2">
        <div>
          <dt className="text-ink-soft">موبایل</dt>
          <dd className="font-mono" data-latin-nums="true">
            {employee.user.mobile}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">دپارتمان</dt>
          <dd>{employee.department?.nameFa ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">فعال در حقوق</dt>
          <dd>{employee.isPayrollActive ? "بله" : "خیر"}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">حساب (ماسک)</dt>
          <dd className="font-mono">{employee.bankAccountMasked ?? "—"}</dd>
        </div>
      </dl>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-bold">تاریخچه جبران خدمات</h2>
        {employee.compensationProfiles.length === 0 ? (
          <p className="text-sm text-ink-soft">هنوز جبران خدماتی ثبت نشده.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {employee.compensationProfiles.map((profile) => (
              <div
                key={profile.id}
                className="border border-ink/15 p-3 text-sm"
              >
                <p className="font-medium">
                  پایه:{" "}
                  <span className="font-mono" data-latin-nums="true">
                    {Number(profile.baseSalary).toLocaleString("fa-IR")}
                  </span>{" "}
                  ریال
                </p>
                <p className="text-xs text-ink-soft" data-latin-nums="true">
                  از {new Date(profile.effectiveFrom).toLocaleDateString("fa-IR")}
                  {profile.effectiveTo
                    ? ` تا ${new Date(profile.effectiveTo).toLocaleDateString("fa-IR")}`
                    : ""}
                </p>
                {profile.components.length > 0 ? (
                  <ul className="mt-2 list-inside list-disc text-xs">
                    {profile.components.map((c) => (
                      <li key={c.id}>
                        {COMPENSATION_COMPONENT_TYPE_LABELS_FA[c.type]} —{" "}
                        {c.label}:{" "}
                        <span className="font-mono" data-latin-nums="true">
                          {Number(c.amount).toLocaleString("fa-IR")}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      {canManageCompensation(user.role) ? (
        <CompensationForm employeeId={employee.id} />
      ) : null}
    </div>
  );
}
