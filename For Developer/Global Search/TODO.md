# Global Search — source inventory

## Services — federation core
- [x] lib/services/search/service.ts
- [x] lib/services/search/registry.ts
- [x] lib/services/search/dto.ts
- [x] lib/services/search/exact-resolvers.ts
- [x] lib/services/search/permissions.ts

## Adapters (domain ACL reuse)
- [x] lib/services/search/adapters/tickets.ts
- [x] lib/services/search/adapters/finance.ts
- [x] lib/services/search/adapters/payroll.ts
- [x] lib/services/search/adapters/missions.ts
- [x] lib/services/search/adapters/site-visits.ts
- [x] lib/services/search/adapters/recruitment.ts
- [x] lib/services/search/adapters/companies.ts
- [x] lib/services/search/adapters/projects.ts
- [x] lib/services/search/adapters/users.ts
- [x] lib/services/search/adapters/audit.ts

## Client / API / UI
- [x] lib/search/client-store.ts
- [x] hooks/use-search-history.ts
- [x] app/api/search/route.ts
- [x] app/(app)/search/page.tsx
- [x] app/(app)/search/loading.tsx
- [x] components/search/search-palette.tsx
- [x] components/search/search-dialog.tsx
- [x] components/search/search-input.tsx
- [x] components/search/search-results.tsx
- [x] components/search/search-group.tsx
- [x] components/search/search-item.tsx
- [x] components/search/search-pagination.tsx
- [x] components/search/keyboard-shortcuts.tsx

## Note
- Public marketing site search is owned by Website CMS (`lib/services/website/public-search.ts`), not this module
