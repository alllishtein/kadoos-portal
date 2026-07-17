import Link from "next/link";

const LINKS = [
  {
    href: "/admin/organizations/companies",
    label: "شرکت‌ها",
    code: "ORG-01",
    description: "مدیریت شرکت‌های مشاور و پیمانکار",
  },
  {
    href: "/admin/organizations/projects",
    label: "پروژه‌ها",
    code: "ORG-02",
    description: "مدیریت پروژه‌ها و ارتباط با شرکت",
  },
  {
    href: "/admin/organizations/departments",
    label: "دپارتمان‌ها",
    code: "ORG-03",
    description: "مدیریت اپراتورهای مسیریابی تیکت",
  },
];

export function OrganizationLinks() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="flex flex-col gap-2 border border-ink/20 px-4 py-4 text-sm hover:bg-paper-dim"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-ink">{link.label}</span>
            <span
              className="font-mono text-[10px] text-line"
              data-latin-nums="true"
            >
              {link.code}
            </span>
          </div>
          <p className="text-xs text-ink-soft">{link.description}</p>
        </Link>
      ))}
    </div>
  );
}
