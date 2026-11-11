"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  CmsConfirmButton,
  CmsEmptyState,
  CmsStatusBadge,
} from "@/components/website-admin/cms-ui";
import {
  deleteWebsitePageAction,
  upsertWebsitePageAction,
} from "@/lib/actions/website";
import type { CmsMediaOption } from "@/components/website-admin/cms-media-picker";
import {
  WebsitePageSectionsEditor,
  type PageSectionRow,
} from "@/components/website-admin/website-page-sections-editor";
import { WebsiteRevisionHistory } from "@/components/website-admin/website-revision-history";
import { WebsiteUnsavedGuard } from "@/components/website-admin/website-unsaved-guard";
import { isCustomPageSlug } from "@/lib/services/website/custom-page-loader";
import { RESERVED_PAGE_SLUGS } from "@/lib/website/routes";

export type PageRow = {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "IN_REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
  pageKind: "SYSTEM" | "LANDING";
  sortOrder: number;
  sectionCount: number;
  publishedAt: string | null;
  sections: PageSectionRow[];
};

function previewPath(slug: string, pageKind: PageRow["pageKind"]) {
  if (slug === "home") return "/";
  if (pageKind === "LANDING") return `/lp/${slug}`;
  return `/${slug}`;
}

export function WebsitePagesManager({
  pages,
  mediaOptions = [],
}: {
  pages: PageRow[];
  mediaOptions?: CmsMediaOption[];
}) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("ALL");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<PageRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [sectionsPageId, setSectionsPageId] = useState<string | null>(null);
  const sectionsPage =
    sectionsPageId != null
      ? (pages.find((page) => page.id === sectionsPageId) ?? null)
      : null;

  const filtered = useMemo(() => {
    return pages.filter((page) => {
      if (status !== "ALL" && page.status !== status) return false;
      if (!q.trim()) return true;
      const needle = q.trim().toLowerCase();
      return (
        page.title.toLowerCase().includes(needle) ||
        page.slug.toLowerCase().includes(needle)
      );
    });
  }, [pages, q, status]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === filtered.length) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(filtered.map((p) => p.id)));
  }

  async function setStatusForIds(
    ids: string[],
    nextStatus: PageRow["status"],
  ) {
    for (const id of ids) {
      const page = pages.find((item) => item.id === id);
      if (!page) continue;
      const result = await upsertWebsitePageAction({
        slug: page.slug,
        title: page.title,
        pageKind: page.pageKind,
        status: nextStatus,
        sortOrder: page.sortOrder,
      });
      if (!result.ok) {
        toast(result.message, "error");
        return;
      }
    }
    toast("وضعیت به‌روزرسانی شد.");
    setSelected(new Set());
    router.refresh();
  }

  async function duplicatePage(page: PageRow) {
    const slug = `${page.slug}-copy`;
    const result = await upsertWebsitePageAction({
      slug,
      title: `${page.title} (کپی)`,
      pageKind: page.pageKind,
      status: "DRAFT",
      sortOrder: page.sortOrder + 1,
    });
    if (!result.ok) {
      toast(result.message, "error");
      return;
    }
    toast("صفحه تکثیر شد.");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-sm">
          جستجو
          <Input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="عنوان یا اسلاگ"
            aria-label="جستجوی صفحات"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          وضعیت
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-11 border border-ink/25 bg-paper px-3"
            aria-label="فیلتر وضعیت"
          >
            <option value="ALL">همه</option>
            <option value="DRAFT">پیش‌نویس</option>
            <option value="IN_REVIEW">بازبینی</option>
            <option value="APPROVED">تأییدشده</option>
            <option value="SCHEDULED">زمان‌بندی</option>
            <option value="PUBLISHED">منتشر</option>
            <option value="ARCHIVED">بایگانی</option>
          </select>
        </label>
        <Button type="button" onClick={() => setCreating(true)}>
          صفحه جدید
        </Button>
      </div>

      {selected.size > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border border-ink/15 bg-paper-dim/50 px-3 py-2 text-sm">
          <span data-latin-nums="true">{selected.size} انتخاب‌شده</span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            loading={pending}
            onClick={() =>
              startTransition(() =>
                setStatusForIds([...selected], "PUBLISHED"),
              )
            }
          >
            انتشار
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            loading={pending}
            onClick={() =>
              startTransition(() =>
                setStatusForIds([...selected], "ARCHIVED"),
              )
            }
          >
            بایگانی
          </Button>
          <CmsConfirmButton
            label="حذف"
            variant="danger"
            confirmMessage="صفحات انتخاب‌شده حذف نرم می‌شوند."
            onConfirm={async () => {
              for (const id of selected) {
                const result = await deleteWebsitePageAction(id);
                if (!result.ok) {
                  toast(result.message, "error");
                  return;
                }
              }
              toast("حذف انجام شد.");
              setSelected(new Set());
              router.refresh();
            }}
          />
        </div>
      ) : null}

      {(creating || editing) && (
        <PageEditorForm
          mode={creating ? "create" : "edit"}
          initial={editing}
          onCancel={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={() => {
            setCreating(false);
            setEditing(null);
            toast("صفحه ذخیره شد.");
            router.refresh();
          }}
        />
      )}

      {sectionsPage ? (
        <WebsitePageSectionsEditor
          pageId={sectionsPage.id}
          pageTitle={sectionsPage.title}
          sections={sectionsPage.sections}
          mediaOptions={mediaOptions}
          onClose={() => setSectionsPageId(null)}
        />
      ) : null}

      {filtered.length === 0 ? (
        <CmsEmptyState
          title="صفحه‌ای یافت نشد"
          description="فیلتر را تغییر دهید یا از راه‌اندازی اولیه داشبورد استفاده کنید."
        />
      ) : (
        <div className="overflow-x-auto border border-ink/15">
          <table className="min-w-full text-sm">
            <thead className="bg-paper-dim text-start">
              <tr>
                <th className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={
                      filtered.length > 0 && selected.size === filtered.length
                    }
                    onChange={toggleAll}
                    aria-label="انتخاب همه"
                  />
                </th>
                <th className="px-3 py-2 font-medium">عنوان</th>
                <th className="px-3 py-2 font-medium">اسلاگ</th>
                <th className="px-3 py-2 font-medium">وضعیت</th>
                <th className="px-3 py-2 font-medium">بخش‌ها</th>
                <th className="px-3 py-2 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((page) => (
                <tr key={page.id} className="border-t border-ink/10">
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selected.has(page.id)}
                      onChange={() => toggle(page.id)}
                      aria-label={`انتخاب ${page.title}`}
                    />
                  </td>
                  <td className="px-3 py-2">{page.title}</td>
                  <td
                    className="px-3 py-2 font-mono text-xs"
                    data-latin-nums="true"
                  >
                    {page.slug}
                  </td>
                  <td className="px-3 py-2">
                    <CmsStatusBadge status={page.status} />
                  </td>
                  <td className="px-3 py-2" data-latin-nums="true">
                    {page.sectionCount}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="text-blueprint underline-offset-2 hover:underline"
                        onClick={() => {
                          setCreating(false);
                          setEditing(page);
                        }}
                      >
                        ویرایش
                      </button>
                      <button
                        type="button"
                        className="text-blueprint underline-offset-2 hover:underline"
                        onClick={() => {
                          setCreating(false);
                          setEditing(null);
                          setSectionsPageId(page.id);
                        }}
                      >
                        بخش‌ها
                      </button>
                      <Link
                        href={
                          page.status === "PUBLISHED"
                            ? previewPath(page.slug, page.pageKind)
                            : `/admin/website/preview/page/${page.id}`
                        }
                        target="_blank"
                        className="text-ink-soft underline-offset-2 hover:underline"
                      >
                        {page.status === "PUBLISHED"
                          ? "مشاهده"
                          : "پیش‌نمایش پیش‌نویس"}
                      </Link>
                      <button
                        type="button"
                        className="text-ink-soft underline-offset-2 hover:underline"
                        onClick={() =>
                          startTransition(() => duplicatePage(page))
                        }
                      >
                        تکثیر
                      </button>
                      <button
                        type="button"
                        className="text-ink-soft underline-offset-2 hover:underline"
                        onClick={() =>
                          startTransition(() =>
                            setStatusForIds([page.id], "PUBLISHED"),
                          )
                        }
                      >
                        انتشار
                      </button>
                      <button
                        type="button"
                        className="text-ink-soft underline-offset-2 hover:underline"
                        onClick={() =>
                          startTransition(() =>
                            setStatusForIds([page.id], "ARCHIVED"),
                          )
                        }
                      >
                        بایگانی
                      </button>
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

function PageEditorForm({
  mode,
  initial,
  onCancel,
  onSaved,
}: {
  mode: "create" | "edit";
  initial: PageRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [dirty, setDirty] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <WebsiteUnsavedGuard dirty={dirty} />
      <form
        className="grid gap-3 border border-ink/20 bg-paper p-4 sm:grid-cols-2"
        onInput={() => setDirty(true)}
        onChange={() => setDirty(true)}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          startTransition(async () => {
          const result = await upsertWebsitePageAction({
            slug: String(form.get("slug") ?? "").trim(),
            title: String(form.get("title") ?? "").trim(),
            pageKind: String(form.get("pageKind") ?? "SYSTEM"),
            status: String(form.get("status") ?? "DRAFT"),
            sortOrder: Number(form.get("sortOrder") ?? 0),
          });
            if (!result.ok) {
              toast(result.message, "error");
              return;
            }
            setDirty(false);
            onSaved();
          });
        }}
      >
        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">
            {mode === "create" ? "ایجاد صفحه" : "ویرایش صفحه"}
          </h3>
          {mode === "edit" && initial ? (
            <Link
              href={`/admin/website/preview/page/${initial.id}`}
              target="_blank"
              className="text-sm text-blueprint underline-offset-2 hover:underline"
            >
              پیش‌نمایش پیش‌نویس
            </Link>
          ) : null}
        </div>
        <label className="flex flex-col gap-1 text-sm">
          عنوان
          <Input name="title" required defaultValue={initial?.title} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          اسلاگ
          <Input
            name="slug"
            required
            defaultValue={initial?.slug}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            dir="ltr"
            readOnly={mode === "edit"}
            placeholder="about-team"
          />
          <span className="text-[10px] text-ink-soft">
            صفحه سیستمی پس از انتشار در{" "}
            <span className="font-mono" dir="ltr">
              /&#123;slug&#125;
            </span>{" "}
            دیده می‌شود. اسلاگ‌های رزرو (
            <span className="font-mono" dir="ltr">
              {RESERVED_PAGE_SLUGS.slice(0, 6).join(", ")}…
            </span>
            ) مجاز نیستند.
            {mode === "edit" && initial && isCustomPageSlug(initial.slug)
              ? ` مسیر عمومی: /${initial.slug}`
              : null}
          </span>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          نوع صفحه
          <select
            name="pageKind"
            defaultValue={initial?.pageKind ?? "SYSTEM"}
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="SYSTEM">سیستمی (/{`{slug}`})</option>
            <option value="LANDING">فرود (/lp/…)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          وضعیت
          <select
            name="status"
            defaultValue={initial?.status ?? "DRAFT"}
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="DRAFT">پیش‌نویس</option>
            <option value="IN_REVIEW">بازبینی</option>
            <option value="APPROVED">تأییدشده</option>
            <option value="SCHEDULED">زمان‌بندی</option>
            <option value="PUBLISHED">منتشر</option>
            <option value="ARCHIVED">بایگانی</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          ترتیب
          <Input
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={initial?.sortOrder ?? 0}
          />
        </label>
        <div className="sm:col-span-2 flex gap-2">
          <Button type="submit" loading={pending}>
            ذخیره
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            انصراف
          </Button>
        </div>
      </form>
      {mode === "edit" && initial?.id ? (
        <WebsiteRevisionHistory pageId={initial.id} />
      ) : null}
    </div>
  );
}
