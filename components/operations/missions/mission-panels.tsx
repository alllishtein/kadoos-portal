"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  FieldMissionStatus,
  MissionEventType,
  MissionParticipantRole,
} from "@prisma/client";

import {
  addMissionCommentAction,
  addMissionParticipantAction,
  removeMissionParticipantAction,
  transitionMissionStatusAction,
  updateMissionCommentAction,
} from "@/lib/actions/missions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_EVENT_LABELS_FA,
  MISSION_PARTICIPANT_ROLE_LABELS_FA,
} from "@/lib/constants/operations";
import { nextMissionStatuses } from "@/lib/services/operations/transitions";

type UserOpt = { id: string; name: string | null; mobile: string };

type Participant = {
  id: string;
  role: MissionParticipantRole;
  user: UserOpt & { role?: string };
};

type Comment = {
  id: string;
  body: string;
  createdAt: Date | string;
  author: UserOpt;
};

type EventItem = {
  id: string;
  type: MissionEventType;
  meta: unknown;
  createdAt: Date | string;
  actor: UserOpt | null;
};

type Props = {
  missionId: string;
  status: FieldMissionStatus;
  terminal: boolean;
  participants: Participant[];
  comments: Comment[];
  events: EventItem[];
  staffUsers: UserOpt[];
};

export function MissionPanels({
  missionId,
  status,
  terminal,
  participants,
  comments,
  events,
  staffUsers,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<MissionParticipantRole>("COMPANION");
  const [commentBody, setCommentBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");

  const next = nextMissionStatuses(status);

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
          وضعیت فعلی:{" "}
          <strong>{FIELD_MISSION_STATUS_LABELS_FA[status]}</strong>
        </p>
        {!terminal && next.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {next.map((s) => (
              <Button
                key={s}
                type="button"
                disabled={loading}
                onClick={() =>
                  void run(() => transitionMissionStatusAction(missionId, s))
                }
              >
                {FIELD_MISSION_STATUS_LABELS_FA[s]}
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-ink-soft">وضعیت نهایی — بدون تغییر بیشتر.</p>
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
              <span>
                {p.user.name ?? p.user.mobile}{" "}
                <span className="text-xs text-ink-soft">
                  ({MISSION_PARTICIPANT_ROLE_LABELS_FA[p.role]})
                </span>
              </span>
              {!terminal ? (
                <button
                  type="button"
                  className="text-xs text-signal"
                  disabled={loading}
                  onClick={() =>
                    void run(() =>
                      removeMissionParticipantAction(missionId, p.user.id),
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
              {staffUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name ?? u.mobile}
                </option>
              ))}
            </select>
            <select
              className="h-9 border border-ink/25 bg-paper px-2 text-sm"
              value={role}
              onChange={(e) =>
                setRole(e.target.value as MissionParticipantRole)
              }
            >
              <option value="LEAD">سرپرست</option>
              <option value="COMPANION">همراه</option>
            </select>
            <Button
              type="button"
              disabled={loading || !userId}
              onClick={() =>
                void run(async () => {
                  const r = await addMissionParticipantAction(missionId, {
                    userId,
                    role,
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
        <h2 className="mb-3 font-mono text-[10px] text-ink-soft">{"// COMMENTS"}</h2>
        <ul className="mb-3 flex flex-col gap-2">
          {comments.map((c) => (
            <li key={c.id} className="border border-ink/15 p-3 text-sm">
              {editingId === c.id ? (
                <div className="flex flex-col gap-2">
                  <textarea
                    className="min-h-20 border border-ink/25 bg-paper p-2"
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        void run(async () => {
                          const r = await updateMissionCommentAction(
                            missionId,
                            c.id,
                            editBody,
                          );
                          if (r.ok) setEditingId(null);
                          return r;
                        })
                      }
                    >
                      ذخیره
                    </Button>
                    <button
                      type="button"
                      className="text-xs"
                      onClick={() => setEditingId(null)}
                    >
                      انصراف
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p>{c.body}</p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {c.author.name ?? c.author.mobile}
                  </p>
                  {!terminal ? (
                    <button
                      type="button"
                      className="mt-1 text-xs underline"
                      onClick={() => {
                        setEditingId(c.id);
                        setEditBody(c.body);
                      }}
                    >
                      ویرایش
                    </button>
                  ) : null}
                </>
              )}
            </li>
          ))}
        </ul>
        {!terminal ? (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void run(async () => {
                const r = await addMissionCommentAction(missionId, commentBody);
                if (r.ok) setCommentBody("");
                return r;
              });
            }}
          >
            <textarea
              className="min-h-20 border border-ink/25 bg-paper p-2 text-sm"
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              required
            />
            <Button type="submit" disabled={loading}>
              ثبت نظر
            </Button>
          </form>
        ) : null}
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
                  {MISSION_EVENT_LABELS_FA[event.type]}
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
