import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuditExportLinks } from "@/components/audit/export-links";
import { AuditFilters } from "@/components/audit/audit-filters";
import { AuditPagination } from "@/components/audit/audit-pagination";
import { AuditTable } from "@/components/audit/audit-table";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getAuditFeed } from "@/lib/services/audit/feed";
import { hasAuditAdminAccess } from "@/lib/services/audit/permissions";

export const metadata: Metadata = { title: "حسابرسی سراسری" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function AuditPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasAuditAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const feed = await getAuditFeed(actor, params);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow={
          feed.source === "ledger"
            ? "GLOBAL AUDIT · LEDGER"
            : "GLOBAL AUDIT · FEDERATED FALLBACK"
        }
        title="حسابرسی سراسری"
        dwgNo="AUD-01"
        description={`${feed.total.toLocaleString("fa-IR")} رویداد در بازه انتخاب‌شده`}
      />

      {feed.source === "ledger" ? (
        <Alert tone="info" title="دفتر حسابرسی سراسری">
          فهرست از جدول ماندگار AuditEvent خوانده می‌شود. تاریخچه پیش از
          dual-write ممکن است ناقص باشد مگر آن‌که backfill جداگانه اجرا شده
          باشد.
        </Alert>
      ) : (
        <Alert tone="info" title="نمای موقت فدرال">
          دفتر AuditEvent خالی است یا پرچم AUDIT_FEED_FEDERATED فعال است؛ این
          فهرست رویدادهای جدول‌های دامنه را ترکیب می‌کند و تاریخچه کامل را
          تضمین نمی‌کند.
        </Alert>
      )}

      <AuditFilters values={feed.filters} />
      {feed.source === "ledger" ? (
        <AuditExportLinks values={feed.filters} />
      ) : null}
      <AuditTable items={feed.items} />
      <AuditPagination total={feed.total} values={feed.filters} />
    </div>
  );
}
