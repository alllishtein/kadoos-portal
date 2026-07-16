# Implementation Plan — Daily Operations Module
## Status: ✅ IMPLEMENTED (Phases 1–4 complete)

> Do **not** re-implement. Next milestones: `docs/progress.md`.  
> Handoff: `docs/handoff.md`.

---

## Locked decisions (shipped)

| Topic | Decision |
|-------|----------|
| Mission model | Kept **`FieldMission`** — evolved additively (not renamed) |
| Domain | FieldMission + Participant/Comment/Event; SiteVisit + Participant/Report/Event |
| Integrations | **Option A** — no ticket/finance coupling |
| Permissions | SUPER_ADMIN + OPERATIONS_MANAGER full; FIELD_INSPECTOR = assigned site visits only; CRM none |
| Events | Same shape as RecruitmentEvent / TransactionEvent |
| Dashboard | Five counters only — no charts |
| Calendar | Out of scope (future milestone) |

---

## Delivered

| Layer | Location |
|-------|----------|
| Migration | `20260716190000_daily_operations` |
| Services | `lib/services/operations/**` |
| Actions | `lib/actions/missions.ts`, `lib/actions/site-visits.ts` |
| APIs | `app/api/admin/missions/**`, `app/api/admin/site-visits/**` |
| Pages | `/admin/missions/*`, `/admin/site-visits/*` |
| Components | `components/operations/**` |
| Counters | Dashboard + list strips |
| Sidebar | E-01 / F-01 enabled, role-gated |
| Seed | OPERATIONS_MANAGER `09120000001`, FIELD_INSPECTOR `09120000002` |

---

## Status workflows (shipped)

**Mission:** DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED; CANCELLED from non-terminal; no reopen.

**Site visit:** SCHEDULED → IN_PROGRESS → REPORTED → CLOSED; REPORTED requires report; CANCELLED terminal; no reopen.

---

## Explicitly still out of scope

Calendar UI/API, payroll, notifications, exports, analytics engine, ticket/finance ops links, FieldMission rename.
