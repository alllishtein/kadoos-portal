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
};

function taskToForm(task: TaskDto): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? "",
    dueAt: isoToLocalDateTime(task.dueAt),
    reminderAt: isoToLocalDateTime(task.reminderAt),
    priority: task.priority,
    recurrence: task.recurrence,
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
  const [highlightCleared, setHighlightCleared] = useState(false);
  const [highlightBaseline, setHighlightBaseline] = useState(highlightId ?? null);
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
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    const t = window.setTimeout(() => setHighlightCleared(true), 3200);
    return () => window.clearTimeout(t);
  }, [highlightId]);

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
        onOpen={(task) => {
          setFormError(undefined);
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
                <div className="flex flex-wrap gap-2 border-t border-ink/10 pt-3">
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
