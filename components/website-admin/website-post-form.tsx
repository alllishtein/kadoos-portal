"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { CmsConfirmButton } from "@/components/website-admin/cms-ui";
import {
  bootstrapWebsiteCmsAction,
  createWebsitePostAction,
  deleteWebsitePostAction,
  updateWebsitePostAction,
  upsertWebsiteSeoAction,
} from "@/lib/actions/website";

export function WebsiteBootstrapButton() {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      loading={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await bootstrapWebsiteCmsAction();
          if (!result.ok) {
            toast(result.message, "error");
            return;
          }
          toast("راه‌اندازی اولیه انجام شد.");
          router.refresh();
        });
      }}
    >
      راه‌اندازی از محتوای استاتیک
    </Button>
  );
}

type PostFormProps = {
  kind: "BLOG" | "NEWS";
  mode: "create" | "edit";
  mediaOptions?: { id: string; filename: string; folder: string }[];
  relatedOptions?: { slug: string; title: string }[];
  initial?: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    body: string[];
    status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
    featured: boolean;
    coverLabel: string | null;
    coverMediaId: string | null;
    tagTitles: string[];
    relatedSlugs: string[];
    scheduledAt: string | null;
    publishedAt: string | null;
    seo?: {
      metaTitle: string | null;
      metaDescription: string | null;
      ogTitle: string | null;
      ogDescription: string | null;
      canonicalPath: string | null;
      robotsIndex: boolean;
      robotsFollow: boolean;
    } | null;
  };
};

export function WebsitePostForm({
  kind,
  mode,
  initial,
  mediaOptions = [],
  relatedOptions = [],
}: PostFormProps) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [metaTitle, setMetaTitle] = useState(
    initial?.seo?.metaTitle ?? initial?.title ?? "",
  );
  const [metaDescription, setMetaDescription] = useState(
    initial?.seo?.metaDescription ?? initial?.summary ?? "",
  );
  const [status, setStatus] = useState(initial?.status ?? "DRAFT");

  const basePath =
    kind === "BLOG" ? "/admin/website/blog" : "/admin/website/news";

  const serpTitle = useMemo(
    () => (metaTitle.trim() || title.trim() || "عنوان صفحه").slice(0, 60),
    [metaTitle, title],
  );
  const serpDesc = useMemo(
    () =>
      (metaDescription.trim() || "توضیحات متا اینجا نمایش داده می‌شود.").slice(
        0,
        160,
      ),
    [metaDescription],
  );

  return (
    <form
      className="flex flex-col gap-5 border border-ink/20 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const bodyRaw = String(form.get("body") ?? "");
        const scheduledRaw = String(form.get("scheduledAt") ?? "").trim();
        const payload = {
          ...(mode === "edit" && initial ? { id: initial.id } : {}),
          kind,
          slug: String(form.get("slug") ?? "").trim(),
          title: String(form.get("title") ?? "").trim(),
          summary: String(form.get("summary") ?? "").trim(),
          body: bodyRaw
            .split(/\n\s*\n/)
            .map((part) => part.trim())
            .filter(Boolean),
          status: String(form.get("status") ?? "DRAFT") as
            | "DRAFT"
            | "SCHEDULED"
            | "PUBLISHED"
            | "ARCHIVED",
          featured: form.get("featured") === "on",
          coverLabel: String(form.get("coverLabel") ?? "").trim() || null,
          coverMediaId: String(form.get("coverMediaId") ?? "").trim() || null,
          tagTitles: String(form.get("tags") ?? "")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          relatedSlugs: String(form.get("relatedSlugs") ?? "")
            .split(",")
            .map((slug) => slug.trim())
            .filter(Boolean),
          scheduledAt:
            String(form.get("status")) === "SCHEDULED" && scheduledRaw
              ? new Date(scheduledRaw)
              : null,
          publishedAt:
            String(form.get("status")) === "PUBLISHED"
              ? initial?.publishedAt
                ? new Date(initial.publishedAt)
                : new Date()
              : null,
        };

        startTransition(async () => {
          const result =
            mode === "create"
              ? await createWebsitePostAction(payload)
              : await updateWebsitePostAction(payload);
          if (!result.ok) {
            setError(result.message);
            toast(result.message, "error");
            return;
          }

          const postId =
            mode === "edit" && initial
              ? initial.id
              : result.ok &&
                  result.data &&
                  typeof result.data === "object" &&
                  "id" in result.data
                ? String((result.data as { id: string }).id)
                : null;

          if (postId) {
            await upsertWebsiteSeoAction({
              postId,
              metaTitle: String(form.get("metaTitle") ?? "").trim() || null,
              metaDescription:
                String(form.get("metaDescription") ?? "").trim() || null,
              ogTitle: String(form.get("ogTitle") ?? "").trim() || null,
              ogDescription:
                String(form.get("ogDescription") ?? "").trim() || null,
              canonicalPath:
                String(form.get("canonicalPath") ?? "").trim() || null,
              robotsIndex: form.get("robotsIndex") === "on",
              robotsFollow: form.get("robotsFollow") === "on",
              sitemapInclude: true,
            });
          }

          setError(null);
          toast(mode === "create" ? "مطلب ایجاد شد." : "مطلب ذخیره شد.");
          router.push(basePath);
          router.refresh();
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          عنوان
          <Input
            name="title"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          اسلاگ
          <Input
            name="slug"
            required
            defaultValue={initial?.slug}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            dir="ltr"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        خلاصه
        <textarea
          name="summary"
          required
          rows={3}
          defaultValue={initial?.summary}
          className="border border-ink/25 bg-paper px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        بدنه مقاله (پاراگراف‌ها با خط خالی جدا شوند)
        <textarea
          name="body"
          required
          rows={12}
          defaultValue={initial?.body.join("\n\n")}
          className="border border-ink/25 bg-paper px-3 py-2 leading-7"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm">
          وضعیت
          <select
            name="status"
            value={status}
            onChange={(event) =>
              setStatus(
                event.target.value as
                  | "DRAFT"
                  | "SCHEDULED"
                  | "PUBLISHED"
                  | "ARCHIVED",
              )
            }
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="DRAFT">پیش‌نویس</option>
            <option value="SCHEDULED">زمان‌بندی‌شده</option>
            <option value="PUBLISHED">منتشرشده</option>
            <option value="ARCHIVED">بایگانی</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          زمان انتشار برنامه‌ای
          <Input
            name="scheduledAt"
            type="datetime-local"
            disabled={status !== "SCHEDULED"}
            defaultValue={
              initial?.scheduledAt
                ? initial.scheduledAt.slice(0, 16)
                : undefined
            }
            dir="ltr"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          برچسب کاور
          <Input
            name="coverLabel"
            defaultValue={initial?.coverLabel ?? ""}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          تصویر شاخص (رسانه)
          <select
            name="coverMediaId"
            defaultValue={initial?.coverMediaId ?? ""}
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="">بدون تصویر</option>
            {mediaOptions.map((media) => (
              <option key={media.id} value={media.id}>
                {media.folder}/{media.filename}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          دسته‌ها / برچسب‌ها (با ویرگول)
          <Input
            name="tags"
            defaultValue={initial?.tagTitles.join(", ") ?? ""}
            placeholder="مهندسی، پروژه، ..."
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          مطالب مرتبط (اسلاگ با ویرگول)
          <Input
            name="relatedSlugs"
            defaultValue={initial?.relatedSlugs.join(", ") ?? ""}
            placeholder="slug-1, slug-2"
            dir="ltr"
            list="related-slugs"
          />
          <datalist id="related-slugs">
            {relatedOptions.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </datalist>
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="featured"
          defaultChecked={initial?.featured}
        />
        مطلب ویژه
      </label>

      <section className="grid gap-3 border border-ink/15 p-3 sm:grid-cols-2">
        <h3 className="sm:col-span-2 text-sm font-semibold text-ink">سئو</h3>
        <label className="flex flex-col gap-1 text-sm">
          Meta Title
          <Input
            name="metaTitle"
            value={metaTitle}
            onChange={(event) => setMetaTitle(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Canonical
          <Input
            name="canonicalPath"
            defaultValue={initial?.seo?.canonicalPath ?? ""}
            dir="ltr"
            placeholder="/blog/..."
          />
        </label>
        <label className="sm:col-span-2 flex flex-col gap-1 text-sm">
          Meta Description
          <textarea
            name="metaDescription"
            rows={2}
            value={metaDescription}
            onChange={(event) => setMetaDescription(event.target.value)}
            className="border border-ink/25 bg-paper px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          OG Title
          <Input name="ogTitle" defaultValue={initial?.seo?.ogTitle ?? ""} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          OG Description
          <Input
            name="ogDescription"
            defaultValue={initial?.seo?.ogDescription ?? ""}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="robotsIndex"
            defaultChecked={initial?.seo?.robotsIndex ?? true}
          />
          Index
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="robotsFollow"
            defaultChecked={initial?.seo?.robotsFollow ?? true}
          />
          Follow
        </label>

        <div className="sm:col-span-2 border border-ink/15 bg-paper-dim/40 p-3">
          <p className="mb-2 text-xs font-medium text-ink-soft">پیش‌نمایش SERP</p>
          <p className="text-base text-[#1a0dab]" data-latin-nums="true">
            {serpTitle}
          </p>
          <p className="font-mono text-xs text-[#006621]" dir="ltr">
            kadoos.example{kind === "BLOG" ? "/blog/" : "/news/"}…
          </p>
          <p className="mt-1 text-sm text-ink-soft">{serpDesc}</p>
        </div>
      </section>

      {error ? <Alert tone="error">{error}</Alert> : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={pending}>
          {mode === "create" ? "ایجاد" : "ذخیره"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push(basePath)}
        >
          انصراف
        </Button>
      </div>
    </form>
  );
}

export function WebsitePostDeleteButton({
  id,
  kind,
}: {
  id: string;
  kind: "BLOG" | "NEWS";
}) {
  const router = useRouter();
  const { toast } = useCmsToast();

  return (
    <CmsConfirmButton
      label="حذف مطلب"
      variant="danger"
      confirmMessage="این مطلب حذف نرم می‌شود و از فهرست عمومی خارج می‌گردد."
      onConfirm={async () => {
        const result = await deleteWebsitePostAction(id);
        if (!result.ok) {
          toast(result.message, "error");
          return;
        }
        toast("حذف شد.");
        router.push(kind === "BLOG" ? "/admin/website/blog" : "/admin/website/news");
        router.refresh();
      }}
    />
  );
}
