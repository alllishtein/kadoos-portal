# ADR-029 — Global Search & Discovery Architecture

**Status:** Accepted  
**Date:** 2026-07-17  
**Scope:** Global Search & Discovery M0; constraints for M1–M4  
**Plan:** `docs/features/global-search/global-search-implementation-plan.md`  
**Related:** ADR-004 (service ACL), ADR-014 (middleware auth only), ADR-028 (audit ledger — separate product)

## Context

Core portal modules are complete. Operators still open each module separately to
find current-state business objects (tickets, companies, projects, people,
finance rows, ops entities, payroll). Module-local `q` filters exist for most
domains via Prisma `contains`, but there is no cross-module discovery API or
command palette.

Search & Global Audit v1 (ADR-028) ships an append-only `AuditEvent` ledger
for “what happened.” It explicitly deferred cross-module **business-object**
search. `AuditEvent.searchText` is written but has no free-text UI. Tickets
only filter `subject` client-side on the first loaded list page — not via a
server/Prisma `q`.

The portal needs a Global Search & Discovery surface that:

- discovers **current-state** entities under existing domain ACLs;
- optionally surfaces **audit activity** for SUPER_ADMIN without treating the
  ledger as an entity index;
- avoids a premature remote search engine; and
- stays extensible toward Postgres FTS / an additive projection if federation
  proves insufficient.

## Decision

### 1. Search strategy — Hybrid (federate first)

Global Search uses **Option C — Hybrid**:

1. **v1 (M1–M2):** Federated search. `GET /api/search` fans out to domain
   adapters in parallel. Each adapter reuses that domain’s list/visibility
   predicates and returns a normalized `SearchHit[]`. The orchestrator merges,
   ranks, and truncates.
2. **Later (M3, optional):** An additive `SearchDocument` projection and/or
   Postgres FTS/GIN may be introduced **only** after measured federation
   latency or Persian ranking quality fails agreed budgets, and only under an
   ADR amendment or explicit M3 kickoff.
3. **Not v1:** Elasticsearch, OpenSearch, Meilisearch, or other remote engines.
4. **`AuditEvent` is not the entity index.** It must not authorize entity
   access and must not replace domain rows as current-state truth.

This mirrors the successful Audit M1 federated → M2 ledger path without
forcing a dual-write index on day one.

### 2. Searchable domains (v1)

| Domain | Entity / source | v1 | Notes |
|--------|-----------------|----|-------|
| Users | `User` | **In** | SUPER_ADMIN directory; mask PII for any wider exposure |
| Companies | `Company` | **In** | CRM admin ACL |
| Projects | `Project` | **In** | code / caseNumber / zone are strong keys |
| Tickets | `Ticket` | **In** | Requires **server-side** list/API `q` (subject first); replace UI-only filter |
| Recruitment | `CooperationSubmission` | **In** | Existing review ACL |
| Missions | `FieldMission` | **In** | Weak text (`notes`); lower rank weight |
| Site Visits | `SiteVisit` | **In** | Weak text (`summary`); FIELD_INSPECTOR project-scoped |
| Payroll | `EmployeeProfile`, `PayrollRun` | **In** | Employee `q` exists; add runNumber prefix/exact |
| Financial Transactions | `Transaction` | **In** | Existing finance `q` |
| Audit Events | `AuditEvent` | **In (activity group)** | SUPER_ADMIN only; `summary` / `searchText` contains; separate result type `AUDIT_EVENT`; does not grant entity access |

**Explicitly out of v1 global search:**

- Notification inbox / delivery rows (personal, not a shared catalog)
- File bytes, payslip PDF/OCR content
- Ticket reply bodies, free-form notes, SMS/email bodies as full-text corpora
- Departments (optional M2+)
- Using search hits as an authorization oracle

### 3. ACL boundaries

All authorization remains in services (ADR-004). Middleware authenticates only
(ADR-014). The orchestrator must not invent a second permission matrix.

| Rule | Requirement |
|------|-------------|
| Domain ownership | Each adapter intersects text match with the **same** visibility predicate as that domain’s list API (`ticketWhereForRole`, CRM/finance/ops/payroll asserts, recruitment assignee rules) |
| Client filters | `types` may only **narrow** adapters the actor may query — never widen |
| Audit activity | `AUDIT_EVENT` hits only when `assertAuditAdmin` passes (SUPER_ADMIN) |
| EXTERNAL_USER | Own tickets only (plus optional own PAID payslip titles if product opts in); no admin domains; no audit activity |
| PII | Allowlisted hit fields; mask mobile/email unless the actor’s domain list already exposes them |
| Deep-links | Destination pages/services **re-assert** domain ACL; search hrefs are hints |
| Abuse | Min query length, max length, per-request domain caps; private `no-store` responses |

### 4. Ranking strategy

Deterministic, explainable federated ranking:

1. Exact / prefix boosts: `transactionNumber`, `runNumber`, `employeeNumber`,
   `project.code`, exact entity id when the actor can view that type
2. Starts-with on primary titles (`subject`, `name`, `fullName`, `code`)
3. Contains on secondary fields
4. Recency tie-break within domain (`updatedAt` / `createdAt` desc)
5. Domain weights (defaults): Ticket 100, Project 90, Company 80, User 70,
   Recruitment 70, Transaction 60, Payroll 55, Mission/Visit 50,
   Audit activity 40
6. Diversity: per-domain cap before merge so one domain cannot drown the page
7. Audit activity ranks below current-state entities of equal lexical strength

Indexed/FTS rank may later replace steps 2–3 while keeping ACL filters and
exact-id boosts.

### 5. Pagination and limits

| Limit | Value |
|-------|-------|
| `q` minimum | 2 characters (after trim); shorter queries do not fan out |
| `q` maximum | 100 characters |
| Default result limit | 20 |
| Hard maximum | 50 |
| Per-domain adapter cap | 5 (before merge) |
| Adapter timeout budget | Soft; failed domains degrade empty (log), do not fail the whole response |
| Caching | No shared application cache for personalized ACL results; HTTP `Cache-Control: private, no-store` |

Offset pagination is acceptable for the palette/results page in v1. Cursor
pagination is not required until an indexed path lands.

### 6. Result DTO contract

```ts
type SearchEntityType =
  | "USER"
  | "COMPANY"
  | "PROJECT"
  | "TICKET"
  | "RECRUITMENT"
  | "MISSION"
  | "SITE_VISIT"
  | "EMPLOYEE"
  | "PAYROLL_RUN"
  | "TRANSACTION"
  | "AUDIT_EVENT";

type SearchHit = {
  id: string;
  type: SearchEntityType;
  title: string;
  subtitle?: string;
  href: string;
  score: number;
  updatedAt?: string; // ISO
};

type SearchResponse = {
  q: string;
  items: SearchHit[];
  totalEstimate: number; // sum of adapter totals or capped estimate; may be approximate under federation
  types: SearchEntityType[]; // adapters actually queried
};
```

**DTO rules:**

- No raw `metadata`, OTP, IBAN, SMS bodies, or unrestricted domain JSON
- `href` is a navigation hint only
- `AUDIT_EVENT` titles use redacted summaries; never expand SENSITIVE payloads
  beyond what `/admin/audit` already shows

### 7. Future extensibility (FTS / Elasticsearch)

| Path | When | Constraint |
|------|------|------------|
| Postgres `tsvector` / trigram on hot columns or `SearchDocument` | M3 only after measured need | Additive migration; dual-write fail-closed for security-sensitive types; ACL still applied on read |
| Elasticsearch / OpenSearch / Meilisearch | **Not v1**; requires new ADR | Only if Postgres federation + FTS fail documented SLOs |
| New domain | Any milestone | Add adapter + type enum + ACL helper; no orchestrator rewrite |
| Audit free-text on `/admin/audit` | Optional parallel track | May reuse `searchText` under ADR-028; must not replace entity search |

### 8. Acceptance criteria before M1 code

M1 may start only when all of the following are true:

- [x] This ADR is recorded as `Accepted`
- [x] Hybrid strategy, v1 domain set (including SUPER_ADMIN audit activity),
      ACL, ranking, limits, and DTO are explicit
- [x] Boundary vs ADR-028 is explicit (`AuditEvent` ≠ entity index)
- [x] Ticket server-side `q` is listed as an M1 prerequisite
- [ ] An **explicit M1 kickoff** is given (this ADR alone does not start coding)

## Consequences

- M0 is documentation-only: no schema, migration, service, API, or UI code.
- M1 can ship a useful palette without a migration if ticket `q` is added in
  the tickets domain service.
- Federation will be uneven until ops text fields improve; ranking weights
  absorb that.
- Including audit activity in the same API increases SUPER_ADMIN value but
  requires strict type separation in UI (“موجودیت‌ها” vs “رویدادهای حسابرسی”).
- A later index path inherits dual-write lessons from ADR-028 and must not
  silently fail-open for identity/finance entities.

## Status

**Accepted.** Global Search & Discovery M0 architecture is locked. M1
federated implementation requires a separate explicit kickoff.
