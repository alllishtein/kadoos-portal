import DateObject from "react-date-object";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Gregorian day string for APIs/filters: `YYYY-MM-DD`. */
export function dateObjectToGregorianDay(date: DateObject): string {
  return date.convert(gregorian, gregorian_en).format("YYYY-MM-DD");
}

/** `datetime-local` value in local timezone: `YYYY-MM-DDTHH:mm`. */
export function dateObjectToLocalDateTime(date: DateObject): string {
  const local = date.convert(gregorian, gregorian_en).toDate();
  return `${local.getFullYear()}-${pad2(local.getMonth() + 1)}-${pad2(local.getDate())}T${pad2(local.getHours())}:${pad2(local.getMinutes())}`;
}

export function gregorianDayToDateObject(
  value: string | null | undefined,
): DateObject | undefined {
  if (!value?.trim()) return undefined;
  return new DateObject({ date: value, format: "YYYY-MM-DD" }).convert(
    persian,
    persian_fa,
  );
}

export function localDateTimeToDateObject(
  value: string | null | undefined,
): DateObject | undefined {
  if (!value?.trim()) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return new DateObject({ date: parsed }).convert(persian, persian_fa);
}

export function isoToLocalDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(parsed.getDate())}T${pad2(parsed.getHours())}:${pad2(parsed.getMinutes())}`;
}

export function localDateTimeToIso(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}
