import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteLocalesManager } from "@/components/website-admin/website-locales-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteLocales } from "@/lib/services/website/i18n";
import { canAccessWebsiteCmsAsync } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "زبان‌ها — CMS" };

export default async function WebsiteLocalesAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCmsAsync({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) {
    redirect("/dashboard");
  }

  const locales = await listWebsiteLocales();

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="I18N"
        title="زیرساخت چندزبانه"
        dwgNo="W-17"
        description="زبان‌های فعال CMS. محتوای ترجمه‌شده با translationGroupId پیوند می‌خورد."
      />
      <WebsiteLocalesManager
        locales={locales.map((locale) => ({
          id: locale.id,
          code: locale.code,
          name: locale.name,
          direction: locale.direction,
          isDefault: locale.isDefault,
          isActive: locale.isActive,
          sortOrder: locale.sortOrder,
        }))}
      />
    </div>
  );
}
