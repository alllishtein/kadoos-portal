import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuditFilters } from "@/components/audit/audit-filters";
import { AuditPagination } from "@/components/audit/audit-pagination";
import { AuditTable } from "@/components/audit/audit-table";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getAuditFeed } from "@/lib/services/audit/feed";
import { canAccessAuditAdmin } from "@/lib/services/audit/permissions";

export const metadata: Metadata = { title: "حسابرسی سراسری" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function AuditPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  if (!canAccessAuditAdmin(user.role)) redirect("/dashboard");

  const params = await searchParams;
  const feed = await getAuditFeed(
    { id: user.id, role: user.role },
    params,
  );

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="GLOBAL AUDIT · FEDERATED M1"
        title="حسابرسی سراسری"
        dwgNo="AUD-01"
        description={`${feed.total.toLocaleString("fa-IR")} رویداد در بازه انتخاب‌شده`}
      />

      <Alert tone="info" title="نمای موقت فدرال">
        این فهرست فقط رویدادهای موجود در جدول‌های دامنه را ترکیب می‌کند و
        تاریخچه کامل یا ماندگار را تضمین نمی‌کند.
      </Alert>

      <AuditFilters values={feed.filters} />
      <AuditTable items={feed.items} />
      <AuditPagination total={feed.total} values={feed.filters} />
    </div>
  );
}
