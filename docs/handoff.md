# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`, `architecture-decisions.md`.

**Last updated:** 2026-07-16  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`  
**Ops readiness:** 86 / 100 · **Notifications:** N1 complete → **N2 next**

---

## 1. What This Project Is

Full-stack rebuild of Kadoos Engineering Group’s WordPress CRM/portal:

- Persian RTL, blueprint visual system
- OTP (SMS) auth via Auth.js v5
- Modules: CRM, Tickets, Recruitment (+ review), Finance Phase 1, Daily Operations, **Notifications N1 (platform)**

---

## 2. Current Architecture

```
app/
  (app)/notifications/*, admin/notifications/templates
  api/notifications/**, api/admin/notifications/templates/**
lib/
  services/notifications/   # emit, queries, prefs, templates, unread, render, mask
  providers/sms/, providers/email/   # console; real gateways = N4
  actions/notifications.ts
prisma/ + migrations (8)
docs/
```

**Patterns:** thin pages/APIs → services; Option A emit after domain commit; fail-open; lazy prefs; React `cache` for unread per request.

---

## 3. Completed Modules

| Module | Notes |
|--------|--------|
| Foundation / Auth / CRM / Tickets / Recruitment / Finance / Ops | As before |
| **Notifications N1** | Inbox, prefs, templates, bell; seed SYSTEM_TEST |

### Notifications roles

| Action | Who |
|--------|-----|
| Own inbox / prefs | Any authenticated user |
| Templates | SUPER_ADMIN only |
| Domain emits | N2+ (not yet) |

---

## 4. Pending Modules

1. **Notifications N2** ← recommended next (tickets + recruitment)  
2. Notifications N3 (finance + ops)  
3. Notifications N4 (dispatch + real providers)  
4. Payroll / Analytics / Exports / Ops calendar  
5. `/admin/users`, marketing pages  

---

## 5. Latest Migrations

…prior seven…  
8. `20260716155953_notifications_n1`

---

## 6. Important Business Rules (notifications)

- Emit is fail-open; never roll back domain writes.
- `payload` is snapshot only — reload entities for truth.
- Prefs: missing row = enabled.
- `destination` masked only.
- `deletedAt` reserved; no soft-delete UI yet.
- SMS/EMAIL rows may be `PENDING` until N4 (no worker in N1).
- Do not poll unread on a timer; focus + route change only.

---

## 7. Remaining technical debt

| Item | Priority |
|------|----------|
| `migrate dev` shadow DB vs history drift | Medium (use `migrate deploy`) |
| No edge `middleware.ts` | Medium |
| PENDING deliveries until N4 | Expected |
| Duplicated FA error maps | Low |

---

## 8. Recommended Next Milestone

**Notifications N2** — wire tickets + recruitment emits. Plan: `docs/implementation-plan.md`. Await approval.

---

## 9. Rules for the Next AI Session

1. Read `architecture-decisions.md` (incl. ADR-018).  
2. Additive migrations only.  
3. Logic in `lib/services/*`.  
4. Do not reverse ops isolation or re-open Daily Ops unless bugfix.  
5. N2: only thin emit hooks in ticket/recruitment services.  
6. Update progress + handoff when shipping.  
7. Commit only when asked.
