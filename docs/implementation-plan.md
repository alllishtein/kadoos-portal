# Implementation Plan — Status

> Daily Operations: ✅ complete + hardened.  
> **Notifications N1: ✅ complete.** Next: **N2** (tickets + recruitment emits).  
> Living status: `docs/progress.md`. Context: `docs/handoff.md`.

---

# Daily Operations Module
## Status: ✅ IMPLEMENTED + HARDENED

(See git history / handoff for phases 1–4 + hardening.)

---

# Notifications Module

## Locked decisions

| Topic | Decision |
|-------|----------|
| Outbox | Option A — domain TX first; emit separate; fail-open |
| CRM Core emits | Deferred |
| Channels v1 | IN_APP + SMS + EMAIL; PUSH enum only |
| Templates | SUPER_ADMIN only |
| Phases | N1 → N2 → N3 → N4 strict |
| Prefs | Lazy (no row = enabled) |
| eventKey | Prisma enum `NotificationEventKey` |
| Template fields | `subject?`, `titleTemplate?`, `bodyTemplate` |
| payload | Snapshot/display only |
| destination | Masked only |
| Unread | One service + React `cache` per request |
| List API | `page`, `pageSize`, `status=all\|unread` |
| Badge refresh | Focus + route change (no 60s poll) |
| Dispatch claim | N4 |

---

## N1 — Status: ✅ COMPLETE

**Shipped:** schema, services, console providers, APIs, actions, inbox, prefs, template admin, bell, docs.

**Not in N1:** domain hooks, cron, retries, real providers, delivery dashboard.

---

## N2 — Next (tickets + recruitment)

### Goal
Wire thin `emitNotification(...)` after successful ticket and recruitment mutations. No redesign.

### IN SCOPE
- Emit after: ticket create/assign/reassign/reply/status; recruitment submit/assign/status/interview
- Recipients per catalog rules; fail-open try/catch around emit
- Docs update

### OUT OF SCOPE
- Finance / ops emits (N3)
- Real SMS/SMTP / dispatch worker (N4)
- CRM Core
- Preference/template redesign

### Acceptance (draft)
- Creating/assigning a ticket yields inbox rows for intended recipients
- Recruitment status change notifies assignee / linked applicant as specified
- Domain TX never rolls back if emit fails
- Domain services gain only emit call sites (no other logic changes)

Await approval before implementing N2.

---

## N3 / N4 (reference)

| Phase | Work |
|-------|------|
| N3 | Finance void (+ optional create) + ops status/comments/visits emits |
| N4 | Real providers; atomic `PENDING→SENDING→SENT/FAILED`; retries; optional cron; optional delivery admin |
