import type { Role } from "@prisma/client";
import { unstable_cache } from "next/cache";

import type { FinanceCounters } from "@/lib/services/financial/queries";
import { getFinanceCounters } from "@/lib/services/financial/queries";
import type { OperationsCounters } from "@/lib/services/operations/counters";
import { getOperationsCounters } from "@/lib/services/operations/counters";
import { canManageMissions } from "@/lib/services/operations/permissions";
import type { RecruitmentCounters } from "@/lib/services/recruitment/review/counters";
import { getRecruitmentCounters } from "@/lib/services/recruitment/review/counters";
import type { Actor } from "@/lib/services/crm/visibility";
import { getLicenseSnapshot } from "@/lib/services/licensing";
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
  getDashboardTicketOverview,
  type DashboardTicketOverview,
} from "./tickets";
import { assertDashboardAccess } from "./permissions";
import {
  getDashboardWidgetsForRole,
  type DashboardWidgetDefinition,
  type DashboardWidgetId,
} from "./widgets";

export type DashboardOverview = {
  widgets: DashboardWidgetDefinition[];
  organizations: DashboardOrganizationOverview | null;
  tickets: DashboardTicketOverview | null;
  finance: FinanceCounters | null;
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
  await assertDashboardAccess(actor);
  const licenseSnapshot = await getLicenseSnapshot();
  const widgets = getDashboardWidgetsForRole(actor.role, licenseSnapshot);
  const enabled = new Set<DashboardWidgetId>(
    widgets.map((widget) => widget.id),
  );

  const [
    organizations,
    tickets,
    finance,
    operationsCounters,
    payroll,
    recruitment,
    charts,
  ] = await Promise.all([
    enabled.has("organizations")
      ? getDashboardOrganizationOverview(actor)
      : Promise.resolve(null),
    enabled.has("tickets")
      ? getDashboardTicketOverview(actor)
      : Promise.resolve(null),
    enabled.has("finance") ? getFinanceCounters(actor) : Promise.resolve(null),
    enabled.has("operations")
      ? getOperationsCounters(actor)
      : Promise.resolve(null),
    enabled.has("payroll")
      ? getDashboardPayrollOverview(actor)
      : Promise.resolve(null),
    enabled.has("recruitment")
      ? getRecruitmentCounters(actor)
      : Promise.resolve(null),
    getDashboardChartBundle(actor, licenseSnapshot),
  ]);

  return {
    widgets,
    organizations,
    tickets,
    finance,
    operations: operationsCounters
      ? {
          counters: operationsCounters,
          showMissions: canManageMissions(actor.role),
        }
      : null,
    payroll,
    recruitment,
    charts,
  };
}

/**
 * Role-composed dashboard payload. Short-TTL composition cache is keyed by
 * role + userId so personal counters cannot leak across users. FIELD_INSPECTOR
 * always bypasses the cache.
 */
export async function getDashboardOverview(
  actor: Actor,
): Promise<DashboardOverview> {
  if (shouldBypassDashboardCache(actor.role)) {
    return loadDashboardOverview(actor);
  }

  const monthKey = getDashboardCacheMonthKey();
  const cached = unstable_cache(
    async (role: Role, userId: string) =>
      loadDashboardOverview({ id: userId, role }),
    ["dashboard-overview", actor.role, actor.id, monthKey],
    {
      revalidate: DASHBOARD_CACHE_TTL_SECONDS,
      tags: [DASHBOARD_CACHE_TAG],
    },
  );

  return cached(actor.role, actor.id);
}

/** Alias used by the optional summary API — same composition, no extra queries. */
export async function getDashboardSummary(
  actor: Actor,
): Promise<DashboardOverview> {
  return getDashboardOverview(actor);
}
