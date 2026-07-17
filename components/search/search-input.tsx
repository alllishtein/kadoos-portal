import { forwardRef } from "react";

import { cn } from "@/lib/utils/cn";

type SearchInputProps = {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  autoFocus?: boolean;
  className?: string;
  placeholder?: string;
  labelledBy?: string;
};

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(
    {
      value,
      defaultValue,
      onChange,
      name = "q",
      autoFocus,
      className,
      placeholder = "نام، کد، شماره یا شناسه را وارد کنید…",
      labelledBy,
    },
    ref,
  ) {
    return (
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <input
          ref={ref}
          type="search"
          name={name}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange ? (event) => onChange(event.target.value) : undefined}
          autoFocus={autoFocus}
          autoComplete="off"
          spellCheck={false}
          aria-labelledby={labelledBy}
          placeholder={placeholder}
          className={cn(
            "h-11 w-full border border-ink/25 bg-paper ps-10 pe-3 text-sm text-ink outline-none placeholder:text-ink-soft/65 focus:border-line focus:ring-2 focus:ring-line/20",
            className,
          )}
        />
      </div>
    );
  },
);
