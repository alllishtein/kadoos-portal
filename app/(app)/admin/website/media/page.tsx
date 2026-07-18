import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteMediaLibrary } from "@/components/website-admin/website-media-library";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteMedia } from "@/lib/services/website/media/mutations";
import { canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "رسانه — CMS" };

export default async function WebsiteMediaAdminPage() {
  const user = await requireAuth();
  if (!canAccessWebsiteCms(user.role)) redirect("/dashboard");

  const items = await listWebsiteMedia({ id: user.id, role: user.role });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="MEDIA"
        title="کتابخانه رسانه"
        dwgNo="W-04"
        description="آپلود، جستجو، پوشه مجازی، جایگزینی، کپی مسیر و شاخص استفاده."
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
          usageCount: item._count.posts,
        }))}
      />
    </div>
  );
}
