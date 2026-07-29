"use client";

import { useEffect, useId, useRef, useState } from "react";
import DatePicker, { type DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

import {
  dateObjectToGregorianDay,
  gregorianDayToDateObject,
} from "@/lib/utils/date-input";
import { cn } from "@/lib/utils/cn";

export type DatePickerInputProps = {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  invalid?: boolean;
  required?: boolean;
  size?: "sm" | "md";
  className?: string;
};

const sizeClasses = {
  sm: "kadoos-picker-input--sm",
  md: "kadoos-picker-input--md",
} as const;

export function DatePickerInput({
  id,
  name,
  value,
  defaultValue,
  onChange,
  disabled,
  placeholder = "انتخاب تاریخ",
  invalid,
  required,
  size = "md",
  className,
}: DatePickerInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hiddenRef = useRef<HTMLInputElement>(null);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const currentValue = isControlled ? value : internalValue;

  useEffect(() => {
    if (hiddenRef.current) {
      hiddenRef.current.value = currentValue;
    }
  }, [currentValue]);

  function commit(next: string) {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
    if (hiddenRef.current) hiddenRef.current.value = next;
  }

  function handleChange(date: DateObject | null) {
    if (!date) {
      commit("");
      return;
    }
    commit(dateObjectToGregorianDay(date));
  }

  return (
    <div className={cn("kadoos-picker-field", className)}>
      {name ? (
        <input
          ref={hiddenRef}
          type="hidden"
          name={name}
          defaultValue={defaultValue}
          required={required}
        />
      ) : null}
      <DatePicker
        id={inputId}
        value={gregorianDayToDateObject(currentValue)}
        onChange={handleChange}
        calendar={persian}
        locale={persian_fa}
        format="YYYY/MM/DD"
        disabled={disabled}
        placeholder={placeholder}
        containerClassName="kadoos-picker-container"
        inputClass={cn(
          "kadoos-picker-input",
          sizeClasses[size],
          invalid && "kadoos-picker-input--invalid",
        )}
        arrowClassName="kadoos-picker-arrow"
        className="kadoos-picker-popup"
        calendarPosition="bottom-right"
        highlightToday
        editable={false}
      />
    </div>
  );
}
