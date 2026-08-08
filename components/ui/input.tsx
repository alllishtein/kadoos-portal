import { forwardRef, type InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, invalid, type = "text", ...props }, ref) {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "h-11 w-full rounded-[var(--radius-sm)] border bg-paper px-3 text-ink placeholder:text-ink-soft/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-line",
          invalid ? "border-signal" : "border-ink/25",
          "font-mono tracking-wide",
          className,
        )}
        aria-invalid={invalid || undefined}
        {...props}
      />
    );
  },
);
