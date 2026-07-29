"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  cancelInterviewAction,
  scheduleInterviewAction,
} from "@/lib/actions/recruitment-review";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DateTimePickerInput } from "@/components/ui/datetime-picker";
import { localDateTimeToIso } from "@/lib/utils/date-input";

type Interview = {
  id: string;
  scheduledAt: Date | string;
  location: string | null;
  notes: string | null;
  cancelledAt: Date | string | null;
};

type Props = {
  submissionId: string;
  interviews: Interview[];
  readOnly: boolean;
};

export function InterviewPanel({ submissionId, interviews, readOnly }: Props) {
  const router = useRouter();
  const [scheduledAt, setScheduledAt] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSchedule(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    try {
      const iso = localDateTimeToIso(scheduledAt);
      if (!iso) {
        setError("زمان مصاحبه نامعتبر است.");
        return;
      }
      const result = await scheduleInterviewAction(submissionId, {
        scheduledAt: iso,
        location: location || null,
        notes: notes || null,
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setScheduledAt("");
      setLocation("");
      setNotes("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function onCancel(interviewId: string) {
    setLoading(true);
    setError(undefined);
    try {
      const result = await cancelInterviewAction(submissionId, interviewId);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <ul className="flex flex-col gap-2">
        {interviews.length === 0 ? (
          <li className="text-sm text-ink-soft">مصاحبه‌ای زمان‌بندی نشده.</li>
        ) : (
          interviews.map((item) => (
            <li
              key={item.id}
              className={`border border-ink/10 p-3 text-sm ${item.cancelledAt ? "opacity-50" : ""}`}
            >
              <p className="font-mono text-xs" data-latin-nums="true">
                {new Intl.DateTimeFormat("fa-IR", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(item.scheduledAt))}
              </p>
              {item.location ? <p className="mt-1">{item.location}</p> : null}
              {item.notes ? (
                <p className="mt-1 text-ink-soft">{item.notes}</p>
              ) : null}
              {item.cancelledAt ? (
                <p className="mt-1 text-xs text-signal">لغو شده</p>
              ) : !readOnly ? (
                <button
                  type="button"
                  className="mt-2 text-xs text-signal underline"
                  onClick={() => void onCancel(item.id)}
                >
                  لغو مصاحبه
                </button>
              ) : null}
            </li>
          ))
        )}
      </ul>
      {!readOnly ? (
        <form onSubmit={onSchedule} className="flex flex-col gap-2 border-t border-ink/10 pt-3">
          <label className="text-xs text-ink-soft">
            زمان مصاحبه
            <div className="mt-1">
              <DateTimePickerInput
                required
                value={scheduledAt}
                onChange={setScheduledAt}
              />
            </div>
          </label>
          <input
            className="h-10 border border-ink/25 bg-paper px-2 text-sm"
            placeholder="محل / لینک"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <textarea
            className="border border-ink/25 bg-paper px-2 py-1 text-sm"
            rows={2}
            placeholder="یادداشت مصاحبه"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Button type="submit" loading={loading} className="self-start">
            زمان‌بندی
          </Button>
        </form>
      ) : null}
    </div>
  );
}
