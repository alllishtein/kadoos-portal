# Shared - Schema, seed, va migration history

In file faghat source-haye Shared inventory document shodeand. Har heading yek source-e mostaghel ast.

## Schema / DB bootstrap

## `prisma/schema.prisma`

**Kar chie:**
In schema root-e Prisma ast va contract-e model, enum, relation, index, datasource va generator-e kole app ra negah midarad. Model-hayi mesle `User`, `UserStaffProfile`, `UserProfileSoftwareSkill`, `UserProfileFile`, `AppRole`, `AppRolePermission`, `OtpChallenge`, `Company`, `Department`, `DepartmentOperator` va enum-hayi mesle `Role`, `AccountKind`, `TicketStatus`, `TicketPriority`, `TicketSource`, `TicketEventType`, `TicketDueAtSource`, `Discipline`, `OfficeDistance`, `CooperationType` inja type-check va Prisma Client ra shape midahand; migration-ha versioned output-e hamin contract-an. File shared owner darad vali model-ha business-owned hastand, pas taghir bayad additive, ba migration-e jadid, va ba domain owner ham-ahng bashad. Edit-e direct bedune migration drift-e production misazad. Relation/index change ham query behavior va integrity-e hame service-haye motaser ra asar midahad.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Schema / DB bootstrap` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `prisma/seed.ts`

**Kar chie:**
Seed script data-e baseline-e app ra baraye environment-e jadid initialize/update mikonad: role-ha, department-ha, permission/RBAC catalog, notification catalog, va SLA default-ha az import-haye domaini miayand. In file UI ya business flow-e runtime nist; contract-e data-e avaliye ast ta local development, test, ya deploy-e control-shode usable bashad. Order-e seed va idempotency mohem ast, chon data-e duplicate ya role-e incomplete mitone permission/nav/service-ra ghalat konad. Har taghir schema ya catalog bayad inja ham barrasi shavad, vali seed nabayad data-e production ra bedune choice-e explicit overwrite konad.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Schema / DB bootstrap` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `@prisma/client`, `../lib/constants/departments`, `../lib/constants/ticket-sla`, `../lib/auth/permissions/seed-system-roles`, `../lib/services/notifications/catalog`, `../lib/services/notifications/emit`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `lib/db/prisma.ts`

**Kar chie:**
Singleton-e PrismaClient ra dar Node runtime markazi mikonad. Instance ro rooye globalThis cache mikonad ta hot reload-e development connection pool-e jadid nasazad, va production yek client-e predictable dashte bashad. Service-ha az hamin gateway typing-shode DB ra import mikonand, pas lifecycle-e Prisma pakhsh nemishavad. File intentionally policy-e query, authorization, ya transaction-e domain nist; anha mal-e service-hastand. Taghir runtime/adapter/client inja cross-cutting ast va mitone hame route/action/worker-e DB-dar ra asar bedahad.

**Tabe va export haye asli:**
Export-haye sarih: `prisma`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Schema / DB bootstrap` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `@prisma/client`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## Prisma migrations (additive history)

## `prisma/migrations/20260715000116_initial/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260715000116_initial` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `Role`, `AccountKind`, `TicketStatus`, `Discipline`, `OfficeDistance`, `CooperationType`, `LicenseCompetence`, `LicenseGrade`, table `User`, `OtpChallenge`, `Company`, `Department`, `DepartmentOperator`, `Project`, `ProjectAssignment`, `Ticket`, table `OtpChallenge`, `DepartmentOperator`, `Project`, `ProjectAssignment`, `Ticket`, `TicketReply`, `CooperationSubmission`, `CooperationSubmissionType` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260715231557_crm_ticket_source_events_round_robin/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260715231557_crm_ticket_source_events_round_robin` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `TicketSource`, `TicketEventType`, table `TicketEvent`, table `Department`, `Ticket`, `TicketEvent` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260716040000_recruitment_status_files/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260716040000_recruitment_status_files` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `CooperationSubmissionStatus`, `CooperationSubmissionFileType`, table `CooperationSubmissionFile`, table `CooperationSubmission`, `CooperationSubmissionFile` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260716120000_recruitment_review_workflow/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260716120000_recruitment_review_workflow` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `CooperationSubmissionStatus`, `RecruitmentEventType`, table `RecruitmentEvent`, `RecruitmentNote`, `RecruitmentInterview`, table `CooperationSubmission`, `RecruitmentEvent`, `RecruitmentNote`, `RecruitmentInterview` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260716155953_notifications_n1/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260716155953_notifications_n1` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `NotificationChannel`, `NotificationDeliveryStatus`, `NotificationCategory`, `NotificationEventKey`, table `Notification`, `NotificationDelivery`, `NotificationPreference`, `NotificationTemplate`, table `Notification`, `NotificationDelivery`, `NotificationPreference` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260716170000_finance_phase1/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260716170000_finance_phase1` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `TransactionSource`, `TransactionEventType`, table `TransactionFile`, `TransactionNote`, `TransactionEvent`, table `Transaction`, `TransactionFile`, `TransactionNote`, `TransactionEvent` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260716190000_daily_operations/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260716190000_daily_operations` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `FieldMissionStatus`, `MissionParticipantRole`, `MissionEventType`, `SiteVisitStatus`, `SiteVisitEventType`, `Role`, table `MissionParticipant`, `MissionComment`, `MissionEvent`, `SiteVisit`, `SiteVisitParticipant`, `SiteVisitEvent`, table `SiteVisitReport`, `FieldMission`, `MissionParticipant`, `MissionComment`, `MissionEvent`, `SiteVisit`, `SiteVisitParticipant`, `SiteVisitEvent` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260716200000_ops_hardening_completed_at/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260716200000_ops_hardening_completed_at` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `FieldMission` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260717100000_payroll_p1_foundation/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260717100000_payroll_p1_foundation` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `Role`, `PayrollPeriodStatus`, `CompensationComponentType`, `AdvanceStatus`, table `EmployeeProfile`, `CompensationProfile`, `CompensationComponent`, `SalaryAdvance`, `PayrollPeriod`, table `EmployeeProfile`, `CompensationProfile`, `CompensationComponent`, `SalaryAdvance`, `PayrollPeriod` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260717120000_payroll_p2_engine/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260717120000_payroll_p2_engine` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `PayrollRunStatus`, `PayrollRunEventType`, `PayrollLineItemKind`, `PayrollLineItemSource`, `CompensationComponentType`, `NotificationCategory`, `NotificationEventKey`, table `PayrollRun`, `PayrollLine`, `PayrollLineItem`, `PayrollRunEvent`, table `PayrollRun`, `PayrollLine`, `PayrollLineItem`, `PayrollRunEvent` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260717130000_payroll_p3_approval_workflow/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260717130000_payroll_p3_approval_workflow` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `PayrollRunStatus`, `PayrollRunEventType`, table `PayrollRun` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260717140000_payroll_p3_approved_notification/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260717140000_payroll_p3_approved_notification` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `NotificationEventKey` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260717150000_payroll_p4_accounting_foundation/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260717150000_payroll_p4_accounting_foundation` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `TransactionSource`, `PayrollRunStatus`, `PayrollRunEventType`, `NotificationEventKey`, table `PayrollRun`, `Transaction` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260717160000_payroll_p5_foundation/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260717160000_payroll_p5_foundation` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `NotificationEventKey`, `PayrollAccessEventType`, table `PayslipArtifact`, `PayrollAccessEvent`, table `PayslipArtifact`, `PayrollAccessEvent` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260717181000_crm_admin_department_active/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260717181000_crm_admin_department_active` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `Department` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260717210000_audit_event_ledger/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260717210000_audit_event_ledger` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `AuditModule`, `AuditSensitivity`, table `AuditEvent`, table `AuditEvent` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260718195457_website_cms_foundation/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260718195457_website_cms_foundation` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `WebsitePublishStatus`, `WebsitePostKind`, `WebsiteMenuLocation`, `WebsiteMediaKind`, `WebsiteFormKind`, `AuditModule`, table `WebsitePage`, `WebsiteSection`, `WebsiteAuthor`, `WebsiteCategory`, `WebsiteTag`, `WebsitePost`, `WebsitePostTag`, `WebsitePostRelation`, table `WebsiteSection`, `WebsitePost`, `WebsitePostTag`, `WebsitePostRelation`, `WebsiteMenuItem`, `WebsiteSeo`, `WebsiteRevision` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260718210000_website_cms_core_engine/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260718210000_website_cms_core_engine` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `WebsiteFormSubmissionStatus`, `NotificationEventKey`, table `WebsiteFormSubmission`, table `WebsiteAuthor`, `WebsiteCategory`, `WebsiteForm`, `WebsiteMedia`, `WebsiteMenu`, `WebsiteMenuItem`, `WebsitePage`, `WebsitePost` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260718220000_website_public_intake/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260718220000_website_public_intake` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `WebsiteNewsletterSubscriber`, `WebsiteAnalyticsEvent`, table `WebsiteFormSubmission` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260719010000_website_marketing_automation/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260719010000_website_marketing_automation` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `WebsitePageKind`, `WebsiteLeadStatus`, `WebsiteLeadSource`, `WebsiteCampaignStatus`, `WebsiteSeoIssueKind`, table `WebsiteCampaign`, `WebsiteLead`, `WebsiteSeoIssue`, `WebsiteNotFoundHit`, table `WebsitePage`, `WebsiteForm`, `WebsiteNewsletterSubscriber`, `WebsiteLead` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260719020000_website_enterprise_experience/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260719020000_website_enterprise_experience` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `WebsitePublishStatus`, `WebsiteCmsRole`, table `WebsiteMediaTag`, `WebsiteMediaTagOnMedia`, `WebsiteMediaVersion`, `WebsiteLocale`, `WebsiteCmsMembership`, table `WebsitePage`, `WebsitePost`, `WebsiteMedia`, `WebsiteMediaTagOnMedia`, `WebsiteMediaVersion` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260719030000_website_customer_experience/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260719030000_website_customer_experience` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `WebsiteAnnouncement` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260722180000_collaborating_engineer_role/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260722180000_collaborating_engineer_role` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `Role` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260722180100_backfill_collaborating_engineer/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260722180100_backfill_collaborating_engineer` yek gham-e specific az history-e PostgreSQL ast. SQL-e file state/config-e migration ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260722190000_department_manager_crud/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260722190000_department_manager_crud` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `Department` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260722200000_configurable_rbac_approle/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260722200000_configurable_rbac_approle` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `AppRole`, `AppRolePermission`, table `User`, `AppRolePermission` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260727120000_messenger_m1_foundation/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260727120000_messenger_m1_foundation` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `ChatRoomKind`, `ChatPostPolicy`, `ChatMemberRole`, table `ChatRoom`, `ChatRoomMember`, `ChatMessage`, table `ChatRoom`, `ChatRoomMember`, `ChatMessage` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260727140000_messenger_m2_receipts_presence/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260727140000_messenger_m2_receipts_presence` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `UserPresenceStatus`, table `ChatMessageReceipt`, `UserPresence`, table `ChatMessageReceipt`, `UserPresence` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260727160000_messenger_m5_notifications/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260727160000_messenger_m5_notifications` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `NotificationCategory`, `NotificationEventKey` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260728010000_managing_director_site_features/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260728010000_managing_director_site_features` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `Role`, table `SiteFeatureFlag` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260728120000_profile_avatar_password_login/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260728120000_profile_avatar_password_login` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `User` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260728140000_user_staff_profile_resume/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260728140000_user_staff_profile_resume` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `UserProfileFileKind`, table `UserStaffProfile`, `UserProfileSoftwareSkill`, `UserProfileFile`, table `UserStaffProfile`, `UserProfileSoftwareSkill`, `UserProfileFile` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260730120000_cooperation_submission_licenses/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260730120000_cooperation_submission_licenses` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `CooperationSubmissionLicense`, table `CooperationSubmissionLicense` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260730120000_ticket_priority_due_at/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260730120000_ticket_priority_due_at` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `TicketPriority`, table `Ticket` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260730200000_website_analytics_enrichment/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260730200000_website_analytics_enrichment` yek gham-e specific az history-e PostgreSQL ast. SQL-e file table `WebsiteAnalyticsEvent` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/20260731010000_ticket_sla_adr044/migration.sql`

**Kar chie:**
In migration-e additive ba timestamp-e `20260731010000_ticket_sla_adr044` yek gham-e specific az history-e PostgreSQL ast. SQL-e file enum/type `TicketDueAtSource`, `TicketEventType`, `NotificationEventKey`, table `Department`, `Ticket` ra create ya alter mikonad; index, foreign key, constraint, va backfill-hayi ke dar hamin SQL hastand part-e hamin contract-an. Maqsadash generic nist: name-e migration va DDL-e vaghei neshan midahad che capability-e domaini ra ba code-e baadi hamraah mikonad. Bayad faghat yek bar va be tartib-e migration history apply shavad. Skip, edit, ya reorder kardan drift beyn Prisma state va DB misazad, va service/schema-e baadi mitavanad column ya type-e lazem ra nadashte bashad. Ghabl az deploy SQL ra rooye data-e existing check konid, chon ALTER/UPDATE mitavanad backfill ya constraint-e jadid apply konad.

**Tabe va export haye asli:**
`migration.sql` export-e TypeScript nadarad; DDL/DML-e file contract-e database ast.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
PostgreSQL, Prisma migration engine, va migration-haye ghabli ba order-e timestampi.

**Noktee mohem:**
Migration applied-shode immutable ast: rewrite nakonid; migration-e jadid besazid. Ghabl az production status/backup/compatibility-ra check konid.

---

## `prisma/migrations/migration_lock.toml`

**Kar chie:**
`prisma/migrations/migration_lock.toml` source-e shared ast ke contract-e cross-cutting ra markazi mikonad ta domain-ha implementation-e duplicate nasazand. Framework/toolchain ya module-ha file ra discover/import mikonand va caller-ha be behavior-e sabet-e an eteka darand. Content bayad boundary-e shared ra hefz konad: policy-e business-e yek domain nabayad bedune dalil inja gharar begirad. Taghir dar an momkene consumer-haye motaadedi ra asar bedahad; pas input/output, runtime, environment dependency, va compatibility-e existing ra ghabl az edit check konid. API/config bayad backward compatible ya explicit migration-shode bemanad.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Prisma migrations (additive history)` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---
