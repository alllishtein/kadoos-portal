# CRM Admin — source inventory

## Schema / models
- [x] prisma/schema.prisma — `Company`, `Department`, `DepartmentOperator`, `Project`, `ProjectAssignment` (+ related enums)

## Services — companies
- [x] lib/services/crm-admin/companies/create.ts
- [x] lib/services/crm-admin/companies/update.ts
- [x] lib/services/crm-admin/companies/deactivate.ts
- [x] lib/services/crm-admin/companies/reactivate.ts
- [x] lib/services/crm-admin/companies/queries.ts
- [x] lib/services/crm-admin/companies/repository.ts

## Services — departments & operators
- [x] lib/services/crm-admin/departments/create.ts
- [x] lib/services/crm-admin/departments/update.ts
- [x] lib/services/crm-admin/departments/deactivate.ts
- [x] lib/services/crm-admin/departments/queries.ts
- [x] lib/services/crm-admin/operators/assign.ts
- [x] lib/services/crm-admin/operators/unassign.ts
- [x] lib/services/crm-admin/operators/queries.ts
- [x] lib/services/crm-admin/operators/repository.ts

## Services — projects & assignments
- [x] lib/services/crm-admin/projects/create.ts
- [x] lib/services/crm-admin/projects/update.ts
- [x] lib/services/crm-admin/projects/deactivate.ts
- [x] lib/services/crm-admin/projects/queries.ts
- [x] lib/services/crm-admin/projects/repository.ts
- [x] lib/services/crm-admin/assignments/assign.ts
- [x] lib/services/crm-admin/assignments/unassign.ts
- [x] lib/services/crm-admin/assignments/queries.ts
- [x] lib/services/crm-admin/assignments/repository.ts

## Shared CRM helpers
- [x] lib/services/crm-admin/permissions.ts
- [x] lib/services/crm-admin/errors.ts
- [x] lib/services/crm/visibility.ts

## Actions / API / validations / constants / client
- [x] lib/actions/organizations.ts
- [x] lib/validations/organizations.ts
- [x] lib/constants/organizations.ts
- [x] lib/constants/company.ts
- [x] lib/constants/departments.ts
- [x] lib/api/organizations.ts
- [x] app/api/admin/organizations/companies/route.ts
- [x] app/api/admin/organizations/companies/[id]/route.ts
- [x] app/api/admin/organizations/companies/[id]/deactivate/route.ts
- [x] app/api/admin/organizations/companies/[id]/reactivate/route.ts
- [x] app/api/admin/organizations/departments/[id]/operators/route.ts
- [x] app/api/admin/organizations/departments/[id]/operators/[userId]/route.ts
- [x] app/api/admin/organizations/projects/route.ts
- [x] app/api/admin/organizations/projects/[id]/route.ts
- [x] app/api/admin/organizations/projects/[id]/deactivate/route.ts
- [x] app/api/admin/organizations/projects/[id]/assignments/route.ts
- [x] app/api/admin/organizations/projects/[id]/assignments/[assignmentId]/route.ts

## UI / pages
- [x] app/(app)/admin/organizations/page.tsx
- [x] app/(app)/admin/organizations/companies/page.tsx
- [x] app/(app)/admin/organizations/companies/[id]/page.tsx
- [x] app/(app)/admin/organizations/departments/page.tsx
- [x] app/(app)/admin/organizations/departments/[id]/page.tsx
- [x] app/(app)/admin/organizations/projects/page.tsx
- [x] app/(app)/admin/organizations/projects/[id]/page.tsx
- [x] components/organizations/organization-links.tsx
- [x] components/organizations/organizations-pagination.tsx
- [x] components/organizations/company-table.tsx
- [x] components/organizations/company-form.tsx
- [x] components/organizations/company-filters.tsx
- [x] components/organizations/company-header.tsx
- [x] components/organizations/department-table.tsx
- [x] components/organizations/department-form.tsx
- [x] components/organizations/department-operator-panel.tsx
- [x] components/organizations/department-deactivate-button.tsx
- [x] components/organizations/project-table.tsx
- [x] components/organizations/project-form.tsx
- [x] components/organizations/project-filters.tsx
- [x] components/organizations/project-header.tsx
- [x] components/organizations/project-assignment-panel.tsx

## Cross-links
- Messenger department room sync
- Website company contact sync script
- Operations project scoping
- Search adapters: companies + projects
