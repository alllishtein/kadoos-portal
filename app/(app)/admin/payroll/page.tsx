import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { hasPayrollAdminAccess } from "@/lib/services/payroll/permissions";

export const metadata: Metadata = { title: "حقوق و دستمزد" };

const LINKS = [
  { href: "/admin/payroll/employees", label: "کارمندان", code: "P-01" },
  { href: "/admin/payroll/periods", label: "دوره‌های حقوق", code: "P-02" },
  { href: "/admin/payroll/advances", label: "مساعده‌ها", code: "P-03" },
  { href: "/admin/payroll/runs", label: "اجراهای حقوق", code: "P-04" },
  { href: "/admin/payroll/reports", label: "گزارش‌ها و خروجی", code: "P-05" },
];

export default async function PayrollIndexPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="PAYROLL"
        title="حقوق و دستمزد"
        dwgNo="PAY-00"
        description="مدیریت کامل حقوق، پرداخت، فیش کارکنان، گزارش‌ها و خروجی‌ها."
      />
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center justify-between border border-ink/20 px-4 py-4 text-sm hover:bg-paper-dim"
          >
            <span>{link.label}</span>
            <span className="font-mono text-[10px] text-line" data-latin-nums="true">
              {link.code}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
