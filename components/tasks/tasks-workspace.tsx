"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { TaskForm } from "@/components/tasks/task-form";
import { TaskList } from "@/components/tasks/task-list";
import { TaskQuickAdd } from "@/components/tasks/task-quick-add";
import type { TaskDto, TaskFormValues } from "@/components/tasks/types";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import {
  cancelTaskAction,
  completeTaskAction,
  createTaskAction,
  deleteTaskAction,
  reopenTaskAction,
  snoozeTaskAction,
  toggleTaskChecklistItemAction,
  updateTaskAction,
} from "@/lib/actions/tasks";
import {
  isoToLocalDateTime,
  localDateTimeToIso,
} from "@/lib/utils/date-input";

type Props = {
  initialTasks: TaskDto[];
  highlightId?: string | null;
};

type DialogMode =
  | { kind: "closed" }
  | { kind: "create" }
  | { kind: "edit"; task: TaskDto };

const emptyForm: TaskFormValues = {
  title: "",
  description: "",
  dueAt: "",
  reminderAt: "",
  priority: "NORMAL",
  recurrence: "NONE",
  checklistItems: [],
};

function taskToForm(task: TaskDto): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? "",
    dueAt: isoToLocalDateTime(task.dueAt),
    reminderAt: isoToLocalDateTime(task.reminderAt),
    priority: task.priority,
    recurrence: task.recurrence,
    checklistItems: task.checklistItems.map((item) => ({
      title: item.title,
      isDone: item.isDone,
    })),
  };
}

function formToPayload(values: TaskFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() ? values.description.trim() : null,
    dueAt: localDateTimeToIso(values.dueAt),
    reminderAt: localDateTimeToIso(values.reminderAt),
    priority: values.priority,
    recurrence: values.recurrence,
    checklistItems: values.checklistItems
      .map((item) => ({ title: item.title.trim(), isDone: item.isDone }))
      .filter((item) => item.title.length > 0),
  };
}

export function TasksWorkspace({ initialTasks, highlightId }: Props) {
  const router = useRouter();
  const formId = useId();
  const [tasks, setTasks] = useState(initialTasks);
  const [tasksBaseline, setTasksBaseline] = useState(initialTasks);
  const [dialog, setDialog] = useState<DialogMode>({ kind: "closed" });
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [snoozingId, setSnoozingId] = useState<string | null>(null);
  const [togglingItemId, setTogglingItemId] = useState<string | null>(null);
  const [customSnoozeAt, setCustomSnoozeAt] = useState("");
  const [highlightCleared, setHighlightCleared] = useState(false);
  const [highlightBaseline, setHighlightBaseline] = useState(highlightId ?? null);
  const [undoComplete, setUndoComplete] = useState<{
    taskId: string;
    title: string;
  } | null>(null);
  const [undoing, setUndoing] = useState(false);
  const [confirm, setConfirm] = useState<
    | { kind: "closed" }
    | { kind: "cancel"; task: TaskDto }
    | { kind: "delete"; task: TaskDto }
  >({ kind: "closed" });
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [, startTransition] = useTransition();

  if (initialTasks !== tasksBaseline) {
    setTasksBaseline(initialTasks);
    setTasks(initialTasks);
  }

  if ((highlightId ?? null) !== highlightBaseline) {
    setHighlightBaseline(highlightId ?? null);
    setHighlightCleared(false);
  }

  const activeHighlight = highlightCleared ? null : (highlightId ?? null);

  useEffect(() => {
    if (!highlightId) return;
    const el = document.getElementById(`task-${highlightId}`);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });
    const t = window.setTimeout(() => setHighlightCleared(true), 3200);
    return () => window.clearTimeout(t);
  }, [highlightId]);

  useEffect(() => {
    if (!undoComplete) return;
    const t = window.setTimeout(() => setUndoComplete(null), 8000);
    return () => window.clearTimeout(t);
  }, [undoComplete]);

  function closeDialog() {
    if (saving) return;
    setDialog({ kind: "closed" });
    setFormError(undefined);
  }

  async function onQuickCreated() {
    startTransition(() => router.refresh());
  }

  async function onToggleComplete(task: TaskDto) {
    if (task.status !== "PENDING" || completingId) return;
    setCompletingId(task.id);
    const snapshot = tasks;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? {
              ...t,
              status: "DONE",
              completedAt: new Date().toISOString(),
            }
          : t,
      ),
    );
    const result = await completeTaskAction(task.id);
    setCompletingId(null);
    if (!result.ok) {
      setTasks(snapshot);
      setFormError(result.message);
      return;
    }
    setUndoComplete({ taskId: task.id, title: task.title });
    startTransition(() => router.refresh());
  }

  async function onUndoComplete() {
    if (!undoComplete || undoing) return;
    setUndoing(true);
    const result = await reopenTaskAction(undoComplete.taskId);
    setUndoing(false);
    if (!result.ok) {
      setFormError(result.message);
      setUndoComplete(null);
      return;
    }
    setUndoComplete(null);
    startTransition(() => router.refresh());
  }

  async function onSnooze(task: TaskDto, preset: "HOUR" | "TOMORROW") {
    if (task.status !== "PENDING" || snoozingId) return;
    setSnoozingId(task.id);
    const result = await snoozeTaskAction(task.id, { preset });
    setSnoozingId(null);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function onToggleChecklistItem(
    task: TaskDto,
    itemId: string,
    isDone: boolean,
  ) {
    if (task.status !== "PENDING") return;
    setTogglingItemId(itemId);
    const snapshot = tasks;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? {
              ...t,
              checklistItems: t.checklistItems.map((item) =>
                item.id === itemId ? { ...item, isDone } : item,
              ),
            }
          : t,
      ),
    );
    const result = await toggleTaskChecklistItemAction(task.id, itemId, {
      isDone,
    });
    setTogglingItemId(null);
    if (!result.ok) {
      setTasks(snapshot);
      setFormError(result.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function onCustomSnooze() {
    if (dialog.kind !== "edit" || dialog.task.status !== "PENDING") return;
    const iso = localDateTimeToIso(customSnoozeAt);
    if (!iso) {
      setFormError("زمان تعویق یادآور را وارد کنید.");
      return;
    }
    setSnoozingId(dialog.task.id);
    const result = await snoozeTaskAction(dialog.task.id, {
      preset: "CUSTOM",
      reminderAt: iso,
    });
    setSnoozingId(null);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setCustomSnoozeAt("");
    startTransition(() => router.refresh());
  }

  async function onFormSubmit(values: TaskFormValues) {
    setSaving(true);
    setFormError(undefined);
    const payload = formToPayload(values);

    const result =
      dialog.kind === "edit"
        ? await updateTaskAction(dialog.task.id, payload)
        : await createTaskAction(payload);

    setSaving(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setDialog({ kind: "closed" });
    startTransition(() => router.refresh());
  }

  async function onConfirmAction() {
    if (confirm.kind === "closed") return;
    setConfirmLoading(true);
    const result =
      confirm.kind === "delete"
        ? await deleteTaskAction(confirm.task.id)
        : await cancelTaskAction(confirm.task.id);
    setConfirmLoading(false);
    if (!result.ok) {
      setFormError(result.message);
      setConfirm({ kind: "closed" });
      return;
    }
    setConfirm({ kind: "closed" });
    setDialog({ kind: "closed" });
    startTransition(() => router.refresh());
  }

  const dialogOpen = dialog.kind !== "closed";
  const editing = dialog.kind === "edit" ? dialog.task : null;
  const formInitial =
    dialog.kind === "edit" ? taskToForm(dialog.task) : emptyForm;

  return (
    <div className="flex flex-col gap-5">
      {formError && dialog.kind === "closed" ? (
        <Alert tone="error">{formError}</Alert>
      ) : null}

      {undoComplete ? (
        <Alert tone="success" title="کار انجام شد">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="min-w-0 truncate">{undoComplete.title}</span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={undoing}
              onClick={() => void onUndoComplete()}
            >
              بازگردانی
            </Button>
          </div>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <TaskQuickAdd className="min-w-0 flex-1" onCreated={onQuickCreated} />
        <Button
          type="button"
          variant="secondary"
          className="shrink-0"
          onClick={() => {
            setFormError(undefined);
            setDialog({ kind: "create" });
          }}
        >
          گزینه‌های بیشتر
        </Button>
      </div>

      <TaskList
        tasks={tasks}
        highlightId={activeHighlight}
        completingId={completingId}
        onToggleComplete={onToggleComplete}
        snoozingId={snoozingId}
        togglingItemId={togglingItemId}
        onSnooze={onSnooze}
        onToggleChecklistItem={onToggleChecklistItem}
        onOpen={(task) => {
          setFormError(undefined);
          setCustomSnoozeAt(isoToLocalDateTime(task.reminderAt));
          setDialog({ kind: "edit", task });
        }}
      />

      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        closeOnDismiss={!saving && confirm.kind === "closed"}
        title={
          dialog.kind === "edit" ? (
            <>
              <span className="block font-mono text-[10px] font-normal tracking-wider text-line">
                {"// EDIT"}
              </span>
              <span className="mt-1 block">ویرایش کار</span>
            </>
          ) : (
            <>
              <span className="block font-mono text-[10px] font-normal tracking-wider text-line">
                {"// NEW"}
              </span>
              <span className="mt-1 block">کار جدید</span>
            </>
          )
        }
        footer={
          <>
            <Button
              type="submit"
              form={formId}
              loading={saving}
              className="hidden sm:inline-flex"
            >
              {dialog.kind === "edit" ? "ذخیره" : "ایجاد"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={closeDialog}
            >
              انصراف
            </Button>
          </>
        }
      >
        {dialogOpen ? (
          <TaskForm
            key={editing?.id ?? "create"}
            formId={formId}
            initial={formInitial}
            submitLabel={dialog.kind === "edit" ? "ذخیره" : "ایجاد"}
            loading={saving}
            error={formError}
            onSubmit={onFormSubmit}
            secondaryActions={
              editing && editing.status === "PENDING" ? (
                <div className="flex flex-col gap-3 border-t border-ink/10 pt-3">
                  <div className="flex flex-wrap items-end gap-2">
                    <label className="flex min-w-40 flex-1 flex-col gap-1 text-xs text-ink-soft">
                      تعویق یادآور به زمان دلخواه
                      <input
                        type="datetime-local"
                        className="border border-ink/25 bg-paper px-3 py-2 text-sm text-ink"
                        value={customSnoozeAt}
                        onChange={(e) => setCustomSnoozeAt(e.target.value)}
                        disabled={snoozingId === editing.id}
                      />
                    </label>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={snoozingId === editing.id}
                      onClick={() => void onCustomSnooze()}
                    >
                      تعویق
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={saving}
                    onClick={() => setConfirm({ kind: "cancel", task: editing })}
                  >
                    لغو کار
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={saving}
                    onClick={() => setConfirm({ kind: "delete", task: editing })}
                  >
                    حذف
                  </Button>
                  </div>
                </div>
              ) : editing ? (
                <div className="border-t border-ink/10 pt-3">
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={saving}
                    onClick={() => setConfirm({ kind: "delete", task: editing })}
                  >
                    حذف
                  </Button>
                </div>
              ) : null
            }
          />
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={confirm.kind !== "closed"}
        onClose={() => {
          if (!confirmLoading) setConfirm({ kind: "closed" });
        }}
        loading={confirmLoading}
        tone={confirm.kind === "delete" ? "destructive" : "default"}
        title={confirm.kind === "delete" ? "حذف کار" : "لغو کار"}
        message={
          confirm.kind === "delete"
            ? "این کار برای همیشه حذف می‌شود. ادامه می‌دهید؟"
            : "این کار لغو شود؟"
        }
        confirmLabel={confirm.kind === "delete" ? "حذف" : "لغو کار"}
        onConfirm={onConfirmAction}
      />
    </div>
  );
}
