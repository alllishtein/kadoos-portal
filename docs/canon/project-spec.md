# Kadoos Engineering Group — Internal Portal & CRM
## Product Specification (Living Document)

> Full rebuild of a WordPress-based CRM/portal for an Iranian engineering holding company. This document describes the **long-term product vision**, current architecture principles, and module boundaries. Implementation status lives in `docs/canon/progress.md`. Next build plan lives in `docs/canon/implementation-plan.md`.

---

## 1. Product Overview

**Kadoos Portal** is an internal operations platform for Kadoos Engineering Group. It consolidates:

- Staff and external-engineer authentication (OTP / SMS)
- Customer and internal support ticketing
- Public recruitment / cooperation applications with CRM review
- Financial ledger (income / expense)
- Daily field operations (missions & site visits)
- Payroll, notifications, role-based dashboards, reporting, and exports

Primary users: office staff (CRM, accountants, operations managers, department leads), field inspectors, and external cooperating engineers. Locale is **Persian (fa-IR), RTL**, with Jalali calendar for user-facing dates.

Visual identity: engineering **blueprint / technical drawing sheet** (CSS tokens `--ink`, `--blueprint`, `--paper`, `--signal`, fonts Vazirmatn + JetBrains Mono). Do not replace with a generic SaaS look.

---

## 2. Business Domains

| Domain | Purpose |
|--------|---------|
| **Identity & Access** | OTP login (primary), optional per-user password login (SUPER_ADMIN entitlement), roles, session, self-service profile + avatar |
| **CRM / Organizations** | Companies, departments, projects, assignments |
| **Support** | Tickets, replies, assignment, timeline events |
| **Talent / Recruitment** | Public cooperate forms, review pipeline, interviews, notes |
| **Finance** | Manual/payroll ledger, void, notes/files, filtered HTML reports and streaming CSV |
| **Daily Operations** | Field missions, site visits, timelines, dashboard counters |
| **Payroll** | Compensation, advances, approval/pay, ledger bridge, employee payslips, reports and CSV (P1–P5 shipped) |
| **Comms** | In-app + async SMS/EMAIL dispatch (N4); delivery observability/ops + multi-gateway SMS (N4b) |
| **Dashboard & Insights** | Role-composed KPIs, chart-ready trends, summary API |

---

## 3. Modules (Current vs Future)

### Current (implemented)

| Module | Summary |
|--------|---------|
| **Foundation** | Next.js App Router, Prisma/PostgreSQL, seed, blueprint UI shell, sidebar |
| **Authentication** | Auth.js v5 + OTP (SMS provider abstraction; console in dev); secondary mobile+password when `passwordLoginEnabled` (ADR-040) |
| **CRM Core** | Company, Department, DepartmentOperator, Project, ProjectAssignment |
| **CRM Admin M1–M4** | Company/project administration, project assignments, department operator administration |
| **Ticket System** | Create/list/detail, replies, status, reassign, round-robin, `TicketEvent` timeline |
| **Recruitment** | Public drafts → OTP → files → submit; admin list/detail; private file storage |
| **Recruitment Review** | Status workflow, assignee ACL, notes, interviews, counters, pipeline UI |
| **Financial Phase 1** | Manual transactions, CHECK/CASH rules, void, notes/files |
| **Finance Phase 2 M1–M4** | Shared report filters, Jalali HTML summaries, UTF-8 CSV exports, finance-role access |
| **Daily Operations P1–P5** | Missions + site visits, participants, comments/reports, events, counters, Jalali calendar, operational reports and CSV |
| **Notifications N1** | Cross-module platform: inbox, prefs, templates, bell; console providers |
| **Notifications N2** | Ticket + recruitment emit hooks |
| **Notifications N3** | Finance void + Daily Operations emits |
| **Notifications N4** | SMS/SMTP providers + atomic dispatch worker |
| **Notifications N4b** | Delivery admin dashboard, retry/cancel/recover, optional IPPanel/Faraz SMS + fallback |
| **Payroll P1** | Employee profiles, compensation, advances, payroll periods; roles HR/Finance manager |
| **Payroll P2** | Payroll engine: runs/lines/items, generate/adjust, admin UI, `PAYROLL_GENERATED` |
| **Payroll P3** | Approval workflow: `IN_REVIEW` → `APPROVED` → `LOCKED` (+ reject/void/reopen), immutable lines, `PAYROLL_APPROVED` |
| **Payroll P4** | Accounting bridge: `LOCKED → PAID`, one aggregate `PAYROLL` / `STAFF_SALARY` transaction for `netTotal`, atomic paid-run void |
| **Payroll P5** | Employee PAID-only portal, private cached PDF payslips, employee notification, report pages and UTF-8 CSV exports |
| **Dashboard & Insights M1–M4** | Role registry, domain KPI composition, ticket/org aggregates, 45s isolated cache, chart-ready DTOs, summary API, accessible dashboard UI |
| **User Administration M1–M3** | SUPER_ADMIN staff lifecycle: list/create/update, role/promote, soft `isActive`, session freshness, named membership details; lifecycle audit via Search M3 `USER_ADMIN` |
| **Search & Global Audit M0–M4** | Hybrid ledger, SUPER_ADMIN feed + CSV export, domain dual-write, gap-domain admin emissions, staff `/profile/activity`, retention ops entrypoint |
| **Global Search M0–M2** | Federated `GET /api/search`, exact identifier priority, `/search` page, Ctrl/Cmd+K palette (ACL per domain) |
| **Messenger M1–M6** | Staff department/group/channel chat: receipts, presence, admin rooms, inbox/thread UI, `MESSAGE_RECEIVED` (IN_APP), best-effort CRM dept sync; ADR-038 |
| **Personal Tasks M1–M8** | Owner-scoped personal to-do (`/tasks`): reminders IN_APP+EMAIL, DAILY/WEEKLY/MONTHLY/WEEKDAYS spawn, checklist, snooze, due chips, complete undo, More/sidebar nav, dashboard My Day strip; ADR-046 |
| **Team Tasks Stage 1–4** | Assigned staff board (`TeamTask`, ADR-047): CEO/dept-manager assign; staff-wide read; comments/files; tabs شخصی \| تیمی on `/tasks`; site feature `team_tasks` gates `/api/team-tasks/**` only |
| **Profile + Avatar + Password Login** | Self-service `/profile` (name/email/avatar); circular messenger avatars; SUPER_ADMIN-gated password login; ADR-039/040 |

### Future (not built)

| Module | Summary |
|--------|---------|
| **Global Search M3–M4** | Optional `SearchDocument` / FTS; M4 docs closeout |
| **Post-v1 candidates (prioritized)** | See `docs/canon/product-roadmap-v2-candidates.md` — SLA, Project Hub, cashflow forecast, field PWA, ops Kanban, employee hub, talent matching, two-way messaging, AI copilot, owner portal + 10 quick wins |
| **Ticket SLA + Escalation** | **Shipped (ADR-044)** — due dates, priority, department SLA, escalate; replaced 7-day overdue proxy |
| **Project Command Center** | Soft-composed 360° project view (visits, missions, tickets, assignees) |
| **Cashflow Forecast** | Check calendar + 30/60/90 projections over ledger/payroll periods |
| **Field Inspector PWA** | Mobile/offline site-visit & mission UX |
| **Ops Live Board** | Kanban over mission/visit status machines |
| **Employee Self-Service Hub** | Beyond PAID payslips (advances, profile, ops visibility) |
| **Talent → Project matching** | Score cooperate profiles against project needs |
| **Two-way SMS/WhatsApp tickets** | External create/reply via messaging gateways |
| **AI Copilot (ACL-safe)** | Query/draft over federated search adapters |
| **Client / Owner Portal** | Phase 2 vision; `AccountKind` (`OWNER_BUILDER`) external surface |
| **Phase 2 platform vision** | Per-company queues/ledgers; project identification matrix; separate talent DB; multi-step registration wizard |

> Chart rendering over dashboard DTOs and public marketing CMS are **largely shipped** (dashboard recharts follow-on; Website v1.1). Older “deferred” wording for those two items is historical.

### Readiness (as of 2026-07-18)

| Metric | Score |
|--------|-------|
| **Overall** | **95 / 100** |
| Architecture | 92 |
| Security | 92 |
| Performance | 91 |
| Maintainability | 90 |

Daily Operations P1–P5, Notifications N1–N4 **and N4b**, Payroll P1–P5, CRM Admin
M1–M4, Dashboard & Insights M1–M4 (+ chart rendering), User Administration M1–M3, Finance
Phase 2 M1–M4, Search & Global Audit M0–M4, Global Search M0–M2, Website CMS v1.1,
Storage S3 provider, and Configurable RBAC M0–M4 are shipped.
Optional FTS remains deferred. Post-v1 candidate backlog captured
2026-07-28 in `docs/canon/product-roadmap-v2-candidates.md`. Production
hardening and performance sprints 1–4 (2026-07-18) restored console OTP logging,
tightened callback/admin/bank-mask validation, optimized client bundles, and
set package version **1.0.0**.

---

## 4. Roles

Prisma enum `Role` (one role per user):

| Role | Access (summary) |
|------|------------------|
| `SUPER_ADMIN` | Everything, including financial reports and all tickets/recruitment/ops/payroll |
| `ACCOUNTANT` | Financial module + payroll periods/advances (not employee master by default) |
| `FINANCE_MANAGER` | Finance + payroll approve/pay path (P3+); reports; P1: payroll access |
| `HR_MANAGER` | Employee profiles, compensation; payroll generate path (P2+) |
| `CRM_SUPPORT_AGENT` | Tickets (general dept), recruitment review (when assignee); **no** Daily Ops |
| `DEPARTMENT_LEADER` | Tickets in own department / assigned to self |
| `OPERATIONS_MANAGER` | Full Daily Ops (missions + site visits); no finance by default |
| `FIELD_INSPECTOR` | Site visits for **assigned projects** only; no missions |
| `EXTERNAL_USER` | Own tickets; cooperation submit after OTP; no staff admin |

Staff accounts are created by admins (seed / future user admin). New phone numbers auto-register as `EXTERNAL_USER`.

---

## 5. Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| DB / ORM | PostgreSQL + Prisma 6 |
| Auth | Auth.js (NextAuth) v5 — Credentials wrapping OTP verify |
| Validation | Zod |
| Styling | Tailwind CSS v4, Persian RTL blueprint design |
| Files | Local private disk or S3-compatible object storage via `STORAGE_PROVIDER`; private downloads use server stream (local) or presigned redirect (S3) |
| SMS | Provider interface; console in N1; real gateways N4 |
| Email | Console provider in N1; SMTP N4 |

---

## 6. Architecture Principles

1. **Additive migrations only** — never rewrite history; evolve schema forward.
2. **Business logic in services** (`lib/services/*`) — not in React components or thin route handlers.
3. **Server actions + route handlers** call services; pages are presentation + auth gates.
4. **Role checks in services** (and page-level redirects) — middleware is auth-gate only.
5. **Event tables for timelines** (`TicketEvent`, `RecruitmentEvent`, `TransactionEvent`, `MissionEvent`, `SiteVisitEvent`) — not full event sourcing.
6. **Soft module coupling** — nullable FKs / source enums when linking modules; avoid premature hard joins.
7. **`prisma.$transaction`** for multi-write workflows (status + event, void + event, etc.).
8. **Private file storage** + authenticated download routes only.
9. **Modular service folders** per domain (`tickets`, `recruitment`, `recruitment/review`, `financial`, `crm`, `operations`).

Details and rationale: `docs/architecture/architecture-decisions.md`.

---

## 7. File Storage Strategy

- Root: local `./storage/uploads` (gitignored) or S3-compatible bucket when `STORAGE_PROVIDER=s3`; same domain-prefixed keys in both modes.
- Access: **never** durable public object URLs for private ERP files; authenticated download APIs check role + ownership/ACL first, then deliver bytes (local: server stream; S3: short-TTL presigned GET redirect).
- Types today: recruitment resume/certificate; transaction attachments; site-visit report files; payslip PDF cache.
- Provider abstraction: `lib/providers/storage/` (`local` default; `s3` fail-fast on missing config).
- **Out of scope:** public marketing website media (`GET /api/website/media/[id]`) — remains local-fs delivery; CDN/long-lived public URL strategy is a separate decision.

---

## 8. Authentication Flow

1. User enters mobile → `POST /api/auth/otp/request` → OTP stored hashed; SMS via provider (console in dev).
2. User verifies OTP → `POST /api/auth/otp/verify` → Auth.js session created.
3. Unknown mobile → create `User` with `EXTERNAL_USER`.
4. Login supports `callbackUrl` (e.g. return to cooperate draft after OTP).
5. Unauthenticated users are redirected to `/login` for protected app areas.
6. Role-specific UX is decided in pages/services, not middleware role matrices.
7. **Optional secondary path:** mobile + password via `POST /api/auth/password` when SUPER_ADMIN has enabled `passwordLoginEnabled` and a password hash exists (ADR-040). OTP remains always available.

---

## 9. Authorization Rules (high level)

| Area | Who |
|------|-----|
| Tickets create/list own | External + staff with ticket access |
| Tickets all / reassign | CRM + SUPER_ADMIN (dept rules for leaders) |
| Recruitment public draft/submit | Anyone after OTP for that draft |
| Recruitment admin list/review | SUPER_ADMIN; CRM only if assignee (or unassigned pool per counters) |
| Status changes on ARCHIVED | Read-only except SUPER_ADMIN where defined |
| Finance CRUD | ACCOUNTANT + SUPER_ADMIN + FINANCE_MANAGER |
| Finance reports + CSV exports | SUPER_ADMIN + FINANCE_MANAGER + ACCOUNTANT |
| Payroll admin | SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER, ACCOUNTANT (see payroll permissions) |
| Organization admin | SUPER_ADMIN + HR_MANAGER |
| Void transaction | Irreversible; finance roles |
| Field missions | SUPER_ADMIN + OPERATIONS_MANAGER |
| Site visits | SUPER_ADMIN + OPERATIONS_MANAGER; FIELD_INSPECTOR for assigned projects |
| File download | Auth + domain ACL |

Always re-check in services; UI hiding is not security.

---

## 10. Important Business Rules (cross-module)

**CRM / Organizations**

- Company/project lifecycle uses soft deactivation; no hard-delete UI.
- Project assignments grant existing FIELD_INSPECTOR project scope without
  changing operations ACL.
- Department operators remain the source for ticket round-robin and
  unassigned-ticket notifications.
- Operator administration accepts active staff only, rejects duplicates, and
  never permits removing the final operator.
- Organization admin services and APIs are SUPER_ADMIN / HR_MANAGER only.

**Tickets**

- Sources include `MANUAL`, `RECRUITMENT`, etc.
- Round-robin assignment via department operators.
- Status: open / pending / closed (see schema).
- Timeline via `TicketEvent`.

**Recruitment**

- Draft requires OTP-bound identity before meaningful progress.
- File types: `RESUME`, `CERTIFICATE` only.
- Submit is idempotent regarding ticket handoff when configured.
- Review statuses include pipeline states through `INTERVIEW`, `ARCHIVED`.
- Notes editable, not deletable; interviews recorded on submission.
- Opening a ticket from a submission is idempotent.

**Finance Phase 1–2**

- `TransactionSource.MANUAL` for manual entries; `PAYROLL` is internal-only and linked uniquely to `PayrollRun`.
- `CHECK` ⇒ due date required; `CASH` ⇒ due date null.
- `transactionNumber` sequential (`TRX-000001` style).
- Void is irreversible; voided rows excluded from dashboard counters.
- No premature FKs to tickets/employees/missions.
- Phase 2 uses one bounded filter/aggregation pipeline for HTML and CSV:
  `from`, `to`, `type`, `category`, `status`, and `source`.
- Omitted dates preserve the rolling 12-month default; explicit ranges are
  limited to 36 months. User-facing dates/months are Jalali.
- `transactions.csv` and `financial-summary.csv` are authenticated, private
  no-store, Excel-compatible UTF-8 BOM streams with CSV-injection mitigation.
- Reports and exports are available to SUPER_ADMIN, FINANCE_MANAGER, and
  ACCOUNTANT. Dashboard finance trends remain manager-only.
- Finance Phase 2 required no schema migration.

**Daily Operations**

- Model name remains `FieldMission` (not renamed).
- No ticket/finance FKs (Option A isolation).
- Mission participants exclude `EXTERNAL_USER` and `ACCOUNTANT`.
- Mission status: DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED; CANCELLED terminal; no reopen.
- Site visit: SCHEDULED → IN_PROGRESS → REPORTED → CLOSED; report required for REPORTED; no reopen.
- `completedAt` set when a mission reaches COMPLETED (used for monthly counters).
- P5 calendar is read-only and uses UTC query bounds with Jalali presentation.
- FIELD_INSPECTOR calendar/reports remain scoped to assigned projects; missions
  remain hidden.
- Operational CSV exports are SUPER_ADMIN / OPERATIONS_MANAGER only.

**Notifications (N1–N4 + N4b)**

- Soft entity refs; lazy prefs; masked destinations in DB.
- N2–N3 domain emits; N4 async dispatch (`PENDING → SENDING → SENT/FAILED`).
- Raw mobile/email resolved from `User` at dispatch only.
- Emit-time channel flags are authoritative; dispatch does not re-check.
- N4b: SUPER_ADMIN delivery observability/ops + optional multi-gateway SMS
  (`SMS_PROVIDER` / `SMS_PROVIDER_FALLBACK`; Melipayamak + IPPanel/Faraz).

---

**Payroll (P1–P5 shipped)**

- Separate bounded context (ADR-022). Ledger bridge posts one aggregate expense only on pay (P4 shipped).
- P1: employee profiles, compensation, advances, periods.
- P2: `PayrollRun` / lines / items; generate from compensation + advances; admin UI; manual tax/insurance components; Jalali `year`/`month` with UTC `startDate`/`endDate` authoritative for eligibility.
- `EMPLOYEE` is a capability via `EmployeeProfile`, not a Role.
- P4 locked: post `netTotal`; one aggregate transaction per run; soft-void through payroll workflow.
- P5: employees see only their own PAID snapshots; PDFs stay private and are
  lazily cached; payroll admins have summary/history/advance reports; bulk CSV
  export excludes ACCOUNTANT.

---

## 11. Phase 2 Vision (do not build yet)

Keep schema extensible for:

- Per-company ticket queues and ledgers across holding entities
- Project identification matrix (case number + zone + legal role → assignee)
- Separate talent DB beyond cooperation submissions
- Multi-step registration wizard (engineer vs owner/builder)

---

## 12. Design System (non-negotiable)

```css
--ink: #14212B;
--ink-soft: #4B5963;
--blueprint: #0F2C40;
--blueprint-deep: #0A1F2E;
--line: #5FAFC4;
--paper: #EAE7DD;
--paper-dim: #DDD8C9;
--signal: #E2571C;
```

Blueprint sheet framing, `// LABEL` mono eyebrows, hairline grids — not card-heavy SaaS chrome.
