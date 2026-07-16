# Kadoos Portal — AI / Developer Handoff

> Use this document to continue development in a **new session** without losing product or architecture context.  
> Companion docs: `project-spec.md` (vision), `progress.md` (status), `implementation-plan.md` (next milestone), `architecture-decisions.md` (do not reverse lightly).

**Last updated:** 2026-07-16  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`

---

## 1. What This Project Is

Full-stack rebuild of Kadoos Engineering Group’s WordPress CRM/portal:

- Persian RTL, blueprint visual system
- OTP (SMS) auth via Auth.js v5
- Modules: CRM, Tickets, Recruitment (+ review), Finance Phase 1
- Next milestone: **Daily Operations** (missions + site visits)

---

## 2. Current Architecture

```
app/
  (public)/login, cooperate/*
  (app)/dashboard, tickets/*, admin/recruitment/*, admin/financial*
  api/auth/*, api/tickets/*, api/recruitment/*, api/admin/*
lib/
  actions/          # server actions → services
  api/              # shared API helpers where used
  services/         # ALL business logic
    crm/, tickets/, recruitment/, recruitment/review/, financial/
  providers/storage/  # private local disk (S3-ready)
  auth.*            # Auth.js + OTP
prisma/
  schema.prisma
  migrations/       # 5 additive migrations (see below)
  seed.ts
storage/uploads/    # gitignored private files
docs/               # this folder
```

**Patterns**

- Pages: auth gate + load data + render blueprint UI  
- Mutations: server action or route handler → **service** → Prisma  
- Multi-step writes: `prisma.$transaction` + append `*Event` row  
- Middleware: session required for `(app)`; **not** a full RBAC matrix  
- RBAC: enforced in **services** (and page redirects)

---

## 3. Completed Modules

| Module | Where to look |
|--------|----------------|
| Foundation | App shell, Tailwind tokens, seed |
| Authentication | `lib/auth*`, `/api/auth/otp/*`, `/login` |
| CRM Core | `Company`, `Department`, `Project`, assignments |
| Tickets | `lib/services/tickets`, `/tickets/*`, `/api/tickets/*` |
| Recruitment submit | `lib/services/recruitment`, `/cooperate/*`, draft APIs |
| Recruitment review | `lib/services/recruitment/review`, `/admin/recruitment/*` |
| Finance Phase 1 | `lib/services/financial`, `/admin/financial*`, reports |

---

## 4. Pending Modules

1. **Daily Operations** ← **recommended next** (`docs/implementation-plan.md`)
2. Payroll  
3. Notifications (real SMS/email)  
4. Analytics  
5. Exports  

Also deferred: `/admin/users`, full public marketing pages, production SMS gateway.

---

## 5. Latest Migrations

All applied on local DB (`prisma migrate status` → up to date):

1. `20260715000116_initial`  
2. `20260715231557_crm_ticket_source_events_round_robin`  
3. `20260716040000_recruitment_status_files`  
4. `20260716120000_recruitment_review_workflow`  
5. `20260716170000_finance_phase1`  

**Stub models already in schema (no UI yet):** `FieldMission`, `SiteVisitReport`, `SiteVisitAttachment`. Daily Ops will extend/replace these additively.

---

## 6. Important Business Rules

### Auth
- OTP primary; new phones → `EXTERNAL_USER`
- Staff roles assigned manually (seed SUPER_ADMIN: `09120000000`)
- `callbackUrl` on login for cooperate return

### Tickets
- Round-robin via `DepartmentOperator`
- `TicketEvent` timeline
- Sources include recruitment handoff
- Dept leaders scoped; CRM + SUPER_ADMIN broader access

### Recruitment
- OTP-required drafts; files: RESUME / CERTIFICATE only
- Private downloads only
- Review ACL: CRM only if assignee; SUPER_ADMIN always
- ARCHIVED largely read-only
- Notes editable, not deletable
- Ticket open from submission is **idempotent**

### Finance
- Manual source only (`MANUAL`)
- CHECK requires due date; CASH clears due date
- `transactionNumber` sequential `TRX-######`
- Void irreversible; exclude voided from counters
- Reports: SUPER_ADMIN only
- No exports; no premature FKs to tickets/employees

---

## 7. Known Limitations

- SMS provider logs to console — not production Melipayamak/etc.
- Seed lacks ACCOUNTANT / CRM demo users (create in DB or Studio)
- Large feature work may be **uncommitted** relative to last git message (“CRM Core”) — check `git status` before assuming remote parity
- No CI/Docker in repo focus
- Daily ops stubs only — do not assume APIs exist
- No React business logic allowed; keep services authoritative

---

## 8. Recommended Next Milestone

**Daily Operations Module**

- Models: Mission (+ Participant, Comment, Event), SiteVisit (+ Participant, Report, Event)
- Features: CRUD, assignment, status workflow, timeline, calendar, dashboard widgets
- Optional: soft ticket / finance links (default: defer)
- Full IN/OUT OF SCOPE: `docs/implementation-plan.md`
- **Do not generate code until the user explicitly asks to implement**

---

## 9. Commands Cheat Sheet

```bash
cd kadoos-portal
npm run dev
npx prisma migrate status
npx prisma migrate dev --name <name>
npx prisma db seed
npx tsc --noEmit
```

Env: `.env` / `.env.example` — `DATABASE_URL`, Auth secrets, storage path, SMS placeholders.

---

## 10. Rules for the Next AI Session

1. Read `architecture-decisions.md` before changing patterns.  
2. Prefer additive migrations; never `migrate reset` on shared DBs without explicit ask.  
3. Put logic in `lib/services/*`; role checks in services.  
4. Use event tables for timelines — not full event sourcing.  
5. Keep module coupling soft (nullable hooks).  
6. Update `progress.md` + this handoff when a milestone ships.  
7. Only commit / PR when the user asks.  
8. Docs-only vs implement: follow the user’s explicit instruction.
