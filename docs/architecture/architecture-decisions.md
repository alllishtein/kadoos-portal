# Architecture Decision Record (ADR)
## Kadoos Portal

> Purpose: lock in **established architectural decisions** so future AI sessions and developers do not casually reverse them.  
> To change a decision: document a new ADR entry with context, trade-offs, and explicit approval — do not silently refactor away from these patterns.

**Last updated:** 2026-08-22 (ADR-047 Team Tasks Stage 1–4; ADR-046 Personal Tasks M1–M8; ADR-045 cashflow
forecast + check calendar; ADR-044 Ticket SLA; ADR-043 ERP analytics;
ADR-042 dashboard today’s activity; ADR-041 website floating ticketing widget;
ADR-040 secondary password login; ADR-039 profile/avatar; ADR-038 Messenger;
ADR-037 Configurable RBAC; docs tree under `docs/canon|architecture|features|ops`)

---

## ADR-001 — Additive migrations only

**Decision:** Evolve the database only with new Prisma migrations. Do not rewrite or delete applied migration history. Prefer additive columns/tables/enums; destructive changes require an explicit, reviewed migration and data plan.

**Why:** Local and future production DBs must stay replayable; reset/squash breaks team and AI handoff.

**Implications:** Stub models (e.g. early `FieldMission`) may be extended in place or superseded by new tables with a data migration — never “edit the old migration file.”

---

## ADR-002 — Business logic lives in services

**Decision:** Domain rules, ACL, and multi-step writes live under `lib/services/<domain>/`. React components, pages, and route handlers stay thin.

**Why:** Same rules apply to server actions and HTTP APIs; UI cannot be the source of truth for permissions or invariants.

**Implications:** New features add service functions first; UI calls actions/APIs that delegate to services.

---

## ADR-003 — No business logic inside React components

**Decision:** Components format and collect input; they do not encode workflow transitions, numbering, void rules, or role matrices.

**Why:** Prevents duplicated/divergent client-side “security” and keeps SSR/actions consistent.

---

## ADR-004 — Role checks in services, not only UI

**Decision:** Every mutating and sensitive read path re-validates the session user’s `Role` (and ownership/assignee rules) inside services. Sidebar hiding and page redirects are UX only.

**Why:** APIs can be called directly; middleware currently gates authentication, not fine-grained RBAC.

---

## ADR-005 — Modular service structure

**Decision:** One folder per domain (`tickets`, `recruitment`, `recruitment/review`, `financial`, `crm`, future `operations/...`). Shared primitives (Prisma client, storage, errors) stay in shared libs.

**Why:** Matches product modules; keeps review workflows separable from public submit flows.

---

## ADR-006 — Event tables for timelines and auditing

**Decision:** Use append-oriented `*Event` models (`TicketEvent`, `RecruitmentEvent`, `TransactionEvent`, `MissionEvent`, `SiteVisitEvent`, and later payroll access/run events) for human-readable timelines and light audit.

**Why:** Operators need “what happened” on detail pages without adopting full event sourcing.

**Implications:** Status changes and important mutations should write an event in the same transaction as the state change.

---

## ADR-007 — Event-driven timelines, not full event sourcing

**Decision:** Current row state remains in the primary model (`Ticket.status`, `Transaction`, etc.). Events are a log, not the sole source of truth. No CQRS/event-store rebuild requirement.

**Why:** Simpler ops and Prisma ergonomics; sufficient for CRM-scale audit needs.

---

## ADR-008 — `prisma.$transaction` for write workflows

**Decision:** Multi-write operations (create + event, void + event, status + event, handoff ticket + link) use `prisma.$transaction`.

**Why:** Avoid half-applied workflows and inconsistent timelines.

---

## ADR-009 — Private file storage

**Decision:** Uploaded files live outside `public/` (local `./storage/uploads` via a storage provider). Paths in DB are storage keys, not public URLs.

**Why:** Resumes, certificates, and financial attachments must not be world-readable.

---

## ADR-010 — Authenticated downloads only

**Decision:** File bytes are served only through authenticated API routes that enforce domain ACL (role + ownership/assignee/admin).

**Why:** Storage keys alone must not grant access.

---

## ADR-011 — Soft integrations between modules (nullable hooks)

**Decision:** Cross-module links (recruitment → ticket, future mission → ticket/expense) use explicit handoff services and/or **nullable** FKs / source enums. Do not add hard required FKs “just in case.”

**Why:** Premature coupling blocked finance Phase 1; modules ship independently.

**Example:** Finance Phase 1 has `TransactionSource.MANUAL` only and no `ticketId`/`employeeId` yet.

---

## ADR-012 — Nullable hooks instead of premature coupling

**Decision:** When a future link is anticipated but unused, either omit the column entirely until needed, or add a nullable field with no UI — never require related rows for core CRUD.

**Why:** Keeps Phase-N schemas shippable; migrations remain additive when the hook is finally used.

---

## ADR-013 — Auth.js + OTP as the identity path

**Decision:** Primary auth is mobile OTP verified into an Auth.js session. No password-primary staff login in Phase 1.

**Why:** Matches Iranian mobile-first staff/external engineer UX from the WordPress MVP.

**Implications:** SMS is abstracted behind a provider; console implementation is valid for dev until a gateway is wired.

**Amendment (ADR-040):** OTP remains the default/primary path. An additive, per-user password login may exist when `passwordLoginEnabled` — see ADR-040. This does **not** make password primary.

---

## ADR-014 — Middleware authenticates; services authorize

**Decision:** Middleware ensures a session for protected app areas. Fine-grained authorization (department scope, assignee-only recruitment, finance reports) stays in services/pages.

**Why:** Role matrices in middleware become brittle as modules grow.

---

## ADR-015 — Design system is fixed (blueprint)

**Decision:** Use the established blueprint tokens and sheet motif; do not replace with generic purple/SaaS themes or card-heavy dashboards on branded surfaces.

**Why:** Client-validated visual identity from the prior MVP.

---

## ADR-016 — Idempotent cross-module handoffs

**Decision:** Operations like “open ticket from recruitment submission” must be idempotent (second call returns existing ticket / no duplicate).

**Why:** Double-clicks and retries are common in admin UIs.

---

## ADR-017 — Irreversible financial void (Phase 1)

**Decision:** Voiding a transaction is permanent; voided rows stay for audit but drop out of operational counters/reports aggregates as defined in finance services.

**Why:** Ledger integrity without a full accounting period engine yet.

---

## ADR-018 — Notifications platform (N1+)

**Decision:** Cross-module notifications are a first-class platform under `lib/services/notifications/`. Domains emit via `emitNotification` **after** successful business transactions (Option A — separate TX, fail-open). Channels: IN_APP + SMS + EMAIL in v1; `PUSH` enum reserved. `NotificationEventKey` is a Prisma enum. Templates use `subject` / `titleTemplate` / `bodyTemplate`. Preferences are lazy (no row = enabled). Delivery `destination` stores masked values only. `payload` is display snapshot only. Unread count uses a single service entry + per-request `cache`. List APIs paginate with `page` / `pageSize` / `status`. Badge refreshes on focus and route change — no global poll. Atomic dispatch claim (`PENDING → SENDING`) and real providers ship in N4, not N1.

**Why:** Reusable, loosely coupled alerts without blocking domain writes; compile-safe event keys; privacy-safe destinations.

**Implications:** N1 = platform only. N2/N3 = thin domain emit hooks via per-domain `notify.ts`. Never put notification business rules in React components. Never use `payload` as source of truth.

**Status:** Accepted (N1 shipped 2026-07-16; N2 shipped 2026-07-16).

---

## ADR-019 — N2 domain emit pattern (tickets + recruitment)

**Decision:** Domain modules emit via `safeEmitNotification` only from **public** service methods after successful `$transaction`. Nested transaction helpers (e.g. `createTicketInTransaction`) do not emit. Per-domain `notify.ts` encapsulates recipient resolution and template vars. Ticket creation uses strategy A: `TICKET_CREATED` only when assignee present (or dept operators); `TICKET_ASSIGNED` / `TICKET_REASSIGNED` only from `reassignTicket`. Recruitment `RECRUITMENT_SUBMITTED` notifies all active `SUPER_ADMIN` + `CRM_SUPPORT_AGENT`. Actor excluded from recipient lists where specified.

**Ticket email enrich (2026-08-08):** `TICKET_CREATED` EMAIL/IN_APP templates carry detail vars (`body`, `priority`, `departmentName`, `creatorName`); SMS stays short. Staff reply to requester uses dedicated `TICKET_STAFF_REPLIED` (IN_APP + EMAIL, no SMS); other parties keep `TICKET_REPLY`. After create/reply emit, tickets call fail-open `kickEmailDispatch` (still Option A / ADR-021). Email HTML links are absolutized in dispatch resolve via `toAbsoluteUrl`. Catalog templates are upserted on VPS seed via `scripts/sync-notification-templates.ts`.

**Why:** Prevents duplicate notifications, nested-TX emit before outer commit, and scatters recipient logic.

**Status:** Accepted (N2 shipped 2026-07-16; ticket email enrich 2026-08-08).

---

## ADR-020 — N3 domain emit pattern (finance + operations)

**Decision:** Finance emits `TRANSACTION_VOIDED` only (not `TRANSACTION_CREATED`). Ops emits status/comment/participant/report events via `lib/services/operations/notify.ts`. `SITE_VISIT_REPORTED` fires on first report creation only — not when status later becomes `REPORTED`. `SITE_VISIT_STATUS_CHANGED` targets participants; `SITE_VISIT_REPORTED` targets ops managers.

**Why:** Low noise for finance; distinct audiences for report vs status; mirrors N2 fail-open pattern.

**Status:** Accepted (N3 shipped 2026-07-16).

---

## ADR-021 — N4 async delivery infrastructure

**Decision:** SMS/EMAIL delivery is asynchronous. `emitNotification` creates `PENDING` rows only. Dispatch claims rows with PostgreSQL `FOR UPDATE SKIP LOCKED` (`PENDING → SENDING`), resolves raw destinations from `User` (never masked `destination`), sends via `lib/providers/sms` and `lib/providers/email`, and finalizes `SENT` / `FAILED` / retry (`PENDING` + `nextAttemptAt`). Stale `SENDING` rows recover via `updatedAt` timeout. Sequential sends in v1. Emit-time `NOTIFICATIONS_*_ENABLED` flags are not re-checked at dispatch. Manual (`SUPER_ADMIN`) and cron (`CRON_SECRET`) endpoints call `processDispatchBatch()`.

**N4b (2026-07-17):** SMS gateway selection stays inside `lib/providers/sms`. Primary gateway is `SMS_PROVIDER` (`console` | `melipayamak` | `ippanel` | `farazsms`). Optional `SMS_PROVIDER_FALLBACK` wraps a composite provider that retries only on **transient** primary failures (CONFIG errors do not fall through). Dispatch and OTP continue to call `getSmsProvider()` only — no hardcoded gateway names in claim/send. Delivery admin observability/ops (N4b M1–M3) are SUPER_ADMIN-only and do not change Option A emit semantics.

**Why:** Option A separation; no duplicate sends under concurrency; privacy-safe storage with real sends at dispatch time; multi-gateway without rewriting the queue.

**Status:** Accepted (N4 shipped 2026-07-16; N4b M1–M4 COMPLETE 2026-07-17).

---

## ADR-022 — Payroll domain boundaries and ledger bridge

**Decision:** Payroll is a separate bounded context. P1–P4 ship foundation,
engine, approval, and the aggregate ledger bridge. P5 adds PAID-only employee
self-service from immutable line snapshots, private cached PDF payslips,
employee notification, admin reports, and permissioned CSV exports. `EMPLOYEE`
is a capability via `EmployeeProfile`, not a Role. No full GL/ERP.

**Why:** Structured pay without replacing Finance Phase 1 or bloating into accounting software.

**Status:** Accepted (P1–P5 shipped 2026-07-17). Full text: `docs/architecture/ADR-022-payroll-domain-boundaries-and-ledger-bridge.md`.

---

## ADR-023 — Operations calendar feed and domain-owned reports

**Decision:** Daily Operations P5 remains inside the operations bounded
context. A unified read-only calendar feed maps `FieldMission` and `SiteVisit`
rows without creating a new persistence model. UTC `scheduledAt` bounds are
authoritative; dates are presented as Jalali. Null mission schedules appear in
an explicit unscheduled panel. Operational summary, overdue, project, and
inspector workload reports live under `lib/services/operations/reports/`.

FIELD_INSPECTOR reads reuse assigned-project scope and never include missions.
CSV exports are streaming UTF-8 BOM files and are limited to SUPER_ADMIN and
OPERATIONS_MANAGER. No ticket, CRM, finance, notification, or dashboard
integration is introduced.

**Why:** The calendar and reports are projections over existing indexed
operations data. Keeping them domain-owned avoids a premature cross-module
Insights bus and preserves ADR-011 soft coupling.

**Implications:** Calendar ranges are bounded; calendar v1 is read-only;
overdue mission predicates are shared with dashboard counters; no schema
migration is required. Cross-module charts remain a separate future module.

**Status:** Accepted (Daily Operations P5 shipped 2026-07-17).

---

## ADR-024 — Organization administration and routing membership

**Decision:** Organization administration is a bounded admin surface under
`lib/services/crm-admin/` and `/admin/organizations`. SUPER_ADMIN and
HR_MANAGER are the only authorized roles. Companies and projects use guarded
soft deactivation. Existing `ProjectAssignment` and `DepartmentOperator` join
tables remain the sources of truth for operations project scope and ticket
routing membership.

Department operator administration accepts active, non-external staff and
rejects duplicate membership. Removal runs in a serializable transaction with
retry and cannot delete the final operator. M4 adds `Department.isActive` with
an additive, default-true migration because the active-department assignment
invariant was not representable in the prior schema.

**Why:** Operations and ticket routing already consume these rows directly.
Administering the existing records avoids seed/DB-only workflows without
introducing a second routing or access model. Preserving at least one operator
prevents new tickets from silently losing automatic assignment.

**Implications:** Ticket auto-assignment, round-robin cursor handling,
notification recipient resolution, and visibility rules are unchanged.
Department CRUD, role/user administration, reactivation, bulk membership,
notifications, and analytics remain separate future scope.

**Status:** Accepted (CRM Admin M1–M4 shipped 2026-07-17).

---

## ADR-025 — Dashboard composition, short-TTL cache, and chart-ready DTOs

**Decision:** Dashboard & Insights is a composition layer over domain-owned
services (`lib/services/dashboard/`). Role → widget registry gates are
cross-checked against existing domain permission helpers. M3 introduces:

1. **Short-TTL composition cache** via `unstable_cache` (45s), tagged
   `dashboard`, keyed by `role + userId + Jalali month`. FIELD_INSPECTOR
   payloads always bypass the cache. Session/auth objects and permission
   matrices are never cached as standalone payloads.
2. **Chart-ready DTOs** (`labels` + `datasets`) for payroll, finance, ticket,
   and operations trends. No chart library and no chart rendering in M3.
   Finance trend requires finance **report** ACL (SUPER_ADMIN /
   FINANCE_MANAGER), not mere finance counters access.
3. **Optional summary API** `GET /api/dashboard/summary` returns the same
   composed payload as the RSC page (`getDashboardSummary` alias). No
   duplicated queries and no ACL widening.

On-demand invalidation uses `revalidateTag("dashboard", { expire: 0 })` plus
`revalidatePath("/dashboard")` from mutating domain actions.

**Why:** Executive KPIs should reuse domain SSoT without a second analytics
schema, while protecting per-user inspector scope and accountant report
boundaries. Short TTL + tag expiry is enough before any chart-library lock-in.

**Implications:** Chart library choice remains deferred. Long-lived caches,
websockets, background KPI materialization, and analytics warehouses stay out
of scope. M4 adds accessible loading/empty states and semantic UI polish
without changing these boundaries.

**Status:** Accepted (Dashboard M1–M4 shipped 2026-07-17). Full text:
`docs/architecture/ADR-025-dashboard-composition-and-caching.md`.

---

## ADR-026 — Dashboard chart rendering (recharts, client-only)

**Decision:** Chart **rendering** over the existing M3 chart-ready DTOs uses
**recharts**, mounted only as client islands. Hard rules for this and any
future chart work:

1. **Library:** `recharts` (lightweight SVG charts). No Chart.js canvas bridge
   and no full d3 BI suite for dashboard trends.
2. **Client-only / lazy-load:** every chart is a `"use client"` component
   loaded through `next/dynamic(..., { ssr: false })` with a lightweight
   skeleton fallback so recharts never enters the server bundle and is not
   fetched for roles that never mount that island.
3. **DTO contract:** render only fields already returned by
   `getDashboardOverview` / `GET /api/dashboard/summary`. Do not reshape DTOs
   or add series fields in `charts.ts` without a follow-up ADR.
4. **Mount gate:** always `overview.charts.<domain> != null`. Never re-derive
   a role check inside a chart component. Finance trends remain gated by
   finance **report** ACL (`canAccessFinancialReports`) so ACCOUNTANT receives
   `charts.finance: null` and never mounts the finance chart.
5. **RTL / Jalali:** Jalali labels from DTOs are reused verbatim. Plot geometry
   uses an LTR container so axis layout stays readable without fighting
   recharts RTL quirks.
6. **Accessibility / isolation:** each chart uses `chart-shell` with an
   `sr-only` data summary and a component error boundary so one failed chart
   cannot take down the dashboard.

**Why:** M1–M4 proved composition, cache isolation, and DTO shape before
locking a UI library. Client-only lazy loading preserves Sprint 4 bundle
discipline. Null-gate mounting keeps ACL authority in services (ADR-004 /
ADR-025) and prevents the ACCOUNTANT finance-report leak called out in the
dashboard plan.

**Implications:** Payroll, finance, ticket, and operations trend bars ship as
a follow-on (plan M5), not a new top-level product track. Domain services,
summary API shape, and FIELD_INSPECTOR cache bypass remain unchanged. Derived
presentation values (for example net from income−expense) may be computed in
the client chart only if product asks — never by inventing DTO fields.

**Status:** Accepted (Dashboard chart rendering follow-on / M5 shipped
2026-07-20).

---

## ADR-027 — Finance report filtering, streaming CSV, and export access

**Decision:** Finance Phase 2 uses one validated query pipeline
(`parseFinanceReportQuery` / `buildFinanceReportWhere`) for HTML reports,
transaction CSV, and summary CSV. Summary aggregation is shared through
`aggregateFinanceReports`, so identical filters produce identical HTML and CSV
totals.

Supported filters are `from`, `to`, `type`, `category`, `status`, and `source`.
Omitted dates retain the rolling 12-month default; explicit ranges are capped
at 36 months and invalid/inverted ranges return validation errors. Month labels
and displayed dates use the Jalali calendar.

CSV downloads are authenticated, private `no-store`, Excel-compatible UTF-8
BOM streams with quoted cells and formula-injection mitigation. Finance report
and export access is granted to SUPER_ADMIN, FINANCE_MANAGER, and ACCOUNTANT
and enforced in services. Dashboard finance trends remain separately gated to
SUPER_ADMIN and FINANCE_MANAGER.

**Why:** Finance reports and exports must not drift in filter semantics or
totals. ACCOUNTANT requires the same report/export workflow used by finance
managers, while private responses and service-level ACL prevent direct API
access by unrelated roles.

**Implications:** Finance Phase 2 adds no schema or migration. `Transaction`
remains the source of truth, including read-only payroll-sourced entries.
CSV BOM/escape streaming helpers are shared at `lib/utils/csv-stream.ts`
(domains re-export for stable import paths). Remaining debt: in-memory row
loading before streaming, and optional ledger export shortcuts.
Pending-check due-date semantics are corrected in **ADR-045** (no longer
inherit report `createdAt` window). XLSX, background jobs, and broader
dashboard chart changes remain outside this decision.

**Status:** Accepted (Finance Phase 2 M1–M4 shipped 2026-07-17; CSV util
consolidation 2026-07-18).

---

## ADR-028 — Search and global audit ledger

**Decision:** Search & Global Audit uses a hybrid model. Existing domain
`*Event` tables remain the source of truth for entity-local timelines; an
append-only `AuditEvent` is the parent-independent global ledger and search
projection. Primary business rows remain current-state truth, so this is not
event sourcing.

Domain/global dual-writes are synchronous and fail-closed in the same
database transaction. Eventual consistency is limited to the M1 federated
transition (empty ledger or `AUDIT_FEED_FEDERATED=1`), labelled historical
backfill, and explicit repair. `AuditEvent` owns the global feed, bounded
exports, actor/profile activity, sanitized search, actor-at-time snapshots,
and archival state.

M2 shipped additive migration `20260717210000_audit_event_ledger` with
`AuditModule` / `AuditSensitivity` (`PUBLIC` \| `INTERNAL` \| `SENSITIVE`) and
fields `eventType`, `summary`, `searchText`, `metadata`, `occurredAt`. Dual-
write covers the seven existing domain event append paths. SUPER_ADMIN feed
prefers the ledger.

M3 ships fail-closed gap-domain emissions for `USER_ADMIN`, `CRM_ADMIN`, and
notification administration (`NOTIFICATIONS`), plus staff actor-only
`/profile/activity` over `AuditEvent` (default 90 days, max 366 days).

M4 ships SUPER_ADMIN streaming CSV export (`GET /api/admin/audit/export`)
with ADR caps (90 days, 10_000 rows, private no-store, no raw metadata) and
an explicit ops retention entrypoint that dry-runs by default and may delete
only expired `AuditEvent` rows (configurable months; default 36). Domain
`*Event` tables are never purged by retention. No cron. Soft `archivedAt`
was not introduced. `SYSTEM` writers, detail pages, free-text entity search,
manager-scoped feeds, and historical backfill remain deferred follow-ons.

Global audit and export are `SUPER_ADMIN`-only in v1. Active non-external staff
may receive actor-only self activity; `EXTERNAL_USER` has no audit access. PII
and payroll details are allowlisted and masked at write time, search excludes
raw identifiers and free-form sensitive content, and responses are private
`no-store`.

Audit summary rows are retained until an authorized retention run deletes
expired ledger rows. Deleting a business parent must not cascade to
`AuditEvent`. User Administration M4 is folded into atomic `USER_ADMIN`
`AuditEvent` emissions; no standalone `UserEvent` or ADR-026 is required.
ADR-006 remains the domain-timeline decision, while ADR-028 owns global
ledger/search responsibilities.

**Status:** Accepted (Search & Global Audit M0–M4 / v1 COMPLETE 2026-07-17).
Full text: `docs/architecture/ADR-028-search-audit-ledger.md`.

---

## ADR-029 — Global Search & Discovery architecture

**Decision:** Global Search discovers **current-state** business objects via a
**Hybrid** strategy: federated domain adapters for v1 (M1–M2), with an optional
additive `SearchDocument` / Postgres FTS path only after measured need (M3).
Remote engines (Elastic/OpenSearch/Meili) are out of v1.

v1 domains: Users, Companies, Projects, Tickets (server-side `q` required),
Recruitment, Missions, Site Visits, Payroll employees/runs, Financial
Transactions, and SUPER_ADMIN-only **Audit Event** activity hits. Notifications
inbox, file/OCR content, and reply/SMS corpora are excluded. `AuditEvent` is
never the entity index and does not authorize entity access (ADR-028 boundary).

ACL stays domain-owned in services. Client `types` filters only narrow.
Ranking is deterministic (exact/prefix → starts-with → contains → recency →
domain weights) with per-domain caps. Limits: `q` 2–100 chars, default 20 /
max 50 hits, 5 per domain, private `no-store`. Normalized `SearchHit` DTO only.

**Status:** Accepted (Global Search M0 2026-07-17). Full text:
`docs/architecture/ADR-029-global-search-discovery.md`.

---

## ADR-030 — Website CMS bounded context

**Decision:** Public marketing content is managed through a new **Website** bounded context (`lib/services/website/`, Prisma `Website*` models, `/admin/website/**`) isolated from ERP operational domains. SUPER_ADMIN may manage CMS today; a future CONTENT_EDITOR capability is reserved but not implemented. Public pages consume Website public loaders that prefer published CMS rows and **fall back** to static `lib/website/*-content.ts` modules until content is published. Public portfolio pages remain editorial and must never treat CRM `Project` as the portfolio model. Marketing media uses the existing storage provider with paths under a website namespace — never private recruitment/payslip roots. Recruitment `/cooperate` remains the only application capture path; Website Forms may reference it but must not reimplement it. Gap audit dual-writes use `AuditModule.WEBSITE`.

**Why:** Design sprint Phase 5 requires non-engineers to edit public content without redeploying TypeScript content modules, while preserving ERP freeze and ADR-015 presentation boundaries.

**Implications:** Additive Prisma migrations only; no auth redesign; no ERP search reuse for anonymous visitors; section-based pages (`WebsitePage` + `WebsiteSection`) rather than a free-form page builder; Blog and News are distinct `WebsitePostKind` values.

**Status:** Accepted (Website Sprint 6 — 2026-07-18).

---

## ADR-031 — Website CMS core engine workflow

**Decision:** Website CMS content uses a shared **draft → schedule → publish → archive** workflow (`WebsitePublishStatus`), **soft delete** via `deletedAt` (with slug/path rewrite to free uniqueness), service-layer **slug uniqueness** checks for active rows, gap **audit** dual-writes (`AuditModule.WEBSITE`), and **publish-only** notification hooks via additive `NotificationEventKey.WEBSITE_CONTENT_PUBLISHED` (catalog under `SYSTEM`; emit through existing `safeEmitNotification` — no dispatch/provider redesign). `WebsiteFormSubmission` persists public form intake without replacing Recruitment. `locale` columns (`default "fa"`) and `WebsiteRevision` reserve multi-language and rollback without schema redesign. Conceptual sprint names map to Prisma models: BlogPost/NewsPost → `WebsitePost`; SeoMetadata → `WebsiteSeo`; RedirectRule → `WebsiteRedirect`; Category/Tag/Media/Menu/MenuItem → `WebsiteCategory`/`WebsiteTag`/`WebsiteMedia`/`WebsiteMenu`/`WebsiteMenuItem`.

**Why:** Sprint 7 requires a long-term CMS engine that powers every public page while keeping ERP domains frozen and avoiding Elementor-style builders.

**Implications:** Admin CRUD under `/api/admin/website/**` and thin Server Actions call the same services; public loaders filter `deletedAt: null` + `PUBLISHED`; hard delete of media bytes is an explicit purge path only.

**Status:** Accepted (Website Sprint 7 — 2026-07-18).

---

## ADR-032 — Website public content resolver + static fallback

**Decision:** Marketing pages consume CMS exclusively through `lib/services/website/*-loader.ts` (and `public/content.ts` for posts). Loaders resolve published `WebsitePage` sections / posts / menus / SEO / media first; when CMS content is missing or empty they **fall back** to the existing static modules under `lib/website/*`. Static modules are retained as the safe-deployment safety net until editors publish equivalent CMS content. Public portfolio remains CMS editorial only and never reads ERP CRM `Project`. Header/footer menus come from Menu Builder locations with `lib/website/nav.ts` fallback. Media bytes for covers are served only via `/api/website/media/[id]` for `WebsiteMedia` under the `website/` storage namespace.

**Why:** Sprint 9 transitions the brochure site from TypeScript placeholders to CMS without risking empty public pages on first deploy.

**Implications:** Page views are async Server Components; `generateMetadata` uses `buildCmsMetadata`; site search and sitemap prefer CMS loaders; secondary pages (careers, contact, FAQ, gallery, certificates, downloads) keep static body content until section seeds exist, but SEO already reads CMS when configured.

**Status:** Accepted (Website Sprint 9 — 2026-07-18).

---

## ADR-033 — Website marketing automation (leads, campaigns, landings)

**Decision:** Marketing automation extends the **Website** bounded context only. `WebsiteLead` is the marketing CRM entity (status funnel + source + soft `ticketId` / `formSubmissionId` links — **no Ticket FK**). `WebsiteCampaign` stores UTM fields and attributes leads/landings. Landing pages are `WebsitePage` rows with additive `pageKind=LANDING`, served at `/lp/:slug` via existing section JSON (hero/sections/CTA) — not a separate page-builder engine. CTA tracking continues through `WebsiteAnalyticsEvent` (`cta_click` + metadata). Newsletter double opt-in / unsubscribe stay Website-owned with ESP send as a **log placeholder** (no Notifications architecture change). SEO Search Console (`WebsiteSeoIssue`, `WebsiteNotFoundHit`) and personalization (first-party `localStorage` visit counter + server recommendations) remain anonymous/marketing-scoped. Optional ERP Ticket creation continues exclusively via existing `createTicketInTransaction` intake.

**Why:** Sprint 13 requires a complete marketing platform without redesigning ERP CRM, Payroll, Finance, Notifications, or the CMS publish/fallback model (ADR-030/031/032).

**Implications:** Additive Prisma migration only; SUPER_ADMIN CMS ACL unchanged; public routes allowlisted (`/lp/*`, newsletter confirm/unsubscribe); charts/counters derive from Website analytics + lead services — not the ERP Dashboard.

**Status:** Accepted (Website Sprint 13 — 2026-07-19).

---

## ADR-034 — Website enterprise experience (i18n, workflow, roles, CDN, QA)

**Decision:** Sprint 14 enterprise capabilities stay inside the **Website** bounded context. Multi-language is CMS-ready via `WebsiteLocale` + `translationGroupId` (default `fa`) without locale-prefixed route redesign. Editorial workflow extends `WebsitePublishStatus` with `IN_REVIEW` / `APPROVED` while preserving draft → schedule → publish → archive semantics (ADR-031). Media gains folders/tags/alt/replace-with-versions; public bytes remain under the `website/` storage namespace with optional **CDN URL abstraction** (`WEBSITE_CDN_BASE_URL` or `website.cdnBaseUrl` setting) — origin `/api/website/media/[id]` remains the fallback. Dynamic forms are admin-built `CUSTOM` forms with typed field JSON, rendered at `/forms/:slug`, still submitting through existing intake. Website-specific access uses `WebsiteCmsMembership` + capability checks; **ERP `Role` enum is unchanged** (SUPER_ADMIN retains full access). Scheduled publish/expire is processed by `processWebsiteSchedule`. QA diagnostics live under `/admin/website/qa`. Public loaders continue CMS-first with static fallback and publish-only visibility including `expiresAt` (ADR-032).

**Why:** Deliver enterprise editorial/ops features without redesigning Website architecture or touching ERP domains.

**Implications:** Additive Prisma migration only; thin Route Handlers / Server Actions; services under `lib/services/website/**`; ADR-015 presentation tokens unchanged.

**Status:** Accepted (Website Sprint 14 — 2026-07-19).

---

## ADR-035 — Website customer experience & personalization

**Decision:** Customer experience features remain inside the **Website** bounded context. Anonymous engagement uses first-party `localStorage` / `sessionStorage` only (recently viewed, favorites, compare list, banner dismiss) — **no consent cookies** and no ERP identity coupling. Advanced public search builds on the existing marketing content index with fuzzy ranking, autocomplete (`/api/website/search/suggest`), trending queries from `WebsiteAnalyticsEvent`, and suggestion chips — never ERP federated search (ADR-029 stays ERP-only). Smart recommendations score published CMS/static content (blog, news, services, editorial projects). Global announcements are CMS-managed `WebsiteAnnouncement` rows rendered as sticky banners. Contextual CTAs and share center are presentation helpers under marketing chrome (ADR-015 tokens). Analytics widgets are derived counters on the existing Website analytics dashboard. Core Web Vitals polish is limited to caching/prefetch headers and existing `next/image` pipelines — no architecture redesign. CMS-first + static fallback (ADR-032) and prior Website ADRs remain valid.

**Why:** Increase engagement and conversions without redesigning Website BC or touching ERP domains.

**Implications:** Additive Prisma migration for announcements only; thin public APIs; services under `lib/services/website/**`; favorites/recent are device-local and intentionally non-sync.

**Status:** Accepted (Website Sprint 15 — 2026-07-19).

---

## ADR-036 — S3-compatible object storage provider

**Decision:** Private ERP file storage gains a second `StorageProvider`
implementation selectable via `STORAGE_PROVIDER=s3`. Uses AWS SDK v3 modular
packages (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) against any
S3-compatible endpoint (`endpoint` + optional `forcePathStyle`) — not
AWS-only. Domain-prefixed object keys are unchanged from the local layout.
`STORAGE_PROVIDER=s3` fails fast when required `S3_*` env vars are missing;
unknown provider values throw — no silent fallback to local.

Authenticated **private** downloads keep existing domain ACL checks unchanged.
Byte delivery branches on provider mode: **local** streams through the Next.js
server; **S3** returns **302** (temporary) redirect to a short-TTL presigned
GET URL issued only after ACL succeeds. TTL is server-config only
(`S3_PRESIGNED_TTL_SECONDS`, clamped 10–900s, default 60). Internal service
reads use `storage.read()`; HTTP routes use `privateFileDownloadResponse`.

**Non-goals (explicit):** Public marketing website media
(`GET /api/website/media/[id]`) is **out of scope** for this ADR — different
security/caching profile; short presigned URLs defeat CDN/browser caching for
non-sensitive public content. A separate ADR is required before S3-backed
public media or long-lived signed URL strategies. No local→S3 migration script
ships in this track.

**Why:** Production private attachments (recruitment, finance, site visits,
payslips) need object storage without vendor lock-in, while preserving the
existing provider interface so domain services stay provider-agnostic.

**Implications:** Zero schema migration. M2 required fixing callers that used
`resolveAbsolute()` + raw Node fs APIs (valid only for local disk). Category C
website route unchanged. `getPresignedDownloadUrl` maps `fileName`, `mimeType`,
and `disposition` to `ResponseContentDisposition` / `ResponseContentType` on
the underlying `GetObjectCommand`.

**Status:** Accepted (shipped 2026-07-20).

---

## ADR-037 — Configurable RBAC (App Roles + Permission Catalog)

**Decision:** Authorization evolves from a fixed Prisma `Role` enum alone to a
**hybrid** model: a **code-owned permission catalog** plus admin-managed
`AppRole` packs (`AppRolePermission`). `User.appRoleId` is the assignment
target; `User.role` remains as a **compatibilityRole sync** for unmigrated
ACL. Services migrate incrementally to `hasPermission` / `assertPermission`
(ADR-004 preserved). Admins cannot invent permission keys the code does not
enforce. System roles are seeded mirrors of the enum; custom roles are
soft-deactivatable. Full design: `docs/architecture/ADR-037-configurable-rbac.md`.
Plan: `docs/features/rbac/rbac-implementation-plan.md`.

**Why:** Product needs admin-defined role packs without an unsafe free-form
permission engine or a big-bang rewrite of every `actor.role` check.

**Implications:** Dual-read bridge remains until all users have `appRoleId`;
membership models (DepartmentOperator, ProjectAssignment) stay outside RBAC
(ADR-024). Verify scripts: `scripts/verify-rbac-m2.ts` … `m4.ts`.

**Status:** Accepted (2026-07-22) — **M0–M4 COMPLETE**.

---

## ADR-038 — Messenger bounded context

**Decision:** Internal staff messenger is a dedicated bounded context under
`lib/services/messenger/` (thin APIs + `/messenger` end-user UI +
`/admin/messenger` admin). Room kinds are `DEPARTMENT` (synced from org
membership), `GROUP`, and `CHANNEL`, with `postPolicy` `ALL_MEMBERS` |
`ADMINS_ONLY` (composer gated). Active `OPERATIONS_MANAGER` / `SUPER_ADMIN`
users are omnipresent ADMIN members on every room and cannot be removed.
Receipts (`ChatMessageReceipt`) and presence (`UserPresence` + heartbeat;
online ≈ lastSeen within 2 minutes) use polling — no WebSocket in v1.
`MESSAGE_RECEIVED` is IN_APP-only under `NotificationCategory.MESSENGER`
(Option A emit after `sendMessage` commits). CRM Admin stays frozen: only
best-effort, non-blocking `ensureDepartmentChatRoom` hooks after operator /
manager mutations. Full design:
`docs/architecture/ADR-038-messenger-bounded-context.md`. Plan:
`docs/features/messenger/messenger-implementation-plan.md`. QA: `docs/features/messenger/messenger-m6-qa-checklist.md`.

**Why:** Staff need department and ad-hoc chat with read/unread and presence
without realtime transport, SMS noise, or CRM Admin rewrites.

**Implications:** Permission keys `messenger.*` (ADR-037); EXTERNAL_USER has no
access; SMS/EMAIL chat channels or WebSocket require a new ADR; CRM sync
failures must never fail org mutations.

**Status:** Accepted (2026-07-28) — **Messenger M1–M6 COMPLETE** (pending
stakeholder review of ADR-038).

---

## ADR-039 — User self-service profile and private avatars

**Decision:** Self-service profile (name, email, avatar) with `User.avatarStorageKey` in private storage; authenticated avatar GET for any active session user; circular `UserAvatar` shared with messenger. Mobile is read-only on self-service.

**Why:** Users must complete identity and show faces in messenger without public CDN exposure.

**Implications:** Additive schema; `lib/services/profile/`; see `docs/architecture/ADR-039-user-profile-and-avatar.md` and `docs/features/profile/implementation-plan.md`.

**Status:** Accepted (2026-07-28).

---

## ADR-040 — Secondary password login (per-user entitlement)

**Decision:** Additive mobile+password Credentials path gated by `passwordLoginEnabled` + `passwordHash`. Only SUPER_ADMIN toggles entitlement and set/resets passwords; entitled users may change password from profile. OTP remains always available (ADR-013).

**Why:** SUPER_ADMIN operational access without SMS; controlled extension to other users.

**Implications:** Hash with argon2id (or bcrypt); rate-limit failures; see `docs/architecture/ADR-040-secondary-password-login.md` and `docs/features/password-login/implementation-plan.md`.

**Status:** Accepted (2026-07-28).

---

## ADR-041 — Floating website ticketing widget (OTP-gated)

**Decision:** Always-on floating support widget on marketing/public pages only
(`WebsiteShell`). CSS 3D launcher (no Three.js). OTP via existing auth APIs;
then name + question → session-owned `Ticket` with `TicketSource.SUPPORT`.
Portal `(app)` chrome unchanged. Anonymous contact intake remains parallel.
Full design: `docs/architecture/ADR-041-website-floating-ticketing-widget.md`.
Plan: `docs/features/website-ticketing-widget/implementation-plan.md`.

**Why:** Landing visitors need a persistent, eye-catching ticket path with
verified mobile ownership without polluting ERP UI or inventing a second auth stack.

**Implications:** Mount only outside `(app)`; reuse OTP + `createTicket`;
coordinate z-index with sticky CTA; respect `prefers-reduced-motion`.

**Status:** Accepted (2026-07-28) — **M0–M5 COMPLETE**.

---

## ADR-042 — Dashboard “Today’s Activity” (reuse WebsiteAnalyticsEvent)

**Decision:** Add a role-composed dashboard widget for **today’s** website page
views, user signups, and tickets created — without a new analytics warehouse,
`AuditEvent` page-view spam, or a marketing `SiteVisit` table.

1. **Page views** reuse existing first-party `WebsiteAnalyticsEvent`
   (`eventType: "page_view"`) from Website Sprint 15 / ADR-035.
2. **Signups / tickets** are Prisma counts on `User.createdAt` /
   `Ticket.createdAt` for the local calendar day (tickets via
   `ticketWhereForRole`).
3. Widget gate is **composed** from existing permissions (Website CMS access,
   `users.read`, `dashboard.tickets`). Forbidden metrics are `null`.
4. Payload uses ADR-025 cache discipline (45s, `dashboard` tag, role + user
   key). Client refresh polls `GET /api/dashboard/summary` on that same TTL.
5. Chart `kind` gains `"today_activity"` (hourly multi-series) rendered with
   existing **recharts** client islands (ADR-026). **No migration.**

Full text: `docs/architecture/ADR-042-dashboard-today-activity.md`.

**Why:** Capture already exists in the Website BC; inventing a second hit log
or overloading the security ledger would recreate “second sources of truth.”

**Implications:** ACCOUNTANT / FIELD_INSPECTOR stock packs stay without the
widget. CRM agents may see tickets-only. Page-view freshness follows the short
TTL (mutations already invalidate for tickets/users).

**Status:** Accepted (2026-07-30) — Dashboard M6 follow-on.

---

## ADR-043 — ERP analytics capture enrichment + `analytics.read`

**Decision:** Enrich first-party `WebsiteAnalyticsEvent` (additive nullable
columns: `visitorHash`, raw `userAgent`, `referrer`, UTM trio, ingest
`trafficSource`) and expose ERP analytics via
`GET /api/admin/analytics`, gated by catalog permission **`analytics.read`**
(Option A: full page views + org-wide signups/tickets). Unique visitors use a
**consent-gated** `kds_vid` HttpOnly cookie + HMAC before storage — an explicit
change from ADR-035’s “no consent cookies” stance for analytics identity only.
Minimal `POST /api/website/analytics/consent`; no full CMP UI in this step.
Raw UA retention/purge is documented debt, not implemented.

Full text: `docs/architecture/ADR-043-erp-analytics-capture-and-permission.md`.

**Why:** Full analytics needs unique visitors / source / device without a
warehouse; consent is required for a durable visitor cookie; RBAC must stay
catalog-driven (ADR-037).

**Implications:** Capture enrichment + `/admin/analytics` UI + nav shipped.
Dashboard widget ACL (ADR-042) unchanged. Historical events lack new fields
until post-deploy traffic + consent. Unique visitors under-count without
consent.

**Status:** Accepted (2026-07-30) — capture + API + `/admin/analytics` UI.

---

## ADR-044 — Ticket SLA, due dates, and escalation

**Decision:** Ticket-domain SLA with `Department.defaultSlaHours` × priority
multipliers, stored `dueAt` + `dueAtSource` (`MANUAL` \| `SLA`),
`slaHoursApplied` snapshot, set-once `slaBreachedAt`. Manual dues are never
overwritten by policy recompute. Null `dueAt` = un-SLA'd (excluded from KPIs;
no backfill). Buckets: on-track / at-risk (&lt;20% remaining) / breached.
Cron `POST /api/cron/tickets/sla-sweep` idempotently emits
`TICKET_SLA_AT_RISK` / `TICKET_SLA_BREACHED` (Option A) to department manager
(else operators); timeline events `SLA_AT_RISK` / `SLA_BREACHED` / `ESCALATED`.
Dashboard replaces the 7-day age proxy with dueAt predicates; `charts.tickets`
gains `breached` + `at_risk` datasets (documented, not silent).

Full text: `docs/architecture/ADR-044-ticket-sla-and-escalation.md`.
Plan: `docs/features/tickets/ticket-sla-implementation-plan.md`.

**Why:** Roadmap #1; remove temporary overdue proxy; keep soft BC boundaries.

**Implications:** Additive migration only; schedule sla-sweep cron alongside
notification dispatch; ensure `/api/cron/*` is middleware-allowlisted (see
ops incident doc if deploying to an environment that ran cron before 2026-07-31).

**Status:** Accepted (2026-07-31) — **COMPLETE** (backend + UI + live verify).

---

## ADR-045 — Cashflow Forecast + Check Calendar

**Decision:** Deterministic finance projections (overdue + 0–30 / 31–60 /
61–90) over non-voided CHECK `checkDueDate` rows and unpaid GENERATED+
payroll runs (`period.endDate`), soft-composed via payroll public services.
Finance-owned check calendar (ADR-023 pattern, no ops import). Pending-check
HTML report queries by due date (fixes ADR-027 debt). ACCOUNTANT included via
existing finance ACL. Dashboard teaser `cashflowForecast` null-gated. **No
migration.** Standalone page `/admin/financial/forecast` + dashboard teaser.

Full text: `docs/architecture/ADR-045-cashflow-forecast-and-check-calendar.md`.
Plan: `docs/features/finance/cashflow-forecast-implementation-plan.md`.

**Why:** Roadmap #3; known obligations without ML or payroll/finance merge.

**Implications:** Report pending list can include older-created checks; payroll
series null without `payroll.admin`; primary surface `/admin/financial/forecast`.

**Status:** Accepted (2026-07-31) — **COMPLETE** (backend + UI + live verify).

---

## ADR-046 — Personal Tasks bounded context

**Decision:** Personal Tasks / To-Do is a dedicated owner-scoped bounded
context under `lib/services/tasks/` (thin `/api/tasks/**` + `/tasks` UI).
`Task.userId` is always the actor; every service scopes to `actor.id`;
cross-user access is **NOT_FOUND** even for `SUPER_ADMIN` — no
`tasks.manage_all` in v1. Permission `tasks.self` is universal (including
`EXTERNAL_USER`). Reminders use `NotificationEventKey.TASK_REMINDER` under
new `NotificationCategory.TASKS` with defaults **IN_APP + EMAIL** (no SMS),
emitted via Option A; cron `POST /api/cron/tasks/remind` (`CRON_SECRET`)
claims `reminderSentAt`. Completing a `DAILY` task spawns one next PENDING
child in the same TX (`parentTaskId`, UTC +1 day date rules); cancel never
spawns. Mobile entry via More sheet / sidebar only — no new bottom-nav slot.
Full design: `docs/architecture/ADR-046-tasks-bounded-context.md`. Plan:
`docs/tasks-implementation-plan.md`. QA: `docs/tasks-m5-qa-checklist.md`.
M6: `docs/tasks-m6-report.md`.

**Why:** Personal productivity without turning Tasks into ticketing,
delegation, or admin oversight.

**Implications:** Any cross-user visibility requires a new ADR superseding
ADR-046. Dashboard today’s-tasks widget (**M6**) is a thin composition
projection gated on `tasks.self` (not `dashboard.*`). Reminder delivery
depends on tasks remind cron + notifications EMAIL dispatch. Re-seed system
AppRoles after deploy so DB packs include `tasks.self`.

**Status:** Accepted (2026-08-22) — **Tasks M1–M8 COMPLETE**.

---

## ADR-047 — Team Tasks bounded context

**Decision:** Assigned internal work is a **separate** BC under
`lib/services/team-tasks/` (thin `/api/team-tasks/**`). It does not write
personal `Task` and does **not** supersede ADR-046. Staff with
`tasks.team.read` see the board; `EXTERNAL_USER` / collaborating engineers
do not. Company-wide assign/edit is `tasks.team.assign` (CEO + Super Admin).
Department scope is `Department.managerId`. Assignee completes/reopens,
toggles checklist, snoozes, comments, attaches files. Site feature
`team_tasks` gates team APIs only — `/tasks` stays ungated. Full design:
`docs/architecture/ADR-047-team-tasks-bounded-context.md`.

**Why:** Managers need assignable to-dos without opening personal lists.

**Implications:** Re-seed system AppRoles and sync notification templates
after deploy. UI is tabs شخصی | تیمی on `/tasks` (team tab hidden when
the feature is off, or the actor is an external portal role, or they lack
`tasks.team.read`).

**Status:** Accepted (2026-08-22) — **Stage 1–4 COMPLETE**.

---

## How to amend

1. Add `ADR-0xx — Title` with Decision / Why / Implications / Status (`Proposed` | `Accepted` | `Superseded by ADR-0yy`).  
2. Update `handoff.md` if the change affects day-to-day coding rules.  
3. Do not delete prior ADRs — mark superseded.
