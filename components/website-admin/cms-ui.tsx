"use client";

import { useState, useTransition, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type CmsConfirmButtonProps = {
  label: string;
  confirmTitle?: string;
  confirmMessage: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
  onConfirm: () => Promise<void> | void;
};

export function CmsConfirmButton({
  label,
  confirmTitle = "تأیید عملیات",
  confirmMessage,
  confirmLabel = "تأیید",
  cancelLabel = "انصراف",
  variant = "secondary",
  size = "sm",
  disabled,
  className,
  onConfirm,
}: CmsConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        disabled={disabled || pending}
        loading={pending}
        className={className}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cms-confirm-title"
        >
          <div className="w-full max-w-md border border-ink/20 bg-paper p-4 shadow-lg">
            <h2 id="cms-confirm-title" className="text-base font-semibold text-ink">
              {confirmTitle}
            </h2>
            <p className="mt-2 text-sm text-ink-soft">{confirmMessage}</p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => setOpen(false)}
              >
                {cancelLabel}
              </Button>
              <Button
                type="button"
                variant={variant === "danger" ? "danger" : "primary"}
                size="sm"
                loading={pending}
                onClick={() => {
                  startTransition(async () => {
                    await onConfirm();
                    setOpen(false);
                  });
                }}
              >
                {confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function CmsStatusBadge({
  status,
}: {
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED" | string;
}) {
  const map: Record<string, { label: string; className: string }> = {
    DRAFT: { label: "پیش‌نویس", className: "border-ink/25 bg-paper-dim text-ink-soft" },
    IN_REVIEW: {
      label: "بازبینی",
      className: "border-blueprint/35 bg-blueprint/5 text-blueprint-deep",
    },
    APPROVED: {
      label: "تأییدشده",
      className: "border-blueprint/45 bg-blueprint/10 text-blueprint-deep",
    },
    SCHEDULED: {
      label: "زمان‌بندی",
      className: "border-blueprint/40 bg-blueprint/5 text-blueprint-deep",
    },
    PUBLISHED: {
      label: "منتشر",
      className: "border-blueprint/50 bg-blueprint/10 text-blueprint-deep",
    },
    ARCHIVED: { label: "بایگانی", className: "border-ink/20 bg-paper text-ink-soft" },
  };
  const item = map[status] ?? { label: status, className: "border-ink/20 bg-paper" };
  return (
    <span
      className={cn(
        "inline-flex border px-2 py-0.5 text-xs font-medium",
        item.className,
      )}
    >
      {item.label}
    </span>
  );
}

export function CmsEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-ink/20 bg-paper-dim/40 px-4 py-10 text-center">
      <p className="text-sm font-medium text-ink">{title}</p>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">{description}</p>
      ) : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function CmsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-2" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-10 border border-ink/10 bg-paper-dim/60" />
      ))}
    </div>
  );
}

export function CmsPagination({
  page,
  totalPages,
  basePath,
  query = {},
}: {
  page: number;
  totalPages: number;
  basePath: string;
  query?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  function href(next: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value) params.set(key, value);
    }
    params.set("page", String(next));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-2 text-sm"
      aria-label="صفحه‌بندی"
    >
      <span className="text-ink-soft" data-latin-nums="true">
        صفحه {page} از {totalPages}
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <a href={href(page - 1)} className="border border-ink/20 px-3 py-1.5 hover:bg-paper-dim">
            قبلی
          </a>
        ) : null}
        {page < totalPages ? (
          <a href={href(page + 1)} className="border border-ink/20 px-3 py-1.5 hover:bg-paper-dim">
            بعدی
          </a>
        ) : null}
      </div>
    </nav>
  );
}
