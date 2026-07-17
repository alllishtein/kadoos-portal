# ADR-025 — Dashboard Composition and Caching

**Status:** Accepted  
**Date:** 2026-07-17  
**Scope:** Dashboard & Insights M1–M4

## Context

The platform already owns authoritative counters and reports inside Operations,
Finance, Payroll, Recruitment, Ticketing, and CRM Admin. Dashboard requirements
need cross-domain presentation without creating a second business-rules layer,
analytics database, or wider permissions.

Some payloads contain actor-specific data, including recruitment assignments,
ticket ownership, mission participation, and inspector project scope. Caching
must therefore preserve both role and user boundaries.

## Decision

1. `lib/services/dashboard/` is a composition layer. Domain services remain the
   source of truth for ACLs, lifecycle rules, and aggregate semantics.
2. The role-to-widget registry is a UX declaration only. Each sensitive loader
   also enforces its domain permission.
3. Dashboard composition uses `unstable_cache` for 45 seconds with the
   `dashboard` tag. Its identity includes role, user ID, and current Jalali
   month.
4. `FIELD_INSPECTOR` composition always bypasses the cache because its
   Operations payload is assignment-scoped. Authenticated user/session objects
   are never cached.
5. Mutating domain actions invalidate the dashboard tag immediately and
   revalidate `/dashboard`.
6. `GET /api/dashboard/summary` returns the same role-composed
   `DashboardOverview` used by the server-rendered page. It does not own
   separate queries.
7. Chart-ready payloads use a stable transport shape:

   ```ts
   {
     id: string;
     kind: "payroll" | "finance" | "tickets" | "operations";
     labels: string[];
     datasets: Array<{ id: string; label: string; data: number[] }>;
   }
   ```

   A series is `null` when its domain ACL forbids access. Every dataset aligns
   one numeric value to each label.
8. No chart library or chart rendering is part of v1. Dashboard M4 adds only
   loading/empty states, semantic structure, keyboard focus visibility,
   responsive consistency, and Persian copy cleanup.

## Permission consequences

- `SUPER_ADMIN`: all declared dashboard domains.
- `HR_MANAGER`: Payroll and Organizations; no Recruitment without a separate
  ACL decision.
- `FINANCE_MANAGER`: Finance and Payroll, including finance trend DTOs.
- `ACCOUNTANT`: Finance counters and Payroll; no finance report/trend DTO.
- `OPERATIONS_MANAGER`: Operations only.
- `FIELD_INSPECTOR`: assigned-project Operations only, uncached, without
  mission data.
- `CRM_SUPPORT_AGENT`: Recruitment and general-department-scoped Ticket data.
- Other roles receive no management widgets unless explicitly added later.

## Consequences

- A dashboard response may be stale for at most the short TTL unless a known
  mutation invalidates it first.
- Cache identity favors isolation over maximum hit rate.
- The summary API is suitable for a future mobile/SPA client but remains
  session-authenticated and role-scoped.
- Chart consumers can be added later without changing aggregate DTO contracts.
- Long-lived caching, realtime transport, background materialization, exports,
  an analytics warehouse, and a chart-library choice remain out of scope.

## Verification

- TypeScript and Dashboard-scoped ESLint pass.
- Role/DTO smoke checks verify inspector isolation, accountant finance-report
  exclusion, Operations-only payloads, and label/dataset alignment.
- No schema migration was introduced by Dashboard M1–M4.

