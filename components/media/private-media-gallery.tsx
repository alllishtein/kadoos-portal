"use client";

import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/alert";

export type PrivateMediaItem = {
  id: string;
  fileName: string;
  mimeType?: string | null;
};

const DEFAULT_ACCEPT =
  ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.mp4,.webm,image/jpeg,image/png,image/webp,video/mp4,video/webm";

function isImageMime(mime: string | null | undefined, fileName: string) {
  if (mime?.startsWith("image/")) return true;
  return /\.(jpe?g|png|webp)$/i.test(fileName);
}

function isVideoMime(mime: string | null | undefined, fileName: string) {
  if (mime?.startsWith("video/")) return true;
  return /\.(mp4|webm)$/i.test(fileName);
}

type Props = {
  files: PrivateMediaItem[];
  /** Authenticated preview/download base URL for a file id (add disposition yourself). */
  fileUrl: (fileId: string, disposition: "inline" | "attachment") => string;
  canEdit: boolean;
  disabled?: boolean;
  accept?: string;
  hint?: string;
  emptyLabel?: string;
  onUpload: (file: File) => Promise<{ ok: boolean; message?: string }>;
  onDelete: (fileId: string) => Promise<{ ok: boolean; message?: string }>;
};

export function PrivateMediaGallery({
  files,
  fileUrl,
  canEdit,
  disabled,
  accept = DEFAULT_ACCEPT,
  hint,
  emptyLabel = "رسانه‌ای نیست.",
  onUpload,
  onDelete,
}: Props) {
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function run(
    fn: () => Promise<{ ok: boolean; message?: string }>,
  ) {
    setBusy(true);
    setError(undefined);
    try {
      const result = await fn();
      if (!result.ok) setError(result.message ?? "خطا");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}

      {files.length === 0 ? (
        <p className="text-sm text-ink-soft">{emptyLabel}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {files.map((file) => {
            const inline = fileUrl(file.id, "inline");
            const download = fileUrl(file.id, "attachment");
            const image = isImageMime(file.mimeType, file.fileName);
            const video = isVideoMime(file.mimeType, file.fileName);
            return (
              <li
                key={file.id}
                className="flex flex-col gap-2 border border-ink/15 p-2"
              >
                <div className="flex aspect-video items-center justify-center overflow-hidden bg-paper-dim">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- private ACL URL
                    <img
                      src={inline}
                      alt={file.fileName}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : video ? (
                    <video
                      src={inline}
                      controls
                      preload="metadata"
                      className="max-h-full max-w-full"
                    />
                  ) : (
                    <a
                      href={download}
                      className="px-3 text-center text-sm underline-offset-2 hover:underline"
                    >
                      {file.fileName}
                    </a>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <a
                    href={download}
                    className="truncate underline-offset-2 hover:underline"
                    title={file.fileName}
                  >
                    {file.fileName}
                  </a>
                  {canEdit ? (
                    <button
                      type="button"
                      className="shrink-0 text-signal"
                      disabled={disabled || busy}
                      onClick={() => void run(() => onDelete(file.id))}
                    >
                      حذف
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {canEdit ? (
        <>
          <input
            type="file"
            className="block w-full text-sm"
            accept={accept}
            disabled={disabled || busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              void run(() => onUpload(file));
              e.target.value = "";
            }}
          />
          {hint ? (
            <p className="text-[10px] text-ink-soft">{hint}</p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

/** Local pending files before the parent entity exists (create flow). */
export function PendingLocalMediaPicker({
  files,
  onChange,
  disabled,
  accept = DEFAULT_ACCEPT,
  hint = "عکس، فیلم (mp4/webm) یا سند — حداکثر ۱۰۰ مگابایت.",
}: {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
  accept?: string;
  hint?: string;
}) {
  const [previews, setPreviews] = useState<
    { key: string; url: string; file: File }[]
  >([]);

  useEffect(() => {
    const next = files.map((file, index) => ({
      key: `${file.name}-${file.size}-${file.lastModified}-${index}`,
      url: URL.createObjectURL(file),
      file,
    }));
    setPreviews(next);
    return () => {
      for (const item of next) URL.revokeObjectURL(item.url);
    };
  }, [files]);

  return (
    <div className="flex flex-col gap-3">
      {previews.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {previews.map((item, index) => {
            const image = item.file.type.startsWith("image/");
            const video = item.file.type.startsWith("video/");
            return (
              <li
                key={item.key}
                className="flex flex-col gap-2 border border-ink/15 p-2"
              >
                <div className="flex aspect-video items-center justify-center overflow-hidden bg-paper-dim">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.file.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : video ? (
                    <video
                      src={item.url}
                      controls
                      preload="metadata"
                      className="max-h-full max-w-full"
                    />
                  ) : (
                    <span className="px-2 text-center text-sm">
                      {item.file.name}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate">{item.file.name}</span>
                  <button
                    type="button"
                    className="shrink-0 text-signal"
                    disabled={disabled}
                    onClick={() =>
                      onChange(files.filter((_, i) => i !== index))
                    }
                  >
                    حذف
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-ink-soft">هنوز فایلی انتخاب نشده.</p>
      )}
      <input
        type="file"
        className="block w-full text-sm"
        accept={accept}
        disabled={disabled}
        multiple
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          if (picked.length === 0) return;
          onChange([...files, ...picked]);
          e.target.value = "";
        }}
      />
      <p className="text-[10px] text-ink-soft">{hint}</p>
    </div>
  );
}
