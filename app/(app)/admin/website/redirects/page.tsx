import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteRedirectsManager } from "@/components/website-admin/website-redirects-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { listWebsiteRedirects } from "@/lib/services/website/settings/mutations";

export const metadata: Metadata = { title: "ریدایرکت — CMS" };

export default async function WebsiteRedirectsAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const redirects = await listWebsiteRedirects({
    id: user.id,
    role: user.role,
  });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="REDIRECTS"
        title="مدیریت ریدایرکت"
        dwgNo="W-09"
        description="ایجاد، ویرایش، حذف، کد وضعیت و اعتبارسنجی مسیر مقصد."
      />
      <WebsiteRedirectsManager
        redirects={redirects.map((item) => ({
          id: item.id,
          fromPath: item.fromPath,
          toPath: item.toPath,
          statusCode: item.statusCode,
          isActive: item.isActive,
        }))}
      />
    </div>
  );
}
