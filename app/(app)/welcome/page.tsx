import type { Metadata } from "next";

import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "دسترسی محدود",
};

/** Always-exempt neutral state when no licensed module matches the signed-in role. */
export default async function WelcomePage() {
  await requireAuth();

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="PORTAL"
        title="ماژول فعالی در دسترس نیست"
        dwgNo="WEL-01"
        description="برای نقش شما در مجوز فعلی این استقرار، ماژول ERP فعالی تعریف نشده است."
      />
      <DashboardEmptyState
        title="دسترسی محدود"
        description="در صورت نیاز به فعال‌سازی ماژول، با مدیر سامانه تماس بگیرید."
      />
    </div>
  );
}
