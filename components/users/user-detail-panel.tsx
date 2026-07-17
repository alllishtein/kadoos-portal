import Link from "next/link";

type Props = {
  employeeProfile: {
    id: string;
    employeeNumber: string;
    isPayrollActive: boolean;
    department: { id: string; nameFa: string; slug: string } | null;
  } | null;
  departmentOpsCount: number;
  projectAssignsCount: number;
};

export function UserDetailPanel({
  employeeProfile,
  departmentOpsCount,
  projectAssignsCount,
}: Props) {
  return (
    <section className="border border-ink/20">
      <h2 className="border-b border-ink/20 bg-paper-dim/60 px-3 py-2 text-sm font-semibold">
        عضویت‌ها و قابلیت‌ها (فقط مشاهده)
      </h2>
      <dl className="grid gap-4 p-4 text-sm md:grid-cols-3">
        <div>
          <dt className="text-ink-soft">اپراتور دپارتمان</dt>
          <dd className="mt-1 font-mono" data-latin-nums="true">
            {departmentOpsCount}
          </dd>
          <Link
            href="/admin/organizations/departments"
            className="mt-1 inline-block text-xs text-ink-soft underline"
          >
            مدیریت در سازمان‌ها
          </Link>
        </div>
        <div>
          <dt className="text-ink-soft">تخصیص پروژه</dt>
          <dd className="mt-1 font-mono" data-latin-nums="true">
            {projectAssignsCount}
          </dd>
          <Link
            href="/admin/organizations/projects"
            className="mt-1 inline-block text-xs text-ink-soft underline"
          >
            مدیریت در پروژه‌ها
          </Link>
        </div>
        <div>
          <dt className="text-ink-soft">پروفایل حقوق</dt>
          {employeeProfile ? (
            <>
              <dd className="mt-1 font-mono" data-latin-nums="true">
                {employeeProfile.employeeNumber}
                {employeeProfile.isPayrollActive ? "" : " (غیرفعال حقوق)"}
              </dd>
              {employeeProfile.department ? (
                <p className="mt-1 text-xs text-ink-soft">
                  {employeeProfile.department.nameFa}
                </p>
              ) : null}
              <Link
                href={`/admin/payroll/employees/${employeeProfile.id}`}
                className="mt-1 inline-block text-xs text-ink-soft underline"
              >
                مشاهده در حقوق و دستمزد
              </Link>
            </>
          ) : (
            <>
              <dd className="mt-1 text-ink-soft">ندارد</dd>
              <Link
                href="/admin/payroll/employees"
                className="mt-1 inline-block text-xs text-ink-soft underline"
              >
                ایجاد از حقوق و دستمزد
              </Link>
            </>
          )}
        </div>
      </dl>
    </section>
  );
}
