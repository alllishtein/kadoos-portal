# Kadoos Portal — Project Handoff

> **Audience:** A new developer continuing the project without prior chat history.  
> **Last updated:** 2026-07-16  
> **Repo:** `kadoos-portal/`  
> **Spec / plan / progress:** `docs/project-spec.md`, `docs/implementation-plan.md`, `docs/progress.md`

**Important git note (as of this handoff):**  
Committed HEAD is still `a9d329e` (“Milestone 2: OTP authentication”). Milestone 3 (design system + auth UI) and CRM ticketing foundation exist primarily as **working-tree / untracked files**. Before handing off machines, commit and push these changes. Also note `cookies.txt` was historically committed in M2 — remove it and rotate `AUTH_SECRET` if the remote was ever shared.

---

# Project Summary

## Purpose

Full-stack rebuild of a WordPress CRM/portal for **Kadoos Engineering Group** (Iranian engineering holding).

**Product positioning:** **CRM-first.** Tickets are the operational spine. Recruitment (cooperation forms) is **one intake channel** that can create/link records and open tickets — not a separate CRM product.

Phase 1 intended modules (from spec):

- OTP SMS authentication + role-based access  
- Public cooperation/recruitment forms + admin filtering  
- Ticketing with departments and auto-assign  
- Financial ledger + super-admin reports  
- Daily ops (field missions + site visits)  
- Persian RTL “blueprint / technical drawing” UI  

## Tech stack

| Layer | Choice | Version (declared) |
|---|---|---|
| Framework | Next.js App Router | `16.2.10` |
| UI | React | `19.2.4` |
| Language | TypeScript | `^5` |
| Styling | Tailwind CSS v4 | `^4` |
| Database | PostgreSQL | via `DATABASE_URL` |
| ORM | Prisma | `^6.19.3` |
| Auth | Auth.js (`next-auth` v5 beta) | `^5.0.0-beta.31` → installed `5.0.0-beta.31` |
| Validation | Zod | `^4.4.3` |
| SMS | Abstraction + **console** mock only | — |
| Locale UI | Persian RTL, Vazirmatn + JetBrains Mono | Milestone 3 |

**Not installed yet:** real SMS SDKs, nodemailer, Jalali calendar libs, chart libs, S3 client.

## Architecture

```
Browser (RTL)
  → Next.js App Router (RSC + client forms)
  → middleware.ts (auth gate only; no role ACL)
  → Server pages / Server Actions (future)
  → lib/services/* (domain; tickets/CRM implemented)
  → lib/services/*/repository.ts (Prisma isolation)
  → PostgreSQL
  → providers/sms (console); email/storage folders empty
```

**Layering rules:**

- UI calls services (or future server actions wrapping services).  
- Services do not import React.  
- Ticket Prisma access goes through repositories.  
- Mutating ticket operations use `prisma.$transaction()` so tickets + `TicketEvent` rows are atomic.  

**Auth layout:**

- `auth.config.ts` — edge-safe JWT session callbacks  
- `auth.ts` — Credentials provider (OTP session ticket redeem)  
- OTP APIs + `lib/auth/otp.ts`  

---

# Completed Milestones

## Milestone 0 — Foundations

**Objective:** Next.js project scaffold, env template, folder structure, tooling.

### Files created / touched

- Next app scaffold (`app/`, `package.json`, Tailwind, ESLint, TS config)  
- `.env.example` (DB, auth, SMS, SMTP, storage placeholders)  
- Directory scaffolding under `components/`, `lib/`, `prisma/`, `public/uploads/`  

### Database changes

None (tooling only).

### APIs

None.

### Services

None.

### Validation performed

- `npm install` / `npm run dev` boots  
- RTL/design tokens deferred to M3 by design  

---

## Milestone 1 — Database schema + seed

**Objective:** Full Phase 1 Prisma models, first migration, seed data, shared constants.

### Files created

- `prisma/schema.prisma` (initial Phase 1 models)  
- `prisma/migrations/20260715000116_initial/`  
- `prisma/seed.ts`  
- `lib/db/prisma.ts`  
- `lib/constants/{roles,departments,recruitment,finance}.ts`  

### Database changes

- Initial migration: all Phase 1 enums + tables (users, OTP, companies, departments, tickets, recruitment joins, transactions, ops, etc.)  

### APIs

None.

### Services

None (constants / labels only).

### Validation performed

- `prisma validate` / `generate`  
- Local migrate + seed green  
- Seed: 2 departments, 8 demo companies, `SUPER_ADMIN`, project `DEMO-001`  

---

## Milestone 2 — Authentication (backend)

**Objective:** OTP login, Auth.js session, middleware auth redirects, console SMS.

### Files created

- `auth.ts`, `auth.config.ts`, `middleware.ts`  
- `types/next-auth.d.ts`  
- `lib/auth/{otp,session,rbac}.ts`  
- `lib/utils/mobile.ts`  
- `lib/validations/auth.ts`  
- `lib/providers/sms/{types,console,index}.ts`  
- `app/api/auth/[...nextauth]/route.ts`  
- `app/api/auth/otp/request/route.ts`  
- `app/api/auth/otp/verify/route.ts`  

### Database changes

None (used existing `User`, `OtpChallenge`).

### APIs implemented

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth/otp/request` | `POST` | Send OTP (console logs code) |
| `/api/auth/otp/verify` | `POST` | Verify OTP, upsert `EXTERNAL_USER` if new, `signIn("credentials")` |
| `/api/auth/[...nextauth]` | `GET`/`POST` | Auth.js handlers (session, CSRF, signout, …) |

### Services

- OTP challenge create/verify/redeem (`lib/auth/otp.ts`)  
- Session helpers + `requireRoles` (RBAC helper unused by middleware)  

### Validation performed

- Typecheck  
- Manual curl OTP request returned success; console SMS  
- Session cookie issuance exercised  

**Git:** primarily commit `a9d329e` (also bundled M0/M1 tree in practice).

---

## Milestone 3 — Design system + Auth UI + Dashboard shell

**Objective:** Persian RTL, blueprint tokens, login UI, empty authenticated shell.

### Files created / modified

**Root / styles**

- `app/layout.tsx` — `lang="fa"` `dir="rtl"`, Vazirmatn + JetBrains Mono  
- `app/globals.css` — blueprint CSS variables + Tailwind `@theme`  
- `app/page.tsx` — `redirect("/login")` only (no marketing home)  

**Route groups**

- `app/(public)/layout.tsx`, `app/(public)/login/page.tsx`  
- `app/(app)/layout.tsx`, `app/(app)/dashboard/page.tsx`  

**UI**

- `components/ui/*` — button, input, label, form-field, alert, spinner, badge, sheet-frame, title-block, section-header  
- `components/layout/*` — public header/footer, app sidebar/header, user menu  
- `components/auth/login-form.tsx` — single component (request + verify OTP steps)  
- `lib/utils/cn.ts`, `lib/actions/auth.ts` (logout via `signOut`)  

### Database changes

None.

### APIs

None new (reuses M2 OTP APIs).

### Services

None new.

### Validation performed

- `tsc --noEmit`  
- Login flow: OTP → session cookie → `/dashboard`  
- Logout via user menu  

**Not in this milestone:** public marketing pages (`/about`, `/contact` content), recruitment forms, ticket UI.

---

## CRM Core & Ticketing Foundation

**Objective:** Additive schema for ticket source + events + round-robin cursor; ticket domain services with repositories and transactions. **No UI / notifications.**

### Files created / modified

**Schema / data**

- `prisma/schema.prisma` (additive)  
- `prisma/migrations/20260715231557_crm_ticket_source_events_round_robin/`  
- `prisma/seed.ts` — add `DepartmentOperator` for `general` ← seed `SUPER_ADMIN`  

**Domain**

- `lib/constants/tickets.ts`  
- `lib/validations/tickets.ts`  
- `lib/services/tickets/{errors,repository,events.repository,events,assignment,lifecycle,tickets,replies}.ts`  
- `lib/services/crm/visibility.ts`  
- `lib/services/recruitment/handoff.ts`  
- `tests/tickets/.gitkeep` (scaffold only)  

### Database changes

- Enums `TicketSource`, `TicketEventType`  
- `Department.lastAssignedUserId`  
- `Ticket.source`, `Ticket.cooperationSubmissionId`  
- Model `TicketEvent`  

### APIs implemented

**None** (services only; wire via server actions/routes in next milestone).

### Services implemented

| Export / area | Responsibility |
|---|---|
| `createTicket` / `createTicketInTransaction` | Create + auto-assign + events (`$transaction`) |
| `listTickets` / `getTicket` | Visibility-aware list/detail |
| `updateTicketStatus` | Lifecycle + status/timeline events (`$transaction`) |
| `reassignTicket` | Dept/assignee change; **does not** advance RR cursor (`$transaction`) |
| `addTicketReply` | Reply + `COMMENT_ADDED` (`$transaction`) |
| `autoAssignOnCreate` | Round-robin via `lastAssignedUserId` |
| `appendEvent` / `appendStatusChange` / `appendAssignment` / `appendComment` | Centralized event writers |
| `ticketWhereForRole` / `canViewTicket` / … | CRM visibility policy |
| `openTicketFromSubmission` | Recruitment → ticket (`source=RECRUITMENT`, `$transaction`) |

### Validation performed

- Migration applied; seed with general operator  
- `tsc --noEmit`  
- Smoke: create → `CREATED`+`ASSIGNED`, status → `STATUS_CHANGED`+`RESOLVED` event, reply → `COMMENT_ADDED`, cursor updated  

---

# Current Prisma Schema Status

## Existing models (18)

`User`, `OtpChallenge`, `Company`, `Department`, `DepartmentOperator`, `Project`, `ProjectAssignment`, `Ticket`, `TicketEvent`, `TicketReply`, `CooperationSubmission`, `CooperationSubmissionType`, `CooperationSubmissionSpecialty`, `CooperationSoftwareSkill`, `Transaction`, `FieldMission`, `SiteVisitReport`, `SiteVisitAttachment`

## Existing enums (20)

`Role`, `AccountKind`, `TicketStatus` (`OPEN`\|`PENDING`\|`CLOSED`), `TicketSource`, `TicketEventType`, `Discipline`, `OfficeDistance`, `CooperationType`, `LicenseCompetence`, `LicenseGrade`, `SpecialtyCode`, `SoftwareTool`, `Proficiency`, `TransactionType`, `PaymentMethod`, `IncomeCategory`, `ExpenseCategory`, `MissionAgency`, `VisitDiscipline`, `CompanyKind`

### Ticket-related enums (detail)

**TicketSource:** `MANUAL`, `SUPPORT`, `RECRUITMENT`, `ACCOUNTING`, `MISSION`, `SITE_VISIT`  

**TicketEventType:** `CREATED`, `ASSIGNED`, `REASSIGNED`, `STATUS_CHANGED`, `COMMENT_ADDED`, `RESOLVED`, `CLOSED`, `REOPENED`, `DEPARTMENT_CHANGED`  

Note: `RESOLVED` is an **event type only** — not a `TicketStatus`.

## Relationships (high level)

- `User` ↔ tickets (creator/assignee), replies, events (actor), department operators, round-robin cursor on departments, transactions, ops, cooperation submissions  
- `Department` ↔ operators, tickets; `lastAssignedUser` → `User`  
- `Ticket` ↔ replies, events; optional `Company`, optional `CooperationSubmission`  
- Recruitment join tables hang off `CooperationSubmission`  
- `Project` ↔ assignments + site visits  
- Finance: `Transaction` ↔ `User` / optional `Company` — **no** `ticketId` yet (deferred)  

## Seeded data (`prisma/seed.ts`)

| Entity | Content |
|---|---|
| Departments | `general` «اداری عمومی», `legal` «انتظامی/حقوقی» |
| Companies | 3 consultant + 5 contractor (**demo names**) |
| User | `SUPER_ADMIN` from `SEED_SUPER_ADMIN_MOBILE` (default `09120000000`) |
| DepartmentOperator | Admin on **general** (for round-robin QA) |
| Project | `DEMO-001` |

## Applied migrations

| Migration | Purpose |
|---|---|
| `20260715000116_initial` | Full Phase 1 baseline schema |
| `20260715231557_crm_ticket_source_events_round_robin` | Ticket source, events, department RR cursor |

Commands:

```bash
npx prisma migrate status
npx prisma db seed
npx prisma generate
```

---

# Authentication Status

## OTP flow

1. `POST /api/auth/otp/request` `{ mobile }` → rate-limited `OtpChallenge` (SHA-256 + `AUTH_SECRET` pepper) → console SMS  
2. Defaults: 6-digit, 5 min TTL, 1/min, 5/hour, 5 verify attempts  
3. `POST /api/auth/otp/verify` `{ mobile, code }` → consume challenge → create `EXTERNAL_USER` if new → reject inactive → `signIn("credentials", { mobile, otpChallengeId })`  
4. Credentials `authorize` redeems one-time ticket (`codeHash` → `SESSION_ISSUED`, 60s window)  

UI: `components/auth/login-form.tsx` (client) calls the same APIs with `credentials: "include"` on verify.

## Session flow

- JWT strategy, 30-day `maxAge`  
- Session user: `id`, `mobile`, `role`, `name`  
- Helpers: `getSession`, `getCurrentUser`, `requireAuth`, `requireRoles`  
- Logout: `lib/actions/auth.ts` → `signOut({ redirectTo: "/login" })`  

## Middleware behavior

File: `middleware.ts` (edge `NextAuth(authConfig)`).

| Rule | Behavior |
|---|---|
| `/api/auth/*` | Pass |
| Authenticated + `/login` | → `/dashboard` |
| Unauthenticated + non-public | → `/login` |
| Public allowlist | `/`, `/about`, `/contact`, `/login`, `/cooperate*`, `/api/auth*` |

**No role-based middleware.** Role ACL for tickets lives in `lib/services/crm/visibility.ts` (services only until UI lands).

---

# CRM & Ticketing Status

## Ticket lifecycle

Statuses (unchanged): `OPEN` → `PENDING` ↔ `OPEN` → `CLOSED`; `CLOSED` → `OPEN` (reopen).

Events are the audit/timeline source (`TicketEvent`). Optional `RESOLVED` **event** can be emitted with `markResolvedEvent` when moving to `PENDING` (status remains `PENDING`/`CLOSED` as chosen).

## Assignment rules

- On **create**, if no manual assignee: load active `DepartmentOperator`s, round-robin using `Department.lastAssignedUserId`, update cursor in the same transaction.  
- Manual assignee on create: allowed if operator of dept; **cursor not advanced**.  
- **Reassign:** CRM/admin only; may change department and/or assignee; **cursor not advanced**.  

## Visibility rules

| Role | List | Get by id | Reassign |
|---|---|---|---|
| `SUPER_ADMIN` | All | All | Yes |
| `CRM_SUPPORT_AGENT` | **general only** | **Any** | Yes |
| `DEPARTMENT_LEADER` | Own dept(s) or assigned-to-self | Same scope | No |
| `EXTERNAL_USER` | Own created | Own | No |
| `ACCOUNTANT` / `FIELD_INSPECTOR` | None | None | No |

Implemented in `lib/services/crm/visibility.ts`.

## Recruitment handoff

`openTicketFromSubmission(actor, submissionId)` (`lib/services/recruitment/handoff.ts`):

- Allowed: `SUPER_ADMIN`, `CRM_SUPPORT_AGENT`  
- Sets `source = RECRUITMENT`, `cooperationSubmissionId = submission.id`  
- Default department `general`  
- Builds subject/body from submission fields  
- Single `$transaction` wrapping load + `createTicketInTransaction`  

Recruitment remains intake + handoff source — not a parallel CRM entity. No Contact/Lead models.

## Ticket events

Written only via `lib/services/tickets/events.ts` helpers (`appendEvent`, `appendStatusChange`, `appendAssignment`, `appendComment`, plus created/department helpers). Services must not invent ad-hoc event rows.

---

# Existing Routes

## Public routes

| Route | Status |
|---|---|
| `/` | Redirects to `/login` |
| `/login` | OTP login UI |
| `/about`, `/contact`, `/cooperate/*` | Allowed by middleware; **pages not implemented** (404 if visited) |

## Protected routes (auth required)

| Route | Status |
|---|---|
| `/dashboard` | Empty role-aware shell |
| `/tickets`, `/admin/*` | Sidebar “به‌زودی”; **no pages** |

`(app)/layout.tsx` also server-checks session and redirects to `/login`.

## API routes

| Route | Methods | Notes |
|---|---|---|
| `/api/auth/otp/request` | `POST` | OTP request |
| `/api/auth/otp/verify` | `POST` | OTP verify + session |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Auth.js |

**No** `/api/tickets` yet — call ticket services from future server actions or add REST later.

---

# Known Technical Debt

## Missing modules (schema mostly ready; app not built)

- Recruitment public forms + `/admin/recruitment` filter UI  
- Ticket list/detail/reply UI + server actions  
- Financial CRUD + super-admin charts  
- Missions / site visits UI  
- Real SMS (Melipayamak / FarazSMS / IPPanel) + SMTP email  
- Role dashboards (widgets)  
- Public marketing pages (blueprint home/about/contact)  
- `/admin/users` staff management  

## Temporary implementations

- SMS provider = console only (OTP printed in server logs)  
- Demo company names in seed  
- Round-robin operator is currently the seeded `SUPER_ADMIN` on `general` only (no dedicated CRM agent user in seed)  
- Auth.js is **beta** (`5.0.0-beta.31`)  
- `package.json#prisma` seed config warns about Prisma 7 deprecation  

## Future refactors

- Commit M3 + CRM foundation; delete tracked `cookies.txt`; gitignore cookie dumps  
- Add ticket HTTP/API layer or server actions wrapping services  
- Integration tests under `tests/tickets/`  
- Optional Contact model / `Transaction.ticketId` when business requires  
- Centralize middleware public-path list with nav config  
- Replace Create Next App README with project setup guide  

---

# Pending Work

Ordered by priority:

1. **Commit & hygiene** — Commit M3 + CRM schema/services/docs; remove `cookies.txt`; ensure docs committed (spec/plan/progress/handoff).  
2. **Seed CRM demo users** — e.g. `CRM_SUPPORT_AGENT` + `DEPARTMENT_LEADER` operators for realistic visibility/RR tests.  
3. **Ticket UI + server actions (recommended next product milestone)** — list/create/detail/reply/reassign wired to existing services.  
4. **Recruitment intake** — public forms + admin filter UI; button “open ticket” → `openTicketFromSubmission`.  
5. **Notifications** — SMS/email on ticket create/reply (providers exist as seams).  
6. **Financial module** — transaction CRUD + `/admin/financial-reports`.  
7. **Daily ops** — missions + site visits feeds/forms.  
8. **Public marketing pages** — port/reconstruct blueprint home/about/contact.  
9. **Role dashboards** — useful widgets per role.  
10. **Hardening / deploy** — CI, Docker optional, E2E, production SMS/SMTP/storage.  

---

# Recommended Next Milestone

## Ticket UI + Server Actions (CRM surface)

**Why this next:**

1. CRM foundation **services are done but unreachable from the product UI**.  
2. Spec and sidebar already prioritize `/tickets`.  
3. Unlocks end-to-end validation of assignment, visibility, events, and recruitment handoff with real roles.  
4. Recruitment UI benefits from tickets existing first (handoff button).  

**Suggested scope:**

| In | Out |
|---|---|
| `lib/actions/tickets.ts` (thin wrappers around services) | Financial, ops, notifications |
| `app/(app)/tickets/page.tsx` list | Full recruitment module |
| `app/(app)/tickets/new/page.tsx` create | Charts/reports |
| `app/(app)/tickets/[id]/page.tsx` detail + reply + status + reassign (CRM) | Schema changes (unless tiny) |
| Role-aware empty states using `visibility.ts` | SMS/email wiring |

**Exit criteria:** External user can open a ticket; CRM agent sees general queue, can reply/status/reassign; leader sees only own dept; timeline shows `TicketEvent`s; create advances round-robin cursor.

---

# Quick start for a new developer

```bash
cd kadoos-portal
cp .env.example .env   # set DATABASE_URL + AUTH_SECRET

npm install
npx prisma migrate deploy   # or: npm run db:migrate
npm run db:seed
npm run dev                 # http://localhost:3000 → /login
```

**Login:** use seeded mobile `09120000000` (or `SEED_SUPER_ADMIN_MOBILE`). OTP appears in the **server console** when `SMS_PROVIDER=console`.

**Call ticket services (no UI yet):** import from `@/lib/services/tickets/tickets` and pass `{ id, role }` actor from the session user.

**Read next:** this file → `docs/project-spec.md` → `docs/implementation-plan.md` → `docs/progress.md` (refresh progress after you merge/commit).

---

*End of handoff.*
