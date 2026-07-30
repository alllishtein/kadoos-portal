import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { BlogArticleView } from "@/components/website/blog/blog-article-view";
import { NewsArticleView } from "@/components/website/news/news-article-view";
import { WebsitePreviewFrame } from "@/components/website-admin/website-preview-frame";
import { requireAuth } from "@/lib/auth/session";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { getWebsitePost } from "@/lib/services/website/posts/queries";

export const metadata: Metadata = {
  title: "پیش‌نمایش پیش‌نویس",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

/**
 * Auth-gated draft/preview for blog/news posts (any publish status).
 * Does not alter public loaders (ADR-032 publish-only remains).
 */
export default async function WebsitePostPreviewPage({ params }: Props) {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const { id } = await params;
  let post;
  try {
    post = await getWebsitePost({ id: user.id, role: user.role, appRoleId: user.appRoleId }, id);
  } catch {
    notFound();
  }

  const body = Array.isArray(post.body)
    ? post.body.filter((item): item is string => typeof item === "string")
    : typeof post.body === "string"
      ? [post.body]
      : [];

  const publishDateIso = (
    post.publishedAt ??
    post.scheduledAt ??
    post.updatedAt
  ).toISOString();

  const coverImageUrl = post.coverMediaId
    ? `/api/website/media/${post.coverMediaId}`
    : null;

  const articleBase = {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    body,
    author: post.author?.name ?? "گروه مهندسین کادوس",
    publishDateIso,
    publishDateLabel: new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(publishDateIso)),
    coverLabel: post.coverLabel ?? "تصویر مطلب",
    coverImageUrl,
    tags: post.tags.map((item) => item.tag.title),
    relatedSlugs: [],
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="border border-signal/40 bg-signal/10 px-4 py-3 text-sm text-ink">
        <p className="font-semibold">
          پیش‌نمایش CMS — وضعیت: {post.status} (ایندکس نمی‌شود)
        </p>
        <p className="mt-1 text-ink-soft">
          این صفحه فقط برای ویرایشگران است و روی سایت عمومی دیده نمی‌شود.
        </p>
        <Link
          href={
            post.kind === "BLOG"
              ? "/admin/website/blog"
              : "/admin/website/news"
          }
          className="mt-2 inline-block text-blueprint underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          بازگشت به فهرست
        </Link>
      </div>
      <WebsitePreviewFrame title={`پیش‌نمایش — ${post.title}`}>
      {post.kind === "BLOG" ? (
        <BlogArticleView article={articleBase} />
      ) : (
        <NewsArticleView
          article={{
            ...articleBase,
            category: "announcement",
          }}
        />
      )}
      </WebsitePreviewFrame>
    </div>
  );
}
