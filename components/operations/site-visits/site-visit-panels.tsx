"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SiteVisitEventType, SiteVisitStatus } from "@prisma/client";

import {
  addSiteVisitParticipantAction,
  deleteSiteVisitFileAction,
  removeSiteVisitParticipantAction,
  transitionSiteVisitStatusAction,
  uploadSiteVisitFileAction,
  upsertSiteVisitReportAction,
} from "@/lib/actions/site-visits";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  SITE_VISIT_EVENT_LABELS_FA,
  SITE_VISIT_STATUS_LABELS_FA,
} from "@/lib/constants/operations";
import { nextSiteVisitStatuses } from "@/lib/services/operations/transitions";

type UserOpt = { id: string; name: string | null; mobile: string };

type Participant = {
  id: string;
  user: UserOpt;
};

type FileItem = {
  id: string;
  fileName: string;
};

type EventItem = {
  id: string;
  type: SiteVisitEventType;
  createdAt: Date | string;
  actor: UserOpt | null;
};

type Props = {
  siteVisitId: string;
  status: SiteVisitStatus;
  terminal: boolean;
  participants: Participant[];
  reportNotes: string | null;
  files: FileItem[];
  events: EventItem[];
  candidateUsers: UserOpt[];
};

export function SiteVisitPanels({
  siteVisitId,
  status,
  terminal,
  participants,
  reportNotes,
  files,
  events,
  candidateUsers,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [notes, setNotes] = useState(reportNotes ?? "");

  const next = nextSiteVisitStatuses(status);

  async function run(fn: () => Promise<{ ok: boolean; message?: string }>) {
    setLoading(true);
    setError(undefined);
    try {
      const result = await fn();
      if (!result.ok) {
        setError(result.message ?? "خطا");
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <section className="border border-ink/20 p-4">
        <h2 className="mb-3 font-mono text-[10px] text-ink-soft">{"// STATUS"}</h2>
        <p className="mb-3 text-sm">
          وضعیت فعلی: <strong>{SITE_VISIT_STATUS_LABELS_FA[status]}</strong>
        </p>
        {!terminal && next.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {next.map((s) => (
              <Button
                key={s}
                type="button"
                disabled={loading}
                onClick={() =>
                  void run(() => transitionSiteVisitStatusAction(siteVisitId, s))
                }
              >
                {SITE_VISIT_STATUS_LABELS_FA[s]}
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-ink-soft">وضعیت نهایی.</p>
        )}
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="mb-3 font-mono text-[10px] text-ink-soft">
          {"// PARTICIPANTS"}
        </h2>
        <ul className="mb-3 flex flex-col border border-ink/15">
          {participants.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-2 border-b border-ink/10 px-3 py-2 text-sm last:border-b-0"
            >
              <span>{p.user.name ?? p.user.mobile}</span>
              {!terminal ? (
                <button
                  type="button"
                  className="text-xs text-signal"
                  disabled={loading}
                  onClick={() =>
                    void run(() =>
                      removeSiteVisitParticipantAction(siteVisitId, p.user.id),
                    )
                  }
                >
                  حذف
                </button>
              ) : null}
            </li>
          ))}
          {participants.length === 0 ? (
            <li className="px-3 py-2 text-sm text-ink-soft">هنوز کسی نیست.</li>
          ) : null}
        </ul>
        {!terminal ? (
          <div className="flex flex-wrap gap-2">
            <select
              className="h-9 flex-1 border border-ink/25 bg-paper px-2 text-sm"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            >
              <option value="">انتخاب کاربر</option>
              {candidateUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name ?? u.mobile}
                </option>
              ))}
            </select>
            <Button
              type="button"
              disabled={loading || !userId}
              onClick={() =>
                void run(async () => {
                  const r = await addSiteVisitParticipantAction(siteVisitId, {
                    userId,
                  });
                  if (r.ok) setUserId("");
                  return r;
                })
              }
            >
              افزودن
            </Button>
          </div>
        ) : null}
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="mb-3 font-mono text-[10px] text-ink-soft">{"// REPORT"}</h2>
        <textarea
          className="min-h-28 w-full border border-ink/25 bg-paper p-3 text-sm"
          value={notes}
          disabled={terminal || loading}
          onChange={(e) => setNotes(e.target.value)}
        />
        {!terminal ? (
          <Button
            type="button"
            className="mt-2"
            disabled={loading || !notes.trim()}
            onClick={() =>
              void run(() => upsertSiteVisitReportAction(siteVisitId, notes))
            }
          >
            ذخیره گزارش
          </Button>
        ) : null}
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="mb-3 font-mono text-[10px] text-ink-soft">{"// FILES"}</h2>
        <ul className="mb-3 flex flex-col border border-ink/15">
          {files.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between gap-2 border-b border-ink/10 px-3 py-2 text-sm last:border-b-0"
            >
              <a
                href={`/api/admin/site-visits/files/${f.id}`}
                className="underline-offset-2 hover:underline"
              >
                {f.fileName}
              </a>
              {!terminal ? (
                <button
                  type="button"
                  className="text-xs text-signal"
                  disabled={loading}
                  onClick={() =>
                    void run(() =>
                      deleteSiteVisitFileAction(siteVisitId, f.id),
                    )
                  }
                >
                  حذف
                </button>
              ) : null}
            </li>
          ))}
          {files.length === 0 ? (
            <li className="px-3 py-2 text-sm text-ink-soft">فایلی نیست.</li>
          ) : null}
        </ul>
        {!terminal ? (
          <input
            type="file"
            className="block w-full text-sm"
            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
            disabled={loading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const form = new FormData();
              form.set("file", file);
              void run(() => uploadSiteVisitFileAction(siteVisitId, form));
              e.target.value = "";
            }}
          />
        ) : null}
        <p className="mt-1 text-[10px] text-ink-soft">
          ابتدا گزارش را ذخیره کنید، سپس فایل بارگذاری کنید.
        </p>
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="mb-3 font-mono text-[10px] text-ink-soft">{"// TIMELINE"}</h2>
        <ol className="flex flex-col border border-ink/15">
          {events.map((event, index) => (
            <li
              key={event.id}
              className="border-b border-ink/10 px-3 py-2 text-sm last:border-b-0"
            >
              <div className="flex justify-between gap-2">
                <span>
                  <span
                    className="me-2 font-mono text-[10px] text-ink-soft"
                    data-latin-nums="true"
                  >
                    E-{String(index + 1).padStart(2, "0")}
                  </span>
                  {SITE_VISIT_EVENT_LABELS_FA[event.type]}
                </span>
                <time
                  className="font-mono text-[10px] text-ink-soft"
                  data-latin-nums="true"
                >
                  {new Intl.DateTimeFormat("fa-IR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(new Date(event.createdAt))}
                </time>
              </div>
              <p className="text-xs text-ink-soft">
                {event.actor?.name ?? event.actor?.mobile ?? "—"}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
