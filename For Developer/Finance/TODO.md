# Finance — source inventory

## Schema / models
- [x] prisma/schema.prisma — `Transaction`, `TransactionNote`, `TransactionFile`, `TransactionEvent` (+ finance enums)

## Services — ledger core
- [x] lib/services/financial/transactions.ts
- [x] lib/services/financial/queries.ts
- [x] lib/services/financial/repository.ts
- [x] lib/services/financial/permissions.ts
- [x] lib/services/financial/events.ts
- [x] lib/services/financial/notes.ts
- [x] lib/services/financial/files.ts
- [x] lib/services/financial/notify.ts
- [x] lib/services/financial/errors.ts

## Services — reports / export
- [x] lib/services/financial/reports/index.ts
- [x] lib/services/financial/reports/aggregate.ts
- [x] lib/services/financial/reports/bundle.ts
- [x] lib/services/financial/reports/csv.ts
- [x] lib/services/financial/reports/export.ts
- [x] lib/services/financial/reports/filters.ts

## Services — forecast / check calendar (ADR-045)
- [x] lib/services/financial/forecast/buckets.ts
- [x] lib/services/financial/forecast/index.ts
- [x] lib/services/financial/calendar/events.ts
- [x] lib/services/financial/calendar/queries.ts
- [x] lib/services/financial/calendar/index.ts

## Actions / API / validations / constants / client
- [x] lib/actions/financial.ts
- [x] lib/validations/finance.ts
- [x] lib/constants/finance.ts
- [x] lib/api/financial.ts
- [x] app/api/admin/financial/route.ts
- [x] app/api/admin/financial/counters/route.ts
- [x] app/api/admin/financial/[id]/route.ts
- [x] app/api/admin/financial/[id]/void/route.ts
- [x] app/api/admin/financial/[id]/notes/route.ts
- [x] app/api/admin/financial/[id]/notes/[noteId]/route.ts
- [x] app/api/admin/financial/[id]/files/route.ts
- [x] app/api/admin/financial/[id]/files/[fileId]/route.ts
- [x] app/api/admin/financial/files/[fileId]/route.ts
- [x] app/api/admin/financial/reports/route.ts
- [x] app/api/admin/financial/reports/export/summary/route.ts
- [x] app/api/admin/financial/reports/export/transactions/route.ts
- [x] app/api/admin/financial/forecast/route.ts
- [x] app/api/admin/financial/calendar/route.ts

## UI / pages
- [x] app/(app)/admin/financial/page.tsx
- [x] app/(app)/admin/financial/new/page.tsx
- [x] app/(app)/admin/financial/[id]/page.tsx
- [x] app/(app)/admin/financial/forecast/page.tsx
- [x] app/(app)/admin/financial-reports/page.tsx
- [x] components/financial/transaction-table.tsx
- [x] components/financial/transaction-form.tsx
- [x] components/financial/transaction-filters.tsx
- [x] components/financial/transaction-panels.tsx
- [x] components/financial/counters.tsx
- [x] components/financial/report-filters.tsx
- [x] components/financial/export-links.tsx
- [x] components/financial/ledger-export-link.tsx
- [x] components/financial/forecast/bucket-cards.tsx
- [x] components/financial/forecast/check-list.tsx
- [x] components/financial/forecast/payroll-panel.tsx
- [x] components/financial/calendar/calendar-filters.tsx
- [x] components/financial/calendar/calendar-views.tsx
- [x] components/financial/calendar/overdue-panel.tsx
- [x] components/dashboard/cashflow-forecast-teaser.tsx

## Cross-links
(not source-file paths of this module — no `##` headings; documented as short intro notes only)
- [x] Payroll pay-posting bridges into this ledger — short intro note in `01-schema-services-core.md` (real files: lib/services/payroll/runs/posting.ts, void.ts — full docs live under Payroll's own TODO)
- [x] Search adapter: Global Search `adapters/finance.ts` — short intro note in `01-schema-services-core.md`
- [x] Dashboard finance widget: `components/dashboard/finance-overview.tsx` — short intro note in `04-ui.md` (full docs live under Dashboard's own TODO)
- [x] Cashflow teaser compose: `lib/services/dashboard/overview.ts` (`cashflowForecast`) — short intro in `05-forecast-calendar.md`
