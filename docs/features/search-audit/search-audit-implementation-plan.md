# Search & Global Audit — Implementation Plan

> **Status:** COMPLETE (M0–M4) · CODE WRITTEN: YES  
> **Date:** 2026-07-17  
> **Authority:** Post–Finance P2 closeout; `docs/canon/project-spec.md`, `docs/canon/progress.md`,
> `docs/canon/implementation-plan.md`, `docs/canon/handoff.md`, ADR-001…028  
> **Depends on:** Existing domain `*Event` tables; Auth.js session freshness;
> service-level RBAC; payroll/ops/finance CSV export patterns  
> **Do not:** Rewrite domain timelines; adopt full event sourcing; expose
> non-SUPER_ADMIN roles to the v1 global feed (staff may only see actor-only
> `/profile/activity`); start manager-scoped feeds / detail / FTS without an
> ADR amendment

---

## 0. Executive verdict

| Question | Answer |
|----------|--------|
| Recommended persistence | **Option C — Hybrid** (domain `*Event` stay entity SSoT; new append-only `AuditEvent` for global search) |
| Migration required? | **Yes (additive)** for `AuditEvent` (+ enums) in M2. M3–M4 required none. |
| Ready to implement? | **COMPLETE.** Search & Global Audit v1 is shipped (M0–M4). |
| Next order | Optional v1.1 manager feeds / FTS / detail / SYSTEM / backfill |

**Why Hybrid:** Pure federation cannot cover User Admin / CRM Admin (no events today) and loses history when parents cascade-delete. A sole `AuditEvent` would duplicate or replace ADR-006 domain timelines. Hybrid keeps detail pages on domain events and adds a durable, indexed, searchable global ledger.

---

## 1. Audit of existing event ecosystem

### 1.1 Inventory (Prisma)

| Model | Parent | Actor index | Global `createdAt` index | Cascade on parent delete |
|-------|--------|-------------|--------------------------|--------------------------|
| `TicketEvent` | Ticket | Yes (`actorId`) | No (only `[ticketId, createdAt]`) | Yes |
| `RecruitmentEvent` | CooperationSubmission | **No** | No | Yes |
| `TransactionEvent` | Transaction | **No** | No | Yes |
| `MissionEvent` | FieldMission | **No** | No | Yes |
| `SiteVisitEvent` | SiteVisit | **No** | No | Yes |
| `PayrollRunEvent` | PayrollRun | Yes | No | Yes |
| `PayrollAccessEvent` | PayrollLine | Yes | No | Yes |

There is **no** `UserEvent`, `CrmAdminEvent`, `AuditEvent`, or `NotificationEvent` audit model.
`Notification` + `NotificationDelivery` are inbox/dispatch records, not a tamper-resistant audit stream.

Common shape: `id`, optional `actorId` (`onDelete: SetNull`), enum `type`, optional JSON `meta`, `createdAt`.

### 1.2 Writers (domain append)

| Domain | Append helper / pattern | Typical `meta` |
|--------|-------------------------|----------------|
| Tickets | `lib/services/tickets/events.ts` | source, assignee IDs, status from/to, replyId |
| Recruitment review | `lib/services/recruitment/review/events.ts` | reviewer IDs, status from/to, interviewId |
| Finance | `lib/services/financial/events.ts` | amount, changes, noteId, fileId/fileName |
| Missions | `lib/services/operations/missions/events.ts` | status/agency, field names, participant IDs |
| Site visits | `lib/services/operations/site-visits/events.ts` | projectId, status, reportId, fileId |
| Payroll runs | Direct `payrollRunEvent.create` in `lib/services/payroll/runs/**` | period, totals, skipped[], workflow from/to, ledger refs |
| Payslip access | `lib/services/payroll/employee/access.ts` | source API/PAGE/ACTION; download size |

Writes are generally paired with `$transaction` state changes (ADR-008).

### 1.3 Readers today

- Entity detail timelines only (ticket, recruitment, finance, mission, site visit, payroll run).
- One dedicated payroll events API: `/api/admin/payroll/runs/[id]/events`.
- **No** cross-domain feed, actor history, audit export, or free-text over `meta`.
- **No** UI for `PayrollAccessEvent`.

### 1.4 Coverage gaps (critical for Search)

| Area | Gap |
|------|-----|
| User Administration | Create / update / activate / deactivate / role / promote — **unaudited** |
| CRM Admin | Company/project CRUD/deactivate, assignments, operators — **unaudited** |
| Recruitment | Public draft/submit path; unused enum values `NOTE_*`, `TICKET_LINKED`, `PROMOTED_TO_USER` |
| Payroll master data | Employee/compensation/advance/period CRUD — **unaudited** |
| Notifications admin | Template/dispatch admin — **unaudited** |
| Durability | Parent cascade deletes erase domain event rows |
| Actor identity | Soft-deleted user nulls `actorId`; no immutable actor snapshot |
| Meta quality | Often field names only; finance update diffs incomplete; no request ID / IP |

### 1.5 Existing “search” (not audit)

Module-local `q` filters use Prisma `contains` (users, companies, projects, recruitment, finance, missions, visits, payroll employees/lines). **None** search event tables. Tickets have no `q`.

### 1.6 Auth / ACL facts that constrain design

- Middleware authenticates only; services authorize (ADR-014).
- Session freshness reloads `role` / `isActive` from DB.
- `EXTERNAL_USER` is authenticated but domain-scoped; must never see global audit.
- Export precedents: finance includes ACCOUNTANT; payroll/ops exports often exclude lower-privilege roles.

---

## 2. Persistence strategy (Options A / B / C)

### Option A — Federated read across existing `*Event` tables

**How:** Service fans out `UNION`-style queries (or N parallel queries + merge-sort by `createdAt`) with a DTO adapter per domain.

| Pros | Cons |
|------|------|
| Zero migration for covered domains | Cannot audit User/CRM without new tables anyway |
| No dual-write risk | Uneven indexes; actor-centric queries weak |
| Reuses ADR-006 rows | Parent cascade destroys history |
| Fastest M1 spike | Free-text over JSON `meta` is poor/expensive |

### Option B — Replace with a single `AuditEvent` table

**How:** Stop writing domain `*Event` (or deprecate them); all timelines read from `AuditEvent`.

| Pros | Cons |
|------|------|
| One query surface | Breaks ADR-006/007 entity timelines |
| Uniform schema | Huge rewrite of detail UIs + writers |
| Easier retention | Backfill + dual semantics during transition |

### Option C — Hybrid index / ledger (**RECOMMENDED**)

**How:**

1. **Domain `*Event` remain** the entity-detail timeline SSoT (tickets, finance, ops, payroll, recruitment).
2. **New append-only `AuditEvent`** is the global searchable ledger:
   - Soft refs: `module`, `entityType`, `entityId`, optional `domainEventId`
   - **No** cascading FK to business parents (survive parent delete)
   - Immutable **actor snapshot** (`actorId?`, `actorName`, `actorMobileMasked`, `actorRole`)
   - `action` / `eventType` string or enum family
   - `summaryFa` (human Persian line for list UI)
   - `searchText` (normalized free-text bag)
   - `payload` JSON (display snapshot only — never sole security truth)
   - `sensitivity` enum (`PUBLIC_OPS` / `INTERNAL` / `PII` / `PAYROLL`)
   - `createdAt`
3. Dual-write: after successful domain `$transaction` (or inside it), append `AuditEvent`. Prefer **same transaction** when the domain write already uses `$transaction`; fail-closed for security-critical modules (user/role), fail-open+log for noisy access events (payslip view) if needed — lock in ADR-028.
4. Backfill: optional one-shot job copying recent domain events into `AuditEvent` (best-effort; mark `backfilled: true`).

| Pros | Cons |
|------|------|
| Durable global search | Dual-write complexity |
| Fills User/CRM gaps cleanly | Additive migration |
| Preserves domain UIs | Temporary drift until all writers emit |
| Indexes designed for feed/export | Storage growth |

### Recommendation

**Ship Option C.** Optionally deliver **M1 as a federated read prototype** (zero migration) to validate UI filters, then cut over list queries to `AuditEvent` in M2 once dual-write lands. Do **not** adopt Option B.

Fold **User Admin M4** into this track: emit `AuditEvent` for user lifecycle instead of a separate `UserEvent` table (unless product insists on a user-detail timeline widget — then thin `UserEvent` + projection into `AuditEvent`).

---

## 3. Search capabilities

### 3.1 In scope (v1)

| Capability | Behavior |
|------------|----------|
| Global activity feed | Paginated `/admin/audit` over `AuditEvent` (or federated interim) |
| Per-user (actor) activity | Filter `actorId=` or `/admin/users/[id]` deep-link; `/profile/activity` = self only |
| Per-entity audit | Filter `entityType` + `entityId`; deep-link from domain detail “تاریخچه سراسری” |
| Date filters | `from` / `to` on `createdAt` (UTC bounds; Jalali UI) — reuse finance range guards (default 30d, max 12 months for export) |
| Actor filters | Actor user id; optional role-at-time snapshot filter |
| Module filters | Enum: `TICKETS`, `RECRUITMENT`, `FINANCE`, `OPERATIONS`, `PAYROLL`, `USER_ADMIN`, `CRM_ADMIN`, `NOTIFICATIONS`, `SYSTEM` |
| Free text | `searchText` / `summaryFa` `contains` (v1); Postgres full-text later if needed |
| Event type filter | Domain action / type string |
| Sensitivity filter | SUPER_ADMIN only for `PII` / `PAYROLL` detail expansion |

### 3.2 Export

- UTF-8 BOM CSV streaming (finance/payroll/ops pattern).
- Columns: time, module, action, actor, entity, summary, sensitivity (no raw mobile/IBAN).
- Limits: max range 90 days **or** 10_000 rows (first hit wins); SUPER_ADMIN (+ optional FINANCE_MANAGER for finance-module-only export).
- `Cache-Control: private, no-store`.

### 3.3 Out of scope (v1)

- Elasticsearch / OpenSearch / Meilisearch
- Cross-module “business object search” (find tickets by free text) — separate product
- Realtime websockets
- Rewriting domain timeline components to read `AuditEvent`
- Notification delivery dashboard (N4b)

---

## 4. ACL

| Capability | Roles |
|------------|-------|
| Read **all** modules on `/admin/audit` | `SUPER_ADMIN` only (v1) |
| Read module-scoped audits | Deferred v1.1: e.g. `FINANCE_MANAGER` → `FINANCE`+`PAYROLL` workflow (not payslip access), `OPERATIONS_MANAGER` → `OPERATIONS`, `HR_MANAGER` → `CRM_ADMIN`+payroll master |
| Read **own** actor activity | Any authenticated staff via `/profile/activity` (exclude EXTERNAL unless employee self-service needs — default **staff only**) |
| Export audits | `SUPER_ADMIN` only (v1) |
| Expand PII / payroll access events | `SUPER_ADMIN` only; list shows redacted summary for others if module-scoped later |
| EXTERNAL_USER | **No** global audit; no profile activity of other users |

**Rules:**

- Service-level asserts only (ADR-004).
- Never trust client `module` filter to widen ACL.
- Entity deep-links must re-check domain visibility before showing “open entity”.
- Payslip `PayrollAccessEvent`: treat as `sensitivity=PAYROLL`; hide from non–SUPER_ADMIN even in federated interim.

---

## 5. Retention

| Policy | Recommendation |
|--------|----------------|
| Default | **Append-only forever** for `AuditEvent` summary rows |
| Soft retention | Optional `archivedAt` after **36 months** (row remains, excluded from default feed) |
| Hard delete | **Forbidden** in app UI; only explicit ops runbook + ADR amendment |
| Domain `*Event` | Unchanged (still cascade with parent) — durability lives in `AuditEvent` |
| PII in payload | Prefer masked snapshots at write time; do not store raw OTP, full IBAN, SMS bodies |
| Legal hold | Future flag `legalHold` blocks archive (out of v1) |

---

## 6. Performance

| Concern | Approach |
|---------|----------|
| Pagination | Cursor on `(createdAt, id)` descending; page size 25–50 |
| Indexes (AuditEvent) | `[createdAt]`, `[actorId, createdAt]`, `[module, createdAt]`, `[entityType, entityId, createdAt]`, `[sensitivity, createdAt]`; optional GIN/`searchText` later |
| Caching | **No** shared cache for audit lists (ACL + freshness). Short private HTTP `no-store` |
| Federated interim | Cap each branch query; merge top-K; document max skew |
| Export | Stream CSV; hard row/range caps; reject unbounded queries |
| Dual-write cost | Single insert per mutation; keep payload small |

---

## 7. Security

| Risk | Mitigation |
|------|------------|
| PII leakage via `meta`/`payload` | Write-time masking; `sensitivity` gate; CSV excludes raw identifiers |
| Sensitive payslip access | High sensitivity; SUPER_ADMIN only |
| Cross-role / “tenant” leak | Holding-company single tenant today; still enforce role module scopes; no EXTERNAL |
| Actor null after user delete | Snapshot name/role/mobile-masked on write |
| Tampering | Append-only; no update API; no delete API |
| Injection in free text | Parameterized Prisma; CSV formula escaping |
| Over-fetch | Pagination + range caps |

---

## 8. UI proposal

| Route | Audience | Purpose |
|-------|----------|---------|
| `/admin/audit` | SUPER_ADMIN | Global feed + filters + export links |
| `/admin/audit/[id]` | SUPER_ADMIN | Event detail: summary, masked payload, entity deep-link, actor link |
| `/profile/activity` | Staff (non-external) | Own actor timeline (read-only) |

**UX notes:**

- Blueprint sheet styling; Persian copy; Jalali dates.
- Filters mirror finance reports: from/to, module, actor, entity, q, sensitivity (admin).
- Empty states and loading patterns from dashboard/reports.
- Optional later: embed “سوابق مرتبط” panel on user detail / company detail.

**Sidebar:** new `G-02` or `AUD-01` — SUPER_ADMIN only, disabled until M2 UI ships.

---

## 9. Proposed schema sketch (M2 — additive only)

```prisma
enum AuditModule {
  TICKETS
  RECRUITMENT
  FINANCE
  OPERATIONS
  PAYROLL
  USER_ADMIN
  CRM_ADMIN
  NOTIFICATIONS
  SYSTEM
}

enum AuditSensitivity {
  INTERNAL
  PII
  PAYROLL
}

model AuditEvent {
  id              String           @id @default(cuid())
  module          AuditModule
  entityType      String
  entityId        String
  domainEventId   String?
  action          String
  summaryFa       String
  searchText      String?
  actorId         String?
  actorName       String?
  actorMobileMask String?
  actorRole       String?
  sensitivity     AuditSensitivity @default(INTERNAL)
  payload         Json?
  backfilled      Boolean          @default(false)
  archivedAt      DateTime?
  createdAt       DateTime         @default(now())

  @@index([createdAt])
  @@index([actorId, createdAt])
  @@index([module, createdAt])
  @@index([entityType, entityId, createdAt])
  @@index([sensitivity, createdAt])
}
```

No FK to Ticket/Transaction/etc. Optional weak `actorId` without cascade delete of the audit row.

---

## 10. Milestones

### M0 — ADR-028 acceptance · DOCS ONLY · ✅ COMPLETE

- Record Option C, dual-write rules, ACL matrix, retention, export caps.
- Explicitly fold or defer User Admin M4 into `USER_ADMIN` module emissions.
- Update living docs “recommended next” only after ADR accepted.

**Exit:** ADR-028 `Accepted`. ✅

### M1 — Federated read path · CODE · ✅ COMPLETE

Delivered:

- `lib/services/audit/**`: normalized DTO, `assertAuditAdmin`, validated filters,
  seven-source query fan-out, deterministic merge, and page/page-size slicing.
- `GET /api/admin/audit` + SUPER_ADMIN page shell `/admin/audit` (filters, pagination).
- Module, actor, 30-day-default UTC date range, page, and page-size filters.
- Source links and event-type-only summaries; raw legacy `meta` is never returned.
- Private `no-store` API responses.

M1 intentionally covers only `TicketEvent`, `RecruitmentEvent`,
`TransactionEvent`, `MissionEvent`, `SiteVisitEvent`, `PayrollRunEvent`, and
`PayrollAccessEvent`. It excludes notifications, User Admin, CRM Admin,
profile activity, exports, free-text search, and any detail route. Global and
module-filtered feed access is SUPER_ADMIN-only; manager-scoped feeds require
a future ADR amendment.

**Exit:** SUPER_ADMIN can browse a merged feed; `tsc` + scoped eslint pass; no
migration or existing timeline change. ✅

### M2 — `AuditEvent` + dual-write foundation · CODE + **MIGRATION** · ✅ COMPLETE

Delivered:

- Additive migration `20260717210000_audit_event_ledger`: `AuditModule`,
  `AuditSensitivity`, `AuditEvent` (soft entity refs; nullable actor FK with
  `onDelete: SetNull`; no domain-parent cascades).
- M2 field vocabulary (kickoff): `eventType`, `summary`, `searchText`,
  `metadata`, `occurredAt`, sensitivity `PUBLIC` \| `INTERNAL` \| `SENSITIVE`
  (simplified vs early ADR sketch `action`/`summaryFa`/`payload`/`PII`/`PAYROLL`).
- `appendAuditEvent` + atomic dual-write from tickets, recruitment, finance,
  missions, site visits, payroll run, and payroll access appenders.
- `/admin/audit` list prefers `AuditEvent`; federated fallback only when the
  ledger is empty or `AUDIT_FEED_FEDERATED=1`.
- Intentionally deferred in M2: `/admin/audit/[id]` detail, CSV export,
  free-text search UI, User/CRM/notification writers, profile activity,
  historical backfill.

**Exit:** New mutations appear in `AuditEvent`; admin UI reads ledger when
populated; migration deployable; `tsc` + scoped eslint pass. ✅

### M3 — Gap domains + profile activity · CODE · ✅ COMPLETE

Delivered:

- Fail-closed `USER_ADMIN` emissions from user-admin mutations (create,
  profile update, role change, activate, deactivate, promote). Closes User
  Admin M4 audit need without a `UserEvent` table.
- Fail-closed `CRM_ADMIN` emissions for company/project create/update/
  deactivate, project assignment create/remove, and department operator
  assign/remove.
- Fail-closed `NOTIFICATIONS` admin emissions for template create/update/
  enable/disable and manual dispatch trigger. Inbox and delivery rows remain
  excluded; no `NotificationEvent` table.
- `/profile/activity` + `GET /api/profile/activity` for active staff: actor-
  only `AuditEvent` reads, default 90-day window, max 366 days, module
  filters, pagination; `EXTERNAL_USER` denied; client cannot request another
  actor.
- No migration, optional backfill, CSV, free-text UI, detail page, or SYSTEM
  writers in M3.

**Exit:** Privileged identity/org/notification-admin changes are searchable;
self activity works; `tsc` + scoped eslint pass. ✅

### M4 — Export, retention controls, docs closeout · CODE + DOCS · ✅ COMPLETE

Delivered:

- `GET /api/admin/audit/export` — SUPER_ADMIN streaming UTF-8 BOM CSV with
  Persian headers; filters `module`, `actorId`, `from`, `to`, `sensitivity`;
  rejects ranges over 90 days and result sets over 10_000 rows; private
  `no-store`; no raw metadata / unrestricted payload.
- Admin `/admin/audit` export link (ledger mode) preserves active filters.
- `runAuditRetention` service + `scripts/audit-retention.ts` ops entrypoint:
  configurable retention months (`AUDIT_RETENTION_MONTHS`, default 36),
  dry-run by default, `--execute` deletes only `AuditEvent` rows older than
  the cutoff. Never touches domain `*Event` tables. No cron / background job.
- Docs closeout across progress/handoff/project-spec/implementation-plan/
  ADR-028 index. Global feed remains SUPER_ADMIN-only for v1 (manager-scoped
  reads deferred to v1.1). Soft `archivedAt` was not added; M4 uses an
  explicit ops hard-delete entrypoint for expired ledger rows.

**Exit:** Export works; retention policy documented and enforceable; module
COMPLETE for v1; `tsc` + scoped eslint pass. ✅

---

## 11. Migration requirements

| Milestone | Migration? | What |
|-----------|------------|------|
| M0 | No | Docs/ADR |
| M1 federated | **No** | Read adapter only |
| M2 | **Yes (additive)** | `AuditEvent`, `AuditModule`, `AuditSensitivity` |
| M3 | **No** | Reused existing enums/fields |
| M4 | **No** | Export + retention service; no `archivedAt` column |

**ADR-001:** additive only; never rewrite domain event history migrations.

---

## 12. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Dual-write drift | High | Single helper; same TX where possible; integration tests on ticket/finance/user paths |
| Incomplete historical backfill | Med | Label backfilled rows; don’t claim completeness |
| PII in legacy `meta` | High | Redaction layer on federated read; mask on new writes |
| Federated performance | Med | Short default window; per-table limits; cut over to AuditEvent ASAP |
| Scope creep into “global entity search” | High | Explicit non-goal |
| EXTERNAL_USER exposure | High | Staff-only routes; service asserts |
| Cascade loss before dual-write | Med | Prioritize M2 soon after M1 |

---

## 13. ADR recommendations

| ADR | Purpose |
|-----|---------|
| **ADR-028 (required)** | Search & Global Audit: Hybrid persistence, dual-write, ACL, retention, export, PII |
| ADR-026 | **Superseded / folded**: User Admin M4 audit satisfied by `USER_ADMIN` `AuditEvent` emissions (document in ADR-028) |
| Amend ADR-006 | Clarify: domain `*Event` = entity timeline; `AuditEvent` = global ledger (not event sourcing) |

---

## 14. Implementation readiness

| Question | Answer |
|----------|--------|
| Federated M1 status | **COMPLETE** — seven existing event tables, retained as fallback |
| Schema for durable v1? | **COMPLETE** — `20260717210000_audit_event_ledger` |
| Auth patterns ready? | Yes |
| UI/API status | SUPER_ADMIN feed + CSV export; staff profile activity on ledger |
| Domain event coverage complete? | **Covered for v1 gap domains**; `SYSTEM` still deferred |
| Dual-write for covered domains? | **Yes** — seven domain append paths + three gap modules |
| Export / retention? | **COMPLETE** — CSV caps + ops retention entrypoint |
| **Module status** | **COMPLETE (v1)** |

### READY or NOT READY

**SEARCH & GLOBAL AUDIT COMPLETE (M0–M4).** Ledger history before dual-write
cutover remains incomplete until an explicit backfill (deferred).

---

## 15. Exact next implementation order

```
1. ✅ Author + accept ADR-028 (Hybrid, ACL, retention, dual-write semantics)
2. ✅ M1 — SUPER_ADMIN federated audit feed (zero migration)
3. ✅ M2 — Migration + AuditEvent dual-write for existing domain appenders
4. ✅ M3 — USER_ADMIN + CRM_ADMIN + notification-admin emitters + /profile/activity
5. ✅ M4 — CSV export + retention ops entrypoint + docs closeout
6. Optional v1.1: module-scoped manager reads / FTS / detail / SYSTEM / backfill
```

**Do not** begin step 6 without an explicit ADR amendment / kickoff.

---

## 16. Process

1. This document is the planning SSoT for Search & Global Audit.
2. ADR-028 is accepted; each remaining milestone still requires an explicit kickoff.
3. Update `progress.md` + `handoff.md` when each milestone ships.
4. Keep Finance/Payroll/Ops CSV patterns for audit export; do not invent XLSX.
