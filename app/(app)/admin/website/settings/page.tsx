import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteMaintenanceToggle } from "@/components/website-admin/website-maintenance-toggle";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { getWebsiteSettingJson } from "@/lib/services/website/resolve";
import { listWebsiteSettings } from "@/lib/services/website/settings/mutations";

export const metadata: Metadata = { title: "تنظیمات — CMS" };

export default async function WebsiteSettingsAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const [settings, maintenance] = await Promise.all([
    listWebsiteSettings({ id: user.id, role: user.role, appRoleId: user.appRoleId }),
    getWebsiteSettingJson<{ enabled?: boolean; message?: string }>(
      "maintenanceMode",
      { enabled: false, message: "" },
    ),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="SETTINGS"
        title="تنظیمات وب‌سایت"
        dwgNo="W-07"
        description="نام شرکت، سئوی پیش‌فرض، شبکه‌های اجتماعی، آنالیتیکس، اطلاعات تماس و حالت نگهداری."
      />

      <WebsiteMaintenanceToggle
        initialEnabled={Boolean(maintenance.enabled)}
        initialMessage={
          maintenance.message?.trim() ||
          "وب‌سایت موقتاً در حال به‌روزرسانی است. لطفاً کمی بعد مراجعه کنید."
        }
      />

      <div className="overflow-x-auto border border-ink/15">
        <table className="min-w-full text-sm">
          <thead className="bg-paper-dim text-start">
            <tr>
              <th className="px-3 py-2 font-medium">کلید</th>
              <th className="px-3 py-2 font-medium">مقدار</th>
            </tr>
          </thead>
          <tbody>
            {settings.map((item) => (
              <tr key={item.id} className="border-t border-ink/10 align-top">
                <td className="px-3 py-2 font-mono text-xs" data-latin-nums="true">
                  {item.key}
                </td>
                <td className="px-3 py-2 font-mono text-xs text-ink-soft" dir="ltr">
                  {JSON.stringify(item.value)}
                </td>
              </tr>
            ))}
            {settings.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-3 py-6 text-ink-soft">
                  تنظیماتی نیست. راه‌اندازی اولیه را از داشبورد اجرا کنید.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
