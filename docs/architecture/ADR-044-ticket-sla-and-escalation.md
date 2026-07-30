# ADR-044 — Ticket SLA, due dates, and escalation

**Status:** Accepted (COMPLETE — backend + UI + live verify, 2026-07-31)  
**Date:** 2026-07-31  
**Scope:** Ticket-domain SLA policy, dueAt auto-fill, at-risk/breach
buckets, Option A notifications, dashboard KPI/chart predicates, cron sweep,
dept form + list/detail chips + multi-series chart  
**Related:** ADR-018/019 (notifications Option A / ticket emit), ADR-025/026
(dashboard composition / chart DTOs), ADR-024 (department routing),
`docs/features/tickets/ticket-sla-implementation-plan.md`

## Context

Dashboard M2 used a temporary **7-day non-closed age proxy** because `Ticket`
had no due date. Quick-win foundation later added `TicketPriority` + nullable
`dueAt` (migration `20260730120000_ticket_priority_due_at`) with manual UI
chips, but:

1. Dashboard overdue KPIs still used the age proxy and ignored `dueAt`.
2. There was no per-department SLA duration, auto-`dueAt`, at-risk window,
   breach stamp, or escalation notify.
3. Legacy tickets with `dueAt == null` must stay out of SLA KPIs (product
   Option A — no backfill).

Product roadmap ranks Ticket SLA + Escalation as post-v1 #1.

## Decision

### 1. Duration model

- Base: `Department.defaultSlaHours` (nullable Int; null = no auto-SLA).
- Effective hours: `max(1, round(defaultSlaHours × priorityMultiplier))`.
- Multipliers in `lib/constants/ticket-sla.ts`:
  - URGENT `0.25`, HIGH `0.5`, NORMAL `1`, LOW `1.5`.
- Snapshot: `Ticket.slaHoursApplied` when due is auto-set from policy.

### 2. `dueAt` write rules (`TicketDueAtSource`)

| Case | Behavior |
|------|----------|
| Create with explicit `dueAt` | Store value; `dueAtSource = MANUAL`; `slaHoursApplied = null` |
| Create without `dueAt` (or clear to null) | If dept has `defaultSlaHours`, compute due from `now`/`createdAt` + hours; `dueAtSource = SLA` |
| Priority change | Recompute **only if** `dueAtSource == SLA` |
| Department change (reassign) | Recompute **only if** `dueAtSource == SLA` |
| Manual `dueAt` edit | Always `MANUAL`; never overwritten by policy |

Legacy rows: `dueAtSource` / `slaHoursApplied` / `slaBreachedAt` remain null;
null `dueAt` ⇒ **un-SLA'd** (excluded from at-risk/breached KPIs). No backfill.

### 3. Status buckets (pure helper)

`computeTicketSlaBucket` in `lib/services/tickets/sla.ts`:

| Bucket | Rule |
|--------|------|
| `unslad` | `dueAt == null` **or** `status == CLOSED` |
| `breached` | `now ≥ dueAt` |
| `at_risk` | `now < dueAt` and remaining window **&lt; 20%** of `(dueAt − createdAt)` |
| `on_track` | otherwise |

Constant: `SLA_AT_RISK_REMAINING_FRACTION = 0.2`.

`isTicketOverdue(dueAt)` keeps its call-site contract (null → false; past due →
true) for list/detail chips.

### 4. Escalation + notifications (Option A)

New `NotificationEventKey`: `TICKET_SLA_AT_RISK`, `TICKET_SLA_BREACHED`.

Recipients: active `Department.managerId`, else active department operators.

Emit via `safeEmitNotification` **after** domain writes (never inside the
business transaction that mutates the ticket). No automatic priority bump in v1.

New `TicketEventType`: `SLA_AT_RISK`, `SLA_BREACHED`, `ESCALATED`.

### 5. Idempotent cron sweep

`POST /api/cron/tickets/sla-sweep` (`CRON_SECRET` bearer), sibling to
notification dispatch.

- **Breach:** non-closed, `dueAt ≤ now`, `slaBreachedAt IS NULL` → set
  `slaBreachedAt` once, append `SLA_BREACHED` + `ESCALATED`, notify.
- **At-risk:** non-closed, future `dueAt`, bucket `at_risk`, no existing
  `SLA_AT_RISK` event → append event once, notify.

### 6. Dashboard

Replace `TICKET_OVERDUE_AFTER_DAYS` / `overdueTicketWhere` with:

- **Breached:** `status ≠ CLOSED AND dueAt ≠ null AND dueAt ≤ now`
- **At-risk:** candidates with future `dueAt`, refined by `computeTicketSlaBucket`

ACL unchanged: `dashboard.tickets` + `ticketWhereForRole`.

### 7. Chart DTO extension (`charts.tickets`) — not silent

`buildTicketTrend` datasets (ADR-026 documentation requirement):

| id | label | Semantics |
|----|-------|-----------|
| `created` | ایجاد شده | `createdAt` in Jalali month (unchanged) |
| `breached` | نقض SLA | `slaBreachedAt` in Jalali month |
| `at_risk` | در خطر | currently at-risk tickets whose `createdAt` falls in that month |

Client chart islands may still render only the primary series until UI Step 3;
DTO consumers must tolerate additional datasets.

### 8. Schema (additive)

- `TicketDueAtSource` enum: `MANUAL` \| `SLA`
- `Ticket`: `dueAtSource`, `slaHoursApplied`, `slaBreachedAt` (+ index)
- `Department`: `defaultSlaHours`
- Enum extensions: `TicketEventType`, `NotificationEventKey` as above

Migration: `20260731010000_ticket_sla_adr044`.

## Consequences

- Departments without `defaultSlaHours` do not auto-SLA new tickets.
- Seed sets general `168h`, legal `72h`.
- CRM department create/update accept `defaultSlaHours` (form UI in Step 3).
- Stale “7-day proxy / no dueAt” docs must be updated to point here.
- Ops mission overdue remains a separate predicate — do not conflate.

## Non-goals

- Hard FKs to missions/expenses
- Auto priority bump
- Daily digest aggregation
- Backfill of legacy `dueAt`
- New dedicated SLA admin page
