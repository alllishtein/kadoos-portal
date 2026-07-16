import type { Metadata } from "next";
import Link from "next/link";

import { NotificationList } from "@/components/notifications/notification-list";
import { NotificationPagination } from "@/components/notifications/notification-pagination";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listNotifications } from "@/lib/services/notifications/queries";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "اعلان‌ها" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function NotificationsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const params = await searchParams;
  const status = params.status === "unread" ? "unread" : "all";
  const page = params.page ?? "1";
  const pageSize = params.pageSize ?? "20";

  const list = await listNotifications(
    { id: user.id, role: user.role },
    { page, pageSize, status },
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="NOTIFICATIONS"
          title="مرکز اعلان‌ها"
          dwgNo="NTF-01"
          description={`${list.total} مورد`}
          className="border-b-0 pb-0"
        />
        <Link
          href="/notifications/preferences"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          ترجیحات
        </Link>
      </div>

      <div className="flex gap-2 text-sm">
        <Link
          href="/notifications"
          className={cn(
            "border px-3 py-1.5",
            status === "all"
              ? "border-ink/30 bg-paper-dim font-medium"
              : "border-ink/15 text-ink-soft hover:bg-paper-dim/60",
          )}
        >
          همه
        </Link>
        <Link
          href="/notifications?status=unread"
          className={cn(
            "border px-3 py-1.5",
            status === "unread"
              ? "border-ink/30 bg-paper-dim font-medium"
              : "border-ink/15 text-ink-soft hover:bg-paper-dim/60",
          )}
        >
          خوانده‌نشده
        </Link>
      </div>

      <NotificationList items={list.items} />
      <NotificationPagination
        basePath="/notifications"
        total={list.total}
        page={list.page}
        pageSize={list.pageSize}
        status={list.status}
      />
    </div>
  );
}
