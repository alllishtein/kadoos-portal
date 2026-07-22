import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TemplatesAdmin } from "@/components/notifications/templates-admin";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { hasNotificationAdminAccess } from "@/lib/services/notifications/permissions";
import { listTemplates } from "@/lib/services/notifications/templates";

export const metadata: Metadata = { title: "قالب اعلان‌ها" };

export default async function NotificationTemplatesAdminPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasNotificationAdminAccess(actor))) redirect("/dashboard");

  const templates = await listTemplates(actor);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="ADMIN"
        title="قالب‌های اعلان"
        dwgNo="NTF-ADM"
        description="ویرایش subject / titleTemplate / bodyTemplate"
      />
      <TemplatesAdmin templates={templates} />
    </div>
  );
}
