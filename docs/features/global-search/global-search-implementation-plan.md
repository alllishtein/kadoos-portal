# Global Search & Discovery — Implementation Plan

> **Status:** M0–M2 COMPLETE · M3 optional · M4 pending  
> **Date:** 2026-07-17  
> **Authority:** Post–Search & Global Audit v1 closeout; `docs/canon/project-spec.md`,
> `docs/canon/progress.md`, `docs/canon/handoff.md`, ADR-001…029  
> **ADR:** `docs/architecture/ADR-029-global-search-discovery.md`  
> **Depends on:** Domain list/query services + role ACL helpers; Auth.js
> session freshness; blueprint UI shell  
> **Do not:** Start M3 without measured need + an **explicit kickoff**; use `AuditEvent`
> as a business-object index; introduce Elasticsearch / Meilisearch in v1
> without measured need

---

## 0. Executive verdict

| Question | Answer |
|----------|--------|
| Problem | Operators must open each module to find tickets, companies, projects, people, finance rows, ops entities, payroll runs — there is no cross-module discovery surface |
| Distinct from Audit? | **Yes.** Audit ledger = “what happened.” Global Search = “what exists now,” plus optional SUPER_ADMIN **activity** hits from `AuditEvent` |
| Architecture (locked) | **Hybrid (ADR-029):** federated adapters for v1; optional additive index/FTS later |
| Migration required for M1? | **No** (federated read adapter + ticket server `q`) |
| M0 status | **COMPLETE** — ADR-029 Accepted |
| M1 status | **COMPLETE** — federated `GET /api/search` + ticket server `q` |
| M2 status | **COMPLETE** — `/search`, keyboard palette, exact priority |
| Ready to implement M3? | **NOT by default** — first measure need; then ADR amendment + kickoff |

---

## 1. Audit of searchable entities

### 1.1 Existing module-local `q` filters (today)

| Domain | Service / path | Fields matched | ACL owner | Notes |
|--------|----------------|----------------|-----------|-------|
| Users | `lib/services/user-admin/queries.ts` | `name`, `mobile`, `email` | SUPER_ADMIN | PII-sensitive |
| Companies | `lib/services/crm-admin/companies/queries.ts` | `name`, `nameEn` | SUPER_ADMIN, HR_MANAGER | Soft-active included unless filtered |
| Projects | `lib/services/crm-admin/projects/queries.ts` | `name`, `code`, `caseNumber`, `zone` | SUPER_ADMIN, HR_MANAGER | Strong discovery keys |
| Recruitment | `lib/services/recruitment/queries.ts` | `fullName`, `mobile`, `email` | SUPER_ADMIN; CRM assignee rules | PII-sensitive |
| Finance | `lib/services/financial/queries.ts` | `description`, `companyLabel`, `transactionNumber` | finance roles | Descriptions may be free-form |
| Tickets | `lib/services/tickets/tickets.ts` `listTickets` | subject, id, requester name | Role-scoped via `ticketWhereForRole` | **Server-side Prisma `q` (M1)** |
| Missions | `lib/services/operations/missions/queries.ts` | `notes` | SUPER_ADMIN, OPERATIONS_MANAGER | Weak key; title/code absent |
| Site visits | `lib/services/operations/site-visits/queries.ts` | `summary` | ops + FIELD_INSPECTOR project scope | Weak/null-prone |
| Payroll employees | `lib/services/payroll/employees.ts` | `employeeNumber`, user `name`/`mobile` | payroll admin roles | PII |
| Payroll run lines | `lib/services/payroll/runs/queries.ts` | snapshot `employeeNumber`/`employeeName` | payroll admin | Snapshot text |

Common pattern: Prisma `contains` (+ often `mode: "insensitive"`), `q` max length ~100 via Zod, module-local list UIs only.

### 1.2 Critical gaps

| Gap | Impact |
|-----|--------|
| **Tickets previously had no server-side `q`** | **Resolved in M1** — Prisma `q` on subject / id / requester name |
| Notifications inbox | Title/body not cross-searched (and should stay personal, not global) |
| Departments | Admin lists exist; little/no free-text discovery |
| Payroll runs by `runNumber` | Numbered entities not in a global palette |
| Audit `searchText` | Populated on write but **no free-text UI** yet; still event search, not entity discovery |
| File contents / PDF payslips | Out of scope (private storage; never index file bytes in v1) |
| Exact ID / number shortcuts | **Resolved in M2** for real identifiers: cuid, TRX, PAY, employee number, project code |

### 1.3 Candidate discovery catalog (business objects)

| Entity | Display keys | Deep-link | v1 inclusion |
|--------|--------------|-----------|--------------|
| `Ticket` | subject, status, assignee, dept | `/tickets/[id]` | **In** (must add **server-side** list/API `q` first; replace UI-only filter) |
| `Company` | name, nameEn, kind | `/admin/organizations/companies/[id]` | **In** |
| `Project` | name, code, caseNumber, zone | `/admin/organizations/projects/[id]` | **In** |
| `User` (staff directory) | name, mobile masked, role | `/admin/users/[id]` (SUPER_ADMIN) or limited card | **In** (role-gated; mask mobile for non–user-admin) |
| `CooperationSubmission` | fullName, status, mobile masked | `/admin/recruitment/[id]` | **In** |
| `Transaction` | transactionNumber, amount, type, description snippet | `/admin/financial/[id]` | **In** |
| `FieldMission` | notes/summary, status, schedule | `/admin/missions/[id]` | **In** (accept weak text until better labels) |
| `SiteVisit` | summary, project, status | `/admin/site-visits/[id]` | **In** (project-scoped for inspectors) |
| `EmployeeProfile` | employeeNumber, name | `/admin/payroll/employees/[id]` | **In** |
| `PayrollRun` | runNumber, period, status | `/admin/payroll/runs/[id]` | **In** (exact/prefix preferred) |
| `Department` | nameFa, slug | `/admin/organizations/departments/[id]` | Optional M2+ |
| `Notification` | title/body | `/notifications` | **Out** of global search (personal inbox) |
| `AuditEvent` | summary / searchText | `/admin/audit` (+ entity hint) | **In as activity group** — SUPER_ADMIN only; type `AUDIT_EVENT`; not an entity index |
| `PayslipArtifact` / files | — | — | **Out** |

Architecture lock: see **ADR-029**. Recommendation below is accepted, not provisional.

---

## 2. Persistence / query strategy (Options A / B / C)

### Option A — Federated search (domain fan-out)

**How:** `GET /api/search?q=` calls N domain search adapters in parallel. Each adapter reuses existing `where` ACL helpers (`ticketWhereForRole`, `assertCrmAdminAccess`, finance/payroll/ops asserts) and returns a normalized `SearchHit[]`. Orchestrator merges, ranks, and truncates. SUPER_ADMIN may also query an `AUDIT_EVENT` adapter over allowlisted `searchText`/`summary`.

| Pros | Cons |
|------|------|
| Zero migration for M1 | Fan-out cost grows with domains |
| ACL stays domain-owned (hard to widen by mistake) | Ranking across domains is heuristic |
| Reuses existing `q` implementations | Tickets need a new **server-side** list `q` before inclusion |
| Fastest path to a useful command palette | Uneven field quality (missions/visits) |

### Option B — Indexed search (`SearchDocument` / FTS only)

**How:** Additive `SearchDocument` (or Postgres FTS/GIN on denormalized text) updated on every entity mutation; global query hits one table.

| Pros | Cons |
|------|------|
| One query surface; better ranking/FTS | Dual-write / backfill complexity (audit lesson) |
| Uniform indexes | Risk of ACL bugs if document stores “visible to all” |
| Scales better at large N | Migration + write-path coverage required day one |

### Option C — Hybrid (**ACCEPTED — ADR-029**)

**How:**

1. **v1 (M1–M2):** Federated adapters over current-state domain queries (Option A), plus SUPER_ADMIN audit-activity adapter.
2. **v1.1 / M3 (optional):** Additive `SearchDocument` projection for hot entities only if federation p95 violates budget or Persian FTS is required.
3. Never use `AuditEvent` as the **entity** index (wrong lifecycle; does not authorize entity access).

| Pros | Cons |
|------|------|
| Ships value without migration | Temporary adapter drift until ticket server `q` lands |
| Preserves ADR-004 domain ACL | Later index still needs dual-write discipline |
| Mirrors proven Audit M1→M2 path | Two mental models during transition |

### Recommendation

**Accepted in ADR-029.** Start federated. Do **not** adopt a remote search engine (Elastic/OpenSearch/Meili) in v1. Index/FTS only after measured need + explicit M3 kickoff.

---

## 3. Search capabilities (v1 product)

### 3.1 In scope

| Capability | Behavior |
|------------|----------|
| Global query box | Header/command entry; `q` min 2 / max 100 chars |
| Typed results | Grouped by domain with Persian labels |
| Deep-links | Href from hit; **open path re-checks domain ACL** |
| Domain filter | Optional `types=ticket,project,…` (never widens ACL) |
| Exact shortcuts | Detect `TRX-`, `PAY-`, cuid-like ids, project codes → boost / direct fetch |
| Empty / short query | No fan-out; show recent local shortcuts only (optional) |
| Staff audience | Authenticated non-external by default; EXTERNAL limited to own tickets (+ own payslips if employee) |
| Audit activity (SUPER_ADMIN) | Optional `AUDIT_EVENT` hits from `summary`/`searchText`; separate UI group; not entity truth |

### 3.2 Out of scope (v1)

- Full-text over ticket reply bodies / recruitment notes / SMS bodies
- File/OCR/PDF content search
- Searching other users’ notifications
- Replacing module list pages
- Semantic / embedding search
- Realtime websocket push of index updates
- Using global search as an authorization oracle

---

## 4. ACL boundaries

All authorization remains in services (ADR-004 / ADR-014). The search orchestrator **must not** invent a second permission matrix.

| Role | Ticket | Company/Project | Recruitment | Finance | Missions | Site visits | Users | Payroll employee/run | Audit activity |
|------|--------|-----------------|-------------|---------|----------|-------------|-------|----------------------|----------------|
| SUPER_ADMIN | all | all | all | all | all | all | all | all | yes |
| CRM_SUPPORT_AGENT | general dept (+ view rules) | no | assignee pool | no | no | no | no | no | no |
| DEPARTMENT_LEADER | assigned/dept | no | no | no | no | no | no | no | no |
| EXTERNAL_USER | own only | no | no | no | no | no | no | own PAID payslip portal only (not admin employee search) | no |
| HR_MANAGER | no | yes | no* | no | no | no | no | employees yes; runs per payroll ACL | no |
| ACCOUNTANT | no | no | no | yes | no | no | no | limited payroll admin | no |
| FINANCE_MANAGER | no | no | no | yes | no | no | no | payroll admin | no |
| OPERATIONS_MANAGER | no | no | no | no | yes | yes | no | no | no |
| FIELD_INSPECTOR | no | no | no | no | no | assigned projects | no | no | no |

\*HR recruitment remains hidden under current review ACL (dashboard already respects this).

**Hard rules:**

1. Each adapter intersects text match with the **same** visibility predicate used by that domain’s list API.
2. Client `types` filter can only **narrow** the adapter set the actor may query.
3. Hits return allowlisted fields only (no raw IBAN, OTP, full unmasked mobile except where the domain list already shows it to that role).
4. Mask mobile/email for roles that do not already see them on the source list UI.
5. Deep-link clicks are not trusted: destination pages/services re-assert ACL (already true today).
6. Rate-limit / min query length to reduce enumeration of mobiles and TRX numbers.
7. `AUDIT_EVENT` requires `assertAuditAdmin`; never expands SENSITIVE payloads beyond `/admin/audit` list summaries.

---

## 5. Result ranking

Federated v1 ranking (deterministic, explainable) — locked in ADR-029:

1. **Exact / prefix boosts**
   - Exact `transactionNumber`, `runNumber`, `employeeNumber`, `project.code`
   - Cuid / id equality if actor can view that type
2. **Starts-with** on primary title fields (`subject`, `name`, `fullName`, `code`)
3. **Contains** on secondary fields
4. **Recency** tie-break: `updatedAt` / `createdAt` desc within domain
5. **Domain weight** (defaults, tunable):
   - Ticket 100, Project 90, Company 80, User 70, Recruitment 70,
     Transaction 60, Payroll run/employee 55, Mission/Visit 50, Audit activity 40
6. **Per-domain cap:** 5 before merge
7. **Global page size:** default 20, hard max 50
8. **Diversity:** at most N hits per domain in the first screen so finance does not drown tickets
9. Audit activity ranks below current-state entities of equal lexical strength

Indexed v1.1 may replace steps 2–3 with FTS rank while keeping ACL filters and exact-id boosts.

---

## 5b. Pagination limits (locked)

| Limit | Value |
|-------|-------|
| `q` min / max | 2 / 100 characters |
| Default / max hits | 20 / 50 |
| Per-domain cap | 5 |
| Caching | private `no-store`; no shared ACL cache |
| Short `q` | no fan-out |

---

## 6. API / UI + DTO contract (locked)

| Surface | Audience | Notes |
|---------|----------|-------|
| `GET /api/search` | Authenticated | `q`, optional `types`, `limit`; private `no-store` |
| Header search / command palette | Authenticated users | M2: Ctrl/Cmd+K, Esc, arrows, Enter, debounced API |
| `/search` results page | Same | M2: RSC, grouped results, offset pagination |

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
  subtitle: string | null;
  description: string | null;
  href: string;
  score: number;
};

type SearchResponse = {
  query: string;
  total: number; // federated merge size before global limit
  results: SearchHit[];
};
```

DTO rules: allowlisted fields only; `href` is a navigation hint; no raw metadata/OTP/IBAN.

---

## 7. Future extensibility

| Extension | How the design absorbs it |
|-----------|---------------------------|
| New domain | Add adapter + ACL helper + type enum; no orchestrator rewrite |
| Better Persian FTS | M3: `SearchDocument` / `tsvector` after measured need (ADR amendment or M3 kickoff) |
| Typo tolerance | Later trigram indexes on selected columns |
| “Jump to id” | Dedicated resolver before fan-out (M2) |
| Dedicated `/admin/audit` free-text UI | Parallel ADR-028 track; may share `searchText` reads |
| Multi-tenant holding | Adapter ACL already company/project scoped where models allow |
| External search engine | **Not v1**; new ADR only if Postgres federation + FTS fail SLOs |

---

## 8. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| ACL leakage via over-broad OR queries | **Critical** | Domain adapters only; integration tests per role; never search then filter in memory across all rows |
| Mobile / PII enumeration | High | Min length, rate limit, masked fields, SUPER_ADMIN-only raw mobile where lists already allow |
| Ticket absence of `q` | High | Milestone 0/1 includes ticket text search in domain service before palette ships tickets |
| Fan-out latency | Med | Parallelism + per-domain limits + short timeouts; degrade per-domain failures |
| Weak ops text fields | Med | Rank lower; prefer project/code joins in hit subtitle |
| Scope creep mixing audit into entity truth | Med | Separate `AUDIT_EVENT` type + UI grouping; ADR-028/029 boundary |
| Index dual-write drift (if M3) | High | Same-transaction projection; fail-closed for security-sensitive entities |

---

## 9. Milestones

### M0 — ADR-029 acceptance · DOCS ONLY · ✅ COMPLETE

- Recorded Hybrid (federate → optional index), ACL matrix, ranking, limits,
  DTO, PII rules, non-goals.
- Explicit boundary vs ADR-028: audit activity hits allowed for SUPER_ADMIN;
  ledger is not the entity index.
- ADR-029 `Accepted` (2026-07-17).

**Exit:** ADR-029 `Accepted`. ✅

### M1 — Federated MVP · CODE · **no migration** · ✅ COMPLETE

- Ticket list **server-side** `q` on subject, ticket id, requester name
  (replaced UI-only filter).
- Search orchestrator + adapters for: Ticket, Company, Project, User (admin),
  Recruitment, Transaction, Mission, SiteVisit, EmployeeProfile, PayrollRun,
  and SUPER_ADMIN `AUDIT_EVENT`.
- `GET /api/search` (palette UX deferred to M2 per M1 kickoff).
- Per-domain caps, ranking v1, private no-store.
- EXTERNAL_USER: own tickets only via `ticketWhereForRole`.

**Exit:** Role-scoped smoke passes; `tsc` + scoped eslint; no migration. ✅

### M2 — UX polish + exact resolvers · CODE · no migration · ✅ COMPLETE

- Dedicated exact lookups (before federation) for existing `TRX-*`, `PAY-*`,
  employee numbers, project codes, and ACL-visible cuid values.
- Server-rendered `/search` page with grouped Persian results, entity badges,
  loading/empty/error states, and query-preserving offset pagination.
- Reusable global palette with Ctrl/Cmd+K, Esc, arrow navigation, Enter,
  debounced `/api/search` requests, and no client-side filtering.
- No invented `MIS-*`, `VIS-*`, or company-code format: those identifiers do
  not exist in the current schema.
- Department adapter and adapter timeouts remain deferred.

**Exit:** Palette and `/search` usable under unchanged M1 ACL; `tsc` + scoped
eslint pass; no migration. ✅

### M3 — Optional `SearchDocument` / FTS · CODE + **additive migration** (only if needed)

- Triggered by measured federation pain or Persian FTS requirement.
- Additive projection table or `tsvector` columns; dual-write from public services.
- Cut over hot types; keep ACL filters on read.
- Backfill labelled incomplete until finished.

**Exit:** ADR-amended index path live; federated fallback removable per type.

### M4 — Docs closeout · DOCS

- progress/handoff/project-spec; mark Global Search v1 complete.
- Decide whether remote engines remain permanently out of scope.

---

## 10. Migration requirements

| Milestone | Migration? | What |
|-----------|------------|------|
| M0 | No | ADR/docs |
| M1 federated | **No** | Adapters + ticket `q` |
| M2 | **No** | `/search`, palette, exact priority, offset API pagination |
| M3 indexed | **Yes (additive)** only if approved | `SearchDocument` and/or FTS indexes |
| M4 | No | Docs |

---

## 11. ADR status

| ADR | Purpose | Status |
|-----|---------|--------|
| **ADR-029** | Global Search & Discovery: Hybrid federation, ACL, ranking, limits, DTO, audit boundary | **Accepted** |
| ADR-028 | Audit ledger remains separate; optional activity hits from search do not replace entity truth | Accepted (unchanged) |

---

## 12. Implementation readiness

| Question | Answer |
|----------|--------|
| Entity inventory complete enough? | **Yes** |
| Domain ACL helpers reusable? | **Yes** |
| Existing `q` reuse? | **Yes** — domains reuse list predicates; **ticket server `q` landed in M1** |
| ADR-029? | **Accepted** |
| Remote search engine needed? | **No** for v1 |
| **M1–M2 complete?** | **YES** |
| **READY to implement M3 code?** | **NO by default — measure and amend ADR first** |

### READY or NOT READY

**M0–M2 COMPLETE.**  
Do not begin indexing work until measured need, ADR amendment, and explicit M3
approval exist.

---

## 13. Exact next order

```
1. ✅ Author + accept ADR-029 (Hybrid search, ACL, ranking, limits, DTO, audit boundary)
2. ✅ M1 — Federated /api/search + ticket server q (+ SUPER_ADMIN audit activity)
3. ✅ M2 — Exact priority + `/search` + keyboard palette
4. Only if metrics demand: M3 SearchDocument/FTS migration
5. M4 docs closeout → Global Search v1 COMPLETE
```

**Do not** begin step 4 without measured need and explicit M3 approval.

---

## 14. Process

1. This document + ADR-029 are the SSoT for Global Search & Discovery.
2. Do not treat Search & Global Audit free-text debt as a substitute for entity search.
3. Update `progress.md` + `handoff.md` when M3+ ships (M2 recorded).
4. Prefer domain service reuse over a second permission system.
