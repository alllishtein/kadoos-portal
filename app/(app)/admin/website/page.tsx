import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { WebsiteBootstrapButton } from "@/components/website-admin/website-post-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getWebsiteCmsDashboard } from "@/lib/services/website/bootstrap";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "وب‌سایت — CMS" };

function formatWhen(date: Date) {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export default async function WebsiteCmsDashboardPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const stats = await getWebsiteCmsDashboard({ id: user.id, role: user.role, appRoleId: user.appRoleId });

  const cards = [
    { label: "کل صفحات", value: stats.pages, href: "/admin/website/pages" },
    {
      label: "صفحات منتشر",
      value: stats.pagesPublished,
      href: "/admin/website/pages",
    },
    {
      label: "صفحات پیش‌نویس",
      value: stats.pagesDraft,
      href: "/admin/website/pages",
    },
    {
      label: "وبلاگ",
      value: stats.blog.published + stats.blog.drafts,
      href: "/admin/website/blog",
    },
    {
      label: "اخبار",
      value: stats.news.published + stats.news.drafts,
      href: "/admin/website/news",
    },
    { label: "رسانه", value: stats.media, href: "/admin/website/media" },
    {
      label: "ارسال فرم",
      value: stats.submissions,
      href: "/admin/website/forms",
    },
    { label: "منوها", value: stats.menus, href: "/admin/website/menus" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="WEBSITE CMS"
        title="مدیریت وب‌سایت"
        dwgNo="W-00"
        description="داشبورد ویرایشی برای صفحات، محتوا، رسانه، منو، سئو و ارسال فرم‌ها."
      />

      <section className="border border-ink/20 p-4">
        <h2 className="mb-2 text-sm font-semibold text-ink">راه‌اندازی اولیه</h2>
        <p className="mb-4 text-sm text-ink-soft">
          صفحات سیستمی، منوها، تنظیمات پیش‌فرض و واردکردن مطالب استاتیک وبلاگ/اخبار
          (بدون بازنویسی مطالب موجود).
        </p>
        <WebsiteBootstrapButton />
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="border border-ink/15 bg-paper p-4 transition-colors hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
          >
            <p className="text-sm text-ink-soft">{card.label}</p>
            <p
              className="mt-2 font-mono text-2xl text-ink"
              data-latin-nums="true"
            >
              {card.value}
            </p>
          </Link>
        ))}
      </section>

      <section className="border border-ink/15">
        <div className="border-b border-ink/10 bg-paper-dim px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">فعالیت اخیر</h2>
        </div>
        {stats.recentActivity.length === 0 ? (
          <p className="px-4 py-6 text-sm text-ink-soft">
            هنوز رویدادی ثبت نشده است.
          </p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {stats.recentActivity.map((event) => (
              <li
                key={event.id}
                className="flex flex-wrap items-start justify-between gap-2 px-4 py-3 text-sm"
              >
                <div>
                  <p className="text-ink">{event.summary}</p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {event.actorName ?? "سیستم"} · {event.entityType}
                  </p>
                </div>
                <time
                  className="font-mono text-xs text-ink-soft"
                  data-latin-nums="true"
                >
                  {formatWhen(event.occurredAt)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
