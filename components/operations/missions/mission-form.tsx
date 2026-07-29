"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { FieldMissionStatus, MissionAgency } from "@prisma/client";

import {
  createMissionAction,
  updateMissionAction,
} from "@/lib/actions/missions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DateTimePickerInput } from "@/components/ui/datetime-picker";
import { FormField } from "@/components/ui/form-field";
import { MISSION_AGENCY_LABELS_FA } from "@/lib/constants/operations";
import {
  isoToLocalDateTime,
  localDateTimeToIso,
} from "@/lib/utils/date-input";

type Option = { id: string; name: string };

type Props = {
  mode: "create" | "edit";
  missionId?: string;
  companies: Option[];
  readOnly?: boolean;
  initial?: {
    agency: MissionAgency;
    status: FieldMissionStatus;
    companyId: string | null;
    companyLabel: string | null;
    scheduledAt: string | null;
    departedAt: string | null;
    returnedAt: string | null;
    notes: string | null;
  };
};

function toLocalInput(iso: string | null | undefined) {
  return isoToLocalDateTime(iso);
}

function fromLocalInput(value: string): string | null {
  return localDateTimeToIso(value);
}

export function MissionForm({
  mode,
  missionId,
  companies,
  readOnly,
  initial,
}: Props) {
  const router = useRouter();
  const [agency, setAgency] = useState<MissionAgency>(
    initial?.agency ?? "OTHER",
  );
  const [companyId, setCompanyId] = useState(initial?.companyId ?? "");
  const [companyLabel, setCompanyLabel] = useState(initial?.companyLabel ?? "");
  const [scheduledAt, setScheduledAt] = useState(
    toLocalInput(initial?.scheduledAt),
  );
  const [departedAt, setDepartedAt] = useState(
    toLocalInput(initial?.departedAt),
  );
  const [returnedAt, setReturnedAt] = useState(
    toLocalInput(initial?.returnedAt),
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (readOnly) return;
    setLoading(true);
    setError(undefined);
    const payload = {
      agency,
      companyId: companyId || null,
      companyLabel: companyLabel || null,
      scheduledAt: fromLocalInput(scheduledAt),
      departedAt: fromLocalInput(departedAt),
      returnedAt: fromLocalInput(returnedAt),
      notes: notes || null,
      ...(mode === "create" ? { status: "DRAFT" as const } : {}),
    };
    try {
      if (mode === "create") {
        const result = await createMissionAction(payload);
        if (result && "ok" in result && !result.ok) {
          setError(result.message);
        }
        return;
      }
      if (!missionId) return;
      const result = await updateMissionAction(missionId, payload);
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
    <form onSubmit={onSubmit} className="flex flex-col gap-4 border border-ink/20 p-4">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <FormField id="agency" label="ارگان هدف">
        <select
          id="agency"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={agency}
          disabled={readOnly}
          onChange={(e) => setAgency(e.target.value as MissionAgency)}
          required
        >
          {(Object.keys(MISSION_AGENCY_LABELS_FA) as MissionAgency[]).map((a) => (
            <option key={a} value={a}>
              {MISSION_AGENCY_LABELS_FA[a]}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="companyId" label="شرکت (اختیاری)">
        <select
          id="companyId"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={companyId}
          disabled={readOnly}
          onChange={(e) => setCompanyId(e.target.value)}
        >
          <option value="">—</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="companyLabel" label="برچسب شرکت (آزاد)">
        <input
          id="companyLabel"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={companyLabel}
          disabled={readOnly}
          onChange={(e) => setCompanyLabel(e.target.value)}
        />
      </FormField>

      <FormField id="scheduledAt" label="زمان‌بندی">
        <DateTimePickerInput
          id="scheduledAt"
          value={scheduledAt}
          disabled={readOnly}
          onChange={setScheduledAt}
        />
      </FormField>

      {mode === "edit" ? (
        <>
          <FormField id="departedAt" label="ساعت خروج">
            <DateTimePickerInput
              id="departedAt"
              value={departedAt}
              disabled={readOnly}
              onChange={setDepartedAt}
            />
          </FormField>
          <FormField id="returnedAt" label="ساعت بازگشت">
            <DateTimePickerInput
              id="returnedAt"
              value={returnedAt}
              disabled={readOnly}
              onChange={setReturnedAt}
            />
          </FormField>
        </>
      ) : null}

      <FormField id="notes" label="توضیحات">
        <textarea
          id="notes"
          className="min-h-24 w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={notes}
          disabled={readOnly}
          onChange={(e) => setNotes(e.target.value)}
        />
      </FormField>

      {!readOnly ? (
        <Button type="submit" disabled={loading}>
          {mode === "create" ? "ثبت مأموریت" : "ذخیره تغییرات"}
        </Button>
      ) : null}
    </form>
  );
}
