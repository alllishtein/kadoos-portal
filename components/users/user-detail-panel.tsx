import Link from "next/link";

import { StatusBadge } from "@/components/users/status-badge";
import { formatPersianDate } from "@/lib/utils/persian-date";

type Props = {
  employeeProfile: {
    id: string;
    employeeNumber: string;
    isPayrollActive: boolean;
    hireDate: Date | null;
    terminationDate: Date | null;
    department: { id: string; nameFa: string; slug: string } | null;
  } | null;
  departmentOps: Array<{
    createdAt: Date;
    department: {
      id: string;
      nameFa: string;
      slug: string;
      isActive: boolean;
    };
  }>;
  projectAssigns: Array<{
    createdAt: Date;
    project: {
      id: string;
      name: string;
      code: string | null;
      isActive: boolean;
      company: { id: string; name: string } | null;
    };
  }>;
};

export function UserDetailPanel({
  employeeProfile,
  departmentOps,
  projectAssigns,
}: Props) {
  return (
    <section className="flex flex-col gap-4">
      <div className="border border-ink/20">
        <h2 className="border-b border-ink/20 bg-paper-dim/60 px-3 py-2 text-sm font-semibold">
          عضویت اپراتوری دپارتمان ({departmentOps.length})
        </h2>
        {departmentOps.length > 0 ? (
          <ul className="divide-y divide-ink/10">
            {departmentOps.map(({ department, createdAt }) => (
              <li
                key={department.id}
                className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <div>
                  <Link
                    href={`/admin/organizations/departments/${department.id}`}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    {department.nameFa}
                  </Link>
                  <p
                    className="font-mono text-[10px] text-ink-soft"
                    data-latin-nums="true"
                  >
                    {department.slug} · از {formatPersianDate(createdAt)}
                  </p>
                </div>
                <StatusBadge isActive={department.isActive} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-3 py-3 text-sm text-ink-soft">
            عضویت اپراتوری ندارد.
          </p>
        )}
      </div>

      <div className="border border-ink/20">
        <h2 className="border-b border-ink/20 bg-paper-dim/60 px-3 py-2 text-sm font-semibold">
          تخصیص‌های پروژه ({projectAssigns.length})
        </h2>
        {projectAssigns.length > 0 ? (
          <ul className="divide-y divide-ink/10">
            {projectAssigns.map(({ project, createdAt }) => (
              <li
                key={project.id}
                className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <div>
                  <Link
                    href={`/admin/organizations/projects/${project.id}`}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    {project.name}
                  </Link>
                  <p className="text-xs text-ink-soft">
                    {project.company?.name ?? "بدون شرکت"}
                    {project.code ? ` · ${project.code}` : ""}
                    {" · "}
                    {formatPersianDate(createdAt)}
                  </p>
                </div>
                <StatusBadge isActive={project.isActive} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-3 py-3 text-sm text-ink-soft">
            تخصیص پروژه ندارد.
          </p>
        )}
      </div>

      <div className="border border-ink/20">
        <h2 className="border-b border-ink/20 bg-paper-dim/60 px-3 py-2 text-sm font-semibold">
          قابلیت کارمندی و حقوق
        </h2>
        <div className="p-4 text-sm">
          {employeeProfile ? (
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono" data-latin-nums="true">
                {employeeProfile.employeeNumber}
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  {employeeProfile.department?.nameFa ?? "بدون دپارتمان"}
                  {employeeProfile.hireDate
                    ? ` · استخدام ${formatPersianDate(employeeProfile.hireDate)}`
                    : ""}
                  {employeeProfile.terminationDate
                    ? ` · خاتمه ${formatPersianDate(employeeProfile.terminationDate)}`
                    : ""}
                </p>
                <Link
                  href={`/admin/payroll/employees/${employeeProfile.id}`}
                  className="mt-2 inline-block text-xs text-ink-soft underline"
                >
                  مشاهده در حقوق و دستمزد
                </Link>
              </div>
              <StatusBadge isActive={employeeProfile.isPayrollActive} />
            </div>
          ) : (
            <div>
              <p className="text-ink-soft">پروفایل کارمندی ندارد.</p>
              <Link
                href="/admin/payroll/employees"
                className="mt-1 inline-block text-xs text-ink-soft underline"
              >
                ایجاد از حقوق و دستمزد
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
