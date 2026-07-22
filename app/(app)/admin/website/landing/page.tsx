import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsitePages } from "@/lib/services/website/pages/queries";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "صفحات فرود — CMS" };

export default async function WebsiteLandingAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const pages = await listWebsitePages({ id: user.id, role: user.role, appRoleId: user.appRoleId });
  const landings = pages.filter((page) => page.pageKind === "LANDING");

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="LANDING"
        title="صفحات فرود"
        dwgNo="W-14"
        description="صفحات LANDING با مسیر عمومی /lp/:slug — از همان موتور صفحه/سکشن CMS (قهرمان، بخش‌ها، CTA، سئو، زمان‌بندی انتشار)."
      />

      <p className="text-sm text-ink-soft">
        برای ساخت لندینگ جدید از{" "}
        <Link href="/admin/website/pages" className="text-blueprint underline">
          مدیریت صفحات
        </Link>{" "}
        با نوع <span className="font-mono text-xs">LANDING</span> استفاده کنید.
      </p>

      <div className="overflow-x-auto border border-ink/15">
        <table className="min-w-full text-sm">
          <thead className="bg-paper-dim text-start">
            <tr>
              <th className="px-3 py-2">عنوان</th>
              <th className="px-3 py-2">اسلاگ</th>
              <th className="px-3 py-2">وضعیت</th>
              <th className="px-3 py-2">پیش‌نمایش</th>
            </tr>
          </thead>
          <tbody>
            {landings.map((page) => (
              <tr key={page.id} className="border-t border-ink/10">
                <td className="px-3 py-2">{page.title}</td>
                <td className="px-3 py-2 font-mono text-xs" data-latin-nums="true">
                  {page.slug}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{page.status}</td>
                <td className="px-3 py-2">
                  <Link
                    href={
                      page.status === "PUBLISHED"
                        ? `/lp/${page.slug}`
                        : `/admin/website/preview/page/${page.id}`
                    }
                    target="_blank"
                    className="text-blueprint underline"
                  >
                    مشاهده
                  </Link>
                </td>
              </tr>
            ))}
            {landings.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-8 text-ink-soft">
                  هنوز صفحه فرودی نیست. یک صفحه با pageKind=LANDING بسازید.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
