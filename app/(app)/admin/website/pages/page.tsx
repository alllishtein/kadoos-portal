import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsitePagesManager } from "@/components/website-admin/website-pages-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteMedia } from "@/lib/services/website/media/mutations";
import { listWebsitePages } from "@/lib/services/website/pages/mutations";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "صفحات — CMS" };

export default async function WebsitePagesAdminPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await canAccessWebsiteCms(actor))) redirect("/dashboard");

  const [pages, media] = await Promise.all([
    listWebsitePages(actor),
    listWebsiteMedia(actor),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="PAGES"
        title="مدیریت صفحات"
        dwgNo="W-01"
        description="ایجاد صفحه جدید با بخش‌های تیتر/متن/تصویر — پس از انتشار در /{slug} یا /lp/{slug}."
      />
      <WebsitePagesManager
        mediaOptions={media.map((item) => ({
          id: item.id,
          filename: item.filename,
          folder: item.folder,
        }))}
        pages={pages.map((page) => ({
          id: page.id,
          slug: page.slug,
          title: page.title,
          status: page.status,
          pageKind: page.pageKind,
          sortOrder: page.sortOrder,
          sectionCount: page.sections.length,
          publishedAt: page.publishedAt?.toISOString() ?? null,
          sections: page.sections.map((section) => ({
            id: section.id,
            key: section.key,
            title: section.title,
            sortOrder: section.sortOrder,
            isVisible: section.isVisible,
            data: section.data,
          })),
        }))}
      />
    </div>
  );
}
