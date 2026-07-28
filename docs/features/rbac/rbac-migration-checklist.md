# RBAC migration checklist (ADR-037)

> Track which surfaces use `hasPermission` / AppRole matrix vs legacy `Role` enum.

| Area | Status | Notes |
|------|--------|-------|
| Permission catalog + resolver | DONE (M1) | `lib/auth/permissions/*` |
| AppRole admin UI + assign | DONE (M1) | `/admin/users/roles*` |
| App shell sidebar | DONE (M2) | `APP_NAV_ITEMS` + permission set from layout |
| Finance page + services assert | DONE (M2) | `hasFinanceAccess` / `assertFinanceAccess` |
| CRM org admin assert | DONE (M2) | `hasCrmAdminAccess` / `assertCrmAdminAccess` |
| User admin assert | DONE (M2) | `hasUserAdminAccess` / `assertUserAdminAccess` |
| Recruitment review assert | DONE (M2) | `hasReviewAdminAccess` / `assertReviewAdmin` |
| Automated verify M2 | DONE | `scripts/verify-rbac-m2.ts` → 26/26 PASS |
| Payroll services + pages | DONE (M3) | `hasPayrollAdminAccess`; reopen stays SUPER_ADMIN |
| Operations missions/site-visits/reports | DONE (M3) | `ops.missions` / `ops.site_visits` / `ops.reports` |
| Search entity ACL | DONE (M3) | `canSearchType` async via permission keys |
| Dashboard widgets + charts | DONE (M3) | `dashboard.*` via `getDashboardWidgetsForActor` |
| Notifications admin | DONE (M3) | `notifications.admin` |
| Audit admin | DONE (M3) | `audit.read` / `audit.export` |
| Website admin | DONE (M3) | `website.admin` or CMS membership |
| Automated verify M3 | DONE | `scripts/verify-rbac-m3.ts` → 25/25 PASS |
| Tickets visibility + create/status/reassign | DONE (M4) | `ticketWhereForRole` / `canViewTicket` / helpers |
| API actors load `appRoleId` | DONE (M4) | `loadActiveSessionUser` in `lib/api/*` |
| Null `appRoleId` warn | DONE (M4) | resolver deprecation warn |
| Coverage script | DONE (M4) | `scripts/rbac-role-enum-coverage.ts` (informational) |
| Automated verify M4 | DONE | `scripts/verify-rbac-m4.ts` → 10/10 PASS |

## How to verify custom role (product)

1. Super Admin → **نقش‌ها و دسترسی** → **نقش سفارشی جدید**
2. Name e.g. `مهندس معمار ارشد`, code `custom.senior_architect`
3. Compatibility role: pick closest bridge (e.g. `FINANCE_MANAGER` if finance-heavy, or `HR_MANAGER` for org)
4. Tick permissions needed for that user
5. Save → open a user → **نقش دسترسی (RBAC)** → assign
6. Login as that user → sidebar and pages follow the matrix

## Automated suite

```bash
npx tsx scripts/verify-rbac-m2.ts
npx tsx scripts/verify-rbac-m3.ts
npx tsx scripts/verify-rbac-m4.ts
```
