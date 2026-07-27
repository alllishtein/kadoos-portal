import { redirect } from "next/navigation";

import { CmsToastProvider } from "@/components/website-admin/cms-toast";
import { WebsiteAdminNav } from "@/components/website-admin/website-admin-nav";
import { hasPermission } from "@/lib/auth/permissions/resolve";
import { requireAuth } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync } from "@/lib/services/website/permissions";

export default async function WebsiteAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await canAccessWebsiteCmsAsync(actor))) {
    redirect("/dashboard");
  }

  const fullCms =
    user.role === "SUPER_ADMIN" ||
    (await hasPermission(actor, "website.admin"));
  const formsOnly = !fullCms && (await hasPermission(actor, "website.forms"));

  return (
    <CmsToastProvider>
      <div className="flex flex-col gap-6">
        <WebsiteAdminNav formsOnly={formsOnly} />
        {children}
      </div>
    </CmsToastProvider>
  );
}
