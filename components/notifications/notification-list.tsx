"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/actions/notifications";
import { NOTIFICATION_CATEGORY_LABELS_FA } from "@/lib/constants/notifications";
import type { NotificationCategory, NotificationEventKey } from "@prisma/client";
import { cn } from "@/lib/utils/cn";

export type InboxItem = {
  id: string;
  category: NotificationCategory;
  eventKey: NotificationEventKey;
  title: string;
  body: string;
  href: string | null;
  readAt: Date | string | null;
  createdAt: Date | string;
};

type Props = {
  items: InboxItem[];
};

function formatWhen(value: Date | string) {
  const d = typeof value === "string" ? new Date(value) : value;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(d);
  } catch {
    return d.toISOString();
  }
}

export function NotificationList({ items }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (items.length === 0) {
    return (
      <p className="border border-ink/20 px-4 py-8 text-center text-sm text-ink-soft">
        اعلانی وجود ندارد.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-end">
        <button
          type="button"
          disabled={pending}
          className="border border-ink/25 px-3 py-1.5 text-sm hover:bg-paper-dim disabled:opacity-50"
          onClick={() => {
            startTransition(async () => {
              await markAllNotificationsReadAction();
              router.refresh();
            });
          }}
        >
          همه را خواندم
        </button>
      </div>
      <ul className="divide-y divide-ink/10 border border-ink/20">
        {items.map((item) => {
          const unread = !item.readAt;
          const inner = (
            <>
              <p className="font-mono text-[10px] tracking-widest text-line">
                {"// "}
                {NOTIFICATION_CATEGORY_LABELS_FA[item.category]}
              </p>
              <p
                className={cn(
                  "text-sm text-ink",
                  unread ? "font-semibold" : "font-normal",
                )}
              >
                {item.title}
              </p>
              <p className="mt-1 text-sm text-ink-soft line-clamp-2">
                {item.body}
              </p>
              <p
                className="mt-2 font-mono text-[10px] text-ink-soft"
                data-latin-nums="true"
              >
                {formatWhen(item.createdAt)}
              </p>
            </>
          );

          return (
            <li
              key={item.id}
              className={cn(
                "px-4 py-3 transition-colors",
                unread ? "bg-paper-dim/40" : "bg-paper",
              )}
            >
              {item.href ? (
                <Link
                  href={item.href}
                  className="block"
                  onClick={() => {
                    if (unread) {
                      void markNotificationReadAction(item.id);
                    }
                  }}
                >
                  {inner}
                </Link>
              ) : (
                <button
                  type="button"
                  className="block w-full text-start"
                  disabled={pending}
                  onClick={() => {
                    startTransition(async () => {
                      if (unread) await markNotificationReadAction(item.id);
                      router.refresh();
                    });
                  }}
                >
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
