import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteSeoConsolePanel } from "@/components/website-admin/website-seo-console-panel";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { getWebsiteSeoConsole } from "@/lib/services/website/seo-console";

export const metadata: Metadata = { title: "کنسول سئو — CMS" };

export default async function WebsiteSeoConsoleAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const data = await getWebsiteSeoConsole({ id: user.id, role: user.role, appRoleId: user.appRoleId });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="SEARCH CONSOLE"
        title="کنسول سئو و ۴۰۴"
        dwgNo="W-15"
        description="اسکن متادیتا، عنوان تکراری، alt خالی، مانیتور ۴۰۴ و هشدارهای سئو — داخل Website BC."
      />
      <WebsiteSeoConsolePanel
        byKind={data.byKind}
        openIssues={data.openIssues.map((issue) => ({
          id: issue.id,
          kind: issue.kind,
          severity: issue.severity,
          path: issue.path,
          message: issue.message,
        }))}
        notFound={data.notFound.map((hit) => ({
          id: hit.id,
          path: hit.path,
          hitCount: hit.hitCount,
          lastSeenAt: hit.lastSeenAt.toISOString(),
        }))}
      />
    </div>
  );
}
