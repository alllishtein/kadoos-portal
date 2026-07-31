# Dashboard — source inventory

## Services (composition only — no owned tables)
- [x] lib/services/dashboard/overview.ts
- [x] lib/services/dashboard/widgets.ts
- [x] lib/services/dashboard/my-day.ts
- [x] lib/services/dashboard/today-activity.ts
- [x] lib/services/dashboard/tickets.ts
- [x] lib/services/dashboard/payroll.ts
- [x] lib/services/dashboard/organizations.ts
- [x] lib/services/dashboard/charts.ts
- [x] lib/services/dashboard/cache.ts
- [x] lib/services/dashboard/constants.ts
- [x] lib/services/dashboard/permissions.ts

## API / client / pages
- [x] lib/api/dashboard.ts
- [x] app/api/dashboard/summary/route.ts
- [x] app/(app)/dashboard/page.tsx
- [x] app/(app)/dashboard/loading.tsx

## UI — shell widgets
- [x] components/dashboard/dashboard-card.tsx
- [x] components/dashboard/dashboard-section.tsx
- [x] components/dashboard/dashboard-empty-state.tsx
- [x] components/dashboard/my-day-strip.tsx
- [x] components/dashboard/today-activity-overview.tsx
- [x] components/dashboard/ticket-overview.tsx
- [x] components/dashboard/finance-overview.tsx
- [x] components/dashboard/payroll-overview.tsx
- [x] components/dashboard/operations-overview.tsx
- [x] components/dashboard/organization-overview.tsx

## UI — charts
- [x] components/dashboard/charts/chart-shell.tsx
- [x] components/dashboard/charts/chart-theme.ts
- [x] components/dashboard/charts/use-prefers-reduced-motion.ts
- [x] components/dashboard/charts/ticket-trend-chart.tsx
- [x] components/dashboard/charts/lazy-ticket-trend-chart.tsx
- [x] components/dashboard/charts/finance-trend-chart.tsx
- [x] components/dashboard/charts/lazy-finance-trend-chart.tsx
- [x] components/dashboard/charts/payroll-trend-chart.tsx
- [x] components/dashboard/charts/lazy-payroll-trend-chart.tsx
- [x] components/dashboard/charts/operations-trend-chart.tsx
- [x] components/dashboard/charts/lazy-operations-trend-chart.tsx
- [x] components/dashboard/charts/today-activity-chart.tsx
- [x] components/dashboard/charts/lazy-today-activity-chart.tsx

## Scripts
- [x] scripts/verify-dashboard-today-activity.ts

## Cross-links
- Consumes Tickets, Finance, Payroll, Operations, CRM Admin, Audit activity — does not own their data
