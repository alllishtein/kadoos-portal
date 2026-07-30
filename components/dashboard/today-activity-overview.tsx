"use client";

import { useEffect, useState } from "react";

import { LazyTodayActivityChart } from "@/components/dashboard/charts/lazy-today-activity-chart";
import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DASHBOARD_CACHE_TTL_SECONDS } from "@/lib/services/dashboard/constants";
import type { DashboardTodayActivity } from "@/lib/services/dashboard/today-activity";

type Props = {
  initial: DashboardTodayActivity;
};

const faNumber = new Intl.NumberFormat("fa-IR");
const POLL_MS = DASHBOARD_CACHE_TTL_SECONDS * 1000;

function formatAsOf(iso: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(iso));
}

/**
 * Today’s activity cards + hourly chart. Polls the existing summary API on the
 * dashboard cache TTL so numbers stay near-fresh without a separate transport.
 */
export function TodayActivityOverview({ initial }: Props) {
  const [polled, setPolled] = useState<DashboardTodayActivity | null>(null);
  const [baselineAsOf, setBaselineAsOf] = useState(initial.asOf);

  if (initial.asOf !== baselineAsOf) {
    setBaselineAsOf(initial.asOf);
    setPolled(null);
  }

  const activity = polled ?? initial;

  useEffect(() => {
    let cancelled = false;
    const timer = setInterval(() => {
      void (async () => {
        try {
          const response = await fetch("/api/dashboard/summary", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          });
          if (!response.ok) return;
          const body = (await response.json()) as {
            summary?: { todayActivity?: DashboardTodayActivity | null };
          };
          const next = body.summary?.todayActivity;
          if (!cancelled && next) {
            setPolled(next);
          }
        } catch {
          // Keep last good payload; short TTL will retry.
        }
      })();
    }, POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const cards: Array<{
    code: string;
    label: string;
    value: number | null;
  }> = [
    { code: "A-01", label: "بازدید وب‌سایت", value: activity.pageViews },
    { code: "A-02", label: "ثبت‌نام جدید", value: activity.signups },
    { code: "A-03", label: "تیکت جدید", value: activity.ticketsCreated },
  ].filter((card) => card.value != null);

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="شاخص‌های فعالیت امروز"
        className="grid grid-cols-1 border border-ink/20 bg-ink/10 sm:grid-cols-3"
      >
        {cards.map((card) => (
          <DashboardCard
            key={card.code}
            code={card.code}
            label={card.label}
            value={faNumber.format(card.value ?? 0)}
            detail={`به‌روز تا ${formatAsOf(activity.asOf)}`}
          />
        ))}
      </div>

      {activity.chart != null ? (
        <LazyTodayActivityChart series={activity.chart} />
      ) : null}

      <p className="text-[11px] text-ink-soft" role="status">
        به‌روزرسانی خودکار هر{" "}
        <span data-latin-nums="true">
          {faNumber.format(DASHBOARD_CACHE_TTL_SECONDS)}
        </span>{" "}
        ثانیه (هم‌تراز با کش داشبورد).
      </p>
    </div>
  );
}
