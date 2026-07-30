"use client";

import { cn } from "@/lib/utils/cn";

export type LicenseCheckboxOption<T extends string> = {
  value: T;
  label: string;
};

type LicenseCheckboxGroupProps<T extends string> = {
  legend: string;
  options: LicenseCheckboxOption<T>[];
  noneLabel?: string;
  selected: T | null;
  onChange: (value: T | null) => void;
  className?: string;
};

/**
 * Single-select checkbox group with explicit «ندارد» (null).
 */
export function LicenseCheckboxGroup<T extends string>({
  legend,
  options,
  noneLabel = "ندارد",
  selected,
  onChange,
  className,
}: LicenseCheckboxGroupProps<T>) {
  return (
    <fieldset className={cn("flex flex-col gap-2", className)}>
      <legend className="mb-1 text-sm font-medium text-ink">{legend}</legend>
      <div className="flex flex-col gap-2">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-blueprint"
              checked={selected === option.value}
              onChange={() =>
                onChange(selected === option.value ? null : option.value)
              }
            />
            <span>{option.label}</span>
          </label>
        ))}
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            className="size-4 accent-blueprint"
            checked={selected == null}
            onChange={() => onChange(null)}
          />
          <span>{noneLabel}</span>
        </label>
      </div>
    </fieldset>
  );
}
