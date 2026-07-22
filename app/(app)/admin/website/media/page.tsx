import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteMediaLibrary } from "@/components/website-admin/website-media-library";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteMedia } from "@/lib/services/website/media/mutations";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "رسانه — CMS" };

export default async function WebsiteMediaAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const items = await listWebsiteMedia({ id: user.id, role: user.role, appRoleId: user.appRoleId });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="MEDIA"
        title="کتابخانه رسانه پیشرفته"
        dwgNo="W-04"
        description="پوشه، تگ، alt، جایگزینی نسخه‌دار، و آمادگی CDN."
      />
      <WebsiteMediaLibrary
        items={items.map((item) => ({
          id: item.id,
          filename: item.filename,
          storagePath: item.storagePath,
          mimeType: item.mimeType,
          sizeBytes: item.sizeBytes,
          folder: item.folder,
          kind: item.kind,
          altText: item.altText,
          caption: item.caption,
          version: item.version,
          versionCount: item._count.versions,
          tags: item.tags.map((t) => t.tag.title),
          usageCount: item._count.posts,
        }))}
      />
    </div>
  );
}
