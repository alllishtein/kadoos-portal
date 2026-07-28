# RBAC M3 Verification Report

**Date:** 2026-07-22  
**Script:** `npx tsx scripts/verify-rbac-m3.ts`  
**Result:** **25/25 PASS**

## Scenario exercised

Custom AppRole «اپراتور پلتفرم (verify M3)» with:

- `payroll.admin` / `payroll.self`
- `ops.missions` / `ops.site_visits` / `ops.reports`
- `notifications.admin` / `notifications.self`
- `audit.read` / `audit.export`
- `website.admin` / `search.global`
- `dashboard.payroll` / `dashboard.operations`

Assigned to an ephemeral user (`compatibilityRole = EXTERNAL_USER`) and cleaned up after the run.

## Assertions

| Check | Result |
|-------|--------|
| Permission set resolves all grants | PASS |
| Payroll / missions / site-visits / audit / notifications / website gates | PASS |
| Search: payroll/mission/audit allowed; finance denied | PASS |
| Dashboard widgets: payroll+operations only | PASS |
| Sidebar: payroll/missions/audit/deliveries/website visible; finance hidden | PASS |
| Legacy `EXTERNAL_USER` denied for payroll/missions/audit | PASS |
| Cleanup | PASS |

## Scope shipped in M3

- Payroll admin asserts → `payroll.admin` (reopen remains SUPER_ADMIN; export still excludes ACCOUNTANT)
- Ops missions / site-visits / reports / counters / calendar scope → `ops.*`
- Audit feed/export gates → `audit.read` / `audit.export`
- Notification templates/deliveries/dispatch → `notifications.admin`
- Website CMS entry → `website.admin` (or membership / SUPER_ADMIN)
- Dashboard widgets + chart gates → `dashboard.*`
- Search entity ACL → permission keys per entity type

## Remaining (M4)

- Tickets visibility (`ticketWhereForRole`) still role-switch
- Grep gate / deprecate null `appRoleId` fallback
- Docs: `project-dna.md`, master handoff

## Conclusion

M3 money/ops/platform permission gates meet the custom-role → matrix → effective access scenario. Proceed to **M4**.
