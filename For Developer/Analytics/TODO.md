# Analytics — source inventory

## Schema / models
- [x] prisma/schema.prisma — `WebsiteAnalyticsEvent` (and related consent/enrichment fields)

## ERP analytics services (admin overview)
- [x] lib/services/analytics/overview.ts
- [x] lib/services/analytics/range.ts
- [x] lib/services/analytics/types.ts
- [x] lib/services/analytics/ua-parse.ts
- [x] lib/services/analytics/permissions.ts
- [x] lib/services/analytics/errors.ts

## Capture / consent (website-facing writers)
- [x] lib/services/website/analytics.ts
- [x] lib/services/website/analytics-consent.ts
- [x] app/api/website/analytics/collect/route.ts
- [x] app/api/website/analytics/consent/route.ts
- [x] components/website/website-analytics-beacon.tsx

## Admin API / UI
- [x] app/api/admin/analytics/route.ts
- [x] app/(app)/admin/analytics/page.tsx
- [x] app/(app)/admin/website/analytics/page.tsx
- [x] components/analytics/analytics-kpi-strip.tsx
- [x] components/analytics/analytics-range-filters.tsx
- [x] components/analytics/analytics-labels.ts
- [x] components/analytics/analytics-top-pages-table.tsx
- [x] components/analytics/analytics-trend-chart.tsx
- [x] components/analytics/lazy-analytics-trend-chart.tsx
- [x] components/analytics/analytics-breakdown-chart.tsx
- [x] components/analytics/lazy-analytics-breakdown-chart.tsx

## Scripts
- [x] scripts/seed-analytics-verify.ts
- [x] scripts/live-verify-analytics.ts

## Cross-links
- Beacon mounted from Website CMS shell
- Permission gated via RBAC
