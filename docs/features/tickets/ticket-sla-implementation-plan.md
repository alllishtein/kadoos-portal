# Ticket SLA + Escalation (ADR-044)

> **Status:** COMPLETE (backend + UI + live verify, 2026-07-31)  
> **Authority:** ADR-044, `docs/canon/product-roadmap-v2-candidates.md` #1  
> **Do not:** Hard-FK tickets to missions/expenses; auto-bump priority; silent
> chart DTO reshape without documenting datasets

---

## 0. Verdict

| Question | Answer |
|----------|--------|
| Problem | Replace 7-day dashboard overdue proxy with real dueAt SLA |
| Architecture | Ticket BC owns policy + sweep; dashboard composes; Option A notify |
| Migration | Additive `20260731010000_ticket_sla_adr044` |
| UI | Department `defaultSlaHours` field; list/detail SLA chips; multi-series ticket chart; KPI cards |

---

## 1. Schema

| Model | Fields |
|-------|--------|
| `Department` | `defaultSlaHours Int?` |
| `Ticket` | `dueAtSource`, `slaHoursApplied`, `slaBreachedAt` (plus existing `dueAt` / `priority`) |
| Enums | `TicketDueAtSource`, event types `SLA_AT_RISK` / `SLA_BREACHED` / `ESCALATED`, notify keys `TICKET_SLA_*` |

Legacy `dueAt == null` ⇒ un-SLA'd (excluded from KPIs). No backfill.

---

## 2. Code map

| Layer | Path |
|-------|------|
| Constants | `lib/constants/ticket-sla.ts` |
| Bucket / hours helpers | `lib/services/tickets/sla.ts` |
| Create / meta / reassign | `lib/services/tickets/tickets.ts` |
| Sweep | `lib/services/tickets/sla-sweep.ts` |
| Notify | `lib/services/tickets/notify.ts` |
| Cron | `app/api/cron/tickets/sla-sweep/route.ts` |
| Dashboard KPIs | `lib/services/dashboard/tickets.ts` |
| Chart DTOs | `lib/services/dashboard/charts.ts` (`created` / `breached` / `at_risk`) |
| Chart UI | `components/dashboard/charts/ticket-trend-chart.tsx` (multi-bar) |
| SLA chips | `TicketSlaBadge` in `components/tickets/ticket-priority-badge.tsx` |
| Dept form | `components/organizations/department-form.tsx` |
| Dept validation | `lib/validations/organizations.ts` |
| Cron schedule | `deploy/remote-bootstrap.sh` + ops docs (`*/2`, same as dispatch) |

---

## 3. Cron

```bash
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"batchSize":100}' \
  https://your-domain.com/api/cron/tickets/sla-sweep
```

Idempotent: breach via `slaBreachedAt`; at-risk via `TicketEvent` type `SLA_AT_RISK`.

---

## 4. Recipients

Manager (`Department.managerId`, active) → else active department operators.

---

## 5. Step 3 (UI) — COMPLETE

- Department form: `defaultSlaHours` input
- Ticket list/detail: at-risk / breached chips via `computeTicketSlaBucket`
- Ticket detail: `dueAtSource` label + `slaBreachedAt` when set
- Dashboard ticket chart: all three DTO series
- KPI strip: breached + at-risk

## 6. Step 3.5 / 3.6 — COMPLETE

- Live auto-dueAt, null-SLA, sweep idempotency, operator fallback
- Playwright UI smoke (list / detail / My Day)
- Cron middleware incident documented separately:
  `docs/ops/incident-cron-middleware-auth-bypass.md`
