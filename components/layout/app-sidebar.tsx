"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@prisma/client";

import { cn } from "@/lib/utils/cn";

type NavItem = {
  href: string;
  label: string;
  code: string;
  enabled: boolean;
  roles?: Role[];
};

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "داشبورد", code: "A-01", enabled: true },
  {
    href: "/notifications",
    label: "اعلان‌ها",
    code: "N-01",
    enabled: true,
  },
  {
    href: "/profile/activity",
    label: "فعالیت‌های من",
    code: "PRF-01",
    enabled: true,
    roles: [
      "SUPER_ADMIN",
      "ACCOUNTANT",
      "CRM_SUPPORT_AGENT",
      "DEPARTMENT_LEADER",
      "FIELD_INSPECTOR",
      "OPERATIONS_MANAGER",
      "HR_MANAGER",
      "FINANCE_MANAGER",
    ],
  },
  {
    href: "/payroll",
    label: "فیش حقوقی من",
    code: "P-SELF",
    enabled: true,
  },
  {
    href: "/tickets",
    label: "تیکت‌ها",
    code: "B-01",
    enabled: true,
    roles: [
      "SUPER_ADMIN",
      "CRM_SUPPORT_AGENT",
      "DEPARTMENT_LEADER",
      "EXTERNAL_USER",
    ],
  },
  {
    href: "/admin/recruitment",
    label: "همکاری‌ها",
    code: "C-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "CRM_SUPPORT_AGENT"],
  },
  {
    href: "/admin/financial",
    label: "مالی",
    code: "D-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "ACCOUNTANT", "FINANCE_MANAGER"],
  },
  {
    href: "/admin/payroll",
    label: "حقوق و دستمزد",
    code: "P-00",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER", "FINANCE_MANAGER", "ACCOUNTANT"],
  },
  {
    href: "/admin/organizations",
    label: "سازمان‌ها",
    code: "ORG-00",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER"],
  },
  {
    href: "/admin/organizations/companies",
    label: "شرکت‌ها",
    code: "ORG-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER"],
  },
  {
    href: "/admin/organizations/projects",
    label: "پروژه‌ها",
    code: "ORG-02",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER"],
  },
  {
    href: "/admin/organizations/departments",
    label: "دپارتمان‌ها",
    code: "ORG-03",
    enabled: true,
    roles: ["SUPER_ADMIN", "HR_MANAGER"],
  },
  {
    href: "/admin/missions",
    label: "مأموریت‌ها",
    code: "E-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "OPERATIONS_MANAGER"],
  },
  {
    href: "/admin/site-visits",
    label: "بازدید کارگاه",
    code: "F-01",
    enabled: true,
    roles: ["SUPER_ADMIN", "OPERATIONS_MANAGER", "FIELD_INSPECTOR"],
  },
  {
    href: "/admin/operations/calendar",
    label: "تقویم عملیات",
    code: "E-05",
    enabled: true,
    roles: ["SUPER_ADMIN", "OPERATIONS_MANAGER", "FIELD_INSPECTOR"],
  },
  {
    href: "/admin/operations/reports",
    label: "گزارش عملیات",
    code: "E-06",
    enabled: true,
    roles: ["SUPER_ADMIN", "OPERATIONS_MANAGER", "FIELD_INSPECTOR"],
  },
  {
    href: "/admin/notifications/templates",
    label: "قالب اعلان",
    code: "N-02",
    enabled: true,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/notifications/deliveries",
    label: "تحویل اعلان",
    code: "N-03",
    enabled: true,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/users",
    label: "کاربران",
    code: "G-01",
    enabled: true,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/audit",
    label: "حسابرسی سراسری",
    code: "AUD-01",
    enabled: true,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/website",
    label: "وب‌سایت",
    code: "W-00",
    enabled: true,
    roles: ["SUPER_ADMIN"],
  },
];

type Props = {
  role: Role;
};

export function AppSidebar({ role }: Props) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col border-b border-ink/15 bg-paper md:w-60 md:border-b-0 md:border-e md:border-ink/15">
      <div className="border-b border-ink/15 px-4 py-4">
        <p className="font-mono text-[10px] tracking-widest text-line" data-latin-nums="true">
          {"// NAV"}
        </p>
        <p className="text-sm font-bold text-ink">پورتال کادوس</p>
      </div>
      <nav className="flex gap-1 overflow-x-auto p-2 md:flex-col md:overflow-visible md:p-3">
        {NAV_ITEMS.map((item) => {
          const roleAllowed = !item.roles || item.roles.includes(role);
          const visible = item.enabled && roleAllowed;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          if (!visible) {
            if (!item.enabled) {
              return (
                <span
                  key={item.href}
                  className="flex min-w-fit items-center justify-between gap-2 px-3 py-2 text-sm text-ink-soft/60"
                  title="به‌زودی"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[10px]" data-latin-nums="true">
                    {item.code}
                  </span>
                </span>
              );
            }
            return null;
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-fit items-center justify-between gap-2 border px-3 py-2 text-sm transition-colors",
                active
                  ? "border-ink/30 bg-paper-dim font-medium text-ink"
                  : "border-transparent text-ink-soft hover:border-ink/15 hover:bg-paper-dim/60",
              )}
            >
              <span>{item.label}</span>
              <span className="font-mono text-[10px]" data-latin-nums="true">
                {item.code}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
