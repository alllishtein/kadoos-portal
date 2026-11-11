import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ContentBlocksView } from "@/components/website/content-blocks-view";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsitePreviewFrame } from "@/components/website-admin/website-preview-frame";
import { requireAuth } from "@/lib/auth/session";
import { resolveContentBlocks } from "@/lib/services/website/content-blocks";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { getWebsitePage } from "@/lib/services/website/pages/queries";

export const metadata: Metadata = {
  title: "پیش‌نمایش صفحه",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

/**
 * Auth-gated page draft preview — content blocks when available, else JSON.
 */
export default async function WebsitePagePreviewPage({ params }: Props) {
  const user = await requireAuth();
  if (
    !(await canAccessWebsiteCms({
      id: user.id,
      role: user.role,
      appRoleId: user.appRoleId,
    }))
  ) {
    redirect("/dashboard");
  }

  const { id } = await params;
  let page;
  try {
    page = await getWebsitePage(
      { id: user.id, role: user.role, appRoleId: user.appRoleId },
      id,
    );
  } catch {
    notFound();
  }

  const publicPath =
    page.pageKind === "LANDING"
      ? `/lp/${page.slug}`
      : page.slug === "home"
        ? "/"
        : `/${page.slug}`;

  const blocks = await resolveContentBlocks(
    page.sections.map((section) => ({
      key: section.key,
      title: section.title,
      data: section.data,
    })),
  );
  const leftover = page.sections.filter(
    (section) => !blocks.some((block) => block.key === section.key),
  );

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
        <WebsiteHero size="page" title={page.title} />
        <ContentBlocksView blocks={blocks} />
        {leftover.length > 0 ? (
          <section className="border border-ink/15 p-4">
            <h2 className="mb-3 text-sm font-semibold text-ink">
              بخش‌های غیربلوکی (JSON)
            </h2>
            <ul className="space-y-4">
              {leftover.map((section) => (
                <li key={section.id} className="border border-ink/10 p-3">
                  <p className="text-sm font-semibold text-ink">
                    {section.title ?? section.key}
                  </p>
                  <pre
                    className="mt-2 max-h-64 overflow-auto bg-paper-dim p-2 font-mono text-[11px] text-ink-soft"
                    dir="ltr"
                  >
                    {JSON.stringify(section.data, null, 2)}
                  </pre>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </WebsitePreviewFrame>
    </div>
  );
}
