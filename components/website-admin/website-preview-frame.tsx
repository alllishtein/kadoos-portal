"use client";

import { useState } from "react";

import { cn } from "@/lib/utils/cn";

export type PreviewMode = "desktop" | "tablet" | "mobile";

const MODE_WIDTH: Record<PreviewMode, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

const MODE_LABEL: Record<PreviewMode, string> = {
  desktop: "دسکتاپ",
  tablet: "تبلت",
  mobile: "موبایل",
};

/**
 * Responsive preview chrome for CMS draft previews (Sprint 14).
 */
export function WebsitePreviewFrame({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  const [mode, setMode] = useState<PreviewMode>("desktop");

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-ink/15 bg-paper-dim/40 px-3 py-2">
        <p className="text-sm text-ink-soft">
          {title ?? "پیش‌نمایش واکنش‌گرا"}
        </p>
        <div className="flex gap-1" role="group" aria-label="حالت پیش‌نمایش">
          {(Object.keys(MODE_LABEL) as PreviewMode[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={cn(
                "border px-2.5 py-1 text-xs",
                mode === key
                  ? "border-ink/40 bg-paper font-medium text-ink"
                  : "border-transparent text-ink-soft hover:border-ink/20",
              )}
            >
              {MODE_LABEL[key]}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto border border-ink/15 bg-paper-dim/20 p-4">
        <div
          className="mx-auto min-h-[24rem] border border-ink/20 bg-paper shadow-sm transition-[max-width] duration-200"
          style={{ maxWidth: MODE_WIDTH[mode], width: "100%" }}
          data-preview-mode={mode}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
