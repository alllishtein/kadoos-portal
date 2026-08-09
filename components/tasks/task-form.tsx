"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import type { TaskPriority, TaskRecurrence } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import type { TaskFormValues } from "@/components/tasks/types";
import { cn } from "@/lib/utils/cn";

const inputClass =
  "w-full border border-ink/25 bg-paper px-3 py-2 text-sm disabled:opacity-60";

type Props = {
  formId: string;
  initial: TaskFormValues;
  submitLabel: string;
  loading?: boolean;
  error?: string;
  onSubmit: (values: TaskFormValues) => void | Promise<void>;
  /** Extra actions (e.g. cancel/delete) rendered below the form fields. */
  secondaryActions?: ReactNode;
  className?: string;
};

export function TaskForm({
  formId,
  initial,
  submitLabel,
  loading = false,
  error,
  onSubmit,
  secondaryActions,
  className,
}: Props) {
  const titleId = useId();
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [dueAt, setDueAt] = useState(initial.dueAt);
  const [reminderAt, setReminderAt] = useState(initial.reminderAt);
  const [priority, setPriority] = useState<TaskPriority>(initial.priority);
  // M4 will spawn next-day rows when DAILY; M3 only persists the enum field.
  const [recurrence, setRecurrence] = useState<TaskRecurrence>(
    initial.recurrence,
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSubmit({
      title,
      description,
      dueAt,
      reminderAt,
      priority,
      recurrence,
    });
  }

  return (
    <form
      id={formId}
      onSubmit={(e) => {
        void handleSubmit(e);
      }}
      className={cn("flex flex-col gap-4", className)}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}

      <FormField id={`${titleId}-title`} label="عنوان">
        <input
          id={`${titleId}-title`}
          className={inputClass}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
          disabled={loading}
          autoComplete="off"
        />
      </FormField>

      <FormField id={`${titleId}-desc`} label="توضیحات" hint="اختیاری">
        <textarea
          id={`${titleId}-desc`}
          className={cn(inputClass, "min-h-24 resize-y")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={10_000}
          disabled={loading}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id={`${titleId}-due`} label="مهلت" hint="اختیاری">
          <input
            id={`${titleId}-due`}
            type="datetime-local"
            className={inputClass}
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
            disabled={loading}
          />
        </FormField>
        <FormField id={`${titleId}-reminder`} label="یادآور" hint="اختیاری">
          <input
            id={`${titleId}-reminder`}
            type="datetime-local"
            className={inputClass}
            value={reminderAt}
            onChange={(e) => setReminderAt(e.target.value)}
            disabled={loading}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id={`${titleId}-priority`} label="اولویت">
          <select
            id={`${titleId}-priority`}
            className={inputClass}
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            disabled={loading}
          >
            <option value="LOW">پایین</option>
            <option value="NORMAL">عادی</option>
            <option value="HIGH">بالا</option>
          </select>
        </FormField>
        <FormField
          id={`${titleId}-recurrence`}
          label="تکرار"
          hint="تکرار روزانه از M4 اعمال می‌شود"
        >
          <select
            id={`${titleId}-recurrence`}
            className={inputClass}
            value={recurrence}
            onChange={(e) => setRecurrence(e.target.value as TaskRecurrence)}
            disabled={loading}
          >
            <option value="NONE">بدون تکرار</option>
            <option value="DAILY">روزانه</option>
          </select>
        </FormField>
      </div>

      <Button type="submit" form={formId} loading={loading} className="sm:hidden">
        {submitLabel}
      </Button>

      {secondaryActions}
    </form>
  );
}
