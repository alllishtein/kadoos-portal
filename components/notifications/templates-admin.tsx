"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type {
  NotificationChannel,
  NotificationEventKey,
  NotificationTemplate,
} from "@prisma/client";

import { patchTemplateAction } from "@/lib/actions/notifications";
import {
  NOTIFICATION_CHANNEL_LABELS_FA,
  NOTIFICATION_EVENT_LABELS_FA,
} from "@/lib/constants/notifications";

type Props = {
  templates: NotificationTemplate[];
};

export function TemplatesAdmin({ templates }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? "");
  const selected = templates.find((t) => t.id === selectedId) ?? templates[0];
  const [subject, setSubject] = useState(selected?.subject ?? "");
  const [titleTemplate, setTitleTemplate] = useState(
    selected?.titleTemplate ?? "",
  );
  const [bodyTemplate, setBodyTemplate] = useState(
    selected?.bodyTemplate ?? "",
  );
  const [isActive, setIsActive] = useState(selected?.isActive ?? true);
  const [message, setMessage] = useState<string | null>(null);

  function select(id: string) {
    const row = templates.find((t) => t.id === id);
    if (!row) return;
    setSelectedId(id);
    setSubject(row.subject ?? "");
    setTitleTemplate(row.titleTemplate ?? "");
    setBodyTemplate(row.bodyTemplate);
    setIsActive(row.isActive);
    setMessage(null);
  }

  if (!selected) {
    return (
      <p className="border border-ink/20 px-4 py-6 text-sm text-ink-soft">
        قالبی یافت نشد. seed را اجرا کنید.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <ul className="max-h-[28rem] overflow-y-auto border border-ink/20">
        {templates.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => select(t.id)}
              className={
                t.id === selected.id
                  ? "w-full border-b border-ink/10 bg-paper-dim px-3 py-2 text-start text-sm"
                  : "w-full border-b border-ink/10 px-3 py-2 text-start text-sm hover:bg-paper-dim/50"
              }
            >
              <span className="block text-ink">
                {NOTIFICATION_EVENT_LABELS_FA[t.eventKey as NotificationEventKey]}
              </span>
              <span className="font-mono text-[10px] text-line">
                {NOTIFICATION_CHANNEL_LABELS_FA[t.channel as NotificationChannel]}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <form
        className="flex flex-col gap-3 border border-ink/20 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setMessage(null);
          startTransition(async () => {
            const result = await patchTemplateAction(selected.id, {
              subject: subject || null,
              titleTemplate: titleTemplate || null,
              bodyTemplate,
              isActive,
            });
            if (!result.ok) {
              setMessage(result.message);
              return;
            }
            setMessage("ذخیره شد.");
            router.refresh();
          });
        }}
      >
        <p className="font-mono text-[10px] tracking-widest text-line">
          {"// TEMPLATE"}
        </p>
        <p className="text-sm font-medium text-ink">
          {NOTIFICATION_EVENT_LABELS_FA[selected.eventKey]} —{" "}
          {NOTIFICATION_CHANNEL_LABELS_FA[selected.channel]}
        </p>

        {(selected.channel === "EMAIL" || selected.channel === "IN_APP") && (
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-ink-soft">
              {selected.channel === "EMAIL" ? "موضوع (subject)" : "عنوان (titleTemplate)"}
            </span>
            {selected.channel === "EMAIL" ? (
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="border border-ink/20 bg-paper px-3 py-2"
              />
            ) : (
              <input
                value={titleTemplate}
                onChange={(e) => setTitleTemplate(e.target.value)}
                className="border border-ink/20 bg-paper px-3 py-2"
              />
            )}
          </label>
        )}

        {selected.channel === "EMAIL" ? (
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-ink-soft">عنوان اختیاری (titleTemplate)</span>
            <input
              value={titleTemplate}
              onChange={(e) => setTitleTemplate(e.target.value)}
              className="border border-ink/20 bg-paper px-3 py-2"
            />
          </label>
        ) : null}

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-ink-soft">متن (bodyTemplate)</span>
          <textarea
            value={bodyTemplate}
            onChange={(e) => setBodyTemplate(e.target.value)}
            rows={5}
            className="border border-ink/20 bg-paper px-3 py-2"
            required
          />
        </label>

        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-blueprint"
          />
          فعال
        </label>

        {message ? <p className="text-sm text-ink">{message}</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="self-start border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper disabled:opacity-50"
        >
          ذخیره قالب
        </button>
      </form>
    </div>
  );
}
