import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OrganizationLinks } from "@/components/organizations/organization-links";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { hasCrmAdminAccess } from "@/lib/services/crm-admin/permissions";

export const metadata: Metadata = { title: "سازمان‌ها" };

export default async function OrganizationsHubPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasCrmAdminAccess(actor))) redirect("/dashboard");

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="ORGANIZATIONS"
        title="سازمان‌ها"
        dwgNo="ORG-00"
        description="مدیریت شرکت‌ها، پروژه‌ها و اپراتورهای دپارتمان."
      />
      <OrganizationLinks />
    </div>
  );
}
