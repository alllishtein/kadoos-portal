"use client";

import { useMemo, useState } from "react";

import { TaskPriorityBadge } from "@/components/tasks/task-priority-badge";
import type { TaskDto } from "@/components/tasks/types";
import { taskDueChip } from "@/lib/utils/task-due-chip";
import { cn } from "@/lib/utils/cn";

type Props = {
  tasks: TaskDto[];
  highlightId?: string | null;
  completingId?: string | null;
  snoozingId?: string | null;
  togglingItemId?: string | null;
  onToggleComplete: (task: TaskDto) => void;
  onOpen: (task: TaskDto) => void;
  onSnooze: (task: TaskDto, preset: "HOUR" | "TOMORROW") => void;
  onToggleChecklistItem: (
    task: TaskDto,
    itemId: string,
    isDone: boolean,
  ) => void;
};

type SectionKey = "overdue" | "today" | "upcoming" | "noDue" | "done";

const RECURRENCE_LABEL: Record<string, string> = {
  DAILY: "روزانه",
  WEEKLY: "هفتگی",
  MONTHLY: "ماهانه",
  WEEKDAYS: "روزکاری",
};

const SECTION_LABEL: Record<SectionKey, string> = {
  overdue: "عقب‌افتاده",
  today: "امروز",
  upcoming: "آینده",
  noDue: "بدون مهلت",
  done: "انجام‌شده / لغوشده",
};

function startOfLocalDay(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function endOfLocalDay(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

function DueChip({ dueAt }: { dueAt: string }) {
  const chip = taskDueChip(dueAt);
  return (
    <p className="mt-1 flex flex-wrap items-center gap-1.5">
      <span
        className={cn(
          "inline-block border px-1.5 py-0.5 text-[10px]",
          chip.kind === "overdue"
            ? "border-signal/40 bg-signal/10 text-signal"
            : chip.kind === "today"
              ? "border-blueprint/30 bg-blueprint/10 text-blueprint"
              : "border-ink/15 bg-paper-dim text-ink-soft",
        )}
      >
        {chip.label}
      </span>
      <span className="text-[11px] text-ink-soft" data-latin-nums="true">
        {chip.timeLabel}
      </span>
    </p>
  );
}

function groupTasks(tasks: TaskDto[]) {
  const start = startOfLocalDay();
  const end = endOfLocalDay();
  const groups: Record<SectionKey, TaskDto[]> = {
    overdue: [],
    today: [],
    upcoming: [],
    noDue: [],
    done: [],
  };

  for (const task of tasks) {
    if (task.status !== "PENDING") {
      groups.done.push(task);
      continue;
    }
    if (!task.dueAt) {
      groups.noDue.push(task);
      continue;
    }
    const due = new Date(task.dueAt);
    if (due < start) groups.overdue.push(task);
    else if (due <= end) groups.today.push(task);
    else groups.upcoming.push(task);
  }

  const byDueAsc = (a: TaskDto, b: TaskDto) => {
    if (!a.dueAt && !b.dueAt) return a.createdAt.localeCompare(b.createdAt);
    if (!a.dueAt) return 1;
    if (!b.dueAt) return -1;
    return a.dueAt.localeCompare(b.dueAt);
  };

  groups.overdue.sort(byDueAsc);
  groups.today.sort(byDueAsc);
  groups.upcoming.sort(byDueAsc);
  groups.noDue.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  groups.done.sort((a, b) =>
    (b.completedAt ?? b.updatedAt).localeCompare(a.completedAt ?? a.updatedAt),
  );

  return groups;
}

/**
 * Personal todo list — not ResponsiveTable.
 * A checklist is row/list-shaped on every breakpoint; table/card duality
 * adds chrome without helping scan/complete/edit.
 */
export function TaskList({
  tasks,
  highlightId,
  completingId,
  snoozingId,
  togglingItemId,
  onToggleComplete,
  onOpen,
  onSnooze,
  onToggleChecklistItem,
}: Props) {
  const groups = useMemo(() => groupTasks(tasks), [tasks]);
  const [doneOpen, setDoneOpen] = useState(false);
  const [noDueOpen, setNoDueOpen] = useState(true);

  const sections: { key: SectionKey; defaultOpen: boolean }[] = [
    { key: "overdue", defaultOpen: true },
    { key: "today", defaultOpen: true },
    { key: "upcoming", defaultOpen: true },
    { key: "noDue", defaultOpen: noDueOpen },
    { key: "done", defaultOpen: doneOpen },
  ];

  if (tasks.length === 0) {
    return (
      <p className="border border-dashed border-ink/20 px-4 py-8 text-center text-sm text-ink-soft">
        هنوز کاری ثبت نشده است.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {sections.map(({ key }) => {
        const items = groups[key];
        if (items.length === 0) return null;

        const collapsed =
          key === "done" ? !doneOpen : key === "noDue" ? !noDueOpen : false;
        const canCollapse = key === "done" || key === "noDue";

        return (
          <section key={key} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 border-b border-ink/15 pb-1">
              <h2 className="text-sm font-medium text-ink">
                {SECTION_LABEL[key]}
                <span className="ms-2 font-mono text-xs text-ink-soft" data-latin-nums="true">
                  ({items.length})
                </span>
              </h2>
              {canCollapse ? (
                <button
                  type="button"
                  className="text-xs text-ink-soft hover:text-ink"
                  onClick={() => {
                    if (key === "done") setDoneOpen((v) => !v);
                    else setNoDueOpen((v) => !v);
                  }}
                >
                  {collapsed ? "نمایش" : "جمع کردن"}
                </button>
              ) : null}
            </div>

            {collapsed ? null : (
              <ul className="flex flex-col divide-y divide-ink/10 border border-ink/15">
                {items.map((task) => {
                  const isDone = task.status !== "PENDING";
                  const isHighlight = highlightId === task.id;
                  const busy = completingId === task.id;

                  return (
                    <li
                      key={task.id}
                      id={`task-${task.id}`}
                      className={cn(
                        "flex items-start gap-3 px-3 py-3 transition-colors",
                        isHighlight && "task-highlight-pulse bg-blueprint/10 ring-1 ring-inset ring-blueprint/40",
                        isDone && "bg-paper-dim/40",
                      )}
                    >
                      <button
                        type="button"
                        className={cn(
                          "mt-0.5 flex size-5 shrink-0 items-center justify-center border border-ink/35",
                          isDone && "border-blueprint bg-blueprint text-paper",
                          busy && "opacity-50",
                        )}
                        aria-label={
                          isDone ? "انجام‌شده" : "علامت به‌عنوان انجام‌شده"
                        }
                        disabled={busy || isDone}
                        onClick={() => onToggleComplete(task)}
                      >
                        {isDone ? (
                          <span aria-hidden className="text-xs leading-none">
                            ✓
                          </span>
                        ) : null}
                      </button>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          className="w-full text-start"
                          onClick={() => onOpen(task)}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <TaskPriorityBadge priority={task.priority} />
                            <span
                              className={cn(
                                "text-sm font-medium text-ink",
                                isDone && "text-ink-soft line-through",
                              )}
                            >
                              {task.title}
                            </span>
                            {task.status === "CANCELLED" ? (
                              <span className="text-[10px] text-signal">لغو شده</span>
                            ) : null}
                          </div>
                          {task.dueAt ? <DueChip dueAt={task.dueAt} /> : null}
                          {task.recurrence !== "NONE" ? (
                            <p className="mt-1 text-[11px] text-ink-soft">
                              تکرار: {RECURRENCE_LABEL[task.recurrence] ?? task.recurrence}
                            </p>
                          ) : null}
                          {task.checklistItems.length > 0 ? (
                            <p
                              className="mt-1 text-[11px] text-ink-soft"
                              data-latin-nums="true"
                            >
                              چک‌لیست:{" "}
                              {task.checklistItems.filter((item) => item.isDone).length}
                              /{task.checklistItems.length}
                            </p>
                          ) : null}
                        </button>
                        {task.checklistItems.length > 0 ? (
                          <ul className="mt-2 flex flex-col gap-1">
                            {task.checklistItems.map((item) => (
                              <li key={item.id}>
                                <label className="flex items-start gap-2 text-xs text-ink">
                                  <input
                                    type="checkbox"
                                    className="mt-0.5"
                                    checked={item.isDone}
                                    disabled={
                                      isDone || togglingItemId === item.id
                                    }
                                    onChange={() =>
                                      onToggleChecklistItem(
                                        task,
                                        item.id,
                                        !item.isDone,
                                      )
                                    }
                                  />
                                  <span
                                    className={cn(
                                      item.isDone && "text-ink-soft line-through",
                                    )}
                                  >
                                    {item.title}
                                  </span>
                                </label>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {task.status === "PENDING" ? (
                          <div className="mt-2 flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="text-[11px] text-ink-soft underline-offset-2 hover:text-ink hover:underline disabled:opacity-50"
                              disabled={snoozingId === task.id}
                              onClick={() => onSnooze(task, "HOUR")}
                            >
                              تعویق ۱ ساعت
                            </button>
                            <button
                              type="button"
                              className="text-[11px] text-ink-soft underline-offset-2 hover:text-ink hover:underline disabled:opacity-50"
                              disabled={snoozingId === task.id}
                              onClick={() => onSnooze(task, "TOMORROW")}
                            >
                              تعویق فردا
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
