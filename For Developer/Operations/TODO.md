# Operations — source inventory

Large module — document in sub-group passes.

## Schema / models
- [x] prisma/schema.prisma — `FieldMission`, `MissionParticipant`, `MissionComment`, `MissionEvent`, `SiteVisit`, `SiteVisitParticipant`, `SiteVisitReport`, `SiteVisitAttachment`, `SiteVisitEvent` (+ ops enums)

## Sub-group A — Missions
- [x] lib/services/operations/missions/missions.ts
- [x] lib/services/operations/missions/queries.ts
- [x] lib/services/operations/missions/repository.ts
- [x] lib/services/operations/missions/status.ts
- [x] lib/services/operations/missions/participants.ts
- [x] lib/services/operations/missions/comments.ts
- [x] lib/services/operations/missions/events.ts
- [x] lib/services/operations/permissions.ts
- [x] lib/services/operations/errors.ts
- [x] lib/services/operations/transitions.ts
- [x] lib/services/operations/notify.ts
- [x] lib/services/operations/counters.ts
- [x] lib/actions/missions.ts
- [x] lib/validations/operations.ts
- [x] lib/constants/operations.ts
- [x] lib/api/operations.ts
- [x] app/api/admin/missions/route.ts
- [x] app/api/admin/missions/[id]/route.ts
- [x] app/api/admin/missions/[id]/status/route.ts
- [x] app/api/admin/missions/[id]/participants/route.ts
- [x] app/api/admin/missions/[id]/comments/route.ts
- [x] app/api/admin/missions/[id]/comments/[commentId]/route.ts
- [x] app/(app)/admin/missions/page.tsx
- [x] app/(app)/admin/missions/new/page.tsx
- [x] app/(app)/admin/missions/[id]/page.tsx
- [x] components/operations/missions/mission-table.tsx
- [x] components/operations/missions/mission-form.tsx
- [x] components/operations/missions/mission-filters.tsx
- [x] components/operations/missions/mission-panels.tsx
- [x] components/operations/counters/operations-counters.tsx
- [x] components/operations/list-pagination.tsx

## Sub-group B — Site visits & reports/files
- [x] lib/services/operations/site-visits/visits.ts
- [x] lib/services/operations/site-visits/queries.ts
- [x] lib/services/operations/site-visits/repository.ts
- [x] lib/services/operations/site-visits/status.ts
- [x] lib/services/operations/site-visits/participants.ts
- [x] lib/services/operations/site-visits/reports.ts
- [x] lib/services/operations/site-visits/files.ts
- [x] lib/services/operations/site-visits/events.ts
- [x] lib/actions/site-visits.ts
- [x] app/api/admin/site-visits/route.ts
- [x] app/api/admin/site-visits/[id]/route.ts
- [x] app/api/admin/site-visits/[id]/status/route.ts
- [x] app/api/admin/site-visits/[id]/participants/route.ts
- [x] app/api/admin/site-visits/[id]/report/route.ts
- [x] app/api/admin/site-visits/[id]/report/files/route.ts
- [x] app/api/admin/site-visits/[id]/report/files/[attachmentId]/route.ts
- [x] app/api/admin/site-visits/files/[fileId]/route.ts
- [x] app/(app)/admin/site-visits/page.tsx
- [x] app/(app)/admin/site-visits/new/page.tsx
- [x] app/(app)/admin/site-visits/[id]/page.tsx
- [x] components/operations/site-visits/site-visit-table.tsx
- [x] components/operations/site-visits/site-visit-form.tsx
- [x] components/operations/site-visits/site-visit-filters.tsx
- [x] components/operations/site-visits/site-visit-panels.tsx

## Sub-group C — Calendar
- [x] lib/services/operations/calendar/queries.ts
- [x] lib/services/operations/calendar/events.ts
- [x] lib/services/operations/calendar/permissions.ts
- [x] app/api/admin/operations/calendar/route.ts
- [x] app/(app)/admin/operations/calendar/page.tsx
- [x] components/operations/calendar/calendar-views.tsx
- [x] components/operations/calendar/calendar-filters.tsx
- [x] components/operations/calendar/unscheduled-panel.tsx

## Sub-group D — Ops reports / export
- [x] lib/services/operations/reports/summary.ts
- [x] lib/services/operations/reports/overdue.ts
- [x] lib/services/operations/reports/breakdown.ts
- [x] lib/services/operations/reports/export.ts
- [x] app/api/admin/operations/reports/summary/route.ts
- [x] app/api/admin/operations/reports/overdue/route.ts
- [x] app/api/admin/operations/reports/breakdown/route.ts
- [x] app/api/admin/operations/reports/export/summary/route.ts
- [x] app/api/admin/operations/reports/export/overdue/route.ts
- [x] app/api/admin/operations/reports/export/workload/route.ts
- [x] app/(app)/admin/operations/reports/page.tsx
- [x] app/(app)/admin/operations/reports/summary/page.tsx
- [x] app/(app)/admin/operations/reports/overdue/page.tsx
- [x] components/operations/reports/report-filters.tsx

## Cross-links
- CRM Admin projects/assignments scope inspectors
- Search adapters: missions + site-visits
