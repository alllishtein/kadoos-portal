# Notifications — source inventory

Large module — document in sub-group passes.

## Schema / models
- [x] prisma/schema.prisma — `Notification`, `NotificationPreference`, `NotificationTemplate`, `NotificationDelivery` (+ notification enums)

## Sub-group A — Emit / in-app inbox / preferences
- [x] lib/services/notifications/emit.ts
- [x] lib/services/notifications/safe-emit.ts
- [x] lib/services/notifications/catalog.ts
- [x] lib/services/notifications/queries.ts
- [x] lib/services/notifications/unread.ts
- [x] lib/services/notifications/preferences.ts
- [x] lib/services/notifications/render.ts
- [x] lib/services/notifications/mask.ts
- [x] lib/services/notifications/flags.ts
- [x] lib/services/notifications/permissions.ts
- [x] lib/services/notifications/errors.ts
- [x] lib/services/notifications/request-cache.ts
- [x] lib/actions/notifications.ts
- [x] lib/validations/notifications.ts
- [x] lib/constants/notifications.ts
- [x] lib/api/notifications.ts
- [x] app/api/notifications/route.ts
- [x] app/api/notifications/unread-count/route.ts
- [x] app/api/notifications/read-all/route.ts
- [x] app/api/notifications/[id]/read/route.ts
- [x] app/api/notifications/preferences/route.ts
- [x] app/(app)/notifications/page.tsx
- [x] app/(app)/notifications/preferences/page.tsx
- [x] components/notifications/notification-bell.tsx
- [x] components/notifications/notification-list.tsx
- [x] components/notifications/notification-pagination.tsx
- [x] components/notifications/preferences-form.tsx

## Sub-group B — Templates
- [x] lib/services/notifications/templates.ts
- [x] app/api/admin/notifications/templates/route.ts
- [x] app/api/admin/notifications/templates/[id]/route.ts
- [x] app/(app)/admin/notifications/templates/page.tsx
- [x] components/notifications/templates-admin.tsx

## Sub-group C — Delivery queue / dispatch / cron
- [x] lib/services/notifications/dispatch/types.ts
- [x] lib/services/notifications/dispatch/config.ts
- [x] lib/services/notifications/dispatch/claim.ts
- [x] lib/services/notifications/dispatch/resolve.ts
- [x] lib/services/notifications/dispatch/send.ts
- [x] lib/services/notifications/dispatch/process.ts
- [x] lib/services/notifications/dispatch/finalize.ts
- [x] lib/services/notifications/dispatch/run.ts
- [x] lib/services/notifications/dispatch/recover.ts
- [x] lib/services/notifications/dispatch/errors.ts
- [x] app/api/admin/notifications/dispatch/route.ts
- [x] app/api/cron/notifications/dispatch/route.ts
- [x] scripts/verify-n4-dispatch.ts
- [x] scripts/verify-n4-retry.ts
- [x] scripts/verify-n4-console-email.ts

## Sub-group D — Deliveries admin console
- [x] lib/services/notifications/deliveries/repository.ts
- [x] lib/services/notifications/deliveries/queries.ts
- [x] lib/services/notifications/deliveries/detail.ts
- [x] lib/services/notifications/deliveries/dto.ts
- [x] lib/services/notifications/deliveries/operations.ts
- [x] lib/services/notifications/deliveries/summary.ts
- [x] lib/services/notifications/deliveries/export.ts
- [x] lib/services/notifications/deliveries/scrub.ts
- [x] app/api/admin/notifications/deliveries/route.ts
- [x] app/api/admin/notifications/deliveries/summary/route.ts
- [x] app/api/admin/notifications/deliveries/export/route.ts
- [x] app/api/admin/notifications/deliveries/recover/route.ts
- [x] app/api/admin/notifications/deliveries/[id]/route.ts
- [x] app/api/admin/notifications/deliveries/[id]/retry/route.ts
- [x] app/api/admin/notifications/deliveries/[id]/cancel/route.ts
- [x] app/(app)/admin/notifications/deliveries/page.tsx
- [x] app/(app)/admin/notifications/deliveries/[id]/page.tsx
- [x] components/notifications/deliveries-table.tsx
- [x] components/notifications/deliveries-filters.tsx
- [x] components/notifications/deliveries-summary.tsx
- [x] components/notifications/deliveries-export-link.tsx
- [x] components/notifications/delivery-detail.tsx
- [x] components/notifications/delivery-header.tsx
- [x] components/notifications/delivery-actions.tsx
- [x] components/notifications/delivery-status-badge.tsx

## Depends on Shared
- Email + SMS providers for channel send
