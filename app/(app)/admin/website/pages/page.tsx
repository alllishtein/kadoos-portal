import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsitePagesManager } from "@/components/website-admin/website-pages-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsitePages } from "@/lib/services/website/pages/mutations";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "صفحات — CMS" };

export default async function WebsitePagesAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const pages = await listWebsitePages({ id: user.id, role: user.role, appRoleId: user.appRoleId });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="PAGES"
        title="مدیریت صفحات"
        dwgNo="W-01"
        description="ایجاد، ویرایش، انتشار، بایگانی، تکثیر و پیش‌نمایش صفحات بازاریابی."
      />
      <WebsitePagesManager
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
