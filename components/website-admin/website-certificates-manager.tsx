"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CmsMediaIdField,
  type CmsMediaOption,
} from "@/components/website-admin/cms-media-picker";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  CmsConfirmButton,
  CmsEmptyState,
} from "@/components/website-admin/cms-ui";
import { saveCertificatesCatalogAction } from "@/lib/actions/website";
import type { CertificateAdminItem } from "@/lib/services/website/certificates-admin";

type Props = {
  initialItems: CertificateAdminItem[];
  mediaOptions: CmsMediaOption[];
  pageStatus: string | null;
  fromCms: boolean;
};

function emptyItem(): CertificateAdminItem {
  return {
    id: `c${Date.now().toString(36)}`,
    slug: "",
    code: "",
    title: "",
    issuer: "",
    yearLabel: "",
    summary: "",
    thumbnailLabel: "نمای گواهی",
    mediaId: null,
    downloadHref: null,
    groupId: null,
  };
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, "")
    .slice(0, 80);
}

export function WebsiteCertificatesManager({
  initialItems,
  mediaOptions,
  pageStatus,
  fromCms,
}: Props) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<CertificateAdminItem[]>(initialItems);
  const [editing, setEditing] = useState<CertificateAdminItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [library, setLibrary] = useState(mediaOptions);

  const draft = creating ? editing : editing;

  const sorted = useMemo(
    () => [...items].sort((a, b) => a.title.localeCompare(b.title, "fa")),
    [items],
  );

  function persist(next: CertificateAdminItem[]) {
    startTransition(async () => {
      setError(null);
      const result = await saveCertificatesCatalogAction({ items: next });
      if (!result.ok) {
        setError(result.message);
        toast(result.message, "error");
        return;
      }
      setItems(next);
      setCreating(false);
      setEditing(null);
      toast("فهرست گواهینامه‌ها ذخیره شد.");
      router.refresh();
    });
  }

  function upsertDraft(item: CertificateAdminItem) {
    if (!item.title.trim() || !item.slug.trim()) {
      setError("عنوان و اسلاگ الزامی است.");
      return;
    }
    const next = creating
      ? [...items, item]
      : items.map((row) => (row.id === item.id ? item : row));
    // Unique slug
    if (next.filter((row) => row.slug === item.slug).length > 1) {
      setError("اسلاگ تکراری است.");
      return;
    }
    persist(next);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/15 bg-paper-dim/40 px-3 py-2 text-sm">
        <p className="text-ink-soft">
          منبع: {fromCms ? "CMS" : "استاتیک (هنوز ذخیره نشده)"}
          {pageStatus ? ` · وضعیت صفحه: ${pageStatus}` : null}
        </p>
        <Button
          type="button"
          onClick={() => {
            setCreating(true);
            setEditing(emptyItem());
            setError(null);
          }}
        >
          گواهینامه جدید
        </Button>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {draft ? (
        <form
          className="grid gap-3 border border-ink/20 p-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const title = String(form.get("title") ?? "").trim();
            const slugRaw = String(form.get("slug") ?? "").trim();
            upsertDraft({
              ...draft,
              title,
              slug: slugRaw || slugify(title) || draft.id,
              code: String(form.get("code") ?? "").trim(),
              issuer: String(form.get("issuer") ?? "").trim(),
              yearLabel: String(form.get("yearLabel") ?? "").trim(),
              summary: String(form.get("summary") ?? "").trim(),
              thumbnailLabel:
                String(form.get("thumbnailLabel") ?? "").trim() || "نمای گواهی",
              mediaId: draft.mediaId,
              downloadHref: draft.mediaId
                ? `/api/website/media/${draft.mediaId}`
                : null,
            });
          }}
        >
          <h3 className="sm:col-span-2 text-sm font-semibold">
            {creating ? "افزودن گواهینامه" : "ویرایش گواهینامه"}
          </h3>
          <label className="flex flex-col gap-1 text-sm">
            عنوان
            <Input name="title" required defaultValue={draft.title} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            اسلاگ
            <Input
              name="slug"
              defaultValue={draft.slug}
              dir="ltr"
              placeholder="auto-from-title"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            کد
            <Input name="code" defaultValue={draft.code} dir="ltr" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            صادرکننده
            <Input name="issuer" defaultValue={draft.issuer} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            سال
            <Input name="yearLabel" defaultValue={draft.yearLabel} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            برچسب تصویر
            <Input
              name="thumbnailLabel"
              defaultValue={draft.thumbnailLabel}
            />
          </label>
          <label className="sm:col-span-2 flex flex-col gap-1 text-sm">
            خلاصه
            <textarea
              name="summary"
              rows={3}
              defaultValue={draft.summary}
              className="border border-ink/25 bg-paper px-3 py-2"
            />
          </label>
          <div className="sm:col-span-2 flex flex-col gap-1 text-sm">
            <span>تصویر / فایل گواهینامه</span>
            <CmsMediaIdField
              name="mediaId"
              value={draft.mediaId ?? ""}
              mediaOptions={library}
              folder="/certificates"
              previewAlt={draft.title || "گواهینامه"}
              onChange={(id) => {
                setEditing((prev) =>
                  prev
                    ? {
                        ...prev,
                        mediaId: id || null,
                        downloadHref: id
                          ? `/api/website/media/${id}`
                          : null,
                      }
                    : prev,
                );
                if (id) {
                  setLibrary((prev) =>
                    prev.some((item) => item.id === id)
                      ? prev
                      : [
                          ...prev,
                          {
                            id,
                            filename: id,
                            folder: "/certificates",
                          },
                        ],
                  );
                }
              }}
            />
          </div>
          <div className="sm:col-span-2 flex flex-wrap gap-2">
            <Button type="submit" loading={pending}>
              ذخیره
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCreating(false);
                setEditing(null);
                setError(null);
              }}
            >
              انصراف
            </Button>
          </div>
        </form>
      ) : null}

      {sorted.length === 0 ? (
        <CmsEmptyState
          title="گواهینامه‌ای نیست"
          description="اولین گواهینامه را اضافه کنید و تصویر آن را آپلود کنید."
        />
      ) : (
        <div className="overflow-x-auto border border-ink/15">
          <table className="min-w-full text-sm">
            <thead className="bg-paper-dim text-start">
              <tr>
                <th className="px-3 py-2 font-medium">تصویر</th>
                <th className="px-3 py-2 font-medium">عنوان</th>
                <th className="px-3 py-2 font-medium">کد</th>
                <th className="px-3 py-2 font-medium">صادرکننده</th>
                <th className="px-3 py-2 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((item) => (
                <tr key={item.id} className="border-t border-ink/10">
                  <td className="px-3 py-2">
                    {item.mediaId ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`/api/website/media/${item.mediaId}`}
                        alt={item.thumbnailLabel}
                        className="h-12 w-16 object-cover"
                      />
                    ) : (
                      <span className="text-xs text-ink-soft">بدون تصویر</span>
                    )}
                  </td>
                  <td className="px-3 py-2">{item.title}</td>
                  <td className="px-3 py-2 font-mono text-xs" dir="ltr">
                    {item.code || "—"}
                  </td>
                  <td className="px-3 py-2">{item.issuer || "—"}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="text-blueprint underline-offset-2 hover:underline"
                        onClick={() => {
                          setCreating(false);
                          setEditing(item);
                          setError(null);
                        }}
                      >
                        ویرایش
                      </button>
                      <CmsConfirmButton
                        label="حذف"
                        variant="danger"
                        confirmMessage={`«${item.title}» حذف شود؟`}
                        onConfirm={async () => {
                          persist(items.filter((row) => row.id !== item.id));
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
    </div>
  );
}
