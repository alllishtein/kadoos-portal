"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { VisitDiscipline } from "@prisma/client";

import {
  createSiteVisitAction,
  updateSiteVisitAction,
} from "@/lib/actions/site-visits";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DateTimePickerInput } from "@/components/ui/datetime-picker";
import { FormField } from "@/components/ui/form-field";
import { VISIT_DISCIPLINE_LABELS_FA } from "@/lib/constants/operations";
import {
  CONCRETE_VISIT_DISCIPLINES,
  isAllVisitDisciplines,
} from "@/lib/services/operations/site-visits/disciplines";
import {
  isoToLocalDateTime,
  localDateTimeToIso,
} from "@/lib/utils/date-input";

type Option = { id: string; name: string };

type Props = {
  mode: "create" | "edit";
  siteVisitId?: string;
  projects: Option[];
  readOnly?: boolean;
  initial?: {
    projectId: string;
    discipline: VisitDiscipline;
    disciplines?: VisitDiscipline[];
    scheduledAt: string | null;
    visitedAt: string | null;
    summary: string | null;
  };
};

function toLocalInput(iso: string | null | undefined) {
  return isoToLocalDateTime(iso);
}

function fromLocalInput(value: string): string | null {
  return localDateTimeToIso(value);
}

export function SiteVisitForm({
  mode,
  siteVisitId,
  projects,
  readOnly,
  initial,
}: Props) {
  const router = useRouter();
  const [projectId, setProjectId] = useState(initial?.projectId ?? "");
  const [disciplines, setDisciplines] = useState<VisitDiscipline[]>(
    initial?.disciplines?.length
      ? initial.disciplines
      : initial?.discipline
        ? [initial.discipline]
        : [],
  );
  const [scheduledAt, setScheduledAt] = useState(
    toLocalInput(initial?.scheduledAt),
  );
  const [visitedAt, setVisitedAt] = useState(toLocalInput(initial?.visitedAt));
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const allSelected = isAllVisitDisciplines(disciplines);

  function toggleGeneral() {
    if (allSelected) {
      setDisciplines([]);
    } else {
      setDisciplines([...CONCRETE_VISIT_DISCIPLINES]);
    }
  }

  function toggleDiscipline(d: VisitDiscipline) {
    setDisciplines((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (readOnly) return;
    setLoading(true);
    setError(undefined);
    if (disciplines.length === 0) {
      setError("حداقل یک رشته بازدید را انتخاب کنید.");
      setLoading(false);
      return;
    }
    const payload = {
      projectId,
      disciplines: allSelected ? (["GENERAL"] as VisitDiscipline[]) : disciplines,
      scheduledAt: fromLocalInput(scheduledAt),
      visitedAt: fromLocalInput(visitedAt),
      summary: summary || null,
    };
    try {
      if (mode === "create") {
        const result = await createSiteVisitAction(payload);
        if (result && "ok" in result && !result.ok) {
          setError(result.message);
        }
        return;
      }
      if (!siteVisitId) return;
      const result = await updateSiteVisitAction(siteVisitId, payload);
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
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 border border-ink/20 p-4"
    >
      {error ? <Alert tone="error">{error}</Alert> : null}

      <FormField id="projectId" label="پروژه">
        <select
          id="projectId"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={projectId}
          disabled={readOnly || mode === "edit"}
          onChange={(e) => setProjectId(e.target.value)}
          required
        >
          <option value="">انتخاب پروژه</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="disciplines" label="رشته بازدید (چند مورد)">
        <div className="flex flex-col gap-2 border border-ink/20 p-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={allSelected}
              disabled={readOnly}
              onChange={toggleGeneral}
            />
            {VISIT_DISCIPLINE_LABELS_FA.GENERAL} (همه)
          </label>
          {CONCRETE_VISIT_DISCIPLINES.map((d) => (
            <label key={d} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={disciplines.includes(d)}
                disabled={readOnly}
                onChange={() => toggleDiscipline(d)}
              />
              {VISIT_DISCIPLINE_LABELS_FA[d]}
            </label>
          ))}
        </div>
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
        <FormField id="visitedAt" label="زمان بازدید">
          <DateTimePickerInput
            id="visitedAt"
            value={visitedAt}
            disabled={readOnly}
            onChange={setVisitedAt}
          />
        </FormField>
      ) : null}

      <FormField id="summary" label="خلاصه">
        <textarea
          id="summary"
          className="min-h-24 w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={summary}
          disabled={readOnly}
          onChange={(e) => setSummary(e.target.value)}
        />
      </FormField>

      {!readOnly ? (
        <Button type="submit" disabled={loading}>
          {mode === "create" ? "ثبت بازدید" : "ذخیره تغییرات"}
        </Button>
      ) : null}
    </form>
  );
}
