import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteNewsletterManager } from "@/components/website-admin/website-newsletter-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteNewsletterSubscribers } from "@/lib/services/website/newsletter";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "خبرنامه — CMS" };

type PageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function WebsiteNewsletterAdminPage({
  searchParams,
}: PageProps) {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const result = await listWebsiteNewsletterSubscribers(
    { id: user.id, role: user.role, appRoleId: user.appRoleId },
    { includeInactive: true, page, pageSize: 50 },
  );

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="NEWSLETTER"
        title="مشترکان خبرنامه"
        dwgNo="W-10"
        description="فعال/غیرفعال، حذف نرم و خروجی CSV. اتصال ESP برای آینده رزرو شده است."
      />
      <WebsiteNewsletterManager
        total={result.total}
        page={result.page}
        pageSize={result.pageSize}
        items={result.items.map((item) => ({
          id: item.id,
          email: item.email,
          name: item.name,
          isActive: item.isActive,
          source: item.source,
          createdAt: item.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
