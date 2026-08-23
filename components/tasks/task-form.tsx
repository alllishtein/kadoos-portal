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
  /** Fields above the title (e.g. team assignee). */
  leadingFields?: ReactNode;
  readOnly?: boolean;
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
  leadingFields,
  readOnly = false,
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
  const [checklistItems, setChecklistItems] = useState(
    initial.checklistItems,
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (readOnly) return;
    await onSubmit({
      title,
      description,
      dueAt,
      reminderAt,
      priority,
      recurrence,
      checklistItems: checklistItems
        .map((item) => ({ title: item.title.trim(), isDone: item.isDone }))
        .filter((item) => item.title.length > 0),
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

      {leadingFields}

      <FormField id={`${titleId}-title`} label="عنوان">
        <input
          id={`${titleId}-title`}
          className={inputClass}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
          disabled={loading || readOnly}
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
          disabled={loading || readOnly}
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
            disabled={loading || readOnly}
          />
        </FormField>
        <FormField id={`${titleId}-reminder`} label="یادآور" hint="اختیاری">
          <input
            id={`${titleId}-reminder`}
            type="datetime-local"
            className={inputClass}
            value={reminderAt}
            onChange={(e) => setReminderAt(e.target.value)}
            disabled={loading || readOnly}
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
            disabled={loading || readOnly}
          >
            <option value="LOW">پایین</option>
            <option value="NORMAL">عادی</option>
            <option value="HIGH">بالا</option>
          </select>
        </FormField>
        <FormField
          id={`${titleId}-recurrence`}
          label="تکرار"
          hint="با انجام کار، نوبت بعدی ساخته می‌شود"
        >
          <select
            id={`${titleId}-recurrence`}
            className={inputClass}
            value={recurrence}
            onChange={(e) => setRecurrence(e.target.value as TaskRecurrence)}
            disabled={loading || readOnly}
          >
            <option value="NONE">بدون تکرار</option>
            <option value="DAILY">روزانه</option>
            <option value="WEEKDAYS">روزهای کاری (شنبه–پنجشنبه)</option>
            <option value="WEEKLY">هفتگی</option>
            <option value="MONTHLY">ماهانه</option>
          </select>
        </FormField>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-ink">چک‌لیست</p>
        <p className="text-xs text-ink-soft">اختیاری — حداکثر ۲۰ مورد</p>
        {checklistItems.map((item, index) => (
          <div key={`cl-${index}`} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={item.isDone}
              disabled={loading || readOnly}
              onChange={(e) => {
                const next = [...checklistItems];
                next[index] = { ...item, isDone: e.target.checked };
                setChecklistItems(next);
              }}
              aria-label={`انجام‌شده: ${item.title || "مورد"}`}
            />
            <input
              className={inputClass}
              value={item.title}
              maxLength={200}
              disabled={loading || readOnly}
              placeholder="مورد چک‌لیست"
              onChange={(e) => {
                const next = [...checklistItems];
                next[index] = { ...item, title: e.target.value };
                setChecklistItems(next);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={loading || readOnly}
              onClick={() =>
                setChecklistItems(checklistItems.filter((_, i) => i !== index))
              }
            >
              حذف
            </Button>
          </div>
        ))}
        {checklistItems.length < 20 ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={loading || readOnly}
            onClick={() =>
              setChecklistItems([
                ...checklistItems,
                { title: "", isDone: false },
              ])
            }
          >
            افزودن مورد
          </Button>
        ) : null}
      </div>

      {readOnly ? null : (
        <Button type="submit" form={formId} loading={loading} className="sm:hidden">
          {submitLabel}
        </Button>
      )}

      {secondaryActions}
    </form>
  );
}
