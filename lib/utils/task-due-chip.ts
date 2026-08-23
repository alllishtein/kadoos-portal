import { formatPersianDate } from "@/lib/utils/persian-date";

export type TaskDueKind = "overdue" | "today" | "tomorrow" | "week" | "later";

export function startOfLocalDay(d = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function endOfLocalDay(d = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

/** Iran week ends Friday local. Saturday is the next week. */
export function endOfIranLocalWeek(d = new Date()): Date {
  const start = startOfLocalDay(d);
  const daysToFriday = (5 - start.getDay() + 7) % 7;
  const friday = new Date(start);
  friday.setDate(start.getDate() + daysToFriday);
  return endOfLocalDay(friday);
}

export function taskDueKind(dueAt: Date, now = new Date()): TaskDueKind {
  const start = startOfLocalDay(now);
  const todayEnd = endOfLocalDay(now);
  const tomorrowStart = new Date(start);
  tomorrowStart.setDate(start.getDate() + 1);
  const tomorrowEnd = endOfLocalDay(tomorrowStart);
  const weekEnd = endOfIranLocalWeek(now);

  if (dueAt < start) return "overdue";
  if (dueAt <= todayEnd) return "today";
  if (dueAt <= tomorrowEnd) return "tomorrow";
  if (dueAt <= weekEnd) return "week";
  return "later";
}

const KIND_LABEL: Record<Exclude<TaskDueKind, "later">, string> = {
  overdue: "عقب‌افتاده",
  today: "امروز",
  tomorrow: "فردا",
  week: "این هفته",
};

export function formatLocalTimeFa(date: Date): string {
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function taskDueChip(dueAt: Date | string, now = new Date()) {
  const due = new Date(dueAt);
  const kind = taskDueKind(due, now);
  const label =
    kind === "later" ? formatPersianDate(due) : KIND_LABEL[kind];
  return {
    kind,
    label,
    timeLabel: formatLocalTimeFa(due),
  };
}
