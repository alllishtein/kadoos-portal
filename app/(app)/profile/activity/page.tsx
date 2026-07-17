import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuditTable } from "@/components/audit/audit-table";
import { ProfileActivityFiltersForm } from "@/components/profile/activity-filters";
import { ProfileActivityPagination } from "@/components/profile/activity-pagination";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getProfileActivity } from "@/lib/services/audit/activity";
import { canAccessProfileActivity } from "@/lib/services/audit/permissions";

export const metadata: Metadata = { title: "فعالیت‌های من" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function ProfileActivityPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  if (!canAccessProfileActivity(user.role)) redirect("/dashboard");

  const params = await searchParams;
  const feed = await getProfileActivity(
    { id: user.id, role: user.role },
    params,
  );

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="PROFILE · ACTIVITY M3"
        title="فعالیت‌های من"
        dwgNo="PRF-01"
        description={`${feed.total.toLocaleString("fa-IR")} رویداد از کنش‌های شما در بازه انتخاب‌شده`}
      />

      <Alert tone="info" title="فقط فعالیت خودتان">
        این فهرست فقط رویدادهایی را نشان می‌دهد که شما کنشگر آن‌ها بوده‌اید.
        پیش‌فرض بازه ۹۰ روز اخیر است و حداکثر بازه ۳۶۶ روز است. تاریخچه حسابرسی
        دیگران در این صفحه در دسترس نیست.
      </Alert>

      <ProfileActivityFiltersForm values={feed.filters} />
      <AuditTable items={feed.items} linkMode="plain" />
      <ProfileActivityPagination total={feed.total} values={feed.filters} />
    </div>
  );
}
