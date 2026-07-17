"use client";

import { useState, type FormEvent } from "react";

import { createPayrollRunAction } from "@/lib/actions/payroll";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

type PeriodOption = {
  id: string;
  label: string;
  year: number;
  month: number;
};

type Props = {
  periods: PeriodOption[];
};

export function NewRunForm({ periods }: Props) {
  const [periodId, setPeriodId] = useState(periods[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    const result = await createPayrollRunAction({
      periodId,
      notes: notes || null,
    });
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
    }
  }

  if (periods.length === 0) {
    return (
      <Alert tone="info">
        دوره باز بدون اجرای حقوق موجود نیست. ابتدا یک دوره باز (سال/ماه شمسی)
        بسازید یا اجرای قبلی همان دوره را بررسی کنید.
      </Alert>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid max-w-xl gap-3 border border-ink/15 p-4"
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <FormField id="runPeriod" label="دوره باز (سال/ماه شمسی)">
        <select
          id="runPeriod"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={periodId}
          onChange={(e) => setPeriodId(e.target.value)}
          required
        >
          {periods.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} — {p.year}/{String(p.month).padStart(2, "0")}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="runNotes" label="یادداشت">
        <Input
          id="runNotes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </FormField>
      <Button type="submit" loading={loading}>
        ایجاد پیش‌نویس اجرا
      </Button>
    </form>
  );
}
