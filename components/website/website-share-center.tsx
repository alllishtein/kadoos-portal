"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type ShareProps = {
  title: string;
  url?: string;
  summary?: string;
  className?: string;
};

/**
 * Share center — Web Share API + copy + social intents (Sprint 15).
 */
export function WebsiteShareCenter({
  title,
  url,
  summary,
  className,
}: ShareProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = useMemo(() => {
    if (url) return url;
    if (typeof window !== "undefined") return window.location.href;
    return "";
  }, [url]);

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(summary ?? title);

  async function nativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: summary, url: shareUrl });
        return;
      } catch {
        // user cancelled
      }
    }
    await copy();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 border border-ink/15 bg-paper-dim/20 p-3",
        className,
      )}
    >
      <p className="text-xs font-medium text-ink-soft">اشتراک‌گذاری</p>
      <Button type="button" size="sm" variant="secondary" onClick={nativeShare}>
        اشتراک
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={copy}>
        {copied ? "کپی شد" : "کپی لینک"}
      </Button>
      <a
        href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
        target="_blank"
        rel="noreferrer"
        className="border border-ink/20 px-2 py-1 text-xs text-ink hover:bg-paper-dim"
      >
        تلگرام
      </a>
      <a
        href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
        className="border border-ink/20 px-2 py-1 text-xs text-ink hover:bg-paper-dim"
      >
        واتساپ
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noreferrer"
        className="border border-ink/20 px-2 py-1 text-xs text-ink hover:bg-paper-dim"
      >
        X
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
        className="border border-ink/20 px-2 py-1 text-xs text-ink hover:bg-paper-dim"
      >
        لینکدین
      </a>
    </div>
  );
}
