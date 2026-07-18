"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  CmsConfirmButton,
  CmsEmptyState,
} from "@/components/website-admin/cms-ui";
import {
  deleteWebsiteMediaAction,
  uploadWebsiteMediaAction,
} from "@/lib/actions/website";

export type MediaItem = {
  id: string;
  filename: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  folder: string;
  kind: string;
  altText: string | null;
  usageCount: number;
};

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function WebsiteMediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState("");
  const [folder, setFolder] = useState("ALL");
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const folders = useMemo(
    () => Array.from(new Set(items.map((item) => item.folder))).sort(),
    [items],
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (folder !== "ALL" && item.folder !== folder) return false;
      if (!q.trim()) return true;
      const needle = q.trim().toLowerCase();
      return (
        item.filename.toLowerCase().includes(needle) ||
        (item.altText?.toLowerCase().includes(needle) ?? false)
      );
    });
  }, [items, q, folder]);

  async function upload(file: File, targetFolder: string, replaceId?: string) {
    const formData = new FormData();
    formData.set("file", file);
    formData.set("folder", targetFolder);
    const result = await uploadWebsiteMediaAction(formData);
    if (!result.ok) {
      toast(result.message, "error");
      return;
    }
    if (replaceId) {
      await deleteWebsiteMediaAction(replaceId);
    }
    toast(replaceId ? "فایل جایگزین شد." : "آپلود شد.");
    setReplacingId(null);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3 border border-ink/15 bg-paper-dim/30 p-3">
        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-sm">
          جستجو
          <Input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="نام فایل یا alt"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          پوشه
          <select
            value={folder}
            onChange={(event) => setFolder(event.target.value)}
            className="h-11 border border-ink/25 bg-paper px-3"
          >
            <option value="ALL">همه</option>
            {folders.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          آپلود
          <Input
            type="file"
            disabled={pending}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              const targetFolder = folder === "ALL" ? "/" : folder;
              startTransition(() => upload(file, targetFolder));
            }}
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <CmsEmptyState
          title="رسانه‌ای نیست"
          description="فایلی آپلود کنید یا پوشه/جستجو را تغییر دهید."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-2 border border-ink/15 bg-paper p-3"
            >
              <div className="flex h-28 items-center justify-center border border-ink/10 bg-paper-dim text-xs text-ink-soft">
                {item.kind === "IMAGE" ? "تصویر" : item.kind}
              </div>
              <p className="truncate text-sm font-medium text-ink" title={item.filename}>
                {item.filename}
              </p>
              <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
                {item.folder} · {formatBytes(item.sizeBytes)}
              </p>
              <p className="text-xs text-ink-soft" data-latin-nums="true">
                استفاده: {item.usageCount} مطلب
              </p>
              <div className="mt-auto flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(item.storagePath);
                      toast("مسیر کپی شد.");
                    } catch {
                      toast("کپی ناموفق بود.", "error");
                    }
                  }}
                >
                  کپی مسیر
                </Button>
                <label className="inline-flex h-9 cursor-pointer items-center border border-ink/25 px-3 text-sm hover:bg-paper-dim">
                  جایگزینی
                  <input
                    type="file"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      setReplacingId(item.id);
                      startTransition(() =>
                        upload(file, item.folder, item.id),
                      );
                    }}
                  />
                </label>
                <CmsConfirmButton
                  label="حذف"
                  variant="danger"
                  confirmMessage={`حذف «${item.filename}»؟`}
                  onConfirm={async () => {
                    const result = await deleteWebsiteMediaAction(item.id);
                    if (!result.ok) {
                      toast(result.message, "error");
                      return;
                    }
                    toast("حذف شد.");
                    router.refresh();
                  }}
                />
              </div>
              {replacingId === item.id && pending ? (
                <p className="text-xs text-ink-soft">در حال جایگزینی…</p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
