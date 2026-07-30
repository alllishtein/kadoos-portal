# ADR-042 — Dashboard “Today’s Activity” widget

**Status:** Accepted  
**Date:** 2026-07-30  
**Scope:** Dashboard follow-on (M6) — today’s page views, signups, tickets  
**Related:** ADR-025 (composition/cache), ADR-026 (recharts), ADR-028 (audit ledger),
ADR-035 (website analytics), ADR-037 (RBAC)

## Context

Product wants a near-real-time “Today’s Activity” strip on the ERP dashboard:
public website page views, new user registrations, and new tickets created today.

Dashboard composition already forbids a second analytics warehouse (ADR-025 /
project DNA). Signups and tickets already exist as `User` / `Ticket` rows.
Website page views are **already captured** by first-party
`WebsiteAnalyticsEvent` (`eventType: "page_view"`) via the public beacon
(`WebsiteAnalyticsBeacon` → `POST /api/website/analytics/collect`) shipped
with Website Sprint 15 / ADR-035.

`AuditEvent` (ADR-028) is a security/lifecycle ledger with fail-closed
dual-write, SUPER_ADMIN feed, and retention semantics — not a high-volume
anonymous hit log. Operations `SiteVisit` / `SiteVisitEvent` are field-visit
domain objects, not marketing traffic.

## Decision

1. **Do not** extend `AuditEvent` for page views.
2. **Do not** add a new `SiteVisit`-style visit table or third-party analytics.
3. **Reuse** `WebsiteAnalyticsEvent` page views as the source of truth for
   “website visits today.” Dashboard composition calls a thin Website-domain
   counter; ACL is Website CMS access (`canAccessWebsiteCmsAsync` / VIEW).
4. **Signups** = `User.count` where `createdAt` is within the local calendar
   day. ACL = `users.read`.
5. **Tickets** = `Ticket.count` where `createdAt` is within the local calendar
   day, scoped with `ticketWhereForRole`. ACL = existing
   `dashboard.tickets` / `hasTicketWidgetAccess`.
6. Widget visibility is **composed**: show when the actor has access to at
   least one of the three metrics. No new permission key. Forbidden metrics
   are `null` in the DTO (same pattern as chart series nulls in ADR-025/026).
7. Payload rides the existing dashboard composition cache (45s TTL, tag
   `dashboard`, key `role + userId + appRoleId + Jalali month`).
   `FIELD_INSPECTOR` still bypasses the shared cache when their overview
   loads; they typically receive no today-activity widget (ops-only pack).
8. Near-real-time refresh uses the existing `GET /api/dashboard/summary`
   endpoint on a **45s** client poll aligned with `DASHBOARD_CACHE_TTL_SECONDS`
   — no websockets and no separate poller/cache.
9. Chart rendering uses **recharts** client-only lazy islands (ADR-026). The
   chart DTO `kind` union gains `"today_activity"` for an hourly multi-series
   over today’s allowed metrics.
10. **No schema migration.** Capture path already exists; this work is
    composition + UI + ACL only.

## Permission consequences

| Metric | Gate | Typical roles |
|--------|------|----------------|
| Page views | Website CMS access | SUPER_ADMIN, `website.admin` / `website.forms`, CMS membership |
| Signups | `users.read` | SUPER_ADMIN, MANAGING_DIRECTOR |
| Tickets created | `dashboard.tickets` + ticket visibility | SUPER_ADMIN, CRM_SUPPORT_AGENT, COLLABORATING_ENGINEER, … |

`ACCOUNTANT` and `FIELD_INSPECTOR` keep their restricted dashboards: they do
not receive this widget unless an AppRole explicitly grants one of the metric
gates above.

## Consequences

- Page-view volume stays in the Website bounded context; ERP dashboard only
  composes counts.
- Staleness is at most ~45s unless a known mutation already calls
  `revalidateDashboardCache` (tickets/users do).
- Anonymous page views do not write `AuditEvent` and do not invent a warehouse.
- Chart kind extension is documented here so ADR-026’s “no silent DTO reshape”
  rule remains satisfied.

## Verification

- TypeScript / ESLint / `npm run build` pass.
- Widget absent for ACCOUNTANT / FIELD_INSPECTOR with stock packs.
- Ticket metric remains visibility-scoped for non–read-all roles.
- Summary API returns the same composed `todayActivity` payload as RSC.
