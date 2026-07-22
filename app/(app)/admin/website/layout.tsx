import { redirect } from "next/navigation";

import { CmsToastProvider } from "@/components/website-admin/cms-toast";
import { WebsiteAdminNav } from "@/components/website-admin/website-admin-nav";
import { requireAuth } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync } from "@/lib/services/website/permissions";

export default async function WebsiteAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCmsAsync({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) {
    redirect("/dashboard");
  }

  return (
    <CmsToastProvider>
      <div className="flex flex-col gap-6">
        <WebsiteAdminNav />
        {children}
      </div>
    </CmsToastProvider>
  );
}
