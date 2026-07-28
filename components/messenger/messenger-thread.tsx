"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { MessengerComposer } from "@/components/messenger/messenger-composer";
import { MessengerPresenceBadge } from "@/components/messenger/messenger-presence-badge";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  CHAT_POST_POLICY_LABELS_FA,
  CHAT_ROOM_KIND_LABELS_FA,
} from "@/lib/constants/messenger";
import { cn } from "@/lib/utils/cn";

const POLL_MS = 8_000;

export type ThreadMessage = {
  id: string;
  roomId: string;
  authorId: string;
  body: string;
  createdAt: string;
  author: {
    id: string;
    name: string | null;
    mobile: string;
    hasAvatar: boolean;
  };
};

type ThreadRoom = {
  id: string;
  kind: "DEPARTMENT" | "GROUP" | "CHANNEL";
  nameFa: string;
  postPolicy: "ALL_MEMBERS" | "ADMINS_ONLY";
  canPost: boolean;
};

type Participant = {
  userId: string;
  role: "MEMBER" | "ADMIN";
  user: {
    id: string;
    name: string | null;
    mobile: string;
    hasAvatar?: boolean;
  };
};

type PresenceRow = {
  userId: string;
  status: "ONLINE" | "OFFLINE";
  lastSeenAt: string;
};

type Props = {
  room: ThreadRoom;
  actorId: string;
  initialMessages: ThreadMessage[];
  initialHasMore: boolean;
  participants: Participant[];
};

function formatWhen(value: string) {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function authorLabel(message: ThreadMessage) {
  return message.author.name ?? message.author.mobile;
}

export function MessengerThread({
  room,
  actorId,
  initialMessages,
  initialHasMore,
  participants,
}: Props) {
  const [messages, setMessages] = useState(initialMessages);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [presence, setPresence] = useState<PresenceRow[]>([]);
  const lastMarkedIdRef = useRef<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const markReadUpTo = useCallback(
    async (messageId: string | null) => {
      if (!messageId || lastMarkedIdRef.current === messageId) return;
      lastMarkedIdRef.current = messageId;
      try {
        await fetch(`/api/messenger/rooms/${room.id}/read`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ upToMessageId: messageId }),
          cache: "no-store",
        });
      } catch {
        /* fail-open */
      }
    },
    [room.id],
  );

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/messenger/rooms/${room.id}/messages?take=50`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        messages: ThreadMessage[];
        hasMore: boolean;
      };
      setMessages(data.messages);
      setHasMore(data.hasMore);
      const latest = data.messages.at(-1);
      if (latest) {
        void markReadUpTo(latest.id);
      }
    } catch {
      /* fail-open */
    }
  }, [markReadUpTo, room.id]);

  const fetchPresence = useCallback(async () => {
    const userIds = participants.map((p) => p.userId).join(",");
    if (!userIds) return;
    try {
      const res = await fetch(
        `/api/messenger/presence?userIds=${encodeURIComponent(userIds)}`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const data = (await res.json()) as { presence: PresenceRow[] };
      setPresence(data.presence);
    } catch {
      /* fail-open */
    }
  }, [participants]);

  useEffect(() => {
    const latest = initialMessages.at(-1);
    if (latest) {
      void markReadUpTo(latest.id);
    }
  }, [initialMessages, markReadUpTo]);

  useEffect(() => {
    const userIds = participants.map((p) => p.userId).join(",");
    if (!userIds) return;

    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(
          `/api/messenger/presence?userIds=${encodeURIComponent(userIds)}`,
          { cache: "no-store" },
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { presence: PresenceRow[] };
        if (!cancelled) {
          setPresence(data.presence);
        }
      } catch {
        /* fail-open */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [participants]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;

    const startPolling = () => {
      void fetchMessages();
      void fetchPresence();
      timer = setInterval(() => {
        void fetchMessages();
        void fetchPresence();
      }, POLL_MS);
    };

    const stopPolling = () => {
      if (timer) {
        clearInterval(timer);
        timer = undefined;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        startPolling();
      } else {
        stopPolling();
      }
    };

    if (document.visibilityState === "visible") {
      startPolling();
    }

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fetchMessages, fetchPresence]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadOlder() {
    if (!hasMore || loadingOlder || messages.length === 0) return;
    setLoadingOlder(true);
    try {
      const before = messages[0]?.id;
      const res = await fetch(
        `/api/messenger/rooms/${room.id}/messages?take=50&before=${before}`,
        { cache: "no-store" },
      );
      if (!res.ok) {
        setLoadingOlder(false);
        return;
      }
      const data = (await res.json()) as {
        messages: ThreadMessage[];
        hasMore: boolean;
      };
      setMessages((current) => [...data.messages, ...current]);
      setHasMore(data.hasMore);
    } catch {
      /* fail-open */
    }
    setLoadingOlder(false);
  }

  const presenceByUser = new Map(presence.map((row) => [row.userId, row]));

  return (
    <div className="flex min-h-[60vh] flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border border-ink/20 p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold">{room.nameFa}</h2>
            <Badge>{CHAT_ROOM_KIND_LABELS_FA[room.kind]}</Badge>
            <Badge>{CHAT_POST_POLICY_LABELS_FA[room.postPolicy]}</Badge>
          </div>
          <Link
            href="/messenger"
            className="mt-2 inline-block text-sm text-ink-soft underline-offset-2 hover:underline"
          >
            بازگشت به صندوق ورودی
          </Link>
        </div>
      </div>

      <section className="border border-ink/20 p-3">
        <p className="font-mono text-[10px] tracking-wider text-line">
          MEMBERS
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          {participants.map((participant) => {
            const row = presenceByUser.get(participant.userId);
            return (
              <div
                key={participant.userId}
                className="flex items-center gap-2 border border-ink/10 px-2 py-1 text-xs"
              >
                <UserAvatar
                  userId={participant.user.id}
                  name={participant.user.name}
                  mobile={participant.user.mobile}
                  hasAvatar={participant.user.hasAvatar ?? false}
                  size="sm"
                />
                <span>{participant.user.name ?? participant.user.mobile}</span>
                <MessengerPresenceBadge
                  status={row?.status ?? "OFFLINE"}
                  lastSeenAt={row?.lastSeenAt ?? new Date().toISOString()}
                />
              </div>
            );
          })}
        </div>
      </section>

      <section className="flex min-h-0 flex-1 flex-col border border-ink/20">
        {hasMore ? (
          <div className="border-b border-ink/10 p-2 text-center">
            <button
              type="button"
              onClick={() => void loadOlder()}
              disabled={loadingOlder}
              className="text-sm text-ink-soft underline-offset-2 hover:underline disabled:opacity-50"
            >
              {loadingOlder ? "در حال بارگذاری…" : "پیام‌های قدیمی‌تر"}
            </button>
          </div>
        ) : null}

        <div className="flex max-h-[50vh] flex-col gap-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <p className="text-center text-sm text-ink-soft">
              هنوز پیامی در این گفتگو نیست.
            </p>
          ) : (
            messages.map((message) => {
              const own = message.authorId === actorId;
              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex max-w-[85%] gap-2",
                    own ? "ms-auto flex-row-reverse" : "me-auto",
                  )}
                >
                  <UserAvatar
                    userId={message.author.id}
                    name={message.author.name}
                    mobile={message.author.mobile}
                    hasAvatar={message.author.hasAvatar}
                    size="sm"
                    className="mt-0.5"
                  />
                  <div
                    className={cn(
                      "border px-3 py-2 text-sm",
                      own
                        ? "border-blueprint/30 bg-paper-dim"
                        : "border-ink/15 bg-paper",
                    )}
                  >
                    <p className="mb-1 text-xs font-medium text-ink-soft">
                      {own ? "شما" : authorLabel(message)}
                      <span
                        className="ms-2 font-mono text-[10px]"
                        data-latin-nums="true"
                      >
                        {formatWhen(message.createdAt)}
                      </span>
                    </p>
                    <p className="whitespace-pre-wrap break-words">
                      {message.body}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </section>

      {room.canPost ? (
        <MessengerComposer roomId={room.id} onSent={() => void fetchMessages()} />
      ) : (
        <Alert tone="info">
          فقط مدیران این اتاق می‌توانند پیام ارسال کنند.
        </Alert>
      )}
    </div>
  );
}
