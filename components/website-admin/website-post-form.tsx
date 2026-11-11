"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DateTimePickerInput } from "@/components/ui/datetime-picker";
import { Input } from "@/components/ui/input";
import { isoToLocalDateTime } from "@/lib/utils/date-input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { CmsConfirmButton } from "@/components/website-admin/cms-ui";
import { WebsiteRevisionHistory } from "@/components/website-admin/website-revision-history";
import { WebsiteUnsavedGuard } from "@/components/website-admin/website-unsaved-guard";
import {
  CmsMediaPicker,
  type CmsMediaOption,
} from "@/components/website-admin/cms-media-picker";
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
  mediaOptions?: CmsMediaOption[];
  relatedOptions?: { slug: string; title: string }[];
  initial?: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    body: string[];
    status: "DRAFT" | "IN_REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
    featured: boolean;
    coverLabel: string | null;
    coverMediaId: string | null;
    tagTitles: string[];
    relatedSlugs: string[];
    scheduledAt: string | null;
    publishedAt: string | null;
    expiresAt?: string | null;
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

type FormSnapshot = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  status: string;
  featured: boolean;
  coverLabel: string;
  coverMediaId: string;
  tags: string;
  relatedSlugs: string;
  scheduledAt: string;
  expiresAt: string;
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  canonicalPath: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
};

function readFormSnapshot(form: HTMLFormElement): FormSnapshot {
  const data = new FormData(form);
  return {
    slug: String(data.get("slug") ?? "").trim(),
    title: String(data.get("title") ?? "").trim(),
    summary: String(data.get("summary") ?? "").trim(),
    body: String(data.get("body") ?? ""),
    status: String(data.get("status") ?? "DRAFT"),
    featured: data.get("featured") === "on",
    coverLabel: String(data.get("coverLabel") ?? "").trim(),
    coverMediaId: String(data.get("coverMediaId") ?? "").trim(),
    tags: String(data.get("tags") ?? "").trim(),
    relatedSlugs: String(data.get("relatedSlugs") ?? "").trim(),
    scheduledAt: String(data.get("scheduledAt") ?? "").trim(),
    expiresAt: String(data.get("expiresAt") ?? "").trim(),
    metaTitle: String(data.get("metaTitle") ?? "").trim(),
    metaDescription: String(data.get("metaDescription") ?? "").trim(),
    ogTitle: String(data.get("ogTitle") ?? "").trim(),
    ogDescription: String(data.get("ogDescription") ?? "").trim(),
    canonicalPath: String(data.get("canonicalPath") ?? "").trim(),
    robotsIndex: data.get("robotsIndex") === "on",
    robotsFollow: data.get("robotsFollow") === "on",
  };
}

function snapshotToPayload(
  kind: "BLOG" | "NEWS",
  mode: "create" | "edit",
  initialId: string | undefined,
  snap: FormSnapshot,
  publishedAt: string | null | undefined,
) {
  return {
    ...(mode === "edit" && initialId ? { id: initialId } : {}),
    kind,
    slug: snap.slug,
    title: snap.title,
    summary: snap.summary,
    body: snap.body
      .split(/\n\s*\n/)
      .map((part) => part.trim())
      .filter(Boolean),
    status: snap.status as
      | "DRAFT"
      | "IN_REVIEW"
      | "APPROVED"
      | "SCHEDULED"
      | "PUBLISHED"
      | "ARCHIVED",
    featured: snap.featured,
    coverLabel: snap.coverLabel || null,
    coverMediaId: snap.coverMediaId || null,
    tagTitles: snap.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    relatedSlugs: snap.relatedSlugs
      .split(",")
      .map((slug) => slug.trim())
      .filter(Boolean),
    scheduledAt:
      snap.status === "SCHEDULED" && snap.scheduledAt
        ? new Date(snap.scheduledAt)
        : null,
    expiresAt: snap.expiresAt ? new Date(snap.expiresAt) : null,
    publishedAt:
      snap.status === "PUBLISHED"
        ? publishedAt
          ? new Date(publishedAt)
          : new Date()
        : null,
  };
}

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
  const [coverMediaId, setCoverMediaId] = useState(
    initial?.coverMediaId ?? "",
  );
  const [body, setBody] = useState(initial?.body.join("\n\n") ?? "");
  const [mediaLibrary, setMediaLibrary] = useState<CmsMediaOption[]>(mediaOptions);
  const [dirty, setDirty] = useState(false);
  const [autosaveState, setAutosaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const baselineRef = useRef<string>("");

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

  useEffect(() => {
    if (!formRef.current) return;
    baselineRef.current = JSON.stringify(readFormSnapshot(formRef.current));
  }, []);

  const markDirtyFromForm = useCallback(() => {
    if (!formRef.current) return;
    const next = JSON.stringify(readFormSnapshot(formRef.current));
    setDirty(next !== baselineRef.current);
  }, []);

  const saveDraftSilent = useCallback(async () => {
    if (mode !== "edit" || !initial?.id || !formRef.current) return;
    const snap = readFormSnapshot(formRef.current);
    if (!snap.title || !snap.slug || !snap.summary) return;

    setAutosaveState("saving");
    const payload = snapshotToPayload(
      kind,
      mode,
      initial.id,
      { ...snap, status: snap.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT" },
      initial.publishedAt,
    );
    // Autosave never publishes — keep current status if not draft-like
    payload.status =
      initial.status === "PUBLISHED" || initial.status === "SCHEDULED"
        ? initial.status
        : "DRAFT";

    const result = await updateWebsitePostAction(payload);
    if (!result.ok) {
      setAutosaveState("error");
      return;
    }
    await upsertWebsiteSeoAction({
      postId: initial.id,
      metaTitle: snap.metaTitle || null,
      metaDescription: snap.metaDescription || null,
      ogTitle: snap.ogTitle || null,
      ogDescription: snap.ogDescription || null,
      canonicalPath: snap.canonicalPath || null,
      robotsIndex: snap.robotsIndex,
      robotsFollow: snap.robotsFollow,
      sitemapInclude: true,
    });
    baselineRef.current = JSON.stringify(snap);
    setDirty(false);
    setAutosaveState("saved");
  }, [initial, kind, mode]);

  useEffect(() => {
    if (mode !== "edit" || !dirty) return;
    const timer = window.setTimeout(() => {
      void saveDraftSilent();
    }, 25000);
    return () => window.clearTimeout(timer);
  }, [dirty, mode, saveDraftSilent, title, metaTitle, metaDescription, status]);

  return (
    <>
      <WebsiteUnsavedGuard dirty={dirty} />
      <form
        ref={formRef}
        className="flex flex-col gap-5 border border-ink/20 p-4"
        onInput={markDirtyFromForm}
        onChange={markDirtyFromForm}
        onSubmit={(event) => {
          event.preventDefault();
          if (!formRef.current) return;
          const snap = readFormSnapshot(formRef.current);
          const payload = snapshotToPayload(
            kind,
            mode,
            initial?.id,
            snap,
            initial?.publishedAt,
          );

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
                metaTitle: snap.metaTitle || null,
                metaDescription: snap.metaDescription || null,
                ogTitle: snap.ogTitle || null,
                ogDescription: snap.ogDescription || null,
                canonicalPath: snap.canonicalPath || null,
                robotsIndex: snap.robotsIndex,
                robotsFollow: snap.robotsFollow,
                sitemapInclude: true,
              });
            }

            setError(null);
            setDirty(false);
            baselineRef.current = JSON.stringify(snap);
            toast(mode === "create" ? "مطلب ایجاد شد." : "مطلب ذخیره شد.");
            router.push(basePath);
            router.refresh();
          });
        }}
      >
        {mode === "edit" && initial ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border border-ink/10 bg-paper-dim/40 px-3 py-2 text-sm">
            <p className="text-ink-soft">
              {autosaveState === "saving"
                ? "ذخیره خودکار…"
                : autosaveState === "saved"
                  ? "پیش‌نویس ذخیره شد."
                  : autosaveState === "error"
                    ? "ذخیره خودکار ناموفق بود."
                    : dirty
                      ? "تغییرات ذخیره‌نشده"
                      : "همگام با سرور"}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/admin/website/preview/post/${initial.id}`}
                target="_blank"
                rel="noreferrer"
                className="border border-ink/20 px-3 py-1.5 text-sm text-ink hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
              >
                پیش‌نمایش پیش‌نویس
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!dirty || pending}
                onClick={() => void saveDraftSilent()}
              >
                ذخیره پیش‌نویس
              </Button>
            </div>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm">
            عنوان
            <Input
              name="title"
              required
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setDirty(true);
              }}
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

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm" htmlFor="post-body">
              بدنه مقاله
            </label>
            <CmsMediaPicker
              mediaOptions={mediaLibrary}
              folder="/blog"
              label="افزودن تصویر به متن"
              onPicked={(media) => {
                setMediaLibrary((prev) =>
                  prev.some((item) => item.id === media.id)
                    ? prev
                    : [
                        ...prev,
                        {
                          id: media.id,
                          filename: media.filename,
                          folder: "/blog",
                        },
                      ],
                );
                const markup = `\n\n![${media.filename}](${media.url})\n\n`;
                const el = bodyRef.current;
                if (el) {
                  const start = el.selectionStart ?? body.length;
                  const end = el.selectionEnd ?? body.length;
                  const next =
                    body.slice(0, start) + markup + body.slice(end);
                  setBody(next);
                  setDirty(true);
                  requestAnimationFrame(() => {
                    el.focus();
                    const cursor = start + markup.length;
                    el.setSelectionRange(cursor, cursor);
                  });
                } else {
                  setBody((prev) => `${prev}${markup}`);
                  setDirty(true);
                }
              }}
            />
          </div>
          <textarea
            id="post-body"
            ref={bodyRef}
            name="body"
            required
            rows={18}
            value={body}
            onChange={(event) => {
              setBody(event.target.value);
              setDirty(true);
            }}
            className="border border-ink/25 bg-paper px-3 py-2 font-mono text-sm leading-7"
            dir="rtl"
            placeholder={
              "## عنوان بخش\n\nپاراگراف اول…\n\n![توضیح تصویر](/api/website/media/ID \"کپشن\")\n\n- مورد فهرست\n\n[متن لینک](https://example.com)"
            }
          />
          <span className="website-caption text-ink-soft leading-relaxed">
            پاراگراف‌ها را با یک خط خالی جدا کنید. از{" "}
            <span dir="ltr" className="font-mono">
              ##
            </span>{" "}
            /{" "}
            <span dir="ltr" className="font-mono">
              ###
            </span>{" "}
            برای تیتر، دکمه «افزودن تصویر به متن» برای آپلود/انتخاب تصویر،{" "}
            <span dir="ltr" className="font-mono">
              [متن](url)
            </span>{" "}
            برای لینک و{" "}
            <span dir="ltr" className="font-mono">
              - مورد
            </span>{" "}
            برای فهرست استفاده کنید.
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-sm">
            وضعیت
            <select
              name="status"
              value={status}
              onChange={(event) => {
                setStatus(
                  event.target.value as
                    | "DRAFT"
                    | "IN_REVIEW"
                    | "APPROVED"
                    | "SCHEDULED"
                    | "PUBLISHED"
                    | "ARCHIVED",
                );
                setDirty(true);
              }}
              className="h-11 border border-ink/25 bg-paper px-3"
            >
              <option value="DRAFT">پیش‌نویس</option>
              <option value="IN_REVIEW">بازبینی</option>
              <option value="APPROVED">تأییدشده</option>
              <option value="SCHEDULED">زمان‌بندی‌شده</option>
              <option value="PUBLISHED">منتشرشده</option>
              <option value="ARCHIVED">بایگانی</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            زمان انتشار برنامه‌ای
            <DateTimePickerInput
              name="scheduledAt"
              disabled={status !== "SCHEDULED"}
              defaultValue={
                initial?.scheduledAt
                  ? isoToLocalDateTime(String(initial.scheduledAt))
                  : undefined
              }
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            انقضا
            <DateTimePickerInput
              name="expiresAt"
              defaultValue={
                initial && "expiresAt" in initial && initial.expiresAt
                  ? isoToLocalDateTime(String(initial.expiresAt))
                  : undefined
              }
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            برچسب کاور
            <Input
              name="coverLabel"
              defaultValue={initial?.coverLabel ?? ""}
            />
          </label>
          <div className="flex flex-col gap-1 text-sm sm:col-span-2 lg:col-span-4">
            <span>تصویر شاخص</span>
            <input type="hidden" name="coverMediaId" value={coverMediaId} />
            {coverMediaId ? (
              <div className="mb-2 flex items-start gap-3 border border-ink/15 bg-paper-dim/40 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/website/media/${coverMediaId}`}
                  alt={initial?.coverLabel ?? "تصویر شاخص"}
                  className="h-24 w-36 object-cover"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setCoverMediaId("");
                    setDirty(true);
                  }}
                >
                  حذف کاور
                </Button>
              </div>
            ) : null}
            <CmsMediaPicker
              mediaOptions={mediaLibrary}
              folder="/blog"
              label="آپلود / انتخاب کاور"
              onPicked={(media) => {
                setCoverMediaId(media.id);
                setMediaLibrary((prev) =>
                  prev.some((item) => item.id === media.id)
                    ? prev
                    : [
                        ...prev,
                        {
                          id: media.id,
                          filename: media.filename,
                          folder: "/blog",
                        },
                      ],
                );
                setDirty(true);
              }}
            />
          </div>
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
              onChange={(event) => {
                setMetaTitle(event.target.value);
                setDirty(true);
              }}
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
              onChange={(event) => {
                setMetaDescription(event.target.value);
                setDirty(true);
              }}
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
            <p className="mb-2 text-xs font-medium text-ink-soft">
              پیش‌نمایش SERP
            </p>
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

      {mode === "edit" && initial?.id ? (
        <div className="mt-4">
          <WebsiteRevisionHistory postId={initial.id} />
        </div>
      ) : null}
    </>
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
