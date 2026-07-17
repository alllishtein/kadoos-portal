"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  closePeriodAction,
  createPeriodAction,
  reopenPeriodAction,
} from "@/lib/actions/payroll";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  PAYROLL_PERIOD_STATUS_LABELS_FA,
  PAYROLL_RUN_STATUS_LABELS_FA,
} from "@/lib/constants/payroll";

type PeriodRow = {
  id: string;
  label: string;
  year: number;
  month: number;
  status: "OPEN" | "CLOSED";
  startDate: string | Date;
  endDate: string | Date;
};

type LinkedRun = {
  id: string;
  runNumber: string;
  status: keyof typeof PAYROLL_RUN_STATUS_LABELS_FA;
};

type Props = {
  periods: PeriodRow[];
  canManage: boolean;
  runsByPeriodId?: Record<string, LinkedRun>;
};

/** Approximate Jalali year from Gregorian date (good enough for form default). */
function approxJalaliYear(d = new Date()) {
  const gy = d.getFullYear();
  const gm = d.getMonth() + 1;
  const gd = d.getDate();
  if (gm < 3 || (gm === 3 && gd < 21)) return gy - 622;
  return gy - 621;
}

function approxJalaliMonth(d = new Date()) {
  // Rough mapping for default only — user should set explicitly.
  const gy = d.getFullYear();
  const start = new Date(gy, 2, 21);
  if (d < start) {
    const prev = new Date(gy - 1, 2, 21);
    const days = Math.floor((d.getTime() - prev.getTime()) / 86400000);
    return Math.min(12, Math.floor(days / 30) + 1);
  }
  const days = Math.floor((d.getTime() - start.getTime()) / 86400000);
  return Math.min(12, Math.floor(days / 30) + 1);
}

export function PeriodPanel({
  periods,
  canManage,
  runsByPeriodId = {},
}: Props) {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [year, setYear] = useState(String(approxJalaliYear()));
  const [month, setMonth] = useState(String(approxJalaliMonth()));
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    setLoading(true);
    setError(undefined);
    const result = await createPeriodAction({
      label,
      year: Number(year),
      month: Number(month),
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      notes: notes || null,
    });
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
    }
  }

  async function toggleStatus(id: string, status: "OPEN" | "CLOSED") {
    setError(undefined);
    const result =
      status === "OPEN"
        ? await closePeriodAction(id)
        : await reopenPeriodAction(id);
    if (!result.ok) setError(result.message);
    else router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {canManage ? (
        <form
          onSubmit={onCreate}
          className="grid max-w-2xl gap-3 border border-ink/15 p-4 md:grid-cols-2"
        >
          <p className="md:col-span-2 text-sm font-bold">دوره حقوق جدید</p>
          <p className="md:col-span-2 text-xs text-ink-soft">
            سال و ماه کلید کسب‌وکار شمسی هستند. تاریخ شروع/پایان (UTC) معیار
            واجد شرایط بودن کارمند و جبران خدمات است.
          </p>
          <FormField id="periodLabel" label="برچسب">
            <Input
              id="periodLabel"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="مثلاً تیر ۱۴۰۴"
              required
            />
          </FormField>
          <FormField id="periodYear" label="سال شمسی">
            <Input
              id="periodYear"
              type="number"
              min={1300}
              max={1500}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
            />
          </FormField>
          <FormField id="periodMonth" label="ماه شمسی (۱–۱۲)">
            <Input
              id="periodMonth"
              type="number"
              min={1}
              max={12}
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              required
            />
          </FormField>
          <FormField id="periodStart" label="شروع (بازه واقعی)">
            <Input
              id="periodStart"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </FormField>
          <FormField id="periodEnd" label="پایان (بازه واقعی)">
            <Input
              id="periodEnd"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </FormField>
          <FormField id="periodNotes" label="یادداشت" className="md:col-span-2">
            <Input
              id="periodNotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>
          <div className="md:col-span-2">
            <Button type="submit" loading={loading}>
              ایجاد دوره
            </Button>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto border border-ink/15">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-ink/15 bg-paper-dim text-start">
            <tr>
              <th className="px-3 py-2 text-start font-medium">برچسب</th>
              <th className="px-3 py-2 text-start font-medium">سال/ماه شمسی</th>
              <th className="px-3 py-2 text-start font-medium">وضعیت</th>
              <th className="px-3 py-2 text-start font-medium">بازه</th>
              <th className="px-3 py-2 text-start font-medium">اجرای حقوق</th>
              {canManage ? (
                <th className="px-3 py-2 text-start font-medium">عملیات</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {periods.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-ink-soft">
                  دوره‌ای ثبت نشده است.
                </td>
              </tr>
            ) : (
              periods.map((p) => {
                const linked = runsByPeriodId[p.id];
                return (
                  <tr key={p.id} className="border-b border-ink/10">
                    <td className="px-3 py-2">{p.label}</td>
                    <td className="px-3 py-2 font-mono" data-latin-nums="true">
                      {p.year}/{String(p.month).padStart(2, "0")}
                    </td>
                    <td className="px-3 py-2">
                      {PAYROLL_PERIOD_STATUS_LABELS_FA[p.status]}
                    </td>
                    <td
                      className="px-3 py-2 font-mono text-xs"
                      data-latin-nums="true"
                    >
                      {new Date(p.startDate).toLocaleDateString("fa-IR")} —{" "}
                      {new Date(p.endDate).toLocaleDateString("fa-IR")}
                    </td>
                    <td className="px-3 py-2">
                      {linked ? (
                        <Link
                          href={`/admin/payroll/runs/${linked.id}`}
                          className="font-mono text-blueprint hover:underline"
                          data-latin-nums="true"
                        >
                          {linked.runNumber} (
                          {PAYROLL_RUN_STATUS_LABELS_FA[linked.status]})
                        </Link>
                      ) : (
                        <span className="text-ink-soft">—</span>
                      )}
                    </td>
                    {canManage ? (
                      <td className="px-3 py-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleStatus(p.id, p.status)}
                        >
                          {p.status === "OPEN" ? "بستن" : "بازگشایی"}
                        </Button>
                      </td>
                    ) : null}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
