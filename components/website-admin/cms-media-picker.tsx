"use client";

import { useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import { uploadWebsiteMediaAction } from "@/lib/actions/website";

export type CmsMediaOption = {
  id: string;
  filename: string;
  folder: string;
};

export type CmsMediaPickResult = {
  id: string;
  filename: string;
  url: string;
};

type Props = {
  mediaOptions?: CmsMediaOption[];
  folder?: string;
  accept?: string;
  label?: string;
  disabled?: boolean;
  onPicked: (media: CmsMediaPickResult) => void;
};

function mediaPublicUrl(id: string) {
  return `/api/website/media/${id}`;
}

/**
 * Compact upload + optional library pick for CMS editors.
 */
export function CmsMediaPicker({
  mediaOptions = [],
  folder = "/cms",
  accept = "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif",
  label = "آپلود تصویر",
  disabled,
  onPicked,
}: Props) {
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [libraryId, setLibraryId] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function pickFromLibrary() {
    const selected = mediaOptions.find((item) => item.id === libraryId);
    if (!selected) {
      toast("یک رسانه از فهرست انتخاب کنید.", "error");
      return;
    }
    onPicked({
      id: selected.id,
      filename: selected.filename,
      url: mediaPublicUrl(selected.id),
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          disabled={disabled || pending}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            startTransition(async () => {
              const form = new FormData();
              form.set("file", file);
              form.set("folder", folder);
              form.set("altText", file.name);
              const result = await uploadWebsiteMediaAction(form);
              if (!result.ok) {
                toast(result.message, "error");
                return;
              }
              const data = result.data as { id?: string; filename?: string };
              if (!data?.id) {
                toast("آپلود انجام شد ولی شناسه رسانه برنگشت.", "error");
                return;
              }
              toast("تصویر آپلود شد.");
              onPicked({
                id: data.id,
                filename: data.filename ?? file.name,
                url: mediaPublicUrl(data.id),
              });
            });
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          loading={pending}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {label}
        </Button>
        {mediaOptions.length > 0 ? (
          <>
            <select
              value={libraryId}
              onChange={(event) => setLibraryId(event.target.value)}
              disabled={disabled || pending}
              className="h-9 min-w-[10rem] flex-1 border border-ink/25 bg-paper px-2 text-sm"
              aria-label="انتخاب از کتابخانه رسانه"
            >
              <option value="">از کتابخانه رسانه…</option>
              {mediaOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.folder}/{item.filename}
                </option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={disabled || pending || !libraryId}
              onClick={pickFromLibrary}
            >
              انتخاب
            </Button>
          </>
        ) : null}
      </div>
      <p className="text-[10px] text-ink-soft">
        JPG / PNG / WebP — حداکثر ۱۵ مگابایت. پوشه:{" "}
        <span className="font-mono" dir="ltr">
          {folder}
        </span>
      </p>
    </div>
  );
}

/** Hidden field helper for forms that store mediaId. */
export function CmsMediaIdField({
  name,
  value,
  onChange,
  mediaOptions = [],
  folder,
  previewAlt,
}: {
  name: string;
  value: string;
  onChange: (id: string) => void;
  mediaOptions?: CmsMediaOption[];
  folder?: string;
  previewAlt?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={value} />
      {value ? (
        <div className="flex items-start gap-3 border border-ink/15 bg-paper-dim/40 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mediaPublicUrl(value)}
            alt={previewAlt ?? "پیش‌نمایش"}
            className="h-20 w-28 object-cover"
          />
          <div className="flex flex-1 flex-col gap-2">
            <Input
              value={value}
              readOnly
              dir="ltr"
              className="font-mono text-xs"
              aria-label="شناسه رسانه"
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onChange("")}
            >
              حذف تصویر
            </Button>
          </div>
        </div>
      ) : null}
      <CmsMediaPicker
        mediaOptions={mediaOptions}
        folder={folder}
        onPicked={(media) => onChange(media.id)}
      />
    </div>
  );
}
