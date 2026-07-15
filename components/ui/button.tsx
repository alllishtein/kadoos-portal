import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

import { Spinner } from "./spinner";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

const variantClass: Record<ButtonVariant, string> = {
  primary:
    "bg-blueprint text-paper border border-blueprint hover:bg-blueprint-deep disabled:opacity-50",
  secondary:
    "bg-transparent text-ink border border-ink/30 hover:border-ink hover:bg-paper-dim disabled:opacity-50",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-paper-dim disabled:opacity-50",
  danger:
    "bg-signal text-paper border border-signal hover:opacity-90 disabled:opacity-50",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line",
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : null}
      {children}
    </button>
  );
}
