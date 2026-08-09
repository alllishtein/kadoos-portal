import type { Role } from "@prisma/client";
import { unstable_cache } from "next/cache";

import type {
  CashflowForecastTeaser,
} from "@/lib/services/financial/forecast";
import { getCashflowForecastTeaser } from "@/lib/services/financial/forecast";
import type { FinanceCounters } from "@/lib/services/financial/queries";
import { getFinanceCounters } from "@/lib/services/financial/queries";
import type { OperationsCounters } from "@/lib/services/operations/counters";
import { getOperationsCounters } from "@/lib/services/operations/counters";
import { hasMissionAccess } from "@/lib/services/operations/permissions";
import type { RecruitmentCounters } from "@/lib/services/recruitment/review/counters";
import { getRecruitmentCounters } from "@/lib/services/recruitment/review/counters";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  DASHBOARD_CACHE_TAG,
  DASHBOARD_CACHE_TTL_SECONDS,
  getDashboardCacheMonthKey,
  shouldBypassDashboardCache,
} from "./cache";
import {
  getDashboardChartBundle,
  type DashboardChartBundle,
} from "./charts";
import {
  getDashboardOrganizationOverview,
  type DashboardOrganizationOverview,
} from "./organizations";
import {
  getDashboardPayrollOverview,
  type DashboardPayrollOverview,
} from "./payroll";
import {
  getDashboardTasksOverview,
  type DashboardTasksOverview,
} from "./tasks";
import {
  getDashboardTicketOverview,
  type DashboardTicketOverview,
} from "./tickets";
import {
  getDashboardTodayActivity,
  type DashboardTodayActivity,
} from "./today-activity";
import {
  getDashboardWidgetsForActor,
  type DashboardWidgetDefinition,
  type DashboardWidgetId,
} from "./widgets";

export type DashboardOverview = {
  widgets: DashboardWidgetDefinition[];
  todayActivity: DashboardTodayActivity | null;
  /** Personal tasks due today/overdue — null when `tasks.self` denied. */
  tasks: DashboardTasksOverview | null;
  organizations: DashboardOrganizationOverview | null;
  tickets: DashboardTicketOverview | null;
  finance: FinanceCounters | null;
  /** ADR-045 teaser — null when finance widget ACL denies. */
  cashflowForecast: CashflowForecastTeaser | null;
  operations: {
    counters: OperationsCounters;
    showMissions: boolean;
  } | null;
  payroll: DashboardPayrollOverview | null;
  recruitment: RecruitmentCounters | null;
  charts: DashboardChartBundle;
};

async function loadDashboardOverview(
  actor: Actor,
): Promise<DashboardOverview> {
  // Widget registry / permissions are always evaluated live inside the loader
  // from the actor — never cached as a separate auth object.
  const widgets = await getDashboardWidgetsForActor(actor);
  const enabled = new Set<DashboardWidgetId>(
    widgets.map((widget) => widget.id),
  );

  const [
    todayActivity,
    tasks,
    organizations,
    tickets,
    finance,
    cashflowForecast,
    operationsCounters,
    payroll,
    recruitment,
    charts,
    showMissions,
  ] = await Promise.all([
    enabled.has("todayActivity")
      ? getDashboardTodayActivity(actor)
      : Promise.resolve(null),
    enabled.has("tasks")
      ? getDashboardTasksOverview(actor)
      : Promise.resolve(null),
    enabled.has("organizations")
      ? getDashboardOrganizationOverview(actor)
      : Promise.resolve(null),
    enabled.has("tickets")
      ? getDashboardTicketOverview(actor)
      : Promise.resolve(null),
    enabled.has("finance") ? getFinanceCounters(actor) : Promise.resolve(null),
    // Same finance widget gate; payroll series inside teaser remains null-gated.
    enabled.has("finance")
      ? getCashflowForecastTeaser(actor)
      : Promise.resolve(null),
    enabled.has("operations")
      ? getOperationsCounters(actor)
      : Promise.resolve(null),
    enabled.has("payroll")
      ? getDashboardPayrollOverview(actor)
      : Promise.resolve(null),
    enabled.has("recruitment")
      ? getRecruitmentCounters(actor)
      : Promise.resolve(null),
    getDashboardChartBundle(actor),
    hasMissionAccess(actor),
  ]);

  return {
    widgets,
    todayActivity,
    tasks,
    organizations,
    tickets,
    finance,
    cashflowForecast,
    operations: operationsCounters
      ? {
          counters: operationsCounters,
          showMissions,
        }
      : null,
    payroll,
    recruitment,
    charts,
  };
}

/**
 * Permission-composed dashboard payload. Short-TTL composition cache is keyed by
 * role + appRoleId + userId so personal counters cannot leak across users.
 * FIELD_INSPECTOR always bypasses the cache.
 */
export async function getDashboardOverview(
  actor: Actor,
): Promise<DashboardOverview> {
  if (shouldBypassDashboardCache(actor.role)) {
    return loadDashboardOverview(actor);
  }

  const monthKey = getDashboardCacheMonthKey();
  const appRoleKey = actor.appRoleId ?? "none";
  const cached = unstable_cache(
    async (role: Role, userId: string, appRoleId: string | null) =>
      loadDashboardOverview({ id: userId, role, appRoleId }),
    ["dashboard-overview", actor.role, actor.id, appRoleKey, monthKey],
    {
      revalidate: DASHBOARD_CACHE_TTL_SECONDS,
      tags: [DASHBOARD_CACHE_TAG],
    },
  );

  return cached(actor.role, actor.id, actor.appRoleId ?? null);
}

/** Alias used by the optional summary API — same composition, no extra queries. */
export async function getDashboardSummary(
  actor: Actor,
): Promise<DashboardOverview> {
  return getDashboardOverview(actor);
}
