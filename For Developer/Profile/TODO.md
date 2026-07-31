# Profile — source inventory

## Schema / models
- [x] prisma/schema.prisma — `UserStaffProfile`, `UserProfileFile`, `UserProfileSoftwareSkill`

## Services
- [x] lib/services/profile/index.ts
- [x] lib/services/profile/get.ts
- [x] lib/services/profile/update.ts
- [x] lib/services/profile/dto.ts
- [x] lib/services/profile/avatar.ts
- [x] lib/services/profile/optimize-avatar.ts
- [x] lib/services/profile/get-downloadable-avatar.ts
- [x] lib/services/profile/files.ts
- [x] lib/services/profile/errors.ts

## API / validations / client helpers
- [x] lib/validations/profile.ts
- [x] lib/api/profile.ts
- [x] app/api/profile/route.ts
- [x] app/api/profile/activity/route.ts
- [x] app/api/profile/avatar/route.ts
- [x] app/api/profile/avatar/[userId]/route.ts
- [x] app/api/profile/files/route.ts
- [x] app/api/profile/files/[fileId]/route.ts
- [x] app/api/profile/password/route.ts

## UI / pages
- [x] app/(app)/profile/page.tsx
- [x] app/(app)/profile/activity/page.tsx
- [x] components/profile/profile-edit-form.tsx
- [x] components/profile/profile-password-change-form.tsx
- [x] components/profile/activity-filters.tsx
- [x] components/profile/activity-pagination.tsx

## Cross-links
- Avatar display primitive: Shared `components/ui/user-avatar.tsx`
- Activity feed may read Audit
- Password change uses Auth password helpers
