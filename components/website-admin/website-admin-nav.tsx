"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils/cn";

const WEBSITE_ADMIN_NAV = [
  { href: "/admin/website", label: "داشبورد", code: "W-00" },
  { href: "/admin/website/pages", label: "صفحات", code: "W-01" },
  { href: "/admin/website/landing", label: "فرود", code: "W-14" },
  { href: "/admin/website/blog", label: "وبلاگ", code: "W-02" },
  { href: "/admin/website/news", label: "اخبار", code: "W-03" },
  { href: "/admin/website/media", label: "رسانه", code: "W-04" },
  { href: "/admin/website/certificates", label: "گواهینامه‌ها", code: "W-20" },
  { href: "/admin/website/menus", label: "منوها", code: "W-05" },
  { href: "/admin/website/seo", label: "سئو", code: "W-06" },
  { href: "/admin/website/seo-console", label: "کنسول سئو", code: "W-15" },
  { href: "/admin/website/settings", label: "تنظیمات", code: "W-07" },
  { href: "/admin/website/forms", label: "فرم‌ها", code: "W-08" },
  { href: "/admin/website/leads", label: "سرنخ", code: "W-12" },
  { href: "/admin/website/campaigns", label: "کمپین", code: "W-13" },
  { href: "/admin/website/newsletter", label: "خبرنامه", code: "W-10" },
  { href: "/admin/website/analytics", label: "تحلیل", code: "W-11" },
  { href: "/admin/website/redirects", label: "ریدایرکت", code: "W-09" },
  { href: "/admin/website/qa", label: "QA", code: "W-16" },
  { href: "/admin/website/locales", label: "زبان‌ها", code: "W-17" },
  { href: "/admin/website/members", label: "نقش‌ها", code: "W-18" },
  { href: "/admin/website/announcements", label: "اعلان‌ها", code: "W-19" },
] as const;

type Props = {
  /** When true, only the forms entry is shown (Managing Director / forms feature). */
  formsOnly?: boolean;
};

export function WebsiteAdminNav({ formsOnly = false }: Props) {
  const pathname = usePathname();
  const items = formsOnly
    ? WEBSITE_ADMIN_NAV.filter((item) => item.href === "/admin/website/forms")
    : WEBSITE_ADMIN_NAV;

  return (
    <nav
      aria-label="ماژول‌های وب‌سایت"
      className="flex flex-wrap gap-1 border border-ink/15 bg-paper-dim/40 p-2"
    >
      {items.map((item) => {
        const active =
          item.href === "/admin/website"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 border px-2.5 py-1.5 text-sm",
              active
                ? "border-ink/30 bg-paper font-medium text-ink"
                : "border-transparent text-ink-soft hover:border-ink/15 hover:bg-paper",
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
  );
}
