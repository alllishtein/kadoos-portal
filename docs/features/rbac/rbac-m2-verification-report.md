# RBAC M2 Verification Report

**Date:** 2026-07-22  
**Script:** `npx tsx scripts/verify-rbac-m2.ts`  
**Result:** **26/26 PASS**

## Scenario exercised

Custom AppRole «مهندس معمار ارشد (verify)» with:

- `finance.read` / `finance.write` / `finance.export`
- `org.companies` / `org.projects` / `org.departments`
- portal basics (`tickets.*`, `notifications.self`, `payroll.self`)

Assigned to an ephemeral user (`compatibilityRole = EXTERNAL_USER`) and cleaned up after the run.

## Assertions

| Check | Result |
|-------|--------|
| System AppRoles seeded (≥10) | PASS |
| Custom role + permission matrix persist | PASS |
| User `appRoleId` assignment | PASS |
| All granted keys resolve via `resolvePermissionSet` | PASS |
| `users.manage` / review / user-admin denied | PASS |
| `hasFinanceAccess` / `hasCrmAdminAccess` | PASS |
| Sidebar: مالی + دپارتمان‌ها visible | PASS |
| Sidebar: کاربران + همکاری‌ها hidden | PASS |
| Legacy `EXTERNAL_USER` finance denied | PASS |
| Cleanup | PASS |

## Conclusion

M1 foundation + M2 shell/finance/org/user/recruitment permission gates meet the product scenario for custom role → matrix → assign → effective access. Proceed to **M3**.
