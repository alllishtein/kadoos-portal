# Architecture Decision Record (ADR)
## Kadoos Portal

> Purpose: lock in **established architectural decisions** so future AI sessions and developers do not casually reverse them.  
> To change a decision: document a new ADR entry with context, trade-offs, and explicit approval — do not silently refactor away from these patterns.

**Last updated:** 2026-07-16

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

**Decision:** Use append-oriented `*Event` models (`TicketEvent`, `RecruitmentEvent`, `TransactionEvent`, future Mission/SiteVisit events) for human-readable timelines and light audit.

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

**Implications:** N1 = platform only. N2/N3 = thin domain emit hooks. Never put notification business rules in React components. Never use `payload` as source of truth.

**Status:** Accepted (N1 shipped 2026-07-16).

---

## How to amend

1. Add `ADR-0xx — Title` with Decision / Why / Implications / Status (`Proposed` | `Accepted` | `Superseded by ADR-0yy`).  
2. Update `handoff.md` if the change affects day-to-day coding rules.  
3. Do not delete prior ADRs — mark superseded.
