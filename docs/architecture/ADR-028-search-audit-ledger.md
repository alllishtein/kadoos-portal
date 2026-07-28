# ADR-028 — Search and Global Audit Ledger

**Status:** Accepted  
**Date:** 2026-07-17  
**Scope:** Search & Global Audit M0; constraints for M1–M4

## Context

The portal has seven append-oriented domain event models:
`TicketEvent`, `RecruitmentEvent`, `TransactionEvent`, `MissionEvent`,
`SiteVisitEvent`, `PayrollRunEvent`, and `PayrollAccessEvent`. They support
entity timelines and light audit under ADR-006, but they have different
metadata shapes, no global `createdAt` query indexes, and generally cascade
when their business parent is deleted. They do not provide a durable
cross-domain feed, actor history, global search, or audit export.

There is no `NotificationEvent` audit model. `Notification` and
`NotificationDelivery` are recipient inbox and dispatch records; their
retention and delivery state do not make them a global audit ledger. There is
also no `UserEvent`. User Administration M4 and CRM administration therefore
have no lifecycle event coverage today.

The portal needs global search and audit without replacing domain timelines,
turning event rows into business-state truth, exposing sensitive payroll or
identity data, or adopting full event sourcing.

## Decision

### 1. Hybrid persistence

The portal will use a hybrid model:

1. Existing domain `*Event` tables remain the source of truth for entity
   timelines. Detail pages continue to read them under their current domain
   ACLs.
2. A future append-only `AuditEvent` model will be the durable global audit
   ledger and search projection. It will use soft entity references
   (`module`, `entityType`, `entityId`) and must not have cascading foreign
   keys to business parents.
3. Primary business rows remain the source of truth for current state.
   Neither domain events nor `AuditEvent` are an event store.
4. `AuditEvent` owns global-feed ordering, cross-domain search, audit exports,
   actor/profile activity, durable parent-independent history, and retention
   state. It does not replace domain timelines or authorize access to the
   referenced entity.
5. M1 may use a read-only federated adapter over the seven existing domain
   event tables to validate feed contracts without a migration. This is a
   transition path, not the durable architecture. `Notification` and
   `NotificationDelivery` are excluded from that federation.

The initial module vocabulary is `TICKETS`, `RECRUITMENT`, `FINANCE`,
`OPERATIONS`, `PAYROLL`, `USER_ADMIN`, `CRM_ADMIN`, `NOTIFICATIONS`, and
`SYSTEM`. `NOTIFICATIONS` is reserved for auditable notification-administration
actions; recipient inbox rows and delivery attempts are not projected merely
because they exist.

### 2. Synchronous dual-write and consistency

From the M2 ledger cutover onward, audit writes are synchronous:

- A mutation that writes a domain event must write its corresponding
  `AuditEvent` in the same database transaction. Failure of either write
  rolls back the business mutation and both event writes.
- A security-sensitive mutation without a domain event, including user
  lifecycle and role changes, writes `AuditEvent` in the same transaction as
  the changed row. Audit failure is fail-closed.
- A read-access event such as payslip view/download writes its domain access
  event and global audit projection in one transaction. If the audit pair
  cannot be recorded, the audited access request fails closed.
- System-only audit actions with no business-row mutation append directly and
  synchronously to `AuditEvent`.
- Public service boundaries own emission. Nested helpers must receive the
  active transaction client and must not emit a second post-commit event.
- Each projected domain event must have a stable origin/idempotency key and a
  database uniqueness rule so retries cannot create duplicate global rows.
- A failed append returns a structured service error and emits operational
  telemetry after rollback. Logging the failure never converts it to success
  and never substitutes for the missing ledger row.

There is no normal asynchronous, fail-open dual-write path. Eventual
consistency is allowed only for:

1. the M1 federated transition before `AuditEvent` exists;
2. explicitly labelled historical backfill; and
3. operational repair of a detected pre-cutover or backfill gap.

Backfill is best-effort, records its provenance, and must never claim complete
history. Once a writer is cut over, newly committed domain and global events
must be atomically consistent. Notifications retain their separate
post-commit, fail-open behavior under ADR-018; notification delivery is not
the mechanism for audit emission.

### 3. Ledger responsibilities and boundaries

`AuditEvent` is responsible for:

- a reverse-chronological global activity feed;
- filtered, bounded CSV audit exports;
- actor-filtered staff profile activity;
- module, action, entity, actor, date, and sanitized free-text search;
- immutable actor-at-time and display snapshots; and
- archival state and durable retention after parent deletion.

It is not responsible for reconstructing current domain state, storing file
contents, duplicating notification bodies, replacing domain detail timelines,
or granting access to an entity deep-link. A deep-link must re-run that
domain's current ACL.

### 4. ACL

All audit authorization is enforced in services. UI hiding, route placement,
query parameters, and requested module filters cannot widen access.

| Role/capability | Global or module audit | Own profile activity | Export |
|---|---|---|---|
| `SUPER_ADMIN` | All modules and sensitivity classes | Yes | Yes |
| `HR_MANAGER` | No in v1 | Yes, actor-only when M3 ships | No |
| `FINANCE_MANAGER` | No in v1 | Yes, actor-only when M3 ships | No |
| `ACCOUNTANT` | No in v1 | Yes, actor-only when M3 ships | No |
| `OPERATIONS_MANAGER` | No in v1 | Yes, actor-only when M3 ships | No |
| `FIELD_INSPECTOR` | No in v1 | Yes, actor-only when M3 ships | No |
| `CRM_SUPPORT_AGENT` | No in v1 | Yes, actor-only when M3 ships | No |
| `DEPARTMENT_LEADER` | No in v1 | Yes, actor-only when M3 ships | No |
| `EXTERNAL_USER` | No | No | No |

Profile activity means events whose `actorId` is the current active staff
user; it is not a subject-user history and cannot request another actor ID.
Its summaries remain redacted by sensitivity. This ADR does not widen any
existing domain timeline ACL. Module-scoped manager feeds or exports require a
later ADR amendment; they must not be inferred from existing finance,
operations, payroll, or CRM permissions.

### 5. PII and sensitive metadata

Every global row captures the actor at event time using:

- optional soft `actorId`;
- display name;
- role-at-time; and
- masked mobile only when needed for disambiguation.

System actions use an explicit system actor label rather than invented user
data. Snapshots remain meaningful if a user is deactivated or the soft actor
reference later becomes null.

Searchable text is an allowlisted, normalized projection of module, action,
entity type/identifier, actor display name, and a sanitized Persian summary.
Raw mobile numbers, email addresses, national identifiers, bank/IBAN values,
OTP values, credentials, free-form notes/comments, notification/SMS bodies,
file paths/storage keys, and document contents must never enter `searchText`.
Masked mobile is display-only and is not a general search key; exact actor
lookup uses `actorId`.

Payloads are allowlisted structured display snapshots, never copies of
arbitrary domain `meta` and never a source of authorization or business truth.
Sensitive values are omitted where possible and masked before insertion.
Events are classified at write time as `INTERNAL`, `PII`, or `PAYROLL`.
Payslip access is always `PAYROLL`. Only `SUPER_ADMIN` may expand `PII` or
`PAYROLL` detail, and CSV never includes raw identifiers or unrestricted
payload JSON.

### 6. Retention and deletion

- Audit summary rows are retained indefinitely and are append-only.
- Rows become eligible for archival after 36 months. Archival hides them from
  the default feed but does not delete them; an explicitly authorized query
  may include archived rows.
- Product UI and public/admin APIs provide no hard-delete or general update
  operation for audit rows.
- Deleting a business parent must not cascade to `AuditEvent`. User
  deactivation changes nothing. A later hard user deletion may null a soft
  actor reference but retains the actor-at-time snapshot.
- A legally required PII correction or erasure uses a reviewed operations
  runbook that pseudonymizes only the affected snapshot fields while
  preserving event identity, action, time, and integrity. It requires an ADR
  amendment or explicit compliance approval and must itself be auditable.
- Legal-hold automation and physical cold storage are deferred. “Archive”
  initially means a retained database row marked outside the default feed.

### 7. Performance and export expectations

- Feed pagination uses a stable descending cursor on `(createdAt, id)`;
  offset pagination is not the ledger contract.
- Default page size is 25 and the hard maximum is 50. Default interactive date
  window is 30 days; clients must request older windows explicitly.
- The ledger schema must index `createdAt`, `(actorId, createdAt)`,
  `(module, createdAt)`, `(entityType, entityId, createdAt)`, and
  `(sensitivity, createdAt)`, with `id` used as the cursor tie-breaker.
- v1 text search uses bounded normalized text matching. PostgreSQL
  trigram/full-text indexing is an additive follow-up only if query-plan and
  latency evidence requires it.
- Audit feeds and details use private `Cache-Control: no-store`; there is no
  shared application cache because results are permission-sensitive and
  freshness-sensitive.
- CSV is streamed, UTF-8 BOM encoded, formula-injection safe, and restricted
  to `SUPER_ADMIN`. A requested range over 90 days is rejected. A bounded
  preflight checks at most 10,001 matching rows; more than 10,000 is rejected
  rather than silently truncated. Accepted rows are then streamed. Unbounded
  exports and raw payload exports are forbidden.
- M1 federation caps each source query, merge-sorts by `(createdAt, id)`, and
  documents that missing global indexes and parent cascades prevent it from
  being a completeness or long-term performance guarantee.

### 8. Relationship with ADR-006

ADR-006 remains valid but is narrowed:

- domain `*Event` tables provide entity-local human timelines and light audit;
- `AuditEvent` provides the parent-independent global ledger, cross-domain
  search, profile activity, export, and retention policy; and
- primary domain rows remain current-state truth under ADR-007.

Important mutations may therefore produce both a domain timeline row and one
global projection row. This intentional duplication has different read and
retention responsibilities and is not full event sourcing.

### 9. User Administration M4

User Administration M4 is folded into Search & Global Audit. No standalone
`UserEvent` or `UserEventType` will be introduced. User create, profile
update, activation, deactivation, promotion, and role change will emit
`USER_ADMIN` `AuditEvent` rows atomically with the user mutation.

The proposed ADR-026 was never accepted and is no longer required. If a
user-detail subject timeline is later requested, it will be a filtered
`AuditEvent` projection under a new ACL decision, not a second user ledger.

### 10. Acceptance criteria before M1

M1 may start only when all of the following are true:

- [x] This ADR is recorded as `Accepted`.
- [x] Hybrid ownership, synchronous fail-closed dual-write, consistency,
      retention, PII, ACL, pagination, caching, and export limits are explicit.
- [x] User Administration M4 is folded into `USER_ADMIN` events with no
      standalone `UserEvent`.
- [x] M1 is constrained to a read-only federated adapter over the seven
      existing domain event models; it adds no migration and no write path.
- [x] `Notification`/`NotificationDelivery` are explicitly excluded as audit
      event sources.
- [x] The M1 contract requires deterministic cursor ordering, source caps,
      redaction before DTO construction, service-level `SUPER_ADMIN` access,
      and no-store responses.
- [x] M1 must label the federated feed as transitional and must not claim
      durable or historically complete audit coverage.
- [x] M2 remains the first milestone allowed to add `AuditEvent`, its additive
      migration, and dual-write production behavior.

## Consequences

- M0 is documentation-only. It introduces no schema, migration, service, API,
  or UI changes.
- M1 is ready as a bounded, SUPER_ADMIN-only federated read path, but it does
  not satisfy durable ledger requirements.
- Durable global history starts only after each M2+ writer is atomically cut
  over; older history may remain incomplete and must be labelled accordingly.
- Audit insertion adds one small synchronous write per projected event and can
  make an otherwise valid mutation fail. This is accepted in exchange for
  atomic audit integrity.
- Domain event tables and their existing readers remain unchanged.

## Status

**Accepted.** Search & Global Audit M0–M4 (v1) are complete: Hybrid ADR,
federated M1 feed, additive `AuditEvent` ledger migration, atomic dual-write
for the seven existing domain event appenders, fail-closed gap-domain
emissions for `USER_ADMIN` / `CRM_ADMIN` / notification administration, staff
actor-only `/profile/activity`, SUPER_ADMIN CSV export with ADR caps, and an
explicit dry-run/execute retention ops entrypoint that deletes only expired
`AuditEvent` rows. M2 field vocabulary uses `eventType` / `summary` /
`metadata` / `occurredAt` and sensitivity `PUBLIC` \| `INTERNAL` \|
`SENSITIVE`. Feed prefers the ledger; federated fallback remains for an empty
ledger or `AUDIT_FEED_FEDERATED=1`. Follow-ons (manager feeds, detail page,
FTS, SYSTEM writers, backfill) require a separate ADR amendment.
