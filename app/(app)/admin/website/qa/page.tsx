import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteQaDashboardPanel } from "@/components/website-admin/website-qa-dashboard";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync } from "@/lib/services/website/permissions";
import { getWebsiteQaDashboard } from "@/lib/services/website/qa";

export const metadata: Metadata = { title: "QA وب‌سایت — CMS" };

export default async function WebsiteQaAdminPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await canAccessWebsiteCmsAsync(actor))) redirect("/dashboard");

  const dashboard = await getWebsiteQaDashboard(actor);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="QA"
        title="داشبورد کیفیت و تشخیص"
        dwgNo="W-16"
        description="وضعیت گردش‌کار، رسانه، سئو، زمان‌بندی انتشار و انقضا."
      />
      <WebsiteQaDashboardPanel
        diagnostics={dashboard.diagnostics}
        counts={dashboard.counts}
        generatedAt={dashboard.generatedAt}
        scheduleDryRun={dashboard.scheduleDryRun}
      />
    </div>
  );
}
