# Implementation Plan — Next Milestone
## Daily Operations Module (Revised — Pending Final Approval)

> Status: **Planning only** — do not generate application code until explicitly approved.  
> This revision incorporates final architecture decisions (2026-07-16).  
> Prerequisites: Foundation, Auth, CRM Core, Tickets, Recruitment (+ review), Financial Phase 1 are complete.

---

## Locked decisions

| Topic | Decision |
|-------|----------|
| Mission model | Keep Prisma model name **`FieldMission`** — evolve additively; do **not** rename to `Mission` |
| Domain size | Only listed aggregates; no agency entities, reminders, calendar tables, activity framework |
| Integrations | **Option A — Core only** — no `ticketId` / `transactionId` / ticket or finance write flows |
| Permissions | Primary ops roles: **`OPERATIONS_MANAGER`** + **`FIELD_INSPECTOR`** (+ `SUPER_ADMIN` full). **CRM has no ops access** |
| Events | Same pattern as `RecruitmentEvent` / `TransactionEvent` |
| Dashboard | Five counter widgets only — no charts, no calendar widgets |
| Calendar UI | **Out of scope** this milestone (list + date filters only) |

---

## 1. Revised domain analysis

Daily Operations is an **isolated** module for logging and tracking:

1. **Field missions** — administrative outings to agencies (`MissionAgency` enum already exists; not a new entity).
2. **Site visits** — project-scoped field inspections with a primary report and private attachments.

### Aggregates (IN SCOPE only)

| Model | Role |
|-------|------|
| `FieldMission` | Parent mission record (existing — evolve) |
| `MissionParticipant` | Assignment of users to a mission |
| `MissionComment` | Editable notes (no delete — mirror recruitment notes) |
| `MissionEvent` | Append-only timeline |
| `SiteVisit` | Parent visit record (**new**) |
| `SiteVisitParticipant` | Inspectors on a visit |
| `SiteVisitReport` | Primary report (existing — re-parent under `SiteVisit`) |
| `SiteVisitEvent` | Append-only timeline |
| `SiteVisitAttachment` | Existing child of report — keep; do not invent a new file aggregate |

### Explicitly OUT OF SCOPE

- Rename `FieldMission` → `Mission`
- `MissionAgency` as a table/entity (enum stays)
- Ticket / financial FKs or write integrations
- Notification / reminder entities
- Calendar persistence or calendar page/widgets
- Generic activity framework
- Payroll, exports, analytics engine
- CRM as an operations actor
- Extra aggregates beyond the list above

### Actors

| Role | Missions (`FieldMission`) | Site visits |
|------|---------------------------|-------------|
| `SUPER_ADMIN` | Full | Full |
| `OPERATIONS_MANAGER` | Full manage | Full manage (oversight) |
| `FIELD_INSPECTOR` | None | Manage visits for **assigned projects only** (`ProjectAssignment`) |
| `CRM_SUPPORT_AGENT` | **None** | **None** |
| `DEPARTMENT_LEADER` / `ACCOUNTANT` / `EXTERNAL_USER` | None | None |

---

## 2. Revised Prisma changes

### 2.1 Role enum (additive)

```prisma
enum Role {
  SUPER_ADMIN
  ACCOUNTANT
  CRM_SUPPORT_AGENT
  DEPARTMENT_LEADER
  FIELD_INSPECTOR
  EXTERNAL_USER
  OPERATIONS_MANAGER   // NEW
}
```

Update `lib/constants/roles.ts` labels + `STAFF_ROLES`.

### 2.2 New enums

```prisma
enum FieldMissionStatus {
  DRAFT
  SCHEDULED
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

enum MissionParticipantRole {
  LEAD
  COMPANION
}

enum MissionEventType {
  CREATED
  UPDATED
  STATUS_CHANGED
  PARTICIPANT_ADDED
  PARTICIPANT_REMOVED
  COMMENT_ADDED
  COMMENT_UPDATED
  COMPLETED
  CANCELLED
}

enum SiteVisitStatus {
  SCHEDULED
  IN_PROGRESS
  REPORTED
  CLOSED
  CANCELLED
}

enum SiteVisitEventType {
  CREATED
  UPDATED
  STATUS_CHANGED
  PARTICIPANT_ADDED
  PARTICIPANT_REMOVED
  REPORT_ADDED
  REPORT_UPDATED
  FILE_ADDED
  FILE_REMOVED
  CLOSED
  CANCELLED
}
```

### 2.3 Evolve `FieldMission` (keep name)

Keep: `id`, `agency`, `companyId?`, `companyLabel?`, `returnedAt?`, `notes?`, `createdById`, `createdAt`.

Add:

- `status FieldMissionStatus @default(DRAFT)`
- `updatedAt DateTime @updatedAt`
- `scheduledAt DateTime?` (planned start; for “upcoming / overdue” counters)
- Make `departedAt` **nullable** (was NOT NULL) — actual departure when in progress

Relations: `participants`, `comments`, `events`.

**Do not add:** `ticketId`, `transactionId`.

### 2.4 New mission children

**MissionParticipant:** `missionId`, `userId`, `role` (`LEAD`|`COMPANION`), `createdAt`; `@@unique([missionId, userId])`.

**MissionComment:** `missionId`, `authorId`, `body`, `createdAt`, `updatedAt` — editable; not deletable.

**MissionEvent:** mirror `TransactionEvent`:

```text
id, missionId, actorId?, type, meta Json?, createdAt
@@index([missionId, createdAt]), @@index([type])
```

### 2.5 New `SiteVisit` + evolve report

**SiteVisit:**

- `projectId` (required)
- `discipline` (`VisitDiscipline`)
- `status` (`SiteVisitStatus`, default `SCHEDULED`)
- `scheduledAt?`, `visitedAt?`
- `summary?`
- `createdById`, `createdAt`, `updatedAt`
- Relations: participants, report (1:1), events

**SiteVisitParticipant:** `siteVisitId`, `userId`, `createdAt`; unique pair. Service enforces `ProjectAssignment` (SUPER_ADMIN / OPERATIONS_MANAGER bypass).

**SiteVisitReport** (evolve existing):

- Add `siteVisitId` `@unique` (1:1 with visit)
- Remove `projectId` and `discipline` from report (they live on `SiteVisit`) — safe because table is empty (see §3)
- Keep `notes`, `createdById`, `createdAt`, `attachments`

**SiteVisitEvent:** same shape as mission/transaction events (`siteVisitId`, `actorId?`, `type`, `meta?`, `createdAt`).

**SiteVisitAttachment:** unchanged structurally (optional later: `sizeBytes` — only if upload path needs it; prefer minimal).

### 2.6 User / Project relation updates

- `User`: mission participants/comments/events; site visit creates/participants/events; drop direct `siteVisits SiteVisitReport[]` in favor of visit-level relations as needed.
- `Project.siteVisits` → `SiteVisit[]` (not reports).

---

## 3. Exact migration strategy

### 3.1 Inspection results (local DB, 2026-07-16)

| Table | Row count | Notes |
|-------|-----------|--------|
| `FieldMission` | **0** | Safe to alter `departedAt` nullability; add columns |
| `SiteVisitReport` | **0** | Safe to drop `projectId`/`discipline`, add `siteVisitId` |
| `SiteVisitAttachment` | **0** | No orphan risk |
| `Project` | 1 | Keep; needed for visits |
| `ProjectAssignment` | 0 | Seed inspector assignment for manual tests |
| `User` | 3 | 1× `SUPER_ADMIN`, 2× `EXTERNAL_USER` — **no** `OPERATIONS_MANAGER` / `FIELD_INSPECTOR` yet |
| `Company` | 8 | Unchanged |

**Existing relations (initial migration):**

- `FieldMission` → `Company?`, `User` (createdBy)
- `SiteVisitReport` → `Project`, `User` (createdBy)
- `SiteVisitAttachment` → `SiteVisitReport` (cascade)

`MissionAgency` / `VisitDiscipline` enums already exist — reuse.

### 3.2 Pre-migrate gate (must re-run at implementation time)

```sql
SELECT COUNT(*) FROM "FieldMission";
SELECT COUNT(*) FROM "SiteVisitReport";
SELECT COUNT(*) FROM "SiteVisitAttachment";
```

- If all zero → proceed with strategy below.
- If **any** rows > 0 → **stop** and use the contingency backfill path (§3.4); do not drop columns blindly.

### 3.3 Proposed migration (empty-table happy path)

**Name:** `YYYYMMDDHHMMSS_daily_operations` (Prisma timestamp at apply).

**Steps (single additive migration SQL):**

1. `ALTER TYPE "Role" ADD VALUE 'OPERATIONS_MANAGER';` (Postgres enum append — cannot run in a transaction with some Prisma setups; follow Prisma’s generated pattern).
2. Create enums: `FieldMissionStatus`, `MissionParticipantRole`, `MissionEventType`, `SiteVisitStatus`, `SiteVisitEventType`.
3. Alter `"FieldMission"`:
   - ADD `status` (NOT NULL DEFAULT `'DRAFT'`), `updatedAt` (NOT NULL DEFAULT now()), `scheduledAt` (nullable)
   - ALTER `departedAt` DROP NOT NULL
4. Create `MissionParticipant`, `MissionComment`, `MissionEvent` + FKs/indexes.
5. Create `"SiteVisit"` + FKs to `Project` / `User`.
6. Alter `"SiteVisitReport"`:
   - ADD `siteVisitId` TEXT
   - DROP FK/index on `projectId`
   - DROP columns `projectId`, `discipline`
   - SET `siteVisitId` NOT NULL + UNIQUE + FK → `SiteVisit` ON DELETE CASCADE  
   *(Valid only when report count = 0; otherwise §3.4.)*
7. Create `SiteVisitParticipant`, `SiteVisitEvent` + FKs/indexes.
8. Leave `"SiteVisitAttachment"` as-is.

**Commands:** `npx prisma migrate dev --name daily_operations` → `prisma generate`. **Never** `migrate reset` unless user explicitly requests.

### 3.4 Contingency if data exists

| Case | Strategy |
|------|----------|
| `FieldMission` rows | Keep `departedAt` values; set `status = COMPLETED` if `returnedAt` set else `IN_PROGRESS`; set `scheduledAt = departedAt` |
| `SiteVisitReport` rows | For each report: INSERT `SiteVisit` copying `projectId`, `discipline`, `createdById`, `status = REPORTED`, `visitedAt = createdAt`; then set `siteVisitId`; only then drop `projectId`/`discipline` |
| Attachments | Remain on report via `reportId` — no change |

### 3.5 Seed impact (Phase 1 or with Phase 4)

- Add demo `OPERATIONS_MANAGER` and `FIELD_INSPECTOR` users (mobiles TBD).
- Assign inspector to existing project via `ProjectAssignment`.
- Optional: 0–1 sample mission/visit for UI smoke — not required for migrate.

### 3.6 Migration impact on other modules

| Module | Impact |
|--------|--------|
| Tickets / Recruitment / Finance | **None** (no schema coupling) |
| Auth | Role enum expands — TypeScript `Role` union grows; update labels |
| CRM | Unchanged; sidebar ops links must **not** enable for CRM |

---

## 4. Services / APIs / UI (by phase)

### Phase 1 — Schema + migration + service layer

```text
lib/services/operations/
  permissions.ts
  errors.ts
  counters.ts
  missions/
    repository.ts, queries.ts, missions.ts, status.ts
    participants.ts, comments.ts, events.ts
  site-visits/
    repository.ts, queries.ts, visits.ts, status.ts
    participants.ts, reports.ts, files.ts, events.ts
```

- ACL in `permissions.ts` (OPERATIONS_MANAGER / FIELD_INSPECTOR / SUPER_ADMIN only).
- Events: `appendMissionEvent` / `appendSiteVisitEvent` identical to `appendTransactionEvent` (`type` + optional `meta` Json).
- All multi-writes in `prisma.$transaction`.
- Private files for visit attachments via existing storage provider; authenticated download helper in files service.
- Status allow-lists enforced in services only.

### Phase 2 — APIs + server actions

```text
lib/actions/missions.ts
lib/actions/site-visits.ts

app/api/admin/missions/route.ts
app/api/admin/missions/[id]/route.ts
app/api/admin/missions/[id]/status/route.ts
app/api/admin/missions/[id]/participants/route.ts
app/api/admin/missions/[id]/comments/route.ts
app/api/admin/missions/[id]/comments/[commentId]/route.ts

app/api/admin/site-visits/route.ts
app/api/admin/site-visits/[id]/route.ts
app/api/admin/site-visits/[id]/status/route.ts
app/api/admin/site-visits/[id]/participants/route.ts
app/api/admin/site-visits/[id]/report/route.ts
app/api/admin/site-visits/[id]/report/files/route.ts
app/api/admin/site-visits/files/[fileId]/route.ts

app/api/admin/operations/counters/route.ts
```

No calendar route. No ticket/finance routes.

### Phase 3 — Pages + components

```text
app/(app)/admin/missions/page.tsx
app/(app)/admin/missions/new/page.tsx
app/(app)/admin/missions/[id]/page.tsx
app/(app)/admin/site-visits/page.tsx
app/(app)/admin/site-visits/new/page.tsx
app/(app)/admin/site-visits/[id]/page.tsx

components/operations/missions/*
components/operations/site-visits/*
```

Enable sidebar E-01 / F-01 **only for roles with ops access** (not CRM).

### Phase 4 — Dashboard + docs

Dashboard widgets **only**:

1. Active Missions (`IN_PROGRESS` / open set as defined in counters service)
2. My Missions (participant or creator = current user)
3. Upcoming Site Visits (`SCHEDULED` with `scheduledAt` in future / near term)
4. Completed Missions This Month
5. Overdue Missions (`SCHEDULED`|`IN_PROGRESS` past `scheduledAt` without completion — exact rule in counters)

Modify: `app/(app)/dashboard/page.tsx`.  
Update: `docs/progress.md`, `docs/handoff.md`, this file’s status after ship.  
Optionally note `OPERATIONS_MANAGER` in `docs/project-spec.md` / ADR if role is accepted.

---

## 5. Exact file list

### Create

```text
prisma/migrations/<ts>_daily_operations/migration.sql

lib/services/operations/permissions.ts
lib/services/operations/errors.ts
lib/services/operations/counters.ts
lib/services/operations/missions/repository.ts
lib/services/operations/missions/queries.ts
lib/services/operations/missions/missions.ts
lib/services/operations/missions/status.ts
lib/services/operations/missions/participants.ts
lib/services/operations/missions/comments.ts
lib/services/operations/missions/events.ts
lib/services/operations/site-visits/repository.ts
lib/services/operations/site-visits/queries.ts
lib/services/operations/site-visits/visits.ts
lib/services/operations/site-visits/status.ts
lib/services/operations/site-visits/participants.ts
lib/services/operations/site-visits/reports.ts
lib/services/operations/site-visits/files.ts
lib/services/operations/site-visits/events.ts

lib/actions/missions.ts
lib/actions/site-visits.ts

app/api/admin/missions/** (as Phase 2)
app/api/admin/site-visits/** (as Phase 2)
app/api/admin/operations/counters/route.ts

app/(app)/admin/missions/page.tsx
app/(app)/admin/missions/new/page.tsx
app/(app)/admin/missions/[id]/page.tsx
app/(app)/admin/site-visits/page.tsx
app/(app)/admin/site-visits/new/page.tsx
app/(app)/admin/site-visits/[id]/page.tsx

components/operations/missions/*
components/operations/site-visits/*
components/operations/counters.tsx
```

### Modify

```text
prisma/schema.prisma
prisma/seed.ts
lib/constants/roles.ts
components/layout/app-sidebar.tsx
app/(app)/dashboard/page.tsx
docs/progress.md
docs/handoff.md
docs/implementation-plan.md
docs/project-spec.md          # add OPERATIONS_MANAGER to roles table
docs/architecture-decisions.md  # optional ADR-018: FieldMission name retained; ops role split
```

### Untouched

```text
lib/services/tickets/**
lib/services/recruitment/**
lib/services/financial/**
lib/services/crm/**
Ticket / recruitment / finance pages & APIs
Auth OTP core (except Role typing via Prisma client)
Middleware RBAC matrix (still auth-only)
```

---

## 6. Manual test scenarios

1. Seed/create `OPERATIONS_MANAGER` — create `FieldMission` DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED; timeline shows `MissionEvent` rows.  
2. Same user — add participant + comment; edit comment; delete comment **not** offered / rejected.  
3. Invalid transition (e.g. DRAFT → COMPLETED) → service error.  
4. `CRM_SUPPORT_AGENT` — missions/site-visits pages redirect or API **403**; sidebar ops links hidden/disabled.  
5. `FIELD_INSPECTOR` with `ProjectAssignment` — create `SiteVisit`, add report + file, download authenticated.  
6. Inspector **without** assignment to project — create/participate **403**.  
7. Inspector — cannot create/list `FieldMission`.  
8. `OPERATIONS_MANAGER` — can list all site visits; close visit after report.  
9. Unauthenticated file download → 401.  
10. Dashboard — five counters match filtered lists for that role; no chart/calendar widgets.  
11. Regression — ticket reply, recruitment status, finance void unchanged.  
12. Re-check row counts pre-migrate on target DB before applying migration.

---

## 7. Risk assessment

| Risk | Level | Mitigation |
|------|-------|------------|
| Renaming `FieldMission` | Avoided | Keep name per decision |
| Non-empty ops tables on another env | Medium | Mandatory COUNT gate; contingency backfill (§3.4) |
| Postgres `Role` enum add | Medium | Use Prisma-supported `ADD VALUE`; avoid wrapping incompatible DDL incorrectly |
| `SiteVisitReport` column drop | Low locally (0 rows) | Gate on counts; contingency if data appears |
| New role breaks exhaustive `Role` switches | Medium | Update `ROLE_LABELS_FA`, seed, any `switch (role)` / zod enums |
| CRM accidentally given ops UI | Low | Permissions service + sidebar role gate |
| Scope creep (calendar, tickets) | Medium | Locked Option A + OUT OF SCOPE list |
| `departedAt` nullability change | Low (0 rows) | App validation: require `departedAt` when entering `IN_PROGRESS` |
| No demo ops users | Low | Seed OPERATIONS_MANAGER + FIELD_INSPECTOR + project assignment |

---

## Implementation order (locked)

1. **Phase 1** — Prisma schema, migration (after COUNT gate), service layer  
2. **Phase 2** — APIs + server actions  
3. **Phase 3** — Pages + components  
4. **Phase 4** — Dashboard widgets + documentation updates  

---

## Approval gate

Do **not** generate application code until final approval of this revised plan.

Please confirm:

1. Approve this revised plan? (**yes** / request changes)  
2. Confirm `OPERATIONS_MANAGER` + `SUPER_ADMIN` may manage **both** missions and site visits, while `FIELD_INSPECTOR` is visits-only?  
3. Confirm calendar page remains **out of scope**?  
4. Seed mobiles for ops demo users (or “pick any unused numbers”)?
