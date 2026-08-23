"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  CmsConfirmButton,
  CmsEmptyState,
  CmsPagination,
  CmsStatusBadge,
} from "@/components/website-admin/cms-ui";
import {
  deleteWebsitePostAction,
  publishWebsitePostAction,
  transitionWebsitePostAction,
} from "@/lib/actions/website";

export type PostListItem = {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "IN_REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  updatedAt: string;
  publishedAt: string | null;
  scheduledAt: string | null;
  coverLabel: string | null;
  tagTitles: string[];
};

export function WebsitePostsManager({
  kind,
  items,
  total,
  page,
  pageSize,
  q,
  status,
}: {
  kind: "BLOG" | "NEWS";
  items: PostListItem[];
  total: number;
  page: number;
  pageSize: number;
  q?: string;
  status?: string;
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const basePath =
    kind === "BLOG" ? "/admin/website/blog" : "/admin/website/news";
  const createHref = `${basePath}?create=1`;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const emptyTitle =
    kind === "BLOG" ? "مطلب وبلاگی نیست" : "خبری ثبت نشده است";

  return (
    <div className="flex flex-col gap-4">
      <form
        method="get"
        className="flex flex-wrap items-end gap-3 border border-ink/15 bg-paper-dim/30 p-3"
      >
        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-sm">
          جستجو
          <Input name="q" defaultValue={q ?? ""} placeholder="عنوان یا اسلاگ" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          وضعیت
          <select
            name="status"
            defaultValue={status ?? ""}
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="">همه</option>
            <option value="DRAFT">پیش‌نویس</option>
            <option value="IN_REVIEW">بازبینی</option>
            <option value="APPROVED">تأییدشده</option>
            <option value="SCHEDULED">زمان‌بندی</option>
            <option value="PUBLISHED">منتشر</option>
            <option value="ARCHIVED">بایگانی</option>
          </select>
        </label>
        <Button type="submit" variant="secondary">
          اعمال فیلتر
        </Button>
        <Link
          href={createHref}
          className="inline-flex h-11 items-center border border-blueprint bg-blueprint px-4 text-sm text-paper"
        >
          {kind === "BLOG" ? "مطلب جدید" : "خبر جدید"}
        </Link>
      </form>

      {items.length === 0 ? (
        <CmsEmptyState
          title={emptyTitle}
          description="از راه‌اندازی اولیه یا ایجاد مطلب جدید استفاده کنید."
          action={
            <Link href={createHref} className="text-sm text-blueprint">
              ایجاد
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto border border-ink/15">
          <table className="min-w-full text-sm">
            <thead className="bg-paper-dim text-start">
              <tr>
                <th className="px-3 py-2 font-medium">عنوان</th>
                <th className="px-3 py-2 font-medium">اسلاگ</th>
                <th className="px-3 py-2 font-medium">وضعیت</th>
                <th className="px-3 py-2 font-medium">برچسب</th>
                <th className="px-3 py-2 font-medium">ویژه</th>
                <th className="px-3 py-2 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-ink/10">
                  <td className="px-3 py-2">{item.title}</td>
                  <td
                    className="px-3 py-2 font-mono text-xs"
                    data-latin-nums="true"
                  >
                    {item.slug}
                  </td>
                  <td className="px-3 py-2">
                    <CmsStatusBadge status={item.status} />
                  </td>
                  <td className="px-3 py-2 text-ink-soft">
                    {item.tagTitles.length > 0
                      ? item.tagTitles.join("، ")
                      : "—"}
                  </td>
                  <td className="px-3 py-2">{item.featured ? "بله" : "—"}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`${basePath}?edit=${item.id}`}
                        className="text-blueprint underline-offset-2 hover:underline"
                      >
                        ویرایش
                      </Link>
                      <Link
                        href={
                          item.status === "PUBLISHED"
                            ? kind === "BLOG"
                              ? `/blog/${item.slug}`
                              : `/news/${item.slug}`
                            : `/admin/website/preview/post/${item.id}`
                        }
                        target="_blank"
                        className="text-ink-soft underline-offset-2 hover:underline"
                      >
                        {item.status === "PUBLISHED"
                          ? "پیش‌نمایش"
                          : "پیش‌نمایش پیش‌نویس"}
                      </Link>
                      {item.status !== "PUBLISHED" ? (
                        <button
                          type="button"
                          disabled={pending}
                          className="text-ink-soft underline-offset-2 hover:underline disabled:opacity-50"
                          onClick={() =>
                            startTransition(async () => {
                              const result = await publishWebsitePostAction(
                                item.id,
                              );
                              if (!result.ok) {
                                toast(result.message, "error");
                                return;
                              }
                              toast("منتشر شد.");
                              router.refresh();
                            })
                          }
                        >
                          انتشار
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={pending}
                          className="text-ink-soft underline-offset-2 hover:underline disabled:opacity-50"
                          onClick={() =>
                            startTransition(async () => {
                              const result = await transitionWebsitePostAction({
                                id: item.id,
                                status: "ARCHIVED",
                              });
                              if (!result.ok) {
                                toast(result.message, "error");
                                return;
                              }
                              toast("بایگانی شد.");
                              router.refresh();
                            })
                          }
                        >
                          بایگانی
                        </button>
                      )}
                      <CmsConfirmButton
                        label="حذف"
                        variant="danger"
                        confirmMessage="این مطلب حذف نرم می‌شود."
                        onConfirm={async () => {
                          const result = await deleteWebsitePostAction(item.id);
                          if (!result.ok) {
                            toast(result.message, "error");
                            return;
                          }
                          toast("حذف شد.");
                          router.refresh();
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CmsPagination
        page={page}
        totalPages={totalPages}
        basePath={basePath}
        query={{ q, status }}
      />
    </div>
  );
}
