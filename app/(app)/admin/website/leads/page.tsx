import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteLeadsManager } from "@/components/website-admin/website-leads-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteLeads } from "@/lib/services/website/leads";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "سرنخ‌ها — CMS" };

export default async function WebsiteLeadsAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const result = await listWebsiteLeads(
    { id: user.id, role: user.role, appRoleId: user.appRoleId },
    { pageSize: 50 },
  );

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="LEADS"
        title="مدیریت سرنخ‌ها"
        dwgNo="W-12"
        description="سرنخ‌های بازاریابی وب‌سایت — وضعیت قیف، منبع و انتساب کمپین. تیکت ERP فقط به‌صورت شناسه نرم لینک می‌شود."
      />
      <WebsiteLeadsManager
        total={result.total}
        leads={result.items.map((item) => ({
          id: item.id,
          status: item.status,
          source: item.source,
          name: item.name,
          email: item.email,
          phone: item.phone,
          company: item.company,
          message: item.message,
          ticketId: item.ticketId,
          campaign: item.campaign,
          createdAt: item.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
