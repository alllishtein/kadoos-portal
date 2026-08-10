"use client";

import { useEffect, useState } from "react";

import { LazyTodayActivityChart } from "@/components/dashboard/charts/lazy-today-activity-chart";
import {
  DashboardCard,
  type DashboardCardTone,
} from "@/components/dashboard/dashboard-card";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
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
    value: number;
    tone: DashboardCardTone;
    featured?: boolean;
  }> = [];

  if (activity.pageViews != null) {
    cards.push({
      code: "A-01",
      label: "بازدید وب‌سایت",
      value: activity.pageViews,
      tone: "emphasis",
      featured: true,
    });
  }
  if (activity.signups != null) {
    cards.push({
      code: "A-02",
      label: "ثبت‌نام جدید",
      value: activity.signups,
      tone: "positive",
    });
  }
  if (activity.ticketsCreated != null) {
    cards.push({
      code: "A-03",
      label: "تیکت جدید",
      value: activity.ticketsCreated,
      tone: "info",
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <DashboardKpiGrid label="شاخص‌های فعالیت امروز" columns={3}>
        {cards.map((card) => (
          <DashboardCard
            key={card.code}
            code={card.code}
            label={card.label}
            value={faNumber.format(card.value)}
            detail={`به‌روز تا ${formatAsOf(activity.asOf)}`}
            tone={card.tone}
            featured={card.featured}
          />
        ))}
      </DashboardKpiGrid>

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
