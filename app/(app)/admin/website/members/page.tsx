import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteMembersManager } from "@/components/website-admin/website-members-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteCmsMemberships } from "@/lib/services/website/memberships";
import { canAccessWebsiteCmsAsync } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "نقش‌های وب‌سایت — CMS" };

export default async function WebsiteMembersAdminPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await canAccessWebsiteCmsAsync(actor))) redirect("/dashboard");

  let memberships: Awaited<ReturnType<typeof listWebsiteCmsMemberships>> = [];
  try {
    memberships = await listWebsiteCmsMemberships(actor);
  } catch {
    // VIEW-only members cannot list; SUPER_ADMIN / WEBSITE_ADMIN can
    memberships = [];
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="ROLES"
        title="نقش‌ها و دسترسی وب‌سایت"
        dwgNo="W-18"
        description="نقش‌های Website BC (نه Role سراسری ERP). SUPER_ADMIN همیشه دسترسی کامل دارد."
      />
      <WebsiteMembersManager
        memberships={memberships.map((item) => ({
          id: item.id,
          userId: item.userId,
          role: item.role,
          isActive: item.isActive,
        }))}
      />
    </div>
  );
}
