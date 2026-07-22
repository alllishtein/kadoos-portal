import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { WebsitePostDeleteButton, WebsitePostForm } from "@/components/website-admin/website-post-form";
import { WebsitePostsManager } from "@/components/website-admin/website-posts-manager";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listWebsiteMedia } from "@/lib/services/website/media/mutations";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";
import {
  getWebsitePost,
  listWebsitePosts,
} from "@/lib/services/website/posts/mutations";
import type { WebsitePublishStatus } from "@prisma/client";

export const metadata: Metadata = { title: "وبلاگ — CMS" };

type PageProps = {
  searchParams: Promise<{
    create?: string;
    edit?: string;
    q?: string;
    status?: string;
    page?: string;
  }>;
};

export default async function WebsiteBlogAdminPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const params = await searchParams;
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const status = params.status as WebsitePublishStatus | undefined;

  if (params.create === "1" || params.edit) {
    const media = await listWebsiteMedia(actor);
    const related = await listWebsitePosts(actor, {
      kind: "BLOG",
      pageSize: 100,
    });
    const relatedOptions = related.items.map((item) => ({
      slug: item.slug,
      title: item.title,
    }));
    const mediaOptions = media.map((item) => ({
      id: item.id,
      filename: item.filename,
      folder: item.folder,
    }));

    if (params.create === "1") {
      return (
        <div className="flex flex-col gap-6">
          <SectionHeader
            eyebrow="BLOG"
            title="مطلب وبلاگ جدید"
            dwgNo="W-02"
            description="ویرایشگر کامل با سئو، زمان‌بندی، برچسب و تصویر شاخص."
          />
          <Link href="/admin/website/blog" className="text-sm text-blueprint">
            بازگشت به فهرست
          </Link>
          <WebsitePostForm
            kind="BLOG"
            mode="create"
            mediaOptions={mediaOptions}
            relatedOptions={relatedOptions}
          />
        </div>
      );
    }

    const post = await getWebsitePost(actor, params.edit!);
    const body = Array.isArray(post.body) ? (post.body as string[]) : [];
    return (
      <div className="flex flex-col gap-6">
        <SectionHeader eyebrow="BLOG" title="ویرایش مطلب وبلاگ" dwgNo="W-02" />
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/website/blog" className="text-sm text-blueprint">
            بازگشت
          </Link>
          <WebsitePostDeleteButton id={post.id} kind="BLOG" />
        </div>
        <WebsitePostForm
          kind="BLOG"
          mode="edit"
          mediaOptions={mediaOptions}
          relatedOptions={relatedOptions.filter((item) => item.slug !== post.slug)}
          initial={{
            id: post.id,
            slug: post.slug,
            title: post.title,
            summary: post.summary,
            body,
            status: post.status,
            featured: post.featured,
            coverLabel: post.coverLabel,
            coverMediaId: post.coverMediaId,
            tagTitles: post.tags.map((item) => item.tag.title),
            relatedSlugs: post.relatedFrom
              .filter((item) => !item.toPost.deletedAt)
              .map((item) => item.toPost.slug),
            scheduledAt: post.scheduledAt?.toISOString() ?? null,
            publishedAt: post.publishedAt?.toISOString() ?? null,
            seo: post.seo
              ? {
                  metaTitle: post.seo.metaTitle,
                  metaDescription: post.seo.metaDescription,
                  ogTitle: post.seo.ogTitle,
                  ogDescription: post.seo.ogDescription,
                  canonicalPath: post.seo.canonicalPath,
                  robotsIndex: post.seo.robotsIndex,
                  robotsFollow: post.seo.robotsFollow,
                }
              : null,
          }}
        />
      </div>
    );
  }

  const list = await listWebsitePosts(actor, {
    kind: "BLOG",
    page,
    pageSize: 20,
    q: params.q,
    status,
  });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="BLOG"
        title="مدیریت وبلاگ"
        dwgNo="W-02"
        description={`${list.total} مطلب`}
      />
      <WebsitePostsManager
        kind="BLOG"
        total={list.total}
        page={list.page}
        pageSize={list.pageSize}
        q={params.q}
        status={params.status}
        items={list.items.map((item) => ({
          id: item.id,
          slug: item.slug,
          title: item.title,
          status: item.status,
          featured: item.featured,
          updatedAt: item.updatedAt.toISOString(),
          publishedAt: item.publishedAt?.toISOString() ?? null,
          scheduledAt: item.scheduledAt?.toISOString() ?? null,
          coverLabel: item.coverLabel,
          tagTitles: item.tags.map((tag) => tag.tag.title),
        }))}
      />
    </div>
  );
}
