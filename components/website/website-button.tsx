import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils/cn";

export type WebsiteButtonVariant = "primary" | "secondary" | "ghost" | "signal" | "portal";
export type WebsiteButtonSize = "sm" | "md" | "lg";
export type WebsiteButtonSurface = "default" | "dark";

type CommonProps = {
  variant?: WebsiteButtonVariant;
  size?: WebsiteButtonSize;
  /** Use `dark` on blueprint / hero panels. */
  surface?: WebsiteButtonSurface;
  className?: string;
  children: ReactNode;
};

type WebsiteButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

type WebsiteButtonAsLink = CommonProps & {
  href: string;
};

export type WebsiteButtonProps = WebsiteButtonAsButton | WebsiteButtonAsLink;

const lightVariant: Record<WebsiteButtonVariant, string> = {
  primary:
    "bg-blueprint text-paper border border-blueprint hover:bg-blueprint-deep disabled:opacity-50",
  secondary:
    "bg-transparent text-ink border border-ink/30 hover:border-ink hover:bg-paper-dim disabled:opacity-50",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-paper-dim/60 disabled:opacity-50",
  signal:
    "bg-signal text-paper border border-signal hover:opacity-90 disabled:opacity-50",
  portal:
    "bg-blueprint text-paper border border-line/40 hover:bg-blueprint-deep disabled:opacity-50",
};

const darkVariant: Record<WebsiteButtonVariant, string> = {
  primary:
    "bg-paper text-blueprint border border-paper hover:bg-paper-dim disabled:opacity-50",
  secondary:
    "bg-transparent text-paper border border-paper/40 hover:border-paper hover:bg-paper/10 disabled:opacity-50",
  ghost:
    "bg-transparent text-paper/90 border border-transparent hover:bg-paper/10 disabled:opacity-50",
  signal:
    "bg-signal text-paper border border-signal hover:opacity-90 disabled:opacity-50",
  portal:
    "bg-paper text-blueprint border border-paper hover:bg-paper-dim disabled:opacity-50",
};

const sizeClass: Record<WebsiteButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

/**
 * Marketing CTA control. Use `signal` for conversion, `portal` for ERP entry.
 * Does not replace ERP `components/ui/button`.
 */
export function WebsiteButton(props: WebsiteButtonProps) {
  const variant = props.variant ?? "secondary";
  const size = props.size ?? "md";
  const surface = props.surface ?? "default";

  const resolved = cn(
    "inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] font-medium",
    "transition-colors duration-[var(--motion-fast)]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line",
    surface === "dark" ? darkVariant[variant] : lightVariant[variant],
    sizeClass[size],
    props.className,
  );

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={resolved}>
        {props.children}
      </Link>
    );
  }

  const buttonProps = props as WebsiteButtonAsButton;
  return (
    <button
      type={buttonProps.type ?? "button"}
      className={resolved}
      disabled={buttonProps.disabled}
      form={buttonProps.form}
      formAction={buttonProps.formAction}
      name={buttonProps.name}
      value={buttonProps.value}
      onClick={buttonProps.onClick}
      aria-label={buttonProps["aria-label"]}
    >
      {buttonProps.children}
    </button>
  );
}
