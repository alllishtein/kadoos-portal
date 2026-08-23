"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { TaskForm } from "@/components/tasks/task-form";
import { TeamTaskList } from "@/components/tasks/team-task-list";
import type {
  TeamTaskAssigneeOption,
  TeamTaskDto,
  TeamTaskFormValues,
} from "@/components/tasks/team-task-types";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import {
  addTeamTaskCommentAction,
  cancelTeamTaskAction,
  completeTeamTaskAction,
  createTeamTaskAction,
  deleteTeamTaskAction,
  deleteTeamTaskFileAction,
  reopenTeamTaskAction,
  snoozeTeamTaskAction,
  toggleTeamTaskChecklistItemAction,
  updateTeamTaskAction,
  uploadTeamTaskFileAction,
} from "@/lib/actions/team-tasks";
import {
  isoToLocalDateTime,
  localDateTimeToIso,
} from "@/lib/utils/date-input";
import { cn } from "@/lib/utils/cn";

type Props = {
  initialTasks: TeamTaskDto[];
  assignees: TeamTaskAssigneeOption[];
  canAssign: boolean;
  view: "all" | "assignedToMe" | "assignedByMe";
  highlightId?: string | null;
};

type DialogMode =
  | { kind: "closed" }
  | { kind: "create" }
  | { kind: "edit"; task: TeamTaskDto };

const emptyForm: TeamTaskFormValues = {
  title: "",
  description: "",
  dueAt: "",
  reminderAt: "",
  priority: "NORMAL",
  recurrence: "NONE",
  checklistItems: [],
  assigneeId: "",
};

function personLabel(name: string | null) {
  return name?.trim() || "بدون نام";
}

function taskToForm(task: TeamTaskDto): TeamTaskFormValues {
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
    assigneeId: task.assigneeId,
  };
}

function formToPayload(values: TeamTaskFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() ? values.description.trim() : null,
    assigneeId: values.assigneeId,
    dueAt: localDateTimeToIso(values.dueAt),
    reminderAt: localDateTimeToIso(values.reminderAt),
    priority: values.priority,
    recurrence: values.recurrence,
    checklistItems: values.checklistItems
      .map((item) => ({ title: item.title.trim(), isDone: item.isDone }))
      .filter((item) => item.title.length > 0),
  };
}

export function TeamTasksWorkspace({
  initialTasks,
  assignees,
  canAssign,
  view,
  highlightId,
}: Props) {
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
  const [commentBody, setCommentBody] = useState("");
  const [commenting, setCommenting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickAssignee, setQuickAssignee] = useState(assignees[0]?.id ?? "");
  const [quickLoading, setQuickLoading] = useState(false);
  const [assigneeId, setAssigneeId] = useState(assignees[0]?.id ?? "");
  const [highlightCleared, setHighlightCleared] = useState(false);
  const [highlightBaseline, setHighlightBaseline] = useState(highlightId ?? null);
  const [undoComplete, setUndoComplete] = useState<{
    taskId: string;
    title: string;
  } | null>(null);
  const [undoing, setUndoing] = useState(false);
  const [confirm, setConfirm] = useState<
    | { kind: "closed" }
    | { kind: "cancel"; task: TeamTaskDto }
    | { kind: "delete"; task: TeamTaskDto }
  >({ kind: "closed" });
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [, startTransition] = useTransition();

  if (initialTasks !== tasksBaseline) {
    setTasksBaseline(initialTasks);
    setTasks(initialTasks);
    if (dialog.kind === "edit") {
      const next = initialTasks.find((row) => row.id === dialog.task.id);
      setDialog(next ? { kind: "edit", task: next } : { kind: "closed" });
    }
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
    setCommentBody("");
  }

  async function onQuickAdd() {
    const title = quickTitle.trim();
    if (!title || !quickAssignee || quickLoading) return;
    setQuickLoading(true);
    setFormError(undefined);
    const result = await createTeamTaskAction({
      title,
      assigneeId: quickAssignee,
      priority: "NORMAL",
    });
    setQuickLoading(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setQuickTitle("");
    startTransition(() => router.refresh());
  }

  async function onToggleComplete(task: TeamTaskDto) {
    if (task.status !== "PENDING" || !task.canWork || completingId) return;
    setCompletingId(task.id);
    const result = await completeTeamTaskAction(task.id);
    setCompletingId(null);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setUndoComplete({ taskId: task.id, title: task.title });
    startTransition(() => router.refresh());
  }

  async function onReopen(task: TeamTaskDto) {
    if (task.status !== "DONE" || !task.canWork || completingId) return;
    setCompletingId(task.id);
    const result = await reopenTeamTaskAction(task.id);
    setCompletingId(null);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function onUndoComplete() {
    if (!undoComplete || undoing) return;
    setUndoing(true);
    const result = await reopenTeamTaskAction(undoComplete.taskId);
    setUndoing(false);
    if (!result.ok) {
      setFormError(result.message);
      setUndoComplete(null);
      return;
    }
    setUndoComplete(null);
    startTransition(() => router.refresh());
  }

  async function onSnooze(task: TeamTaskDto, preset: "HOUR" | "TOMORROW") {
    if (task.status !== "PENDING" || !task.canWork || snoozingId) return;
    setSnoozingId(task.id);
    const result = await snoozeTeamTaskAction(task.id, { preset });
    setSnoozingId(null);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function onToggleChecklistItem(
    task: TeamTaskDto,
    itemId: string,
    isDone: boolean,
  ) {
    if (task.status !== "PENDING" || !task.canWork) return;
    setTogglingItemId(itemId);
    const result = await toggleTeamTaskChecklistItemAction(task.id, itemId, {
      isDone,
    });
    setTogglingItemId(null);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function onFormSubmit(values: TeamTaskFormValues) {
    if (dialog.kind === "edit" && !dialog.task.canManage) return;
    setSaving(true);
    setFormError(undefined);
    const payload = formToPayload(values);
    const result =
      dialog.kind === "edit"
        ? await updateTeamTaskAction(dialog.task.id, payload)
        : await createTeamTaskAction(payload);
    setSaving(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setDialog({ kind: "closed" });
    startTransition(() => router.refresh());
  }

  async function onAddComment() {
    if (dialog.kind !== "edit") return;
    const body = commentBody.trim();
    if (!body) return;
    setCommenting(true);
    const result = await addTeamTaskCommentAction(dialog.task.id, { body });
    setCommenting(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setCommentBody("");
    startTransition(() => router.refresh());
  }

  async function onUploadFile(file: File) {
    if (dialog.kind !== "edit") return;
    const form = new FormData();
    form.set("file", file);
    setUploading(true);
    const result = await uploadTeamTaskFileAction(dialog.task.id, form);
    setUploading(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function onDeleteFile(fileId: string) {
    if (dialog.kind !== "edit") return;
    const result = await deleteTeamTaskFileAction(dialog.task.id, fileId);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function onCustomSnooze() {
    if (dialog.kind !== "edit" || !dialog.task.canWork) return;
    const iso = localDateTimeToIso(customSnoozeAt);
    if (!iso) {
      setFormError("زمان تعویق یادآور را وارد کنید.");
      return;
    }
    setSnoozingId(dialog.task.id);
    const result = await snoozeTeamTaskAction(dialog.task.id, {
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

  async function onConfirmAction() {
    if (confirm.kind === "closed") return;
    setConfirmLoading(true);
    const result =
      confirm.kind === "delete"
        ? await deleteTeamTaskAction(confirm.task.id)
        : await cancelTeamTaskAction(confirm.task.id);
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
    dialog.kind === "edit"
      ? taskToForm(dialog.task)
      : { ...emptyForm, assigneeId: assignees[0]?.id ?? "" };
  const readOnly = dialog.kind === "edit" && !dialog.task.canManage;
  const canWriteExtra =
    dialog.kind === "edit" &&
    (dialog.task.canManage || dialog.task.canWork);

  const viewHref = (next: Props["view"]) =>
    next === "all" ? "/tasks?tab=team" : `/tasks?tab=team&view=${next}`;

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

      <div className="flex flex-wrap gap-2 text-sm">
        {(
          [
            ["all", "همه"],
            ["assignedToMe", "ارجاع‌شده به من"],
            ["assignedByMe", "من ارجاع دادم"],
          ] as const
        ).map(([key, label]) => (
          <Link
            key={key}
            href={viewHref(key)}
            className={cn(
              "border px-2.5 py-1",
              view === key
                ? "border-blueprint bg-blueprint/10 text-ink"
                : "border-ink/15 text-ink-soft hover:text-ink",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      {canAssign ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-ink-soft">
            کار تیمی جدید
            <input
              className="border border-ink/25 bg-paper px-3 py-2.5 text-sm text-ink"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="عنوان…"
              maxLength={200}
              disabled={quickLoading}
            />
          </label>
          <label className="flex min-w-40 flex-col gap-1 text-xs text-ink-soft">
            مسئول
            <select
              className="border border-ink/25 bg-paper px-3 py-2.5 text-sm text-ink"
              value={quickAssignee}
              onChange={(e) => setQuickAssignee(e.target.value)}
              disabled={quickLoading}
            >
              {assignees.map((user) => (
                <option key={user.id} value={user.id}>
                  {personLabel(user.name)}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            loading={quickLoading}
            disabled={!quickTitle.trim() || !quickAssignee}
            onClick={() => void onQuickAdd()}
          >
            ارجاع
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setFormError(undefined);
              setAssigneeId(assignees[0]?.id ?? "");
              setDialog({ kind: "create" });
            }}
          >
            گزینه‌های بیشتر
          </Button>
        </div>
      ) : null}

      <TeamTaskList
        tasks={tasks}
        highlightId={activeHighlight}
        completingId={completingId}
        snoozingId={snoozingId}
        togglingItemId={togglingItemId}
        onToggleComplete={onToggleComplete}
        onReopen={onReopen}
        onSnooze={onSnooze}
        onToggleChecklistItem={onToggleChecklistItem}
        onOpen={(task) => {
          setFormError(undefined);
          setCustomSnoozeAt(isoToLocalDateTime(task.reminderAt));
          setCommentBody("");
          setAssigneeId(task.assigneeId);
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
                {"// TEAM"}
              </span>
              <span className="mt-1 block">
                {readOnly ? "جزئیات کار تیمی" : "ویرایش کار تیمی"}
              </span>
            </>
          ) : (
            <>
              <span className="block font-mono text-[10px] font-normal tracking-wider text-line">
                {"// NEW TEAM"}
              </span>
              <span className="mt-1 block">ارجاع کار تیمی</span>
            </>
          )
        }
        footer={
          <>
            {readOnly ? null : (
              <Button
                type="submit"
                form={formId}
                loading={saving}
                className="hidden sm:inline-flex"
              >
                {dialog.kind === "edit" ? "ذخیره" : "ارجاع"}
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={closeDialog}
            >
              بستن
            </Button>
          </>
        }
      >
        {dialogOpen ? (
          <TaskForm
            key={editing?.id ?? "create"}
            formId={formId}
            initial={formInitial}
            submitLabel={dialog.kind === "edit" ? "ذخیره" : "ارجاع"}
            loading={saving}
            error={formError}
            readOnly={readOnly}
            onSubmit={(values) => onFormSubmit({ ...values, assigneeId })}
            leadingFields={
              <FormField id={`${formId}-assignee`} label="مسئول">
                <select
                  id={`${formId}-assignee`}
                  className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm disabled:opacity-60"
                  value={assigneeId}
                  disabled={saving || readOnly}
                  onChange={(e) => setAssigneeId(e.target.value)}
                >
                  {(dialog.kind === "edit" &&
                  !assignees.some((u) => u.id === assigneeId)
                    ? [
                        {
                          id: assigneeId,
                          name: editing?.assignee.name ?? "مسئول فعلی",
                          role: "",
                        },
                        ...assignees,
                      ]
                    : assignees
                  ).map((user) => (
                    <option key={user.id} value={user.id}>
                      {personLabel(user.name)}
                    </option>
                  ))}
                </select>
              </FormField>
            }
            secondaryActions={
              editing ? (
                <div className="flex flex-col gap-3 border-t border-ink/10 pt-3">
                  <p className="text-xs text-ink-soft">
                    ارجاع‌دهنده: {personLabel(editing.createdBy.name)}
                  </p>

                  {editing.canWork && editing.status === "PENDING" ? (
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
                  ) : null}

                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-medium text-ink">شرح‌ها</p>
                    {editing.comments.length === 0 ? (
                      <p className="text-xs text-ink-soft">شرحی ثبت نشده.</p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {editing.comments.map((row) => (
                          <li key={row.id} className="border border-ink/10 px-2 py-1.5 text-xs">
                            <span className="font-medium">
                              {personLabel(row.author.name)}
                            </span>
                            <span className="text-ink-soft"> — {row.body}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {canWriteExtra ? (
                      <div className="flex flex-col gap-2">
                        <textarea
                          className="min-h-16 border border-ink/25 bg-paper px-3 py-2 text-sm"
                          value={commentBody}
                          maxLength={5000}
                          onChange={(e) => setCommentBody(e.target.value)}
                          placeholder="شرح جدید…"
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          loading={commenting}
                          disabled={!commentBody.trim()}
                          onClick={() => void onAddComment()}
                        >
                          ثبت شرح
                        </Button>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-medium text-ink">اسناد</p>
                    {editing.files.length === 0 ? (
                      <p className="text-xs text-ink-soft">فایلی پیوست نشده.</p>
                    ) : (
                      <ul className="flex flex-col gap-1 text-xs">
                        {editing.files.map((file) => (
                          <li key={file.id} className="flex items-center justify-between gap-2">
                            <a
                              href={`/api/team-tasks/${editing.id}/files/${file.id}`}
                              className="underline underline-offset-2"
                            >
                              {file.fileName}
                            </a>
                            {canWriteExtra ? (
                              <button
                                type="button"
                                className="text-signal"
                                onClick={() => void onDeleteFile(file.id)}
                              >
                                حذف
                              </button>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    )}
                    {canWriteExtra ? (
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        disabled={uploading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void onUploadFile(file);
                          e.target.value = "";
                        }}
                      />
                    ) : null}
                  </div>

                  {editing.canManage && editing.status === "PENDING" ? (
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
                  ) : editing.canManage ? (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={saving}
                      onClick={() => setConfirm({ kind: "delete", task: editing })}
                    >
                      حذف
                    </Button>
                  ) : null}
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
        title={confirm.kind === "delete" ? "حذف کار تیمی" : "لغو کار تیمی"}
        message={
          confirm.kind === "delete"
            ? "این کار تیمی برای همیشه حذف می‌شود. ادامه می‌دهید؟"
            : "این کار لغو شود؟"
        }
        confirmLabel={confirm.kind === "delete" ? "حذف" : "لغو کار"}
        onConfirm={onConfirmAction}
      />
    </div>
  );
}
