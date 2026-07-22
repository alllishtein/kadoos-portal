import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteMenuBuilder } from "@/components/website-admin/website-menu-builder";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { listWebsiteMenus } from "@/lib/services/website/settings/mutations";

export const metadata: Metadata = { title: "منوها — CMS" };

export default async function WebsiteMenusAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const menus = await listWebsiteMenus({ id: user.id, role: user.role, appRoleId: user.appRoleId });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="MENUS"
        title="سازنده منو"
        dwgNo="W-05"
        description="کشیدن و رها کردن، منوی تو در تو، نمایش/مخفی، تب جدید."
      />
      <WebsiteMenuBuilder
        menus={menus.map((menu) => ({
          id: menu.id,
          location: menu.location,
          title: menu.title,
          items: menu.items.map((item) => ({
            id: item.id,
            menuId: item.menuId,
            parentId: item.parentId,
            label: item.label,
            href: item.href,
            sortOrder: item.sortOrder,
            isExternal: item.isExternal,
            isVisible: item.isVisible,
          })),
        }))}
      />
    </div>
  );
}
