# Implementation Plan — Status

> **Notifications N1–N4: ✅ COMPLETE — production-ready.**  
> **Next milestone: Payroll / accounting integration.**  
> Living status: `docs/progress.md`.

---

# Notifications Module — SHIPPED

## Status: ✅ COMPLETE (N1–N4)

| Phase | Status | Summary |
|-------|--------|---------|
| N1 | ✅ | Platform: schema, inbox, prefs, templates, bell |
| N2 | ✅ | Tickets + recruitment emit hooks |
| N3 | ✅ | Finance void + Daily Operations emit hooks |
| N4 | ✅ | SMS/SMTP providers, dispatch worker, retry, recovery, cron + manual APIs |

### N4 deliverables (shipped)
- `lib/providers/sms/` — console + melipayamak
- `lib/providers/email/smtp.ts` — nodemailer
- `lib/services/notifications/dispatch/` — claim → send → finalize
- `POST /api/admin/notifications/dispatch`
- `POST /api/cron/notifications/dispatch`

### Production verification (2026-07-16)
- Backlog drain, concurrent dispatch (no duplicates), retry (transient + permanent), stale `SENDING` recovery
- Masked destinations, cron/admin auth gates, sequential performance (≤1s / 100 rows local)
- `tsc --noEmit` + eslint — pass

### Production deployment checklist
- [ ] `CRON_SECRET` + cron schedule
- [ ] Melipayamak + SMTP credentials
- [ ] One real SMS + one real email smoke test
- [ ] Staff `email` populated for EMAIL recipients
- [ ] Monitoring: FAILED, stale `SENDING`, `PENDING` depth, dispatch duration

---

## N4b — DEFERRED (not scheduled)

**Do not implement** until operational need demonstrated in staging/production-light:

- Delivery admin dashboard
- farazsms + ippanel SMS providers
- FAILED-rate alerts / dead-letter export

Collect real usage metrics first; revisit if ops cannot triage deliveries via DB/logs.

---

# Next Business Milestones

Engineering priority now shifts away from notifications.

## 1. Payroll / accounting integration — RECOMMENDED NEXT

**Goal:** Extend finance module beyond Phase 1 transaction ledger — payroll runs, employee compensation, or accounting exports (scope TBD with stakeholder).

**Depends on:** Financial Phase 1 (shipped), role model (`ACCOUNTANT`, `SUPER_ADMIN`).

**Out of scope until planned:** Full ERP; double-entry GL engine.

---

## 2. CRM enhancements

Deeper customer/project workflows, contact history, assignment improvements.

---

## 3. Reporting & analytics

Cross-module dashboards (tickets, recruitment funnel, finance, ops), CSV/PDF exports.

---

## 4. Search / audit capabilities

Global search, unified activity timeline, audit trails for sensitive actions.

---

## 5. Performance & observability

App-wide metrics, structured logging, error tracking, query profiling — includes notification dispatch alerts from production checklist.

---

# Shipped Modules (reference)

| Module | Status |
|--------|--------|
| Foundation / Auth / CRM | ✅ |
| Tickets | ✅ |
| Recruitment (+ Review) | ✅ |
| Financial Phase 1 | ✅ |
| Daily Operations (+ hardening) | ✅ |
| Notifications N1–N4 | ✅ |

---

# Process

1. Pick next milestone (default: **Payroll**).
2. Draft phase plan in this file before coding.
3. Update `progress.md` + `handoff.md` when phase ships.
