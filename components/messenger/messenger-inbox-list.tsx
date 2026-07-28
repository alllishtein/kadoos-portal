"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import { CHAT_ROOM_KIND_LABELS_FA } from "@/lib/constants/messenger";
import { cn } from "@/lib/utils/cn";

export type InboxRoomItem = {
  id: string;
  kind: "DEPARTMENT" | "GROUP" | "CHANNEL";
  nameFa: string;
  lastMessageAt: string | null;
  lastMessage: {
    id: string;
    body: string;
    authorId: string;
    authorName: string | null;
    authorHasAvatar: boolean;
    createdAt: string;
  } | null;
  unreadCount: number;
};

type Props = {
  initialRooms: InboxRoomItem[];
};

function formatWhen(value: string | null) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

function previewText(room: InboxRoomItem) {
  if (!room.lastMessage) return "هنوز پیامی ارسال نشده است.";
  const prefix = room.lastMessage.authorName
    ? `${room.lastMessage.authorName}: `
    : "";
  const body =
    room.lastMessage.body.length > 80
      ? `${room.lastMessage.body.slice(0, 80)}…`
      : room.lastMessage.body;
  return `${prefix}${body}`;
}

export function MessengerInboxList({ initialRooms }: Props) {
  const pathname = usePathname();
  const [rooms, setRooms] = useState(initialRooms);
  const [prevInitial, setPrevInitial] = useState(initialRooms);

  if (initialRooms !== prevInitial) {
    setPrevInitial(initialRooms);
    setRooms(initialRooms);
  }

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/messenger/inbox", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { rooms: InboxRoomItem[] };
      setRooms(data.rooms);
    } catch {
      /* fail-open */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/messenger/inbox", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { rooms: InboxRoomItem[] };
        if (!cancelled) {
          setRooms(data.rooms);
        }
      } catch {
        /* fail-open */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    const onFocus = () => {
      void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  if (rooms.length === 0) {
    return (
      <p className="border border-ink/20 px-4 py-8 text-center text-sm text-ink-soft">
        اتاق گفتگویی برای شما تعریف نشده است.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {rooms.map((room) => {
        const active = pathname === `/messenger/${room.id}`;
        return (
          <Link
            key={room.id}
            href={`/messenger/${room.id}`}
            className={cn(
              "flex items-start justify-between gap-3 border px-4 py-3 transition-colors",
              active
                ? "border-ink/30 bg-paper-dim"
                : "border-ink/15 hover:bg-paper-dim/60",
            )}
          >
            {room.lastMessage ? (
              <UserAvatar
                userId={room.lastMessage.authorId}
                name={room.lastMessage.authorName}
                hasAvatar={room.lastMessage.authorHasAvatar}
                size="sm"
                className="mt-0.5"
              />
            ) : (
              <span
                aria-hidden
                className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink/10 text-[10px] text-ink ring-1 ring-ink/15"
              >
                #
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-ink">{room.nameFa}</span>
                <Badge>{CHAT_ROOM_KIND_LABELS_FA[room.kind]}</Badge>
              </div>
              <p className="mt-1 truncate text-sm text-ink-soft">
                {previewText(room)}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span
                className="font-mono text-[10px] text-ink-soft"
                data-latin-nums="true"
              >
                {formatWhen(room.lastMessageAt)}
              </span>
              {room.unreadCount > 0 ? (
                <span
                  className="flex h-4 min-w-4 items-center justify-center bg-signal px-1 font-mono text-[10px] text-paper"
                  data-latin-nums="true"
                >
                  {room.unreadCount > 99 ? "99+" : room.unreadCount}
                </span>
              ) : null}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
