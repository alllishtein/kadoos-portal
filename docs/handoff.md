# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`,
> ADR-022/023, `payroll-p5-implementation-plan.md`,
> `operations-p5-implementation-plan.md`.

**Last updated:** 2026-07-17  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`

---

## Current status

| Area | Status |
|------|--------|
| Notifications N1–N4 | COMPLETE |
| **Payroll P1–P5** | **COMPLETE** |
| **Daily Operations P1–P5** | **COMPLETE** |

---

## Payroll P5 — COMPLETE

```
lib/services/payroll/employee/*            # owner-only PAID self-service
lib/services/payroll/pdf/*                 # PDF generation/cache/download/cleanup
lib/services/payroll/notify-payslip.ts     # PAYROLL_PAYSLIP_READY
lib/services/payroll/reports/*             # summary/history/advance/CSV
app/(app)/admin/payroll/reports/*          # admin report pages
app/api/admin/payroll/reports/*            # read + export APIs
```

P5 ships employee PAID-only payslips, cached private PDFs, view/download audit,
employee notification, paid-void cleanup, admin summary/history/advance
reports, and three UTF-8 BOM CSV exports.

---

## Daily Operations P5 — COMPLETE

```
lib/services/operations/calendar/*         # feed DTOs, queries and ACL scope
lib/services/operations/reports/*          # summary, overdue, breakdown, CSV
app/(app)/admin/operations/*               # calendar and report pages
app/api/admin/operations/*                 # read and streaming export APIs
components/operations/calendar/*           # month/list/drawer/unscheduled UI
components/operations/reports/*            # filters and export links
```

P5 ships a read-only Jalali operations calendar, project/inspector/status
filters, unscheduled missions, mission/site-visit aggregates, overdue and
workload reporting, and three Excel-compatible CSV exports. FIELD_INSPECTOR
reads stay project-scoped; exports remain SUPER_ADMIN/OPERATIONS_MANAGER only.
No migration was required.

---

## Next possible milestones (outside payroll)

1. Cross-module analytics
2. CRM enhancements
3. Search / audit
4. App-wide observability

---

## Rules

1. Follow ADR-022/023 and the payroll/operations P5 plans.
2. Additive migrations only.
3. Option A notifications.
4. Commit only when asked.
5. Payroll is complete; new payroll scope requires a new approved phase/ADR.
6. Daily Operations is complete; do not add dashboard, finance, CRM, calendar
   sync, or background-job scope under P5.
