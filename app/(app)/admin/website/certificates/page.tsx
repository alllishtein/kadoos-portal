import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteCertificatesManager } from "@/components/website-admin/website-certificates-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getCertificatesAdmin } from "@/lib/services/website/certificates-admin";
import { listWebsiteMedia } from "@/lib/services/website/media/mutations";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "گواهینامه‌ها — CMS" };

export default async function WebsiteCertificatesAdminPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await canAccessWebsiteCms(actor))) redirect("/dashboard");

  const [catalog, media] = await Promise.all([
    getCertificatesAdmin(actor),
    listWebsiteMedia(actor),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="CERTIFICATES"
        title="مدیریت گواهینامه‌ها"
        dwgNo="W-20"
        description="افزودن، ویرایش و آپلود تصویر/فایل گواهینامه‌های عمومی سایت."
      />
      <WebsiteCertificatesManager
        initialItems={catalog.items}
        pageStatus={catalog.pageStatus}
        fromCms={catalog.fromCms}
        mediaOptions={media.map((item) => ({
          id: item.id,
          filename: item.filename,
          folder: item.folder,
        }))}
      />
    </div>
  );
}
