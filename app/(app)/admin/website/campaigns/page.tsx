import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteCampaignsManager } from "@/components/website-admin/website-campaigns-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteCampaigns } from "@/lib/services/website/campaigns";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "کمپین‌ها — CMS" };

export default async function WebsiteCampaignsAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const campaigns = await listWebsiteCampaigns({
    id: user.id,
    role: user.role,
  });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="CAMPAIGNS"
        title="کمپین‌های بازاریابی"
        dwgNo="W-13"
        description="UTM، آمار سرنخ و انتساب به صفحات فرود — بدون تغییر معماری اعلان‌ها یا ERP."
      />
      <WebsiteCampaignsManager
        campaigns={campaigns.map((item) => ({
          id: item.id,
          slug: item.slug,
          title: item.title,
          status: item.status,
          utmSource: item.utmSource,
          utmMedium: item.utmMedium,
          utmCampaign: item.utmCampaign,
          _count: item._count,
          pages: item.pages.map((page) => ({
            slug: page.slug,
            title: page.title,
          })),
        }))}
      />
    </div>
  );
}
