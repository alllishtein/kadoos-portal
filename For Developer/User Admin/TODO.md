# User Admin — source inventory

## Schema / models
- [x] prisma/schema.prisma — `User` (admin lifecycle fields), related profile links as needed

## Services
- [x] lib/services/user-admin/queries.ts
- [x] lib/services/user-admin/repository.ts
- [x] lib/services/user-admin/permissions.ts
- [x] lib/services/user-admin/create-user.ts
- [x] lib/services/user-admin/update-user.ts
- [x] lib/services/user-admin/activate-user.ts
- [x] lib/services/user-admin/deactivate-user.ts
- [x] lib/services/user-admin/change-role.ts
- [x] lib/services/user-admin/promote-external.ts
- [x] lib/services/user-admin/password.ts
- [x] lib/services/user-admin/errors.ts

## Actions / API / validations / client helpers
- [x] lib/actions/users.ts
- [x] lib/validations/users.ts
- [x] lib/api/users.ts
- [x] app/api/admin/users/route.ts
- [x] app/api/admin/users/[id]/route.ts
- [x] app/api/admin/users/[id]/activate/route.ts
- [x] app/api/admin/users/[id]/deactivate/route.ts
- [x] app/api/admin/users/[id]/change-role/route.ts
- [x] app/api/admin/users/[id]/promote/route.ts

## UI / pages
- [x] app/(app)/admin/users/page.tsx
- [x] app/(app)/admin/users/[id]/page.tsx
- [x] components/users/user-table.tsx
- [x] components/users/user-filters.tsx
- [x] components/users/user-form.tsx
- [x] components/users/user-header.tsx
- [x] components/users/user-detail-panel.tsx
- [x] components/users/user-password-admin-panel.tsx
- [x] components/users/users-pagination.tsx
- [x] components/users/promote-dialog.tsx
- [x] components/users/role-change-dialog.tsx
- [x] components/users/role-badge.tsx
- [x] components/users/status-badge.tsx

## Cross-links
- Role pages under `admin/users/roles/*` owned by RBAC
- Password hashing helpers owned by Auth (`lib/auth/password.ts`)

## Docs written
- `01-schema-services.md` — schema `User` (admin fields) + all `lib/services/user-admin/*`
- `02-actions-api.md` — `lib/actions/users.ts`, `lib/validations/users.ts`, `lib/api/users.ts`, all `app/api/admin/users/*` routes
- `03-ui.md` — `app/(app)/admin/users/*` pages + all `components/users/*`
