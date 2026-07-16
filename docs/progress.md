# Kadoos Portal — Implementation Progress

> Last updated: 2026-07-16  
> Repo: `kadoos-portal/`  
> Notifications: **N1 platform complete** (inbox + prefs + templates + bell). N2 next.

---

## Status Summary

| Status | Items |
|--------|--------|
| ✅ Completed | Foundation, Authentication, CRM Core, Ticket System, Recruitment (+ Review), Financial Phase 1, Daily Operations (+ hardening), **Notifications N1** |
| 🚧 In Progress | *none* |
| ❌ Planned | **Notifications N2** (tickets + recruitment emits), N3 (finance + ops), N4 (real providers + dispatch), Payroll, Analytics, Exports, Ops Calendar |

---

## Readiness

| Metric | Score |
|--------|-------|
| **Overall (post-ops hardening)** | **86 / 100** |
| Notifications N1 | Platform shipped; domain wiring deferred to N2+ |

---

## ✅ Completed

### Prior modules
Foundation / Auth / CRM / Tickets / Recruitment / Finance / Daily Operations — as before.

### Notifications N1 (platform)
- Schema: `Notification`, `NotificationDelivery`, `NotificationPreference`, `NotificationTemplate`
- Enums: channel (incl. unused `PUSH`), delivery status, category, **`NotificationEventKey`**
- Services under `lib/services/notifications/**` (emit Option A, lazy prefs, render fail-open, request-cached unread)
- Console SMS (existing) + console Email providers
- APIs + actions; inbox `/notifications`, prefs, template admin (SUPER_ADMIN)
- Shell bell + badge (focus + route refresh; no global poll)
- Seed: templates + `SYSTEM_TEST` to SUPER_ADMIN
- **No** domain service hooks, cron, retries, real gateways, delivery dashboard

---

## 🚧 In Progress

*None.*

---

## ❌ Planned

| Module | Notes |
|--------|--------|
| **Notifications N2** | **Recommended next** — emit from tickets + recruitment |
| **Notifications N3** | Finance + Daily Ops emits |
| **Notifications N4** | Real SMS/SMTP; atomic claim dispatch; retries; optional cron |
| **Payroll** | After finance maturity |
| **Analytics / Exports / Ops calendar** | Deferred |

---

## Remaining technical debt (non-blocking)

- No dedicated `middleware.ts` edge auth gate
- No magic-byte upload sniffing
- Triplicated FA error maps
- Shadow-DB drift can break `migrate dev` (use `migrate deploy` locally if needed)
- SMS/EMAIL deliveries stay `PENDING` until N4

---

## Prisma Migrations (applied locally)

| Migration | Purpose |
|-----------|---------|
| `20260715000116_initial` | Base schema |
| `20260715231557_crm_ticket_source_events_round_robin` | Ticket source/events |
| `20260716040000_recruitment_status_files` | Recruitment files/status |
| `20260716120000_recruitment_review_workflow` | Review workflow |
| `20260716170000_finance_phase1` | Finance Phase 1 |
| `20260716190000_daily_operations` | Daily Operations domain |
| `20260716200000_ops_hardening_completed_at` | `FieldMission.completedAt` |
| `20260716155953_notifications_n1` | Notifications platform |

---

## Recommended Next Step

**Notifications N2** — thin `emitNotification` after ticket + recruitment success paths.  
Do not start N3/N4 until N2 is approved.
