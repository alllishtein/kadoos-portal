import type { Metadata } from "next";
import Link from "next/link";

import { PreferencesForm } from "@/components/notifications/preferences-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getPreferenceMatrix } from "@/lib/services/notifications/preferences";

export const metadata: Metadata = { title: "ترجیحات اعلان" };

export default async function NotificationPreferencesPage() {
  const user = await requireAuth();
  const matrix = await getPreferenceMatrix({ id: user.id, role: user.role });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="NOTIFICATIONS"
          title="ترجیحات اعلان"
          dwgNo="NTF-02"
          description="کانال‌ها و دسته‌ها — پیش‌فرض همه فعال"
          className="border-b-0 pb-0"
        />
        <Link
          href="/notifications"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت به اعلان‌ها
        </Link>
      </div>
      <PreferencesForm initial={matrix} />
    </div>
  );
}
