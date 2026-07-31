# Kadoos Portal — Master Project Handoff (v1.0.0)

> **Canonical handoff for all future development (v1.1.0+).**  
> This document replaces prior chat history as the single engineering source of truth.  
> Companion living docs remain authoritative for their scopes:  
> `docs/canon/project-spec.md`, `docs/canon/progress.md`, `docs/architecture/architecture-decisions.md`,  
> `docs/canon/implementation-plan.md`, `docs/canon/handoff.md`, `docs/features/website/website-release-audit-v1.1.md`,  
> `docs/canon/product-roadmap-v2-candidates.md` (post-v1 candidate backlog),  
> and per-module implementation plans.

| Field | Value |
|-------|--------|
| **Product** | Kadoos Portal — internal ERP / CRM for Kadoos Engineering Group |
| **Release** | **1.0.0** (feature-complete freeze, 2026-07-18) |
| **Locale** | Persian (`fa-IR`), RTL |
| **Repo root** | `kadoos-portal/` |
| **Package version** | `1.0.0` (`package.json`) |
| **Readiness (docs)** | Overall **95 / 100** · Architecture 92 · Security 92 · Performance 91 · Maintainability 90 |
| **Architecture status** | **Frozen** for v1.0.0 — amend via new ADR only |

---

## 1. Project Overview

### 1.1 Product goals

Kadoos Portal consolidates internal operations for an Iranian engineering holding company into one authenticated web application:

- Staff and external-engineer identity (mobile OTP)
- Customer / internal support ticketing
- Public recruitment / cooperation applications with CRM review
- Financial ledger (income / expense) with reports and CSV
- Daily field operations (missions and site visits)
- Payroll (profiles → runs → approval → ledger bridge → employee payslips)
- Cross-module notifications (in-app + async SMS/email)
- Role-composed dashboards, global search, and SUPER_ADMIN audit

Visual identity is a fixed **engineering blueprint / technical drawing sheet** (CSS tokens `--ink`, `--blueprint`, `--paper`, `--signal`; fonts Vazirmatn + JetBrains Mono). Jalali calendar is used for user-facing dates where the product specifies it.

### 1.2 Business domains

| Domain | Purpose |
|--------|---------|
| Identity & Access | OTP login, roles, session freshness |
| CRM / Organizations | Companies, departments, projects, assignments, operators |
| Support | Tickets, replies, assignment, timeline events |
| Talent / Recruitment | Public cooperate forms, review pipeline, interviews, notes |
| Finance | Manual/payroll ledger, void, notes/files, HTML reports, CSV, **cashflow forecast + check calendar (ADR-045)** |
| Daily Operations | Field missions, site visits, calendar, operational reports |
| Payroll | Compensation, advances, periods, runs, payslips, reports |
| Communications | Notifications platform + dispatch + delivery ops |
| Insights | Role-composed dashboard KPIs; ERP analytics page (`analytics.read`) over enriched website page views |
| Discovery & Audit | Federated global search; `AuditEvent` global ledger |

### 1.3 Implemented scope (v1.0.0)

**Shipped complete:** Foundation, Authentication, Tickets, Recruitment (+ review), Finance Phase 1–2, Daily Operations P1–P5, Payroll P1–P5, Notifications N1–N4 + N4b, CRM Admin M1–M4, Dashboard & Insights M1–M4, User Administration M1–M3, Search & Global Audit M0–M4, Global Search & Discovery M0–M2.

**Deferred (not v1 blockers):** Global Search M3 (optional FTS / `SearchDocument`), Global Search M4 docs closeout, dashboard chart *rendering* (DTOs exist), optional notification delivery CSV, Future Phase 2 vision items.

**Website (v1.1):** Marketing site + CMS through **Sprint 15** (customer experience; ADR-030–035). **Release audit v1.1 complete** (`docs/features/website/website-release-audit-v1.1.md`) — verdict **PASS WITH ACCEPTED TECHNICAL DEBT**. ERP remains isolated. Do not start Website Sprint 16 or ERP RBAC unless explicitly planned.

### 1.4 Current release version

**v1.0.0** — core ERP/CRM feature-complete; production-hardened; performance sprints 1–4 complete; final release audit completed 2026-07-18.

**Website v1.1 baseline** — Sprints 6–15 complete; release-audited 2026-07-19; eligible for Website milestone freeze (separate from ERP 1.0.0).

---

## 2. Technology Stack

### Frontend

- **Next.js 16** App Router (React Server Components by default)
- **React 19** + TypeScript
- **Tailwind CSS v4** + blueprint design tokens (`app/globals.css`)
- Client islands only where interactivity requires `"use client"`
- Fonts via `next/font/google` (Vazirmatn, JetBrains Mono)

### Backend

- Next.js Route Handlers under `app/api/**`
- Server Actions under `lib/actions/**`
- Domain services under `lib/services/**`

### Authentication

- **Auth.js (NextAuth) v5** — JWT session strategy
- Mobile **OTP** (hashed challenges); Credentials provider wraps verify
- Edge-compatible config in `auth.config.ts`; Node session helpers in `lib/auth/`

### Database

- **PostgreSQL**
- Connection via `DATABASE_URL`

### ORM

- **Prisma 6** (`prisma/schema.prisma`, migrations under `prisma/migrations/`)
- Client: `@prisma/client` via `lib/db/prisma`

### Architecture

- Layered: **Pages / Route Handlers / Actions → Services → Prisma (repositories/queries)**
- Bounded contexts per domain folder
- Append-only domain `*Event` tables + global `AuditEvent` ledger (not full event sourcing)

### Notifications

- Platform: `lib/services/notifications/`
- Providers: `lib/providers/sms/`, `lib/providers/email/`
- Async dispatch with `FOR UPDATE SKIP LOCKED` claim pattern
- Cron: `POST /api/cron/notifications/dispatch` and
  `POST /api/cron/tickets/sla-sweep` (`CRON_SECRET`) — require middleware
  `/api/cron/*` allowlist (see §8 operational incidents)

### Storage

- Provider interface: `lib/providers/storage/`
- Default: **local private disk** (`STORAGE_LOCAL_ROOT`, default `./storage/uploads`)
- **S3-compatible** object storage selectable via `STORAGE_PROVIDER=s3` (generic API — AWS, Arvan, Liara, MinIO, etc.; not AWS-only)
- Private authenticated downloads: local streams through server; S3 uses short-TTL presigned GET redirect after domain ACL
- Payslip PDF font: `assets/fonts/Vazirmatn-Regular.ttf`

### Exports & reporting

- Streaming UTF-8 BOM CSV: `lib/utils/csv-stream.ts`
- Domain report services (finance, operations, payroll, audit)
- HTML Jalali reports (finance Phase 2; operations reports)

### Search

- Federated adapters: `lib/services/search/`
- Exact identifier resolvers + ACL-filtered domain adapters
- UI: `/search` + Ctrl/Cmd+K palette (`components/search/`)

### Build tools

- `npm` scripts: `dev`, `dev:clean`, `build`, `start`, `lint` (`eslint .`)
- Prisma: `db:generate`, `db:migrate`, `db:push`, `db:seed`, `db:studio`
- ESLint: `eslint-config-next` (core-web-vitals + TypeScript)
- `tsx` for seed and ops scripts
- No Prettier / Docker configs in repo

### Deployment assumptions

- Node.js: **`^20.19.0 || ^22.13.0 || >=24`** (avoid unsupported odd lines such as Node 23)
- Process: `npm run build` then `npm start` (or equivalent host)
- Run `npx prisma migrate deploy` (and seed only when intended)
- Schedule notification dispatch **and** ticket SLA sweep crons with bearer
  `CRON_SECRET` (middleware must allow `/api/cron/*` — see
  `docs/ops/incident-cron-middleware-auth-bypass.md`)
- Writable private storage directory for uploads / payslip cache
- Set production `AUTH_URL` / `NEXTAUTH_URL` to public origin; strong `AUTH_SECRET`

---

## 3. Architecture Overview

### 3.1 Folder structure (high level)

```text
kadoos-portal/
├── app/
│   ├── (app)/              # Authenticated workspace (layout: sidebar + header)
│   ├── (public)/           # Login, public cooperate flows
│   ├── api/                # HTTP route handlers
│   ├── layout.tsx          # Root HTML, fonts
│   └── globals.css
├── components/             # UI by domain + layout + ui primitives
├── lib/
│   ├── actions/            # Server Actions (thin → services)
│   ├── api/                # Shared API helpers / error mapping
│   ├── auth/               # Session, OTP, active-user freshness
│   ├── constants/          # Labels and static maps (client-safe type-only enums)
│   ├── db/                 # Prisma client
│   ├── providers/          # SMS, email, storage
│   ├── services/           # Domain business logic (SSoT for rules/ACL)
│   ├── utils/              # csv-stream, dates, mobile, cn, …
│   └── validations/        # Zod schemas (server-side)
├── prisma/                 # schema + migrations + seed
├── scripts/                # Ops/QA (audit retention, N4 verify)
├── storage/uploads/        # Private uploads (.gitkeep; contents gitignored)
├── assets/fonts/           # PDF font asset
├── docs/                   # Spec, progress, ADRs, plans, this handoff
├── auth.ts / auth.config.ts / middleware.ts
└── package.json            # version 1.0.0
```

### 3.2 Bounded contexts

| Context | Service root | Notes |
|---------|--------------|-------|
| Tickets | `lib/services/tickets/` | CRM support |
| Recruitment | `lib/services/recruitment/` (+ `review/`) | Public submit vs admin review |
| Financial | `lib/services/financial/` | Ledger + reports |
| Operations | `lib/services/operations/` | Missions, visits, calendar, reports |
| Payroll | `lib/services/payroll/` | Separate from finance; ledger bridge only |
| Notifications | `lib/services/notifications/` | Cross-cutting platform |
| CRM Admin | `lib/services/crm-admin/` | Org administration |
| CRM visibility | `lib/services/crm/` | Shared actor/visibility primitives |
| Dashboard | `lib/services/dashboard/` | Composition only — no second analytics DB |
| ERP Analytics | `lib/services/analytics/` | Enriched `WebsiteAnalyticsEvent` aggregates; `analytics.read` |
| Search | `lib/services/search/` | Federated discovery |
| Audit | `lib/services/audit/` | Global `AuditEvent` ledger |
| User Admin | `lib/services/user-admin/` | SUPER_ADMIN staff lifecycle |

### 3.3 Service layer

**Why:** Domain rules, ACL, and multi-step writes must be identical whether called from a Server Action, Route Handler, or future job. UI must not become the security or workflow authority (ADR-002, ADR-003, ADR-004).

Services:

- Validate inputs (often via Zod from `lib/validations/`)
- Load actor / assert permissions
- Perform Prisma reads/writes (often inside `prisma.$transaction`)
- Append domain `*Event` and/or fail-closed `AuditEvent` dual-writes where required
- Emit notifications via Option A (`safeEmitNotification`) **after** successful business commits

### 3.4 Actions

`lib/actions/*.ts` — thin Server Action wrappers that:

1. Parse/validate form or JSON input
2. Call services
3. Map errors to user-facing messages
4. Optionally `revalidatePath` / `revalidateTag` / `router.refresh` triggers from clients

### 3.5 Repositories / query modules

Not a separate ORM repository framework. Domains use colocated **query/repository files** (e.g. tickets repository, deliveries repository) for Prisma access patterns while keeping authorization in service functions.

### 3.6 API routes

`app/api/**` — HTTP for:

- Auth OTP request/verify
- Cron dispatch
- Search, dashboard summary, audit feed/export
- Domain APIs used by UI or integrations
- Authenticated file downloads

Sensitive responses use private **`no-store`** caching where specified by ADRs.

### 3.7 Shared utilities

Notable shared modules:

- `lib/utils/csv-stream.ts` — UTF-8 BOM streaming CSV + formula-injection mitigation
- `lib/utils/parse-day-bound.ts` — day-bound parsing for reports
- `lib/utils/mobile.ts` — Iranian mobile normalize/validate
- `lib/utils/safe-callback-url.ts` — post-login redirect safety
- `lib/utils/cn.ts` — className merge

### 3.8 Validation strategy

- **Zod** schemas live primarily in `lib/validations/` (and some server DTOs)
- Label maps in `lib/constants/` use **`import type` from Prisma** so client bundles do not pull Prisma `$Enums` / Zod (Sprint 4 constraint)
- Native enum validation for writes stays on the server

### 3.9 Authentication flow

1. `POST /api/auth/otp/request` — normalize mobile, rate-limit, store hashed OTP, send SMS via provider (`console` logs full body in dev)
2. `POST /api/auth/otp/verify` — verify attempts/TTL, upsert user (`EXTERNAL_USER` for unknown mobiles), create Auth.js JWT session
3. Optional `callbackUrl` validated by `safeCallbackUrl`
4. Middleware requires session for `(app)` areas; redirects to `/login`
5. Session freshness / active-user checks reload role and `isActive` on Node `auth()` paths (edge JWT alone is not the full freshness story)

### 3.10 Authorization model

- **Middleware:** authentication gate only (ADR-014)
- **Services:** authoritative RBAC + ownership / assignee / project-assignment rules (ADR-004)
- **UI:** hide links for UX only — never the sole control
- One Prisma `Role` per user (see §7)

### 3.11 Caching strategy

| Cache | Behavior |
|-------|----------|
| Dashboard composition | `unstable_cache` ~45s, tag `dashboard`, key `role + userId + Jalali month`; **FIELD_INSPECTOR always bypasses** (ADR-025) |
| Notification unread | Per-request cache helper for layout badge |
| Payslip PDF | Private cached files under storage provider |
| HTTP | Private `no-store` on sensitive APIs |

Invalidation: domain mutations call `revalidateTag("dashboard", …)` / `revalidatePath` as wired in actions.

### 3.12 Reporting architecture

- **Domain-owned** report services (finance, operations, payroll, audit) — no cross-module Insights bus in v1
- Shared filter pipelines where ADR requires identical HTML/CSV totals (finance ADR-027)
- Calendar/ops reports are projections over existing indexed rows (ADR-023)
- Dashboard consumes domain services; does not own ledger truth (ADR-025)

---

## 4. Completed Modules

### 4.1 Authentication

| | |
|--|--|
| **Purpose** | Mobile OTP identity for staff and external engineers |
| **Capabilities** | OTP request/verify; JWT session; unknown mobile → `EXTERNAL_USER`; login UI; middleware protection; session freshness helpers |
| **Important files** | `auth.ts`, `auth.config.ts`, `middleware.ts`, `lib/auth/*`, `app/api/auth/otp/*`, `components/auth/login-form.tsx`, `app/(public)/login/` |
| **Dependencies** | SMS provider, `AUTH_SECRET`, Prisma `User` |
| **Extension points** | SMS provider implementations; not password-primary login (ADR-013) |

### 4.2 Recruitment

| | |
|--|--|
| **Purpose** | Public cooperation applications and CRM review pipeline |
| **Capabilities** | Multi-step draft wizard; file upload (private); OTP-gated submit; admin list/detail; status workflow; notes; interviews; counters; pipeline UI; idempotent ticket handoff |
| **Important files** | `lib/services/recruitment/**`, `lib/actions/recruitment*.ts`, `components/recruitment/**`, `app/(public)/cooperate/**`, `app/(app)/admin/recruitment/**` |
| **Dependencies** | Storage, notifications emit, tickets handoff, auth |
| **Extension points** | Review statuses; specialty maps in `lib/constants/recruitment.ts` |

### 4.3 CRM / Ticketing

| | |
|--|--|
| **Purpose** | Support tickets with department routing, timelines, and SLA |
| **Capabilities** | Create/list/detail; replies; status; reassign; round-robin via department operators; `TicketEvent` timeline; **ADR-044 SLA** (`dueAt` / priority / dept hours / at-risk & breach chips / sweep escalate) |
| **Important files** | `lib/services/tickets/**`, `lib/actions/tickets.ts`, `components/tickets/**`, `app/(app)/tickets/**`, `app/api/cron/tickets/sla-sweep/` |
| **Dependencies** | Departments/operators (`defaultSlaHours`, manager), notifications, CRM visibility, dashboard composition |
| **Extension points** | Ticket sources; department slugs in `lib/constants/departments.ts`; SLA multipliers in `lib/constants/ticket-sla.ts` |

### 4.4 Finance

| | |
|--|--|
| **Purpose** | Income/expense ledger with audit-safe void and reporting |
| **Capabilities** | Manual transactions; CHECK/CASH rules; void (irreversible); notes/files; Phase 2 shared filters; Jalali HTML reports; streaming CSV; ACCOUNTANT access; **ADR-045** deterministic cashflow forecast (overdue + 30/60/90) + check calendar; pending checks keyed by `checkDueDate` |
| **Important files** | `lib/services/financial/**` (incl. `forecast/`, `calendar/`), `lib/actions/financial.ts`, `components/financial/**`, `app/(app)/admin/financial*/**` |
| **Dependencies** | Storage, notifications (`TRANSACTION_VOIDED`), payroll soft-compose for forecast (read-only), dashboard teaser |
| **Extension points** | Categories/methods in constants; report filters (ADR-027); forecast non-goals (no ML / recurrence / opening balance) |

### 4.5 Payroll

| | |
|--|--|
| **Purpose** | Structured pay runs without becoming a full GL/ERP |
| **Capabilities** | Employee profiles (capability, not Role); compensation; advances; periods; generate/adjust; approval (`IN_REVIEW` → `APPROVED` → `LOCKED`); pay bridge to aggregate finance transaction; employee PAID portal; private PDF; reports/CSV |
| **Important files** | `lib/services/payroll/**`, `lib/actions/payroll*.ts`, `components/payroll/**`, `app/(app)/admin/payroll/**`, `app/(app)/payroll/**`, ADR-022 |
| **Dependencies** | Finance ledger bridge, notifications, storage/PDF (`pdfkit`, reshaper) |
| **Extension points** | Line item kinds; report exports; never collapse into Finance service tree |

### 4.6 Operations (Daily Ops)

| | |
|--|--|
| **Purpose** | Field missions and site visits for operations staff |
| **Capabilities** | Missions/visits CRUD workflows; participants; comments/reports; events; counters; Jalali calendar feed; unscheduled panel; summary/overdue/workload reports + CSV |
| **Important files** | `lib/services/operations/**`, `lib/actions/missions.ts`, `site-visits.ts`, `components/operations/**`, `app/(app)/admin/missions|site-visits|operations/**`, ADR-023 |
| **Dependencies** | Project assignments (inspector scope), notifications |
| **Extension points** | Report predicates; calendar range bounds; no ticket/finance coupling in P5 |

### 4.7 Notifications

| | |
|--|--|
| **Purpose** | Cross-module alerting without blocking domain writes |
| **Capabilities** | Inbox, preferences, templates, bell; Option A emit; SMS/EMAIL async dispatch; retry/cancel/recover; delivery admin UI; multi-gateway SMS + transient fallback |
| **Important files** | `lib/services/notifications/**`, `lib/providers/sms|email/**`, `lib/actions/notifications.ts`, `components/notifications/**`, `app/(app)/notifications/**`, `app/(app)/admin/notifications/**`, `app/api/cron/notifications/dispatch/` |
| **Dependencies** | User destinations, `CRON_SECRET`, SMS/SMTP env |
| **Extension points** | New `NotificationEventKey` + templates + domain `notify.ts`; PUSH reserved |

### 4.8 Dashboard & Insights

| | |
|--|--|
| **Purpose** | Role-composed KPIs over domain services; optional ERP marketing-traffic analytics |
| **Capabilities** | Widget registry; domain aggregates; short-TTL cache; chart DTOs + recharts; summary API; **Today’s Activity (ADR-042)**; **ERP `/admin/analytics` (ADR-043)** gated by catalog permission **`analytics.read`** (Option A — full page + org-wide signup/ticket aggregates when granted) |
| **Important files** | `lib/services/dashboard/**`, `components/dashboard/**`, `app/(app)/dashboard/**`, `app/api/dashboard/summary/`, `lib/services/analytics/**`, `components/analytics/**`, `app/(app)/admin/analytics/**`, `app/api/admin/analytics/`, ADR-025/026/042/043 |
| **Dependencies** | Tickets, finance, ops, payroll, org services — read-only composition; website `WebsiteAnalyticsEvent` for page views |
| **Extension points** | Registry widgets; analytics series; raw-UA retention/purge (documented debt) |

### 4.9 Search (Global Search & Discovery)

| | |
|--|--|
| **Purpose** | Discover current-state business objects with domain ACL |
| **Capabilities** | `GET /api/search`; exact ID priority; federated adapters; `/search` page; Cmd/Ctrl+K palette (lazy-loaded dialog) |
| **Important files** | `lib/services/search/**`, `components/search/**`, `app/(app)/search/**`, `app/api/search/`, ADR-029 |
| **Dependencies** | Per-domain query ACL |
| **Extension points** | New adapters in registry; optional M3 FTS only after measured need |

### 4.10 Audit (Search & Global Audit)

| | |
|--|--|
| **Purpose** | Parent-independent global audit ledger and SUPER_ADMIN feed |
| **Capabilities** | `AuditEvent` dual-write; feed API; profile activity; streaming CSV export; retention ops script (dry-run default) |
| **Important files** | `lib/services/audit/**`, `app/api/admin/audit/**`, `app/(app)/admin/audit/**`, `app/(app)/profile/activity/**`, `scripts/audit-retention.ts`, ADR-028 |
| **Dependencies** | Domain event append paths; gap domains USER_ADMIN / CRM_ADMIN / NOTIFICATIONS |
| **Extension points** | New gap-domain event types; never cascade-delete with business parents |

### 4.11 User Administration

| | |
|--|--|
| **Purpose** | SUPER_ADMIN staff lifecycle |
| **Capabilities** | List/create/update; role change; promote; soft `isActive`; session freshness; named membership details; `USER_ADMIN` audit emissions |
| **Important files** | `lib/services/user-admin/**`, `lib/actions/users.ts`, `components/users/**`, `app/(app)/admin/users/**` |
| **Dependencies** | Auth session freshness, audit gap writes |
| **Extension points** | No standalone `UserEvent` / ADR-026 — use `AuditEvent` |

### 4.12 CRM Administration

| | |
|--|--|
| **Purpose** | Administer organizations used by routing and ops scope |
| **Capabilities** | Companies/projects CRUD; project assignments; department operators (last-operator protection); soft deactivation; `Department.isActive` |
| **Important files** | `lib/services/crm-admin/**`, `lib/actions/organizations.ts`, `components/organizations/**`, `app/(app)/admin/organizations/**`, ADR-024 |
| **Dependencies** | Existing join tables consumed by tickets/ops |
| **Extension points** | Do not invent a second routing model |

---

## 5. Important ADR Decisions

Future developers must **preserve** these unless a new ADR explicitly supersedes them.

| ADR | Decision (summary) | Why / do not casually change |
|-----|--------------------|------------------------------|
| **001** | Additive migrations only | Replayable history; never edit applied migrations |
| **002–005** | Logic in services; modular domains; no business rules in React | Single ACL/workflow SSoT |
| **004 / 014** | Middleware authenticates; services authorize | Direct API calls bypass UI |
| **006–007** | Domain `*Event` timelines; not event sourcing | Current row remains truth |
| **008** | `$transaction` for multi-write workflows | No half-applied state |
| **009–010** | Private storage + authenticated downloads | Files are not public URLs |
| **011–012** | Soft/nullable cross-module hooks | Avoid premature coupling |
| **013** | Auth.js + OTP primary identity | Product UX lock-in |
| **015** | Blueprint design system fixed | Brand identity |
| **016** | Idempotent handoffs | Safe retries |
| **017** | Irreversible financial void | Ledger integrity |
| **018–021** | Notifications platform Option A; N2/N3 emit patterns; N4 async dispatch; N4b multi-gateway inside SMS provider layer | Fail-open emit; no duplicate sends; privacy-safe destinations |
| **022** | Payroll separate context; aggregate ledger bridge; EMPLOYEE via profile | No full GL inside payroll |
| **023** | Ops calendar/reports domain-owned | No premature Insights bus |
| **024** | Org admin for SUPER_ADMIN + HR_MANAGER; preserve operator invariant | Tickets need ≥1 operator |
| **025** | Dashboard composition + short TTL cache; no chart library in v1 | Per-user inspector isolation |
| **027** | Shared finance filter pipeline; streaming CSV; ACCOUNTANT export ACL | HTML/CSV totals must not drift |
| **028** | Hybrid `AuditEvent` ledger; fail-closed dual-write; SUPER_ADMIN global feed | Domain events ≠ global ledger |
| **029** | Federated global search; optional FTS only after measurement | No remote search engine in v1 |

**Note:** There is **no ADR-026**; User Admin audit is folded into ADR-028 `USER_ADMIN` emissions.

**How to amend:** Add `ADR-0xx` with Decision / Why / Implications / Status (`Proposed` \| `Accepted` \| `Superseded by …`). Do not silently reverse accepted ADRs.

---

## 6. Performance History

Four structured performance sprints completed **2026-07-18**. Architecture was preserved; APIs and business rules were not redesigned.

### Sprint 1 — Infrastructure / toolchain

| | |
|--|--|
| **Problem** | Slow/noisy local Next/Turbopack behavior; oversized server package graph risk |
| **Root cause** | Workspace root inference walking to a parent lockfile; heavy Node packages pulled into bundler graph |
| **Solution** | Pin Turbopack `root` in `next.config.ts`; `serverExternalPackages` for `pdfkit`, `nodemailer`, `arabic-persian-reshaper`; NFT/storage path hardening |
| **Measured result** | Cleaner startup/compile path; build warnings reduced; infrastructure baseline stabilized |

### Sprint 2 — Authentication / session path

| | |
|--|--|
| **Problem** | Session/active-user work on hot paths added latency and redundant DB pressure |
| **Root cause** | Repeated freshness / role reload patterns on request paths |
| **Solution** | Tighten `lib/auth/active-user.ts` and `lib/auth/session.ts` behavior-preserving optimizations (Node `auth()` remains source of role/`isActive` truth) |
| **Measured result** | Faster authenticated request handling without changing OTP or RBAC semantics |

### Sprint 3 — Business-layer queries

| | |
|--|--|
| **Problem** | Hot service paths (notifications emit preferences, dashboard charts, search adapters, tickets queries) paid avoidable DB round-trips |
| **Root cause** | N+1 / non-batched preference loads; redundant query shapes on composition and search paths |
| **Solution** | Batch preference maps; chart/search/ticket query adjustments — behavior-preserving |
| **Measured result** | Lower wall time on emit/charts/search microbenchmarks (Sprint 3 after scripts); services unchanged in API contract |

### Sprint 4 — Client rendering / bundles (final sprint)

| | |
|--|--|
| **Problem** | Large client JS; Prisma browser `$Enums` stub and Zod leaked into client via shared constants; search dialog eager in shell |
| **Root cause** | Value imports of Prisma enums / Zod colocated with label maps imported by client components; static import of search dialog |
| **Solution** | Type-only constants + string literals; move server Zod to validations; `next/dynamic` search dialog; font weight trim; `app/(app)/loading.tsx`; avoid redundant bell setState |
| **Measured result** | Client JS **1257.3 KB → 919.7 KB (−27%)**; Prisma/Zod absent from client chunks; shell ~16.3 KB without search; search dialog ~8.8 KB lazy chunk |

---

## 7. Security Model

### OTP

- 6-digit codes, ~5 minute TTL, rate limits (request and verify) in `lib/auth/otp.ts`
- Codes hashed at rest; pepper from `AUTH_SECRET` (fallback `NEXTAUTH_SECRET`)
- Console SMS provider logs full OTP body for local development when `SMS_PROVIDER=console`

### Sessions

- Auth.js JWT strategy; `trustHost: true` in `auth.config.ts`
- Max age 30 days (config)
- Client login uses `router.push` + `router.refresh` after verify

### Role loading & permission checks

- Role stored on JWT at login; **Node session helpers** reload DB role / `isActive` for freshness on sensitive paths
- Every mutating/sensitive read path re-checks in **services**
- Soft-deactivated users (`isActive=false`) must not retain effective access after freshness checks

### SUPER_ADMIN

- Full product access including audit feed/export, notification delivery ops, user admin, template admin, and ERP analytics (`analytics.read` via full catalog)
- Global search audit hits are SUPER_ADMIN-only

### Audit

- Fail-closed dual-write into `AuditEvent` where ADR-028 requires it
- PII/payroll fields allowlisted/masked at write; exports omit raw metadata
- Retention deletes only expired `AuditEvent` via explicit ops entrypoint — never domain `*Event` tables

### Notifications

- Delivery `destination` stores **masked** values; dispatch resolves real destinations from `User`
- Emit is Option A (separate from business TX, fail-open)
- Admin delivery ops are SUPER_ADMIN-only

### Private storage

- Uploads under private root; serve only via authenticated download APIs with domain ACL
- Never commit upload binaries; `.gitignore` covers `storage/uploads/*` and `public/uploads/*`

### Secrets

- Never commit `.env` (ignored). Use `.env.example` as the template
- Required production secrets: `AUTH_SECRET`, `DATABASE_URL`, `CRON_SECRET` (if dispatch enabled), SMS/SMTP credentials as used

### Security assumptions

- Network TLS terminated by host
- Callers can hit APIs directly → service ACL is mandatory
- `EXTERNAL_USER` has no audit access and limited ticket/cooperate scope
- Public website media (`GET /api/website/media/[id]`) remains local-fs delivery; S3 presigned pattern applies to private ERP downloads only

---

## 8. Release State

### Current version

**1.0.0**

### Release status

Feature-complete freeze for v1 core ERP/CRM. Architecture frozen. Production readiness + hardening + performance sprints 1–4 + final release audit completed **2026-07-18**. Toolchain: `tsc` / `eslint` / `next build` pass.

### Known deferred features

- Global Search M3 (optional `SearchDocument` / FTS) and M4 docs closeout
- Optional notification delivery CSV
- Broader Future Phase 2 vision items in `docs/canon/project-spec.md`
- Post-v1 product candidates (ranked backlog): `docs/canon/product-roadmap-v2-candidates.md`
  (2026-07-28) — SLA, Project Hub, cashflow forecast, field PWA, ops Kanban,
  employee hub, talent matching, two-way messaging, AI copilot, owner portal +
  quick wins

> Note: dashboard chart rendering and public marketing CMS shipped after the
> original v1 deferral list (recharts follow-on; Website v1.1).

### Technical debt (intentional / non-blocking)

- Emit preference patterns may still have residual cost on some paths
- Some CSV paths materialize rows in memory before streaming
- Edge JWT alone is not full role freshness (Node `auth()` reloads DB)
- `nodemailer` npm advisory exists; major bump not taken in v1.0.0 freeze

### Operational incidents / debt

| Incident | Doc | Action |
|----------|-----|--------|
| Cron routes redirected to `/login` (no session) — silent dispatch failure since N4 | `docs/ops/incident-cron-middleware-auth-bypass.md` | Deploy middleware allowlist; verify crontab; catch up `PENDING` deliveries |

### Minor release notes

- Unused Next.js boilerplate SVGs removed from `public/`
- Client label constants intentionally avoid Prisma/Zod runtime imports
- Verify scripts under `scripts/verify-n4-*.ts` are manual QA helpers

### Production requirements

1. Supported Node version (see below)
2. PostgreSQL with migrations applied
3. Strong `AUTH_SECRET` and production public URL env
4. SMS/SMTP configured for real channels (or accept console/no-op behavior)
5. `CRON_SECRET` + scheduled dispatch if SMS/EMAIL delivery required
6. Writable `STORAGE_LOCAL_ROOT`
7. Rotate secrets if any session material was ever exposed

### Supported Node versions

Engines expectation from the toolchain ecosystem: **`^20.19.0 || ^22.13.0 || >=24`**. Prefer current LTS for production.

### Required / important environment variables

See `.env.example` for the full template. Critical groups:

| Group | Variables |
|-------|-----------|
| Database | `DATABASE_URL` |
| Auth | `AUTH_SECRET` (required), `AUTH_URL` / `NEXTAUTH_URL`, optional `NEXTAUTH_SECRET` |
| SMS | `SMS_PROVIDER`, `SMS_PROVIDER_FALLBACK`, gateway keys, `SMS_SENDER_NUMBER` |
| Email | `SMTP_*` |
| Notifications | `NOTIFICATIONS_*_ENABLED`, `DISPATCH_*`, `CRON_SECRET` |
| Audit ops | `AUDIT_FEED_FEDERATED`, `AUDIT_RETENTION_MONTHS`, `AUDIT_RETENTION_ACTOR_ID` |
| Storage | `STORAGE_PROVIDER`, `STORAGE_LOCAL_ROOT` |
| Seed | `SEED_*` (demo only) |

---

## 9. Development Guidelines

### Coding style

- TypeScript strict; match existing file patterns
- Persian UI copy where product surfaces require it; technical codes remain Latin/`font-mono`
- Prefer small, focused diffs; do not drive-by refactor frozen modules
- Client components: keep bundles lean; do not reintroduce Prisma/Zod value imports into client graphs

### Architecture rules

1. New business rules → `lib/services/<domain>/` first
2. Thin actions/routes/pages
3. Authorize in services
4. Soft-couple modules (nullable hooks / handoff services)
5. Notifications via `safeEmitNotification` after successful domain commit
6. Do not reverse ADRs without a new ADR

### Migration policy

- **Additive only** (ADR-001)
- Never rewrite or delete applied migration history
- Destructive changes need explicit reviewed plan

### Documentation policy

- Update `docs/canon/progress.md` when milestones complete
- New architectural choices → ADR entry + optional full ADR file under `docs/architecture/`
- Keep `docs/canon/project-spec.md` aligned for product scope
- This master handoff is the onboarding SSoT; update it when release boundaries change

### Performance policy

- Measure before optimizing
- Prefer low-risk, behavior-preserving changes
- Do not “fix” performance by rewriting architecture
- Client: avoid pulling server-only modules into `"use client"` trees

### Testing expectations

- No full automated suite mandated in v1.0.0
- Manual QA scripts: `scripts/verify-n4-*.ts`, `scripts/audit-retention.ts` (dry-run default)
- Before merge: `npm run lint`, `npx tsc --noEmit`, `npm run build`
- Domain-specific regression for ACL and money/payroll paths is mandatory for those changes

### Release process

1. Land work on a branch with ADR/plan when scope is non-trivial
2. Pass lint / tsc / build
3. Update progress + ADRs as needed
4. Version bump in `package.json` + README when cutting a release
5. Tag (`vX.Y.Z`), GitHub release notes, deploy with migrate deploy + env verification

---

## 10. Future Roadmap

High-level only — **not** designs or implementation plans.  
Detailed candidate backlog: **`docs/canon/product-roadmap-v2-candidates.md`** (2026-07-28).

### Near-term product candidates (preferred order)

1. ~~Ticket SLA + Escalation~~ **SHIPPED (ADR-044)**
2. Project Command Center (360°, soft composition)
3. ~~Cashflow Forecast + Check Calendar~~ **SHIPPED (ADR-045)**
4. Field Inspector PWA / mobile mode
5. Ops Live Board (Kanban)
6. Employee Self-Service Hub
7. Smart Matching Talent → Project
8. WhatsApp / SMS two-way tickets
9. AI Copilot (ACL-safe)
10. Client / Owner Portal

Plus quick wins (due/priority chips **shipped with SLA**; “My day”; bulk tickets
**shipped**; saved filters, company reactivation, daily digest, payslip SMS
opt-in, audit detail page, website privacy/terms + slugs, search recent/pinned)
— same candidate doc.

### Version 1.1 / polish

- Optional Global Search M3 measurement and (if justified) FTS path
- Global Search M4 documentation closeout
- Website accepted technical debt (privacy/terms, optional slug pages)
- Dependency advisory follow-ups (e.g. nodemailer) under controlled upgrades

### Version 1.2

- Optional notification delivery CSV / deeper ops tooling
- Additional report shortcuts and polish within existing bounded contexts
- Near-term candidates #1–#5 / quick wins as approved plans land

### Version 2.0

- Later/vision candidates (#6–#10) and Future Phase 2 product vision from
  `docs/canon/project-spec.md` (broader platform capabilities)
- Possible new bounded contexts only with explicit ADR kickoff
- Any remote search engine or analytics warehouse would be a major architectural decision (new ADRs)

Architecture fit vs conflict: `docs/canon/project-dna.md` §9.

---

## 11. Working Scenario

How a future engineer (or AI) should start a **new feature**:

1. **Read this master handoff** end-to-end for orientation.
2. **Identify the bounded context** (payroll vs finance vs ops, etc.) and open the matching ADR(s).
3. **Read** `docs/canon/progress.md` and the module’s implementation plan (if any) to see what is already shipped.
4. **Confirm scope** is not accidentally rewriting frozen behavior; if architecture must change, draft an ADR first.
5. **Implement in services first** (`lib/services/...`), with Zod in `lib/validations/...`.
6. **Wire** thin `lib/actions/...` and/or `app/api/...`, then UI under `components/` + `app/(app|public)/`.
7. **Authorize** in the service; add domain events / `AuditEvent` dual-write / notifications per existing ADRs.
8. **Validate** with `npm run lint`, `npx tsc --noEmit`, `npm run build`; manually exercise ACL and failure paths.
9. **Update docs**: `progress.md` status; ADR if decisions changed; briefly note release impact if needed.
10. **Commit** with a message focused on *why*; do not commit `.env`, uploads, or secrets.
11. **Open a PR** summarizing scope, ADR references, test plan, and explicit non-goals (what you did not change).

---

## 12. Final Summary

Kadoos Portal **v1.0.0** is a production-oriented, Persian RTL ERP/CRM built on **Next.js 16 + Prisma/PostgreSQL + Auth.js OTP**, with domain services as the authority for business rules and ACL. Notifications, payroll, operations, finance reporting, dashboard composition, federated search, and a global audit ledger are all shipped under accepted ADRs. Performance sprints 1–4 and a final release audit closed the v1 quality bar without unfreezing architecture.

**Treat this document as the canonical handoff for future development.** Prior chat threads are non-authoritative. When in doubt: follow the ADRs, keep logic in services, migrate additively, measure before optimizing, and extend through explicit plans rather than silent redesigns.

---

*Document generated for the v1.0.0 release freeze (2026-07-18). Update in place when cutting subsequent releases or accepting new ADRs.*
