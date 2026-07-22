import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { requireAuth } from "@/lib/auth/session";
import { WebsitePreviewFrame } from "@/components/website-admin/website-preview-frame";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { getWebsitePage } from "@/lib/services/website/pages/queries";

export const metadata: Metadata = {
  title: "پیش‌نمایش صفحه",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

/**
 * Auth-gated page draft preview — shows section JSON snapshot for editors.
 */
export default async function WebsitePagePreviewPage({ params }: Props) {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const { id } = await params;
  let page;
  try {
    page = await getWebsitePage({ id: user.id, role: user.role, appRoleId: user.appRoleId }, id);
  } catch {
    notFound();
  }

  const publicPath = page.slug === "home" ? "/" : `/${page.slug}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="border border-signal/40 bg-signal/10 px-4 py-3 text-sm text-ink">
        <p className="font-semibold">
          پیش‌نمایش صفحه — {page.title} ({page.status})
        </p>
        <p className="mt-1 text-ink-soft">
          مسیر عمومی پس از انتشار:{" "}
          <span className="font-mono" data-latin-nums="true">
            {publicPath}
          </span>
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Link
            href="/admin/website/pages"
            className="text-blueprint underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
          >
            بازگشت به صفحات
          </Link>
          {page.status === "PUBLISHED" ? (
            <Link
              href={publicPath}
              className="text-blueprint underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
              target="_blank"
              rel="noreferrer"
            >
              مشاهده عمومی
            </Link>
          ) : null}
        </div>
      </div>

      <WebsitePreviewFrame title={`پیش‌نمایش — ${page.title}`}>
      <section className="border border-ink/15 p-4">
        <h1 className="text-xl font-bold text-ink">{page.title}</h1>
        <p className="mt-2 font-mono text-xs text-ink-soft" data-latin-nums="true">
          slug: {page.slug} · sections: {page.sections.length}
        </p>
        <ul className="mt-6 space-y-4">
          {page.sections.map((section) => (
            <li key={section.id} className="border border-ink/10 p-3">
              <p className="text-sm font-semibold text-ink">
                {section.title ?? section.key}
              </p>
              <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
                key={section.key} · order={section.sortOrder} · visible=
                {String(section.isVisible)}
              </p>
              <pre
                className="mt-2 max-h-64 overflow-auto bg-paper-dim p-2 font-mono text-[11px] text-ink-soft"
                dir="ltr"
              >
                {JSON.stringify(section.data, null, 2)}
              </pre>
            </li>
          ))}
          {page.sections.length === 0 ? (
            <li className="text-sm text-ink-soft">بخشی تعریف نشده است.</li>
          ) : null}
        </ul>
      </section>
      </WebsitePreviewFrame>
    </div>
  );
}
