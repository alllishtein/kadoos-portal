# Kadoos Portal — Implementation Progress

> Last updated: 2026-07-16  
> Repo: `kadoos-portal/`  
> Branch: `main` (local work may be ahead of `origin` with uncommitted Ticket / Recruitment / Finance changes)

---

## Status Summary

| Status | Items |
|--------|--------|
| ✅ Completed | Foundation, Authentication, CRM Core, Ticket System, Recruitment Module, Recruitment Review Workflow, Financial Module Phase 1 |
| 🚧 In Progress | *none* |
| ❌ Planned | Daily Operations, Payroll, Notifications, Analytics, Exports |

---

## ✅ Completed

### Foundation
- Next.js 16 App Router + React 19 + TypeScript + Tailwind v4
- Prisma 6 + PostgreSQL
- Blueprint RTL shell, sidebar, dashboard scaffolding
- Seed: departments, demo companies, SUPER_ADMIN `09120000000`
- Env examples, private `storage/` gitignore

### Authentication
- Auth.js v5 session
- OTP request/verify APIs
- SMS provider abstraction (console implementation)
- Auto-create `EXTERNAL_USER` on first login
- Login `callbackUrl` support (recruitment return)

### CRM Core
- Models: `Company`, `Department`, `DepartmentOperator`, `Project`, `ProjectAssignment`
- Seeded departments + operators wiring for ticket assignment

### Ticket System
- Services: create, list, detail, reply, status, reassign, round-robin
- `TicketEvent` timeline
- `TicketSource` (incl. recruitment handoff)
- Server actions + APIs + UI: `/tickets`, `/tickets/new`, `/tickets/[id]`
- Sidebar tickets enabled

### Recruitment Module
- Public cooperate flow: `/cooperate`, `/cooperate/[discipline]`, `/cooperate/thanks`
- Draft CRUD + file upload (RESUME / CERTIFICATE) + submit
- Private storage + authenticated downloads
- Admin list/detail: `/admin/recruitment`, `/admin/recruitment/[id]`
- Filters including ticket linkage fields where implemented
- Idempotent ticket open from submission

### Recruitment Review Workflow
- Status pipeline (incl. `INTERVIEW`, `ARCHIVED`)
- Reviewer assignment ACL (CRM if assignee; SUPER_ADMIN always)
- `RecruitmentEvent`, `RecruitmentNote`, `RecruitmentInterview`
- Notes editable (not deletable)
- Pipeline UI + counters (My Reviews / Unassigned)
- APIs under `/api/admin/recruitment/*`

### Financial Module Phase 1
- Manual transactions only (`TransactionSource.MANUAL`)
- CHECK ⇒ due date required; CASH ⇒ due date null
- Sequential `transactionNumber` (`TRX-######`)
- Void irreversible + `TransactionEvent` / notes / files
- UI: `/admin/financial`, `/new`, `/[id]`
- Reports: `/admin/financial-reports` (SUPER_ADMIN)
- Dashboard finance counters (exclude voided)

---

## 🚧 In Progress

*None.*

---

## ❌ Planned

| Module | Notes |
|--------|--------|
| **Daily Operations** | Next recommended milestone — see `docs/implementation-plan.md` |
| **Payroll** | After daily ops / finance maturity |
| **Notifications** | Real SMS/email on ticket, recruitment, finance events |
| **Analytics** | Broader than finance summary tables |
| **Exports** | CSV/Excel/PDF — explicitly out of finance Phase 1 |

Also deferred: full public marketing pages, `/admin/users`, charts library polish, production SMS gateway wiring.

---

## Prisma Migrations (applied locally)

| Migration | Purpose |
|-----------|---------|
| `20260715000116_initial` | Base schema (users, CRM stubs, tickets, recruitment base, finance base, field mission / site visit stubs) |
| `20260715231557_crm_ticket_source_events_round_robin` | Ticket source, events, round-robin support |
| `20260716040000_recruitment_status_files` | Recruitment statuses + files |
| `20260716120000_recruitment_review_workflow` | Events, notes, interviews, review statuses |
| `20260716170000_finance_phase1` | transactionNumber, source, void, projectId, files/notes/events |

`npx prisma migrate status` → **Database schema is up to date** (5 migrations).

---

## Implemented Routes (high level)

### Pages
- `/login`
- `/dashboard`
- `/tickets`, `/tickets/new`, `/tickets/[id]`
- `/cooperate`, `/cooperate/[discipline]`, `/cooperate/thanks`
- `/admin/recruitment`, `/admin/recruitment/[id]`, `/admin/recruitment/pipeline`
- `/admin/financial`, `/admin/financial/new`, `/admin/financial/[id]`
- `/admin/financial-reports`

### APIs (representative)
- `/api/auth/[...nextauth]`, `/api/auth/otp/request`, `/api/auth/otp/verify`
- `/api/tickets`, `/api/tickets/[id]`, replies / status / reassign
- `/api/recruitment/drafts/*`, `/api/recruitment/files/[fileId]`
- `/api/admin/recruitment/*` (CRUD, status, reviewer, notes, interviews, open-ticket, counters)
- `/api/admin/financial/*` (CRUD, void, notes, files, reports, counters)

### Service layers
- `lib/services/crm`
- `lib/services/tickets`
- `lib/services/recruitment` (+ `recruitment/review`)
- `lib/services/financial`
- `lib/providers/storage`

---

## Known Gaps / Limitations

- SMS is console-only; no production gateway wired
- No ACCOUNTANT / CRM users in seed beyond SUPER_ADMIN (create manually)
- Stub `FieldMission` / `SiteVisit*` models exist but **no Daily Ops UI/services**
- No payroll, exports, notification jobs, or analytics module
- Git: latest tagged commit message may still say “CRM Core”; Ticket/Recruitment/Finance often uncommitted locally — commit before handoff if needed

---

## Recommended Next Step

**Daily Operations Module** — full plan in `docs/implementation-plan.md`.  
Context pack: `docs/handoff.md`.  
Do not reverse architecture decisions in `docs/architecture-decisions.md`.
