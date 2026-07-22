import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteAnnouncementsManager } from "@/components/website-admin/website-announcements-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteAnnouncements } from "@/lib/services/website/announcements";
import { canAccessWebsiteCmsAsync } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "اعلان‌ها — CMS" };

export default async function WebsiteAnnouncementsAdminPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await canAccessWebsiteCmsAsync(actor))) redirect("/dashboard");

  const items = await listWebsiteAnnouncements(actor);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="ANNOUNCEMENTS"
        title="اعلان و بنر سراسری"
        dwgNo="W-19"
        description="بنر چسبان و اعلان‌های زمان‌بندی‌شده برای تجربه مشتری."
      />
      <WebsiteAnnouncementsManager
        items={items.map((item) => ({
          id: item.id,
          slug: item.slug,
          title: item.title,
          body: item.body,
          href: item.href,
          ctaLabel: item.ctaLabel,
          tone: item.tone,
          isSticky: item.isSticky,
          isActive: item.isActive,
          sortOrder: item.sortOrder,
        }))}
      />
    </div>
  );
}
