# Audit — source inventory

## Schema / models
- [x] prisma/schema.prisma — `AuditEvent` (+ `AuditModule`, `AuditSensitivity`)

## Services
- [x] lib/services/audit/events.ts
- [x] lib/services/audit/queries.ts
- [x] lib/services/audit/feed.ts
- [x] lib/services/audit/detail.ts
- [x] lib/services/audit/dto.ts
- [x] lib/services/audit/activity.ts
- [x] lib/services/audit/range.ts
- [x] lib/services/audit/export.ts
- [x] lib/services/audit/csv.ts
- [x] lib/services/audit/gap.ts
- [x] lib/services/audit/retention.ts
- [x] lib/services/audit/permissions.ts

## API / UI
- [x] app/api/admin/audit/route.ts
- [x] app/api/admin/audit/export/route.ts
- [x] app/(app)/admin/audit/page.tsx
- [x] app/(app)/admin/audit/[id]/page.tsx
- [x] components/audit/audit-table.tsx
- [x] components/audit/audit-filters.tsx
- [x] components/audit/audit-detail-view.tsx
- [x] components/audit/audit-event-badge.tsx
- [x] components/audit/audit-pagination.tsx
- [x] components/audit/export-links.tsx

## Scripts
- [x] scripts/audit-retention.ts

## Cross-links
- Domain services dual-write audit events
- Profile activity may consume audit feed
- Search adapter: Global Search `adapters/audit.ts`
