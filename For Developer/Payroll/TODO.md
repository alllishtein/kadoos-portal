# Payroll — source inventory

Large module — document in sub-group passes.

## Schema / models
- [x] prisma/schema.prisma — `EmployeeProfile`, `CompensationProfile`, `CompensationComponent`, `PayrollPeriod`, `PayrollRun`, `PayrollRunEvent`, `PayrollLine`, `PayrollLineItem`, `SalaryAdvance`, `PayslipArtifact`, `PayrollAccessEvent` (+ payroll enums)

## Sub-group A — Employees & compensation
- [x] lib/services/payroll/employees.ts
- [x] lib/services/payroll/compensation.ts
- [x] lib/services/payroll/permissions.ts
- [x] lib/services/payroll/errors.ts
- [x] lib/actions/payroll.ts
- [x] lib/validations/payroll.ts
- [x] lib/constants/payroll.ts
- [x] lib/api/payroll.ts
- [x] app/api/admin/payroll/employees/route.ts
- [x] app/api/admin/payroll/employees/[id]/route.ts
- [x] app/api/admin/payroll/compensation/route.ts
- [x] app/api/admin/payroll/compensation/[id]/route.ts
- [x] app/(app)/admin/payroll/page.tsx
- [x] app/(app)/admin/payroll/employees/page.tsx
- [x] app/(app)/admin/payroll/employees/new/page.tsx
- [x] app/(app)/admin/payroll/employees/[id]/page.tsx
- [x] components/payroll/employee-form.tsx
- [x] components/payroll/compensation-form.tsx

## Sub-group B — Periods & advances
- [x] lib/services/payroll/periods.ts
- [x] lib/services/payroll/advances.ts
- [x] lib/services/payroll/calc/advances.ts
- [x] app/api/admin/payroll/periods/route.ts
- [x] app/api/admin/payroll/periods/[id]/route.ts
- [x] app/api/admin/payroll/advances/route.ts
- [x] app/api/admin/payroll/advances/[id]/route.ts
- [x] app/(app)/admin/payroll/periods/page.tsx
- [x] app/(app)/admin/payroll/advances/page.tsx
- [x] components/payroll/period-panel.tsx
- [x] components/payroll/advance-panel.tsx

## Sub-group C — Calc engine
- [x] lib/services/payroll/calc/types.ts
- [x] lib/services/payroll/calc/snapshot.ts
- [x] lib/services/payroll/calc/totals.ts
- [x] lib/services/payroll/calc/extensions.ts

## Sub-group D — Runs lifecycle (create → generate → review → approve/reject → lock → pay/void)
- [x] lib/services/payroll/runs/create.ts
- [x] lib/services/payroll/runs/generate.ts
- [x] lib/services/payroll/runs/regenerate.ts
- [x] lib/services/payroll/runs/adjust.ts
- [x] lib/services/payroll/runs/queries.ts
- [x] lib/services/payroll/runs/repository.ts
- [x] lib/services/payroll/runs/events.ts
- [x] lib/services/payroll/runs/status.ts
- [x] lib/services/payroll/runs/transitions.ts
- [x] lib/services/payroll/runs/submit-for-review.ts
- [x] lib/services/payroll/runs/approve.ts
- [x] lib/services/payroll/runs/reject.ts
- [x] lib/services/payroll/runs/lock.ts
- [x] lib/services/payroll/runs/reopen.ts
- [x] lib/services/payroll/runs/reset-to-draft.ts
- [x] lib/services/payroll/runs/void.ts
- [x] lib/services/payroll/runs/pay.ts
- [x] lib/services/payroll/runs/posting.ts
- [x] lib/services/payroll/notify.ts
- [x] app/api/admin/payroll/runs/route.ts
- [x] app/api/admin/payroll/runs/[id]/route.ts
- [x] app/api/admin/payroll/runs/[id]/generate/route.ts
- [x] app/api/admin/payroll/runs/[id]/regenerate/route.ts
- [x] app/api/admin/payroll/runs/[id]/lines/route.ts
- [x] app/api/admin/payroll/runs/[id]/lines/[lineId]/route.ts
- [x] app/api/admin/payroll/runs/[id]/lines/[lineId]/items/route.ts
- [x] app/api/admin/payroll/runs/[id]/lines/[lineId]/items/[itemId]/route.ts
- [x] app/api/admin/payroll/runs/[id]/events/route.ts
- [x] app/api/admin/payroll/runs/[id]/submit-for-review/route.ts
- [x] app/api/admin/payroll/runs/[id]/approve/route.ts
- [x] app/api/admin/payroll/runs/[id]/reject/route.ts
- [x] app/api/admin/payroll/runs/[id]/lock/route.ts
- [x] app/api/admin/payroll/runs/[id]/reopen/route.ts
- [x] app/api/admin/payroll/runs/[id]/reset-to-draft/route.ts
- [x] app/api/admin/payroll/runs/[id]/pay/route.ts
- [x] app/api/admin/payroll/runs/[id]/void/route.ts
- [x] app/(app)/admin/payroll/runs/page.tsx
- [x] app/(app)/admin/payroll/runs/new/page.tsx
- [x] app/(app)/admin/payroll/runs/[id]/page.tsx
- [x] components/payroll/new-run-form.tsx
- [x] components/payroll/run-table.tsx
- [x] components/payroll/run-filters.tsx
- [x] components/payroll/run-header.tsx
- [x] components/payroll/run-status-badge.tsx
- [x] components/payroll/run-events.tsx
- [x] components/payroll/line-table.tsx
- [x] components/payroll/line-detail-panel.tsx
- [x] components/payroll/line-item-editor.tsx
- [x] components/payroll/reason-prompt.tsx

## Sub-group E — Reports / export
- [x] lib/services/payroll/reports/summary.ts
- [x] lib/services/payroll/reports/advances.ts
- [x] lib/services/payroll/reports/export.ts
- [x] app/api/admin/payroll/reports/summary/route.ts
- [x] app/api/admin/payroll/reports/history/route.ts
- [x] app/api/admin/payroll/reports/advances/route.ts
- [x] app/api/admin/payroll/reports/export/summary/route.ts
- [x] app/api/admin/payroll/reports/export/lines/route.ts
- [x] app/api/admin/payroll/reports/export/advances/route.ts
- [x] app/(app)/admin/payroll/reports/page.tsx
- [x] app/(app)/admin/payroll/reports/summary/page.tsx
- [x] app/(app)/admin/payroll/reports/advances/page.tsx
- [x] components/payroll/reports/summary-cards.tsx
- [x] components/payroll/reports/history-table.tsx
- [x] components/payroll/reports/advance-register-table.tsx
- [x] components/payroll/reports/report-filters.tsx
- [x] components/payroll/reports/export-links.tsx

## Sub-group F — Employee self-service & payslip PDF
- [x] lib/services/payroll/employee/access.ts
- [x] lib/services/payroll/employee/permissions.ts
- [x] lib/services/payroll/employee/queries.ts
- [x] lib/services/payroll/employee/repository.ts
- [x] lib/services/payroll/pdf/generator.ts
- [x] lib/services/payroll/pdf/storage.ts
- [x] lib/services/payroll/pdf/download.ts
- [x] lib/services/payroll/pdf/cleanup.ts
- [x] lib/services/payroll/notify-payslip.ts
- [x] lib/actions/payroll-employee.ts
- [x] app/api/payroll/route.ts
- [x] app/api/payroll/[lineId]/route.ts
- [x] app/api/payroll/[lineId]/download/route.ts
- [x] app/(app)/payroll/page.tsx
- [x] app/(app)/payroll/[lineId]/page.tsx
- [x] components/payroll/self-service/payslip-download-button.tsx

## Cross-links
- Finance ledger bridge on pay (`runs/posting.ts`)
- Search adapter: Global Search `adapters/payroll.ts`
