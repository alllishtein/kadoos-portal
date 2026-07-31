# Shared — source inventory

Cross-cutting infrastructure and UI primitives. **Not** a business domain.
Dependent modules noted under each subgroup.

## Schema / DB bootstrap
- [x] prisma/schema.prisma — full schema file (models owned per domain; this is the shared schema root)
- [x] prisma/seed.ts
- [x] lib/db/prisma.ts
- Depends on: all modules

## Prisma migrations (additive history)
- [x] prisma/migrations/20260715000116_initial/migration.sql
- [x] prisma/migrations/20260715231557_crm_ticket_source_events_round_robin/migration.sql
- [x] prisma/migrations/20260716040000_recruitment_status_files/migration.sql
- [x] prisma/migrations/20260716120000_recruitment_review_workflow/migration.sql
- [x] prisma/migrations/20260716155953_notifications_n1/migration.sql
- [x] prisma/migrations/20260716170000_finance_phase1/migration.sql
- [x] prisma/migrations/20260716190000_daily_operations/migration.sql
- [x] prisma/migrations/20260716200000_ops_hardening_completed_at/migration.sql
- [x] prisma/migrations/20260717100000_payroll_p1_foundation/migration.sql
- [x] prisma/migrations/20260717120000_payroll_p2_engine/migration.sql
- [x] prisma/migrations/20260717130000_payroll_p3_approval_workflow/migration.sql
- [x] prisma/migrations/20260717140000_payroll_p3_approved_notification/migration.sql
- [x] prisma/migrations/20260717150000_payroll_p4_accounting_foundation/migration.sql
- [x] prisma/migrations/20260717160000_payroll_p5_foundation/migration.sql
- [x] prisma/migrations/20260717181000_crm_admin_department_active/migration.sql
- [x] prisma/migrations/20260717210000_audit_event_ledger/migration.sql
- [x] prisma/migrations/20260718195457_website_cms_foundation/migration.sql
- [x] prisma/migrations/20260718210000_website_cms_core_engine/migration.sql
- [x] prisma/migrations/20260718220000_website_public_intake/migration.sql
- [x] prisma/migrations/20260719010000_website_marketing_automation/migration.sql
- [x] prisma/migrations/20260719020000_website_enterprise_experience/migration.sql
- [x] prisma/migrations/20260719030000_website_customer_experience/migration.sql
- [x] prisma/migrations/20260722180000_collaborating_engineer_role/migration.sql
- [x] prisma/migrations/20260722180100_backfill_collaborating_engineer/migration.sql
- [x] prisma/migrations/20260722190000_department_manager_crud/migration.sql
- [x] prisma/migrations/20260722200000_configurable_rbac_approle/migration.sql
- [x] prisma/migrations/20260727120000_messenger_m1_foundation/migration.sql
- [x] prisma/migrations/20260727140000_messenger_m2_receipts_presence/migration.sql
- [x] prisma/migrations/20260727160000_messenger_m5_notifications/migration.sql
- [x] prisma/migrations/20260728010000_managing_director_site_features/migration.sql
- [x] prisma/migrations/20260728120000_profile_avatar_password_login/migration.sql
- [x] prisma/migrations/20260728140000_user_staff_profile_resume/migration.sql
- [x] prisma/migrations/20260730120000_cooperation_submission_licenses/migration.sql
- [x] prisma/migrations/20260730120000_ticket_priority_due_at/migration.sql
- [x] prisma/migrations/20260730200000_website_analytics_enrichment/migration.sql
- [x] prisma/migrations/20260731010000_ticket_sla_adr044/migration.sql
- [x] prisma/migrations/migration_lock.toml
- Domain modules reference relevant migrations by name when documenting schema changes; the full list lives here to avoid duplication.

## App shell / layouts / global styles
- [x] app/layout.tsx
- [x] app/globals.css
- [x] app/error.tsx
- [x] app/global-error.tsx
- [x] app/not-found.tsx
- [x] app/robots.ts
- [x] app/sitemap.ts
- [x] app/(app)/layout.tsx
- [x] app/(app)/loading.tsx
- [x] app/(public)/layout.tsx
- [x] components/layout/app-header.tsx
- [x] components/layout/app-sidebar.tsx
- [x] components/layout/user-menu.tsx
- [x] components/layout/back-to-website-link.tsx
- [x] components/layout/public-header.tsx
- [x] components/layout/public-footer.tsx
- [x] lib/constants/app-nav.ts
- Depends on by: all authenticated ERP modules (nav), Auth (session in shell), Notifications (bell mount), Global Search (palette mount), Messenger (unread badge mount)

## UI primitives
- [x] components/ui/alert.tsx
- [x] components/ui/badge.tsx
- [x] components/ui/button.tsx
- [x] components/ui/date-picker.tsx
- [x] components/ui/datetime-picker.tsx
- [x] components/ui/form-field.tsx
- [x] components/ui/input.tsx
- [x] components/ui/label.tsx
- [x] components/ui/section-header.tsx
- [x] components/ui/sheet-frame.tsx
- [x] components/ui/spinner.tsx
- [x] components/ui/title-block.tsx
- [x] components/ui/user-avatar.tsx
- Depends on by: nearly all UI modules; Profile (avatar), Messenger (avatars)

## Brand
- [x] components/brand/company-logo.tsx
- [x] lib/brand/constants.ts
- Depends on by: Auth login, app shell, Website CMS

## Providers — email
- [x] lib/providers/email/index.ts
- [x] lib/providers/email/types.ts
- [x] lib/providers/email/console.ts
- [x] lib/providers/email/smtp.ts
- Depends on by: Notifications (dispatch), possibly Auth

## Providers — SMS
- [x] lib/providers/sms/index.ts
- [x] lib/providers/sms/types.ts
- [x] lib/providers/sms/console.ts
- [x] lib/providers/sms/fallback.ts
- [x] lib/providers/sms/ippanel.ts
- [x] lib/providers/sms/melipayamak.ts
- [x] lib/providers/sms/melipayamak-config.ts
- [x] lib/providers/sms/melipayamak-otp.ts
- [x] lib/providers/sms/melipayamak-legacy-rest.ts
- Depends on by: Auth (OTP), Notifications (SMS channel)

## Providers — storage
- [x] lib/providers/storage/index.ts
- [x] lib/providers/storage/types.ts
- [x] lib/providers/storage/config.ts
- [x] lib/providers/storage/local.ts
- [x] lib/providers/storage/s3.ts
- [x] lib/providers/storage/paths.ts
- [x] lib/providers/storage/download.ts
- Depends on by: Finance files, Operations site-visit files, Recruitment files, Profile avatar/files, Payroll PDF, Website media

## Utils
- [x] lib/utils/cn.ts
- [x] lib/utils/csv-stream.ts
- [x] lib/utils/date-input.ts
- [x] lib/utils/mobile.ts
- [x] lib/utils/parse-day-bound.ts
- [x] lib/utils/persian-date.ts
- [x] lib/utils/safe-callback-url.ts
- Depends on by: Auth (callback/mobile), Finance/Payroll/Ops reports (csv/dates), many forms

## Types / hooks placeholders
- [ ] (next-auth types live in Auth)
- [x] types/arabic-persian-reshaper.d.ts
- [ ] (search history hook lives in Global Search)

## Root tooling / config
- [x] package.json
- [x] tsconfig.json
- [x] next.config.ts
- [x] eslint.config.mjs
- [x] postcss.config.mjs
- [x] .editorconfig
- [x] .gitignore
- [x] .gitattributes
- [x] .dockerignore
- Depends on by: all modules (build/lint/runtime)

## Health / infra entrypoints (non-domain)
- [x] app/api/health/route.ts
- [x] Dockerfile
- [x] docker-compose.local-dev.yml
- [x] docker-compose.prod.yml
- [x] docker/entrypoint.sh
- [x] deploy/Caddyfile
- [x] deploy/deploy-to-vps.sh
- [x] deploy/deploy-to-vps.ps1
- [x] deploy/pack-tarball.sh
- [x] deploy/pack-tarball.ps1
- [x] deploy/remote-bootstrap.sh
- [x] deploy/seed-once.sh
- [x] deploy/seed-rbac-features.sh
- [x] deploy/vps-pull-redeploy.sh
- [x] deploy/vps-redeploy.sh
- [x] scripts/pull-apply-local.sh
- Depends on by: ops/deploy only (not feature modules)

## Intentionally NOT duplicated here
- Domain `lib/api/*.ts` clients → owned by their domain modules
- Domain constants/validations/actions → owned by their domain modules
- `middleware.ts` → Auth
