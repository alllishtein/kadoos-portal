# RBAC — source inventory

## Schema / models
- [x] prisma/schema.prisma — `AppRole`, `AppRolePermission`; `User.appRoleId` / legacy `Role`
- [x] prisma/migrations/20260722200000_configurable_rbac_approle/migration.sql — see Shared for full migration list

## Permission catalog & resolve
- [x] lib/auth/permissions/catalog.ts
- [x] lib/auth/permissions/legacy-map.ts
- [x] lib/auth/permissions/resolve.ts
- [x] lib/auth/permissions/seed-system-roles.ts
- [x] lib/auth/rbac.ts

## Services
- [x] lib/services/rbac/permissions.ts
- [x] lib/services/rbac/queries.ts
- [x] lib/services/rbac/repository.ts
- [x] lib/services/rbac/create-role.ts
- [x] lib/services/rbac/update-role.ts
- [x] lib/services/rbac/deactivate-role.ts
- [x] lib/services/rbac/set-permissions.ts
- [x] lib/services/rbac/assign-user.ts
- [x] lib/services/rbac/errors.ts

## Actions / validations / constants
- [x] lib/actions/rbac.ts
- [x] lib/validations/rbac.ts
- [x] lib/constants/roles.ts
- [x] lib/constants/role-access.ts

## UI / pages
- [x] app/(app)/admin/users/roles/page.tsx
- [x] app/(app)/admin/users/roles/new/page.tsx
- [x] app/(app)/admin/users/roles/[id]/page.tsx
- [x] components/rbac/app-role-table.tsx
- [x] components/rbac/app-role-create-form.tsx
- [x] components/rbac/app-role-detail-editor.tsx
- [x] components/rbac/assign-app-role-form.tsx

## Scripts
- [x] scripts/seed-system-approles.ts
- [x] scripts/rbac-role-enum-coverage.ts
- [x] scripts/verify-rbac-m2.ts
- [x] scripts/verify-rbac-m3.ts
- [x] scripts/verify-rbac-m4.ts

## Cross-links
- User Admin consumes role assignment UI/services
- Every domain service depends on permission resolve (via Shared/Auth patterns)
