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
import { FormField } from "@/components/ui/form-field";
import { VISIT_DISCIPLINE_LABELS_FA } from "@/lib/constants/operations";

type Option = { id: string; name: string };

type Props = {
  mode: "create" | "edit";
  siteVisitId?: string;
  projects: Option[];
  readOnly?: boolean;
  initial?: {
    projectId: string;
    discipline: VisitDiscipline;
    scheduledAt: string | null;
    visitedAt: string | null;
    summary: string | null;
  };
};

function toLocalInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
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
  const [discipline, setDiscipline] = useState<VisitDiscipline>(
    initial?.discipline ?? "GENERAL",
  );
  const [scheduledAt, setScheduledAt] = useState(
    toLocalInput(initial?.scheduledAt),
  );
  const [visitedAt, setVisitedAt] = useState(toLocalInput(initial?.visitedAt));
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (readOnly) return;
    setLoading(true);
    setError(undefined);
    const payload = {
      projectId,
      discipline,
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

      <FormField id="discipline" label="رشته بازدید">
        <select
          id="discipline"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={discipline}
          disabled={readOnly}
          onChange={(e) => setDiscipline(e.target.value as VisitDiscipline)}
        >
          {(Object.keys(VISIT_DISCIPLINE_LABELS_FA) as VisitDiscipline[]).map(
            (d) => (
              <option key={d} value={d}>
                {VISIT_DISCIPLINE_LABELS_FA[d]}
              </option>
            ),
          )}
        </select>
      </FormField>

      <FormField id="scheduledAt" label="زمان‌بندی">
        <input
          id="scheduledAt"
          type="datetime-local"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={scheduledAt}
          disabled={readOnly}
          onChange={(e) => setScheduledAt(e.target.value)}
          data-latin-nums="true"
        />
      </FormField>

      {mode === "edit" ? (
        <FormField id="visitedAt" label="زمان بازدید">
          <input
            id="visitedAt"
            type="datetime-local"
            className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
            value={visitedAt}
            disabled={readOnly}
            onChange={(e) => setVisitedAt(e.target.value)}
            data-latin-nums="true"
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
