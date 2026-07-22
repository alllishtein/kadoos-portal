import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { WebsiteSeoManager } from "@/components/website-admin/website-seo-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsitePages } from "@/lib/services/website/pages/mutations";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import { listWebsitePosts } from "@/lib/services/website/posts/mutations";
import {
  listWebsiteSeo,
} from "@/lib/services/website/settings/mutations";

export const metadata: Metadata = { title: "سئو — CMS" };

export default async function WebsiteSeoAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  const [seoRows, pages, blog, news] = await Promise.all([
    listWebsiteSeo(actor),
    listWebsitePages(actor),
    listWebsitePosts(actor, { kind: "BLOG", pageSize: 100 }),
    listWebsitePosts(actor, { kind: "NEWS", pageSize: 100 }),
  ]);

  const pageMap = new Map(pages.map((page) => [page.id, page]));
  const postMap = new Map(
    [...blog.items, ...news.items].map((post) => [post.id, post]),
  );

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="SEO"
        title="مدیریت سئو"
        dwgNo="W-06"
        description="Title، Description، OG، Twitter، Canonical، Index/NoIndex، پیش‌نمایش SERP و Schema."
      />
      <WebsiteSeoManager
        pageOptions={pages.map((page) => ({
          id: page.id,
          title: page.title,
          slug: page.slug,
        }))}
        postOptions={[...blog.items, ...news.items].map((post) => ({
          id: post.id,
          title: post.title,
          slug: post.slug,
          kind: post.kind,
        }))}
        items={seoRows.map((row) => ({
          id: row.id,
          pageId: row.pageId,
          postId: row.postId,
          metaTitle: row.metaTitle,
          metaDescription: row.metaDescription,
          ogTitle: row.ogTitle,
          ogDescription: row.ogDescription,
          twitterTitle: row.twitterTitle,
          twitterDescription: row.twitterDescription,
          canonicalPath: row.canonicalPath,
          robotsIndex: row.robotsIndex,
          robotsFollow: row.robotsFollow,
          label: row.pageId
            ? `صفحه: ${pageMap.get(row.pageId)?.title ?? row.pageId}`
            : row.postId
              ? `مطلب: ${postMap.get(row.postId)?.title ?? row.postId}`
              : row.id,
        }))}
      />
    </div>
  );
}
