"use client";

import {
  useEffect,
  useId,
  useRef,
  type KeyboardEventHandler,
  type ReactNode,
  type TouchEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export type DialogVariant = "default" | "confirm";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Optional control beside the title (e.g. close button). */
  titleAction?: ReactNode;
  /**
   * Sticky block between title and scrollable body (e.g. search input).
   * Does not scroll with `children`.
   */
  toolbar?: ReactNode;
  children?: ReactNode;
  /** Sticky action row (mobile sheet footer / desktop bottom actions). */
  footer?: ReactNode;
  /**
   * `default` — form-style sheet with drag handle on mobile.
   * `confirm` — compact confirm; stacked full-width buttons on mobile.
   */
  variant?: DialogVariant;
  /** Desktop panel max width / extra panel classes. */
  className?: string;
  /** Extra classes on the fixed backdrop (e.g. `md:hidden` for mobile-only). */
  backdropClassName?: string;
  /** When false, backdrop / Escape do not close (e.g. while loading). */
  closeOnDismiss?: boolean;
  /** Optional id for aria-labelledby; generated if omitted when title is set. */
  titleId?: string;
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
};

/**
 * Shared overlay: centered modal at `md+`, bottom sheet below `md`.
 * Presentation only — callers own form/validation/actions.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  titleAction,
  toolbar,
  children,
  footer,
  variant = "default",
  className,
  backdropClassName,
  closeOnDismiss = true,
  titleId: titleIdProp,
  onKeyDown,
}: DialogProps) {
  const generatedId = useId();
  const titleId = titleIdProp ?? generatedId;
  const panelRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && closeOnDismiss) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeOnDismiss, onClose]);

  if (!open) return null;

  function onBackdropClick() {
    if (closeOnDismiss) onClose();
  }

  function onHandleTouchStart(e: TouchEvent) {
    touchStartY.current = e.touches[0]?.clientY ?? null;
  }

  function onHandleTouchEnd(e: TouchEvent) {
    if (touchStartY.current == null) return;
    const endY = e.changedTouches[0]?.clientY;
    if (endY != null && endY - touchStartY.current > 72 && closeOnDismiss) {
      onClose();
    }
    touchStartY.current = null;
  }

  const showHandle = variant === "default";

  return (
    <div
      className={cn(
        "ui-dialog-backdrop fixed inset-0 z-50 flex items-end justify-center bg-ink/40 md:items-center md:p-4",
        backdropClassName,
      )}
      role="presentation"
      onClick={onBackdropClick}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn(
          "ui-dialog-panel flex w-full max-w-md flex-col border border-ink/20 bg-paper shadow-lg",
          "max-h-[85vh] rounded-t md:max-h-[min(85vh,40rem)] md:rounded-none",
          variant === "confirm" ? "p-4" : "pt-2 md:p-4 md:pt-4",
          className,
        )}
        style={{ paddingBottom: "max(1rem, var(--safe-area-bottom))" }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        {showHandle ? (
          <div
            className="flex shrink-0 cursor-grab justify-center pb-1 md:hidden"
            aria-hidden
            onTouchStart={onHandleTouchStart}
            onTouchEnd={onHandleTouchEnd}
          >
            <span className="mt-1 h-1 w-10 rounded-sm bg-ink/25" />
          </div>
        ) : null}

        {title || description || titleAction ? (
          <div
            className={cn(
              "flex shrink-0 items-start justify-between gap-3",
              variant === "default" ? "px-4 md:px-0" : undefined,
            )}
          >
            <div className="min-w-0">
              {title ? (
                <h2 id={titleId} className="text-base font-semibold text-ink">
                  {title}
                </h2>
              ) : null}
              {description ? (
                <p className="mt-2 text-sm text-ink-soft">{description}</p>
              ) : null}
            </div>
            {titleAction ? (
              <div className="shrink-0">{titleAction}</div>
            ) : null}
          </div>
        ) : null}

        {toolbar ? (
          <div
            className={cn(
              "shrink-0",
              variant === "default" ? "px-4 pt-3 md:px-0" : "mt-3",
            )}
          >
            {toolbar}
          </div>
        ) : null}

        {children ? (
          <div
            className={cn(
              "min-h-0 flex-1 overflow-y-auto",
              variant === "default"
                ? "px-4 py-3 md:px-0 md:py-0 md:pt-3"
                : "mt-2",
            )}
          >
            {children}
          </div>
        ) : null}

        {footer ? (
          <div
            className={cn(
              "shrink-0 border-t border-ink/15",
              variant === "confirm"
                ? "mt-4 flex flex-col-reverse gap-2 border-t-0 pt-0 md:mt-4 md:flex-row md:flex-wrap md:justify-end md:gap-2"
                : "mt-0 flex flex-wrap gap-2 px-4 py-3 md:mt-4 md:border-t-0 md:px-0 md:pt-0",
              variant === "confirm" &&
                "[&_button]:w-full md:[&_button]:w-auto",
            )}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export type ConfirmTone = "default" | "destructive";

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  /** Runs on confirm; caller should close after success. */
  onConfirm: () => void | Promise<void>;
  message: string;
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `destructive` → danger (signal) confirm button. */
  tone?: ConfirmTone;
  loading?: boolean;
  titleId?: string;
};

/**
 * Confirm variant of Dialog — replaces `window.confirm` for ERP actions.
 * Mobile: compact bottom sheet; desktop: centered modal with row actions.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  message,
  title = "تأیید عملیات",
  confirmLabel = "تأیید",
  cancelLabel = "انصراف",
  tone = "default",
  loading = false,
  titleId,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      closeOnDismiss={!loading}
      variant="confirm"
      title={title}
      description={message}
      titleId={titleId}
      footer={
        <>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={loading}
            onClick={onClose}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={tone === "destructive" ? "danger" : "primary"}
            size="sm"
            loading={loading}
            onClick={() => {
              void onConfirm();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}

