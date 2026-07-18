"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { CmsEmptyState } from "@/components/website-admin/cms-ui";
import { upsertWebsiteSeoAction } from "@/lib/actions/website";

export type SeoRow = {
  id: string;
  pageId: string | null;
  postId: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  canonicalPath: string | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
  label: string;
};

export function WebsiteSeoManager({
  items,
  pageOptions,
  postOptions,
}: {
  items: SeoRow[];
  pageOptions: { id: string; title: string; slug: string }[];
  postOptions: { id: string; title: string; slug: string; kind: string }[];
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<SeoRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

  const serpTitle = useMemo(
    () => (metaTitle.trim() || "عنوان SEO").slice(0, 60),
    [metaTitle],
  );
  const serpDesc = useMemo(
    () => (metaDescription.trim() || "توضیحات متا").slice(0, 160),
    [metaDescription],
  );

  function openEdit(row: SeoRow) {
    setCreating(false);
    setEditing(row);
    setMetaTitle(row.metaTitle ?? "");
    setMetaDescription(row.metaDescription ?? "");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setCreating(true);
            setMetaTitle("");
            setMetaDescription("");
          }}
        >
          SEO جدید
        </Button>
      </div>

      {(creating || editing) && (
        <form
          className="grid gap-3 border border-ink/20 p-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const target = String(form.get("target") ?? "");
            const [kind, id] = target.split(":");
            startTransition(async () => {
              const result = await upsertWebsiteSeoAction({
                pageId: kind === "page" ? id : null,
                postId: kind === "post" ? id : null,
                metaTitle: String(form.get("metaTitle") ?? "").trim() || null,
                metaDescription:
                  String(form.get("metaDescription") ?? "").trim() || null,
                ogTitle: String(form.get("ogTitle") ?? "").trim() || null,
                ogDescription:
                  String(form.get("ogDescription") ?? "").trim() || null,
                twitterTitle:
                  String(form.get("twitterTitle") ?? "").trim() || null,
                twitterDescription:
                  String(form.get("twitterDescription") ?? "").trim() || null,
                canonicalPath:
                  String(form.get("canonicalPath") ?? "").trim() || null,
                robotsIndex: form.get("robotsIndex") === "on",
                robotsFollow: form.get("robotsFollow") === "on",
                sitemapInclude: true,
              });
              if (!result.ok) {
                toast(result.message, "error");
                return;
              }
              toast("سئو ذخیره شد.");
              setCreating(false);
              setEditing(null);
              router.refresh();
            });
          }}
        >
          <h3 className="sm:col-span-2 text-sm font-semibold">
            {creating ? "ثبت SEO" : "ویرایش SEO"}
          </h3>
          <label className="sm:col-span-2 flex flex-col gap-1 text-sm">
            موجودیت
            <select
              name="target"
              required
              defaultValue={
                editing?.pageId
                  ? `page:${editing.pageId}`
                  : editing?.postId
                    ? `post:${editing.postId}`
                    : ""
              }
              className="h-11 border border-ink/25 bg-paper px-3"
              disabled={Boolean(editing)}
            >
              <option value="">انتخاب کنید</option>
              <optgroup label="صفحات">
                {pageOptions.map((page) => (
                  <option key={page.id} value={`page:${page.id}`}>
                    {page.title} (/{page.slug})
                  </option>
                ))}
              </optgroup>
              <optgroup label="مطالب">
                {postOptions.map((post) => (
                  <option key={post.id} value={`post:${post.id}`}>
                    [{post.kind}] {post.title}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Title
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
              defaultValue={editing?.canonicalPath ?? ""}
              dir="ltr"
            />
          </label>
          <label className="sm:col-span-2 flex flex-col gap-1 text-sm">
            Description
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
            <Input name="ogTitle" defaultValue={editing?.ogTitle ?? ""} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            OG Description
            <Input
              name="ogDescription"
              defaultValue={editing?.ogDescription ?? ""}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Twitter Title
            <Input
              name="twitterTitle"
              defaultValue={editing?.twitterTitle ?? ""}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Twitter Description
            <Input
              name="twitterDescription"
              defaultValue={editing?.twitterDescription ?? ""}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="robotsIndex"
              defaultChecked={editing?.robotsIndex ?? true}
            />
            Index
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="robotsFollow"
              defaultChecked={editing?.robotsFollow ?? true}
            />
            Follow
          </label>

          <div className="sm:col-span-2 grid gap-3 border border-ink/15 bg-paper-dim/40 p-3 md:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-ink-soft">
                پیش‌نمایش SERP
              </p>
              <p className="text-base text-[#1a0dab]">{serpTitle}</p>
              <p className="font-mono text-xs text-[#006621]" dir="ltr">
                kadoos.example/…
              </p>
              <p className="mt-1 text-sm text-ink-soft">{serpDesc}</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-ink-soft">
                Schema Preview
              </p>
              <pre
                className="overflow-x-auto bg-paper p-2 font-mono text-[11px] text-ink-soft"
                dir="ltr"
              >
                {JSON.stringify(
                  {
                    "@type": "WebPage",
                    name: serpTitle,
                    description: serpDesc,
                  },
                  null,
                  2,
                )}
              </pre>
            </div>
          </div>

          <div className="sm:col-span-2 flex gap-2">
            <Button type="submit" loading={pending}>
              ذخیره
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
            >
              انصراف
            </Button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <CmsEmptyState title="رکورد SEO ثبت نشده است" />
      ) : (
        <div className="overflow-x-auto border border-ink/15">
          <table className="min-w-full text-sm">
            <thead className="bg-paper-dim text-start">
              <tr>
                <th className="px-3 py-2 font-medium">موجودیت</th>
                <th className="px-3 py-2 font-medium">Title</th>
                <th className="px-3 py-2 font-medium">Index</th>
                <th className="px-3 py-2 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-ink/10">
                  <td className="px-3 py-2">{item.label}</td>
                  <td className="px-3 py-2">{item.metaTitle ?? "—"}</td>
                  <td className="px-3 py-2">
                    {item.robotsIndex ? "بله" : "خیر"}
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      className="text-blueprint underline-offset-2 hover:underline"
                      onClick={() => openEdit(item)}
                    >
                      ویرایش
                    </button>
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
