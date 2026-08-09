"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { createTaskAction } from "@/lib/actions/tasks";
import { cn } from "@/lib/utils/cn";

type Props = {
  onCreated?: () => void;
  className?: string;
};

/**
 * Title-only quick create. Expand "گزینه‌های بیشتر" opens the full dialog
 * via parent (TasksWorkspace) — this control only does title + Enter/Add.
 */
export function TaskQuickAdd({ onCreated, className }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function submit() {
    const trimmed = title.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setError(undefined);
    const result = await createTaskAction({
      title: trimmed,
      priority: "NORMAL",
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setTitle("");
    onCreated?.();
    router.refresh();
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void submit();
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      void submit();
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className={cn("flex flex-col gap-2", className)}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="flex gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="کار جدید…"
          maxLength={200}
          disabled={loading}
          className="min-w-0 flex-1 border border-ink/25 bg-paper px-3 py-2.5 text-sm"
          aria-label="عنوان کار جدید"
          autoComplete="off"
        />
        <Button type="submit" size="md" loading={loading} disabled={!title.trim()}>
          افزودن
        </Button>
      </div>
    </form>
  );
}
