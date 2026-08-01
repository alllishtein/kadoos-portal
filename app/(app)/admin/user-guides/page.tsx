import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import { getCurrentUser } from "@/lib/auth/session";
import { USER_GUIDE_CATALOG } from "@/lib/constants/user-guides";

export default async function UserGuidesAdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="پلتفرم"
        dwgNo="UG-01"
        title="راهنمای کاربر"
        description="فقط مدیر ارشد — فایل‌های PDF راهنمای نقش‌های سیستمی به‌همراه تصاویر واقعی رابط کاربری."
      />

      <div className="overflow-x-auto border border-ink/15">
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="bg-paper-dim text-right">
            <tr className="border-b border-ink/15">
              <th className="px-3 py-2 font-medium">نقش</th>
              <th className="px-3 py-2 font-medium">کد</th>
              <th className="px-3 py-2 font-medium">توضیح</th>
              <th className="px-3 py-2 font-medium">PDF</th>
            </tr>
          </thead>
          <tbody>
            {USER_GUIDE_CATALOG.map((item) => (
              <tr key={item.slug} className="border-b border-ink/10">
                <td className="px-3 py-2">{item.titleFa}</td>
                <td className="px-3 py-2 font-mono text-xs" data-latin-nums="true">
                  {item.roleCode}
                </td>
                <td className="px-3 py-2 text-ink-soft">{item.descriptionFa}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/api/admin/user-guides/${item.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="border border-ink/25 bg-paper px-2 py-1 text-xs hover:bg-paper-dim"
                    >
                      مشاهده
                    </Link>
                    <a
                      href={`/api/admin/user-guides/${item.slug}`}
                      download={`${item.slug}.pdf`}
                      className="border border-ink/25 bg-ink px-2 py-1 text-xs text-paper hover:opacity-90"
                    >
                      دانلود
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-ink-soft">
        منبع متن و تصاویر: پوشه{" "}
        <span className="font-mono" data-latin-nums="true">
          راهنمای کاربری/
        </span>
        — برای بازتولید PDFها:{" "}
        <span className="font-mono" data-latin-nums="true">
          npx tsx scripts/build-user-guide-pdfs.ts
        </span>
      </p>
    </div>
  );
}
