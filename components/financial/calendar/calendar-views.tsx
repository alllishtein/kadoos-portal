"use client";

import Link from "next/link";
import { useState } from "react";

import {
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";

export type CheckCalendarEventView = {
  kind: "CHECK";
  id: string;
  title: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  checkDueDate: string;
  href: string;
  status: "PENDING" | "OVERDUE";
  transactionNumber: string;
  companyLabel: string | null;
};

type Props = {
  events: CheckCalendarEventView[];
  from: string;
  to: string;
  view: "month" | "list";
};

const WEEKDAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];
const dateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
const dayFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  day: "numeric",
  timeZone: "UTC",
});
const moneyFmt = new Intl.NumberFormat("fa-IR");

function dateKey(date: Date | string) {
  return new Date(date).toISOString().slice(0, 10);
}

function EventButton({
  event,
  onOpen,
}: {
  event: CheckCalendarEventView;
  onOpen: (event: CheckCalendarEventView) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      className={`w-full border-s-2 px-2 py-1 text-start text-[11px] ${
        event.status === "OVERDUE"
          ? "border-signal bg-signal/8"
          : event.type === "INCOME"
            ? "border-blueprint bg-blueprint/8"
            : "border-ink/40 bg-line/10"
      }`}
    >
      <span className="line-clamp-2">{event.title}</span>
    </button>
  );
}

export function CheckCalendarViews({ events, from, to, view }: Props) {
  const [selected, setSelected] = useState<CheckCalendarEventView | null>(null);
  const eventsByDay = new Map<string, CheckCalendarEventView[]>();
  for (const event of events) {
    const key = dateKey(event.checkDueDate);
    eventsByDay.set(key, [...(eventsByDay.get(key) ?? []), event]);
  }

  const days: Date[] = [];
  const cursor = new Date(from);
  const last = new Date(to);
  while (cursor <= last) {
    days.push(new Date(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  const leading = days.length > 0 ? (days[0].getUTCDay() + 1) % 7 : 0;

  return (
    <>
      {view === "list" ? (
        <div className="border border-ink/20">
          {events.length === 0 ? (
            <p className="p-6 text-center text-sm text-ink-soft">
              چکی در این بازه نیست.
            </p>
          ) : (
            events.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => setSelected(event)}
                className="grid w-full gap-2 border-b border-ink/10 px-3 py-3 text-start last:border-b-0 md:grid-cols-[160px_100px_1fr]"
              >
                <span className="font-mono text-xs text-ink-soft">
                  {dateFormatter.format(new Date(event.checkDueDate))}
                </span>
                <span className="text-xs text-ink-soft">
                  {event.status === "OVERDUE" ? "سررسید گذشته" : "در انتظار"}
                </span>
                <span className="text-sm">{event.title}</span>
              </button>
            ))
          )}
        </div>
      ) : (
        <div className="overflow-x-auto border border-ink/20">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-7 border-b border-ink/20 bg-paper-dim/70">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="border-e border-ink/10 px-2 py-2 text-center text-xs last:border-e-0"
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {Array.from({ length: leading }, (_, index) => (
                <div
                  key={`leading-${index}`}
                  className="min-h-28 border-b border-e border-ink/10 bg-paper-dim/25"
                />
              ))}
              {days.map((day) => {
                const dayEvents = eventsByDay.get(dateKey(day)) ?? [];
                return (
                  <div
                    key={dateKey(day)}
                    className="min-h-28 border-b border-e border-ink/10 p-1.5"
                  >
                    <p
                      className="mb-2 font-mono text-xs text-ink-soft"
                      data-latin-nums="true"
                    >
                      {dayFormatter.format(day)}
                    </p>
                    <div className="flex flex-col gap-1">
                      {dayEvents.map((event) => (
                        <EventButton
                          key={event.id}
                          event={event}
                          onOpen={setSelected}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {selected ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/35"
          role="dialog"
          aria-modal="true"
          aria-label="جزئیات چک"
          onClick={() => setSelected(null)}
        >
          <div
            className="h-full w-full max-w-md overflow-y-auto border-s border-ink/30 bg-paper p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] tracking-wider text-line">
                  CHECK
                </p>
                <h2 className="mt-1 text-lg font-bold">{selected.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="border border-ink/20 px-2 py-1 text-sm"
              >
                بستن
              </button>
            </div>
            <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/20 text-sm">
              <div className="grid grid-cols-[100px_1fr] gap-3 py-3">
                <dt className="text-ink-soft">سررسید</dt>
                <dd>
                  {dateFormatter.format(new Date(selected.checkDueDate))}
                </dd>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-3 py-3">
                <dt className="text-ink-soft">وضعیت</dt>
                <dd>
                  {selected.status === "OVERDUE"
                    ? "سررسید گذشته"
                    : "در انتظار"}
                </dd>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-3 py-3">
                <dt className="text-ink-soft">نوع</dt>
                <dd>{TRANSACTION_TYPE_LABELS_FA[selected.type]}</dd>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-3 py-3">
                <dt className="text-ink-soft">مبلغ</dt>
                <dd className="font-mono" data-latin-nums="true">
                  {moneyFmt.format(selected.amount)}
                </dd>
              </div>
            </dl>
            <Link
              href={selected.href}
              className="mt-6 inline-flex border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper"
            >
              مشاهده تراکنش
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
