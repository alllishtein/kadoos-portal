# Implementation Plan — Next Milestone
## Daily Operations Module

> Status: **Planning only** — do not generate application code from this document until explicitly approved.  
> Prerequisite: Foundation, Auth, CRM Core, Tickets, Recruitment (+ review), Financial Phase 1 are complete (`docs/progress.md`).

---

## Goal

Give CRM agents, field inspectors, and SUPER_ADMIN a first-class way to plan, assign, track, and audit **field missions** (اداری / ارگان‌ها) and **site visits** (بازدید کارگاهی), with timelines, calendar views, and dashboard widgets — without coupling tightly to tickets or finance yet.

Existing stub models (`FieldMission`, `SiteVisitReport`, `SiteVisitAttachment`) may be **evolved or replaced** via additive migrations. Prefer additive changes; if renaming, migrate data carefully.

---

## Proposed Domain Models

### Mission (evolves / replaces `FieldMission`)

Administrative outing to an agency/org.

Suggested fields (refine at implementation):

- Identity: `id`, `createdAt`, `updatedAt`
- `agency` (`MissionAgency` enum — already seeded: insurance, tax, engineering org, registry, other)
- `companyId` nullable + optional `companyLabel` free text
- Schedule: `departedAt`, `returnedAt` nullable, optional planned window fields if needed
- `status` workflow (e.g. DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED → CANCELLED)
- `notes` / summary
- `createdById`, optional `assigneeId` or participants table
- Optional soft hooks: `ticketId?`, `transactionId?` — **nullable only if needed; prefer omit until integration is requested**

### MissionParticipant

- `missionId`, `userId`, `role` on mission (lead / companion)
- Unique `(missionId, userId)`

### MissionComment

- `missionId`, `authorId`, `body`, `createdAt`, `updatedAt`
- Editable by author / SUPER_ADMIN; deletion policy TBD (prefer soft-delete or edit-only like recruitment notes)

### MissionEvent

- Append-only timeline: created, status_changed, participant_added, comment_added, completed, cancelled, etc.
- Mirror pattern of `TicketEvent` / `RecruitmentEvent` / `TransactionEvent`

---

### SiteVisit (parent visit record)

Scoped to a `Project` and inspector(s).

Suggested fields:

- `projectId` (required)
- `discipline` (`VisitDiscipline`)
- `status` workflow (SCHEDULED → IN_PROGRESS → REPORTED → CLOSED / CANCELLED)
- `scheduledAt`, `visitedAt` nullable
- `createdById`
- Summary notes
- Soft hooks: `ticketId?` only if IN SCOPE integration is approved

### SiteVisitParticipant

- `siteVisitId`, `userId` (typically `FIELD_INSPECTOR`)
- Enforce assignment: user should be on `ProjectAssignment` for that project (service-level check)

### SiteVisitReport

- One or more reports per visit (or 1:1 — decide at impl; prefer **one primary report** first)
- `notes`, author, timestamps
- Attachments via existing `SiteVisitAttachment` pattern (private storage)

### SiteVisitEvent

- Append-only timeline for visit lifecycle (same event-table philosophy)

---

## Features

| Feature | Description |
|---------|-------------|
| **CRUD** | Create/update/list/detail for Missions and Site Visits; soft constraints by role |
| **Assignment** | Participants on missions; inspectors on visits; SUPER_ADMIN override |
| **Status workflow** | Explicit transitions + `*Event` rows inside `prisma.$transaction` |
| **Timeline** | Chronological event feed on detail pages |
| **Calendar** | Month/week view of scheduled missions + visits (Jalali display) |
| **Dashboard widgets** | Counts: open missions, today’s visits, overdue returns, my assignments |
| **Optional ticket integration** | Link or spawn ticket from a mission/visit — **only if marked IN SCOPE below** |
| **Optional financial integration** | Link expense to mission — **only if marked IN SCOPE below** |

---

## Roles & Access (draft)

| Role | Missions | Site visits |
|------|----------|-------------|
| `SUPER_ADMIN` | Full | Full |
| `CRM_SUPPORT_AGENT` | Create/manage missions; view related | View if granted; usually not create |
| `FIELD_INSPECTOR` | No (or read-only if participant) | CRUD reports for **assigned projects only** |
| `DEPARTMENT_LEADER` | Out of scope unless participant | Out of scope unless needed later |
| `ACCOUNTANT` | No | No |
| `EXTERNAL_USER` | No | No |

Finalize exact ACL in services at implementation time; never UI-only.

---

## UI Routes (proposed)

- `/admin/missions` — list + filters
- `/admin/missions/new`, `/admin/missions/[id]`
- `/admin/site-visits` — list + filters
- `/admin/site-visits/new`, `/admin/site-visits/[id]`
- `/admin/operations/calendar` — combined calendar (or tabs on list pages)
- Dashboard widgets on `/dashboard` for relevant roles

APIs under `/api/admin/missions/*` and `/api/admin/site-visits/*` following existing financial/recruitment patterns.

---

## Service Structure (proposed)

```
lib/services/operations/
  missions/     # repo, status, participants, comments, events, queries
  site-visits/  # repo, status, participants, reports, files, events, queries
```

- Actions in `lib/actions/...`
- Storage via existing private provider for visit attachments
- No business logic in React components

---

## IN SCOPE

- Additive Prisma migration(s) for Mission / SiteVisit domain as specified (participants, comments, events, status)
- Services with role checks + `$transaction` write+event workflows
- CRUD + assignment + status + timeline UIs
- Calendar view (read-mostly) for scheduled items
- Dashboard widgets (counters / “my day”)
- Private file uploads for site-visit report attachments
- Seed tweaks only if needed for demo missions/visits
- Docs update after implementation (`progress.md`, `handoff.md`)

**Optional integrations — include only if product owner confirms during implementation kickoff:**

- Nullable `ticketId` on Mission or SiteVisit + “Open ticket” action (idempotent)
- Nullable link to a financial expense transaction after visit/mission

Default recommendation: **ship without ticket/finance FKs** first (soft integration later).

---

## OUT OF SCOPE

- Payroll
- Real SMS/email notifications for mission reminders
- Analytics / BI beyond simple dashboard counters
- Exports (CSV/PDF)
- Full event sourcing / CQRS
- Mobile native apps
- GPS tracking / live maps
- Changing Auth.js / OTP core
- Reworking Ticket, Recruitment, or Finance modules except nullable soft hooks if explicitly approved
- Public marketing pages
- `/admin/users`
- Premature hard FKs to every module
- Charts libraries for operations (keep widgets simple)

---

## Implementation Order (when approved)

1. Schema migration + Prisma generate  
2. Mission services (CRUD, status, participants, comments, events)  
3. Site visit services (CRUD, status, participants, report + files, events)  
4. Actions + API routes + ACL tests via manual role checks  
5. List/detail/create UI + sidebar entries  
6. Calendar + dashboard widgets  
7. Optional ticket/finance hooks (if in scope)  
8. Update `docs/progress.md` and `docs/handoff.md`

---

## Acceptance Criteria (draft)

- CRM can create a mission, add participants, move status, see timeline  
- Inspector can create a site visit only for assigned projects, attach report files, complete workflow  
- SUPER_ADMIN sees all + calendar + widgets  
- Unauthorized roles cannot mutate via API  
- Files downloadable only with auth + ACL  
- No regressions to tickets / recruitment / finance  

---

## Explicit Non-Goals for This Doc

- **No code generation** from this plan until the user says to implement  
- No redesign of the blueprint design system  
- No migration reset
