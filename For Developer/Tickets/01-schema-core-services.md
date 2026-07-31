# Tickets — schema va core services (ghesmat 1)

In file schema-e Ticket va service-haye hasteh-e (`tickets`, `lifecycle`, `assignment`, `reassign-options`, `repository`, `errors`, `events`, `events.repository`, `notify`) ra mipoushanad. Label-ha kamelan Finglish-an.

## `prisma/schema.prisma` — `Ticket`, `TicketReply`, `TicketEvent` (+ enum-ha)

**Kar chie:**
Chahar enum va se model hasteh-e CRM tickets inja tarif shodan. `TicketStatus` faghat se hal dare: `OPEN`, `PENDING`, `CLOSED` — machine-e transition dar `lifecycle.ts` jam mishe, na inja. `TicketPriority` chahar darajeh dare (`LOW`, `NORMAL`, `HIGH`, `URGENT`) ke ham UI badge ham mohasebe SLA azash estefade mikonan. `TicketSource` mige ticket az koja oomade: `MANUAL` (CRM dast-i), `SUPPORT` (website widget), `RECRUITMENT` (handoff az cooperation submission), `ACCOUNTING`, `MISSION`, `SITE_VISIT`. `TicketEventType` timeline-e kamel-e ticket ra tarif mikone — az `CREATED` ta se type-e ADR-044 baraye SLA (`SLA_AT_RISK`, `SLA_BREACHED`, `ESCALATED`) ke comment-e schema sarih mige idempotent bayad bemoonan (yani do bar sabt nashan baraye hamun window). `TicketDueAtSource` mige `dueAt` az koja oomade: `MANUAL` (CRM dast-i set karde, hich policy digar overwrite nemikone) ya `SLA` (az policy-e department mohasebe shode). Model `Ticket` field-haye ADR-044 ro dare: `dueAtSource`, `slaHoursApplied` (snapshot-e sa'at-e SLA-i ke moghe mohasebe estefade shode, chon agar policy ba'dan avaz beshe, ticket-haye ghadimi bayad tafsir-e khodeshoono hefz konan) va `slaBreachedAt` (faghat yek bar set mishe — sweep ya escalation dobare set nemikonan agar ghablan por bashe, in guard dar `sla-sweep.ts` ast na schema). Ravabet: `departmentId` required (har ticket bayad department dashte bashe), `assignedToId`/`companyId`/`cooperationSubmissionId` optional. `cooperationSubmission` `onDelete: SetNull` dare — agar submission pak beshe, ticket khodesh pak nemishe, faghat link ghat mishe. `TicketEvent.actor` ham `onDelete: SetNull` dare (agar user pak beshe, event tarikhi bemoone bedune actor). `TicketReply` sabk-e sadeh-i dare: body + optional attachment path/name, bedune enum status jodagane.

**Tabe va export haye asli:**
`Ticket` — model asli; index-ha ruye `[departmentId, status]` (list filter-haye CRM), `priority`, `dueAt`, `slaBreachedAt` (sweep queries), `createdById`, `assignedToId`, `companyId`, `source`, `cooperationSubmissionId` gozashte shode chon in field-ha dar where-clause-haye service ziad estefade mishan.
`TicketEvent` — timeline append-only; index `[ticketId, createdAt]` baraye khoondan tarikhche be tartib.
`TicketReply` — payam-haye reply; index `[ticketId, createdAt]`.
`TicketStatus` / `TicketPriority` / `TicketSource` / `TicketEventType` / `TicketDueAtSource` — enum-haye Prisma ke dar service-ha va validation-ha (Zod) mostaghiman estefade mishan.

**Kojaha estefade mishe va che asari dare:**
Hameh-e nuh service-e `lib/services/tickets/*`, `lib/validations/tickets.ts`, `lib/api/tickets.ts`, tamam route-haye `app/api/tickets/**`, UI components-e `components/tickets/*`, va cross-module callers (`lib/services/recruitment/handoff.ts`, `lib/services/website/intake.ts`, `lib/services/dashboard/tickets.ts`) be in model vabastan. Agar enum-e `TicketStatus` ezafe/kam beshe, `ALLOWED` map dar `lifecycle.ts` bayad hamzaman avaz beshe vagarna transition-ha ghalat mishan. Agar index-e `[dueAt]` ya `[slaBreachedAt]` bardashte beshe, `sla-sweep.ts` (ke cron hast) rooye jadval-e bozorg full-scan mikone.

**Vabastegi ha:**
`Department`, `User`, `Company`, `CooperationSubmission` — chon ticket be in model-ha relation dare baraye department-e sahebe ticket, ijadkonande/assignee, sherkat-e marbuteh, va manshaa-e recruitment.

**Noktee mohem:**
`slaHoursApplied` yek snapshot ast na live lookup — in ghasdi ast: agar admin policy-e SLA-e department ra ba'dan avaz kone, ticket-haye ghadimi bayad hamun mohasebe-ye ghadimi ro nesbat be `dueAt`-e khodeshoon hefz konand, na inke retroactively avaz beshan. `dueAtSource === "MANUAL"` yani hich recompute-e SLA (dar reassign ya priority change) in field ro overwrite nemikone — in ghaede dar chand ja-ye `tickets.ts` tekrar shode (`resolveDueFields`, `recomputeSlaDueAt` faraghani faghat vaghti `dueAtSource === "SLA"` seda mishavand).

---

## `lib/services/tickets/tickets.ts`

**Kar chie:**
In file orchestrator-e asli-e module ast — panj action-e sath-e balaa (create/list/updateMeta/get/updateStatus/reassign) ro tarkib mikonad az repository, lifecycle, assignment, events, notify, va sla. Se helper-e private mantiq-e "che vaght SLA recompute beshe" ro modiriat mikonand: `resolveDepartment` aval `input.departmentId` (agar CRM mostaghim ID dade) ra check mikonad, vagarna `input.departmentSlug` (agar nabashad, fallback be `DEPARTMENT_SLUGS.GENERAL`) — agar hich kodum peida nashavad, `TicketServiceError` ba `DEPARTMENT_NOT_FOUND`. `resolveDueFields` (estefade FAGHAT dar create) SE HALAT RO TAFKIK MIKONAD ba `Object.prototype.hasOwnProperty.call(raw, "dueAt")`: (1) agar `dueAtProvided` bashad VA `dueAtRaw` yek meghdar-e vaghei dashte bashad → `dueAtSource: "MANUAL"` (CRM khodesh tarikh dade); (2) agar `dueAtProvided` bashad VALI meghdar `null`/khali bashad (yani explicit clear) → SLA policy check mishavad, agar department hours dashte bashad `dueAtSource: "SLA"`, vagarna `null`; (3) agar `dueAt` ASLAN dar payload NABASHAD (`hasOwnProperty` false) → HAMUN mantiq-e SLA-auto-fill (masalan halate 2) apply mishavad — YANI "omitted" VA "explicit-null" DAR CREATE RAFTAR-E YEKSAN DARAND (har do → auto-SLA agar mojood bashad), FAGHAT "dade-shode-ba-meghdar" mote-favet ast. `recomputeSlaDueAt` (estefade dar updateMeta va reassign) sadeh-tar ast: faghat vaghti `ticket.dueAtSource === "SLA"` seda mishavad (agar `MANUAL` bashad, in tabe ASLAN CALL NEMISHAVAD — `dueAtSource: "MANUAL"` DIGAR HICH VAGHT TAVASSOT-E RECOMPUTE OVERWRITE NEMISHAVAD).

`createTicketInTransaction` (dakhel-e `$transaction`, export-e jodagane baraye cross-module callers ke khodeshan transaction daran — masalan `recruitment/handoff.ts`, `website/intake.ts`): `canCreateTicket` check, `createTicketSchema.safeParse`, `resolveDepartment`, sepas ASSIGNEE-LOGIC-E DOGANE: agar CRM MANUAL assignee dade bashad, FAGHAT `isUserDepartmentOperator` check mishavad (CURSOR-E ROUND-ROBIN DAST NEMIKHORAD); agar NADADE BASHAD, `autoAssignOnCreate` seda mishavad (CURSOR ADVANCE MISHAVAD). Ba'd `resolveDueFields`, `createTicketRecord`, `appendCreated` (HAMISHE), va `appendAssignment` (FAGHAT AGAR assignedToId mojood bashad). `createTicket` (public wrapper) `createTicketInTransaction` ro dakhel-e `prisma.$transaction` mipichад va BA'D AZ COMMIT, `notifyTicketCreated` (fire-and-forget, KHAAREJ AZ TRANSACTION) seda mizanad.

`listTickets` `ticketWhereForRole` (RBAC-e scoping) ro ba filter-haye ekhtiyari (`status`, `priority`, `q` — search-e case-insensitive rooye subject/id/nam-e creator) TARKIB MIKONAD dar yek `AND` array; `orderBy` bar asas-e `sort` (`"due"` → dueAt asc + priority desc; `"priority"` → priority desc + createdAt desc; default → createdAt desc).

`updateTicketMeta` aval `canReassignTicket` (HAMUN PERMISSION-E REASSIGN, NA MOSTAGHEL) check mikonad, ba'd `updateTicketMetaSchema.safeParse`, ba'd guard "agar HICH KODUM AZ priority/dueAt undefined NABASHAD → VALIDATION error" (nothing-to-update guard). Dakhel-e transaction: agar `dueAt` explicit dade shode (`!== undefined`) — agar meghdar dashte bashad `MANUAL` set mishavad (`slaHoursApplied: null`, chon manual digar hours nadare); agar khali bashad (clear) `recomputeSlaDueAt` seda mishavad. Agar `dueAt` ASLAN dade NASHODE VALI `priority` avaz shode VA `dueAtSource` FE'LAN `"SLA"` bashad, `recomputeSlaDueAt` BA PRIORITY-E JADID seda mishavad (yani taghir-e priority-e ticket-haii ke SLA-auto darand, `dueAt` ro DOBARE MOHASEBE MIKONAD BAR ASAS-E MULTIPLIER-E JADID).

`getTicket` sadeh: `findTicketById` + `canViewTicket` check.

`updateTicketStatus` `canMutateTicketStatus` check, `updateTicketStatusSchema.safeParse`, dakhel-e transaction `assertStatusTransition` (az `lifecycle.ts`, `TicketLifecycleError` → `TicketServiceError` ba code `LIFECYCLE`), `updateTicketRecord`, `appendStatusChange` (ba `extraEventForStatusChange` mohasebe-shode). BA'D AZ TRANSACTION, `notifyTicketStatusChanged`.

`reassignTicket` `canReassignTicket` check, `reassignTicketSchema.safeParse`, guard "agar HICH KODUM AZ departmentId/assignedToId dade nashode → VALIDATION". Dakhel-e transaction: `previousDepartmentId`/`previousAssignedToId` negah dashte mishavand; agar `departmentId` jadid dade shode, `findDepartmentById` (agar NABASHAD `DEPARTMENT_NOT_FOUND`); agar `nextAssignedToId` mojood bashad, `isUserDepartmentOperator` check mishavad ru-ye DEPARTMENT-E JADID (agar avaz shode) — COMMENT SARIH MIGE "Manual reassignment must NOT advance Department.lastAssignedUserId" (`autoAssignOnCreate` INJA HICH VAGHT SEDA ZADE NEMISHAVAD). Agar department AVAZ SHODE VA `dueAtSource === "SLA"`, `recomputeSlaDueAt` ba department-e JADID seda mishavad. `appendDepartmentChanged` (agar department avaz shode) va `appendAssignment` (agar assignee avaz shode, ba `isReassign: previousAssignedToId != null`) sabt mishavand. BA'D AZ TRANSACTION, agar assignee avaz shode: `previousAssignedToId == null` → `notifyTicketAssigned` (avvalin bar); vagarna → `notifyTicketReassigned`.

**Tabe va export haye asli:**
`createTicketInTransaction(db, actor, raw)` — movafagh → Ticket kamel; `FORBIDDEN` agar `canCreateTicket` false; `VALIDATION` agar schema fail; `DEPARTMENT_NOT_FOUND`; `INVALID_ASSIGNEE` agar manual assignee operator-e department nabashad.
`createTicket(actor, raw)` — wrapper-e transaction-dar; movafagh → Ticket + notify-e fire-and-forget; hamun error-haye bala.
`listTickets(actor, options?)` — HAMISHE array (khali agar match nashe); hich throw joz Prisma-level.
`updateTicketMeta(actor, ticketId, raw)` — movafagh → Ticket be-roz-shode; `FORBIDDEN`, `VALIDATION` ("Nothing to update" agar do field-e KHALI bashad), `NOT_FOUND`.
`getTicket(actor, ticketId)` — movafagh → Ticket; `NOT_FOUND`, `FORBIDDEN`.
`updateTicketStatus(actor, ticketId, raw)` — movafagh → Ticket + notify; `FORBIDDEN`, `VALIDATION`, `NOT_FOUND`, `LIFECYCLE` (transition-e ghalat ya bi-taghir).
`reassignTicket(actor, ticketId, raw)` — movafagh → Ticket + notify (assigned/reassigned bar asas-e halat-e ghabli); `FORBIDDEN`, `VALIDATION` ("Nothing to reassign"), `NOT_FOUND`, `DEPARTMENT_NOT_FOUND`, `INVALID_ASSIGNEE`.
`TicketServiceError` — re-export az `errors.ts` baraye rahati-e import (caller-ha faghat az `tickets.ts` import mikonand, na az `errors.ts` mostaghim — ELBATE BA'ZI FILE-HA (masalan `lib/api/tickets.ts`) AZ `tickets.ts` import mikonand, BA'ZI DIGAR (masalan `bulk.ts`, `dashboard/tickets.ts`) MOSTAGHIM AZ `errors.ts`).

**Kojaha estefade mishe va che asari dare:**
Chahar route-e API (`route.ts`, `[id]/route.ts`, `status/route.ts`, `reassign/route.ts`), `lib/actions/tickets.ts`, `bulk.ts` (`reassignTicket`, `updateTicketStatus`), `[id]/page.tsx` va `page.tsx` (Server Components, `getTicket`/`listTickets` mostaghim), `recruitment/handoff.ts` va `website/intake.ts` (`createTicketInTransaction` dakhel-e transaction-e KHODESHAN). Agar `createTicketInTransaction` az `createTicket` JODA NASHAVAD (yani agar cross-module caller-ha majbur shavand `createTicket` (ba `$transaction`-e DAKHELI-E KHODESH) seda bezanand), NESTED TRANSACTION-E PRISMA ERROR MIDAHAD — in JODA-SAZI DAGHIGHAN BARAYE HAMIN MASHKEL VOJOOD DARAD.

**Vabastegi ha:**
`canCreateTicket`, `canMutateTicketStatus`, `canReassignTicket`, `canViewTicket`, `ticketWhereForRole` az `crm/visibility.ts` — RBAC. `createTicketSchema`, `reassignTicketSchema`, `updateTicketMetaSchema`, `updateTicketStatusSchema` az `validations/tickets.ts`. `autoAssignOnCreate` az `assignment.ts`. `appendAssignment`, `appendCreated`, `appendDepartmentChanged`, `appendStatusChange` az `events.ts`. `assertStatusTransition`, `extraEventForStatusChange`, `TicketLifecycleError` az `lifecycle.ts`. `createTicketRecord`, `findDepartmentById`, `findDepartmentBySlug`, `findTicketById`, `findTickets`, `isUserDepartmentOperator`, `updateTicketRecord` az `repository.ts`. `notifyTicketAssigned`, `notifyTicketCreated`, `notifyTicketReassigned`, `notifyTicketStatusChanged` az `notify.ts`. `computeDueAtFromSla`, `computeSlaHoursApplied` az `sla.ts`. `DEPARTMENT_SLUGS` az `constants/departments`. `parseDayBound` az `utils/parse-day-bound` — chon `dueAt`-e vorodi yek TARIKH-E RUZ (na datetime-e daghigh) ast va bayad be END-OF-DAY tabdil shavad (`parseDayBound(raw, true)`).

**Noktee mohem:**
`resolveDueFields` halate (2) va (3) (explicit-clear vs omitted) DAGHIGHAN HAMUN CODE-E TEKRAR-SHODE ro darand (do block-e JS-e JODAGANE ba MAHTAVA-YE YEKSAN dar khatot-e mojaver) — in duplicate-e AMDI-E KOCHAK AST baraye KHANAII-BODAN-E SE HALATE MOJZA, VALI agar mantiq-e yeki avaz beshe (masalan) bedoon avaz kardan-e digari, RAFTAR-E "omitted" va "explicit-null" AZ HAM JODA MISHAVAND ke shayad NIAT-E ASLI-YE TARAH (yeksan-boodan-e in do halat) ra NAGHZ KONE — `niaz be barrasi bishtar` agar in do block dar ayande separately edit shavand.

---

## `lib/services/tickets/errors.ts`

**Kar chie:**
Yek class-e error-e vahed (`TicketServiceError`) baraye tamam-e ticket service-ha tarif mikone ta caller-ha (API route-ha, Server Actions) betavanand ba yek `instanceof` check, code-e mokhtalef ro be HTTP status ya payam-e Farsi-e monaseb map konand — na inke har service error-e mostaghel-e khodesh ro dashte bashad va har caller majbor beshe format-e mokhtalef ro jodagane handle kone. Constructor faghat do vorodi migire: `message` (baraye log ya fallback-e English) va `code` — in `code` yek literal union-e sabet-e shesh-gozine ast (`FORBIDDEN`, `NOT_FOUND`, `VALIDATION`, `DEPARTMENT_NOT_FOUND`, `INVALID_ASSIGNEE`, `LIFECYCLE`), na string-e azad, pas TypeScript khodesh dar compile-time jelo-ye typo ya code-e na-mojood ro migire. Dakhel-e constructor `super(message)` seda zade mishe (Error-e standard-e JS) va ba'd `this.name = "TicketServiceError"` set mishe ta stack-trace va `error.name` dar log-ha ghabl-e tashkhis bashan (bedoon in khat, `name` hamishe `"Error"`-e generic mimoond ke debug-kardan ro sakht-tar mikard). Class hich method-e ezafe ya static factory nadare — service-ha mostaghiman `throw new TicketServiceError(message, code)` mizanan har ja ke lazem bashe.

**Tabe va export haye asli:**
`TicketServiceError` — extends `Error`; `code` mahdood be shesh gozine: `FORBIDDEN` (RBAC-e ticket-e khas rad shode), `NOT_FOUND` (ticket/department/user peida nashode), `VALIDATION` (input-e biznesi-e na-motabar, joda az Zod-e sath-e vorodi), `DEPARTMENT_NOT_FOUND` (department-e resolve-shode vojood nadare), `INVALID_ASSIGNEE` (operator-e entekhab-shode dar department-e maghsad nist), va `LIFECYCLE` (transition-e status-e gheyr-majaz). Success case nadare — in class faghat baraye throw kardan sakhte shode, hich vaght instance-esh return nemishe.

**Kojaha estefade mishe va che asari dare:**
`tickets.ts` dar hameh-e action-e asli (`createTicket`, `updateTicketMeta`, `updateTicketStatus`, `reassignTicket`, `getTicket`) in ra throw mikone har ja check-e RBAC ya lifecycle fail beshe. `lib/api/tickets.ts` (`ticketErrorResponse`) `instanceof TicketServiceError` check mikone ta `code` ro be HTTP status (403/404/400/500) map kone va payam-e Farsi-e monaseb barmigardune; `lib/actions/tickets.ts` (`mapError`) hamun code ro migire ta `TicketActionResult` besaze baraye UI. `lib/services/recruitment/handoff.ts` va `lib/services/dashboard/tickets.ts` ham in class ro import mikonan ta agar ba ticket-service tamas begiran, hamun error-shape ro tashkhis bedan. Agar code-e jadid be union ezafe she vali `ticketErrorResponse`/`mapError` update nashan, error-e jadid be masir-e "default" (mamulan 500-e generic) mioftad na status-e daghigh-e khodesh.

**Vabastegi ha:**
Hich vabastegi-ye bironi (npm package, Prisma, ya module-e digar) nadare — class-e sadeh-e native-e `Error` ro extend karde ta hameh-e service-haye Tickets bedoon coupling be library-e khareji betavanand yek error-shape-e vahed va type-safe dashte bashan.

**Noktee mohem:**
Chon `code` literal union ast na string azad, TypeScript khodesh jelo-ye typo migire moghe throw kardan — agar code-e jadid lazem beshe, bayad be union ezafe she vagarna compile error mide.

---

## `lib/services/tickets/repository.ts`

**Kar chie:**
Layer-e khales-e Prisma baraye ticket ast — hich RBAC ya business rule inja nist, faghat query-ha. `ticketDetailInclude` shape-e sabet baraye safhe-ye detail tarif mikone: department kamel, createdBy/assignedTo ba select-e mahdood (id/name/mobile/role — password ya field-e hassas nemiad), company kamel, cooperationSubmission ba chand field, va `replies`/`events` ba tartib-e `createdAt asc` ta timeline dorost namayesh dade beshe. `findTickets` (list) yek include-e sabok-tar dare (bedune replies/events) chon list-e ticket-ha niazi be full detail nadare — in do include-e jodagane baraye performance ghasdi hastan: agar `findTickets` az `ticketDetailInclude` estefade kone, list-e 50-tayi N ta reply/event join mizanad ke kheili sangin mishe. `isUserDepartmentOperator` ba composite unique key `departmentId_userId` check mikone — in table (`DepartmentOperator`) jaii dige tarif shode, inja faghat khoonde mishavad.

**Tabe va export haye asli:**
`createTicketRecord(db, data)` — success → Ticket row jadid; failure faghat Prisma-level (masalan FK naghz) throw mishe, catch nemishe inja.
`findTicketById(db, id)` — topeh detail ba include kamel; peida nashod → `null` (caller-ha bayad check konan, khodesh throw nemikone).
`findTickets(db, where, options)` — list-e sabok; empty array agar hichi match nashe.
`updateTicketRecord(db, id, data)` — Prisma `update` khales; agar id na bashe Prisma khodesh throw mikone (`RecordNotFound`) — caller-ha az ghabl `findTicketById` seda mizanan ta in halat pish nayad.
`findDepartmentById` / `findDepartmentBySlug` — success → Department ya `null`.
`findActiveOperators(db, departmentId)` — faghat operator-haye ba `user.isActive: true`; baraye auto-assign va notify recipient list estefade mishe.
`updateDepartmentLastAssigned(db, departmentId, lastAssignedUserId)` — round-robin cursor ro update mikone.
`createTicketReplyRecord` — reply jadid misaze.
`findCooperationSubmissionById` — baraye handoff recruitment.
`findUserDepartmentIds(db, userId)` — list-e departmentId-haii ke user operator-eshoon hast; `crm/visibility.ts` baraye ACL azash estefade mikone.
`isUserDepartmentOperator(db, departmentId, userId)` — boolean; assignment-ha ghabl az sabt in ro check mikonan ta assignee-ye gheyr-operator sabt nashe.

**Kojaha estefade mishe va che asari dare:**
`tickets.ts`, `assignment.ts`, `notify.ts`, `crm/visibility.ts`, `bulk.ts`, `replies.ts`, `sla-sweep.ts` hameh mostaghim import mikonan. Agar `ticketDetailInclude` field-e `assignedTo.role` ro bardari, UI badge-e role dar detail page khali mimoone. Agar `findActiveOperators` filter-e `isActive: true` ro az dast bede, auto-assign va notification mitoonand be user-e deactivate-shode round-robin bezanand.

**Vabastegi ha:**
`prisma` (default client) faghat baraye type reference — tabe-ha khodeshoon `db: DbClient` migirand ta transaction-safe bemoonand (chah dakhel-e `$transaction` chah bedoon).

**Noktee mohem:**
Hameh-e tabe-ha `DbClient` (`Prisma.TransactionClient | typeof prisma`) migirand na mostaghiman `prisma` ra import konand dakhel-e khodeshoon — in pattern ejaze mide service-haye bala-dast in tabe-ha ro ham dakhel-e transaction (baraye atomicity-e create+event) ham bedoon-e transaction (baraye read-e sadeh) seda bezanand bedoon-e do copy-e code.

---

## `lib/services/tickets/events.repository.ts`

**Kar chie:**
Pain-tarin layer baraye sabt-e `TicketEvent` ast va hamzaman on ra be audit ledger-e sarasari vasl mikone. `writeTicketEvent` (private) dakhel-e yek `Prisma.TransactionClient` ejra mishe: aval `ticketEvent.create` mikone, ba'd `appendAuditEvent` seda mizane ba `module: "TICKETS"`, `entityType: "Ticket"`, `sensitivity: "INTERNAL"` — yani har event-e ticket khodkar be audit trail-e module-e Audit ham mire, bedoon inke caller-e bala dast (masalan `appendCreated` dar `events.ts`) khodesh audit ro seda bezane. `createTicketEvent` (export-e asli) yek tasmim-e mohem migire: agar `db === prisma` (yani caller transaction nadashte), khodesh yek `$transaction` jadid misaze dorash `writeTicketEvent` ra ejra kone — chon event+audit bayad atomic bashan (ya har do sabt shan ya hichkodam). Agar `db` az ghabl yek `TransactionClient` bashe (caller dakhel-e transaction-e khodesh hast), mostaghiman `writeTicketEvent(db, input)` seda mishavad ta dakhel-e hamun transaction-e bozorgtar bemoone (masalan create-ticket-in-transaction).

**Tabe va export haye asli:**
Type `DbClient` — union `Prisma.TransactionClient | typeof prisma`; sarasar-e module-e tickets in type ro baraye parameter-e db estefade mikonan.
Type `AppendEventInput` — shape-e vorodi baraye sabt event: ticketId, type, actorId optional, meta optional JSON.
`createTicketEvent(db, input)` — success → `TicketEvent` sabt-shode; agar Prisma create shekast bokhore (masalan ticketId na-mojood), exception raw Prisma throw mishavad — hich mapping be `TicketServiceError` inja nist.
`listTicketEvents(db, ticketId)` — array-e event-ha ba tartib `createdAt asc`, actor-e har event include shode.

**Kojaha estefade mishe va che asari dare:**
`events.ts` (layer-e bala-tar ba tabe-haye semantic-tar mesle `appendStatusChange`) tanha caller-e `createTicketEvent` ast. Har jaii ke `events.ts` import beshe (`tickets.ts`, `replies.ts`, `bulk.ts`, `sla-sweep.ts`) be tabe atomic-boodan-e in file vabaste ast. Agar `appendAuditEvent` az `writeTicketEvent` hazf beshe, timeline-e Audit module digar ticket event-ha ro nemibine — vali khod-e `TicketEvent` table hanooz sahih mimoone (do system-e mostaghel).

**Vabastegi ha:**
`appendAuditEvent` az `lib/services/audit/events` — chon har ravedad-e domain bayad hamzaman audit-e sarasari ham bebine (cross-cutting concern, ne'e domain-e Tickets).
`prisma` — baraye tashkhis-e `db === prisma` (halate "caller transaction nadad") va baraye sakhtan-e transaction-e jadid dar hamun halat.

**Noktee mohem:**
`db === prisma` check yek reference equality sadeh ast — agar jaii yek instance-e digar-e PrismaClient (masalan test mock) pass beshe ke `===  prisma` nabashe vali TransactionClient ham nabashe, in tabe farz mikone transaction-e mojood ast va sa'ei mikone mostaghiman `writeTicketEvent` ro seda bezane ke rooye yek client-e gheyr-transactional call-e `$transaction`-e dakheli nadarad — niaz be barrasi bishtar agar test setup az PrismaClient-e digar estefade kone.

---

## `lib/services/tickets/events.ts`

**Kar chie:**
Layer-e semantic bar ru-ye `events.repository.ts` — har tabe inja yek no'-e khas-e event ro ba meta-ye monaseb misaze, ta caller-haye bala (`tickets.ts`, `replies.ts`, ...) majbur nabashan khodeshoon `type` ra dast-i entekhab konand. `appendStatusChange` do event mitoone besazad: hamishe yek `STATUS_CHANGED` ba `meta: { from, to }`, va agar `extraType` pass shode bashad (mohasebe-shode dar `lifecycle.ts`), yek event-e dovom ham (`CLOSED`/`REOPENED`/`RESOLVED`) — yani ye status change vaghean mitoone do radif dar timeline bezare. `appendAssignment` type ro dynamic entekhab mikone: agar `isReassign` true bashad `REASSIGNED`, dar gheyr in soorat `ASSIGNED` — in tasmim dar `tickets.ts` gerefte mishe (`previousAssignedToId != null`). Se tabe-ye ADR-044 (`appendSlaAtRisk`, `appendSlaBreached`, `appendEscalated`) hamegi `actorId: null` sabet migozarand chon in event-ha az cron/sweep miayand na az yek user-e vaghei.

**Tabe va export haye asli:**
`appendEvent(db, input)` — pass-through-e khales be `createTicketEvent`; escape hatch baraye vaghti type-e generic bayad sabt beshe.
`appendStatusChange(db, input)` — hamishe movafagh (joz Prisma-level failure); do event mitoone besazad.
`appendAssignment(db, input)` — hamishe movafagh; `ASSIGNED` ya `REASSIGNED` entekhab mikone.
`appendComment(db, input)` — event `COMMENT_ADDED` ba `meta.replyId`.
`appendCreated(db, input)` — event `CREATED`, meta azad (source/department/dueAtSource/slaHoursApplied dar caller pass mishavad).
`appendDepartmentChanged(db, input)` — event `DEPARTMENT_CHANGED` ba from/to departmentId.
`appendSlaAtRisk` / `appendSlaBreached` / `appendEscalated(db, input)` — se event-e ADR-044, `actorId` hamishe `null`.

**Kojaha estefade mishe va che asari dare:**
`tickets.ts` dar `createTicketInTransaction` (`appendCreated`, `appendAssignment`), `updateTicketStatus` (`appendStatusChange`), `reassignTicket` (`appendDepartmentChanged`, `appendAssignment`). `replies.ts` `appendComment` seda mizane. `sla-sweep.ts` se tabe-ye ADR-044 ro seda mizane. Agar `appendStatusChange` digar extraType ro handle nakone, transition-e CLOSED/REOPENED dar timeline gom mishavad va UI-e `ticket-timeline.tsx` label-haye khas-e "بستن"/"بازگشایی" ra neshoon nemidahad.

**Vabastegi ha:**
`createTicketEvent` az `events.repository.ts` — tanha nofoze be database.

**Noktee mohem:**
Hich tabe inja error-e khodesh throw nemikone — hameh faghat pass-through be repository hastand, pas error-handling (agar lazem) bar ohde-ye caller ast. In file bayad "thin" bemoone ta type-e event ha yek ja motemarkez bashand.

---

## `lib/services/tickets/lifecycle.ts`

**Kar chie:**
Machine-e halat-e status-e ticket ra tarif mikone, mostaghel az database. `ALLOWED` yek map-e sabet ast: `OPEN` mitoone bere `PENDING` ya `CLOSED`; `PENDING` mitoone bargarde `OPEN` ya bere `CLOSED`; `CLOSED` faghat mitoone bere `OPEN` (reopen). Tavajjoh: `PENDING` mostaghiman nemitoone `CLOSED` bere va reopen beshe hamzaman — vali dar vaghe `PENDING → CLOSED` majaz ast tebghe map (list dare `CLOSED`). `assertStatusTransition` aval check mikone `from === to` — agar bashad `SAME_STATUS` error, chon status-e tekrari be ma'na-ye "hichi taghir nakarde" ast va nabayad event-e bihoode sabt she. Ba'd check mikone `to` dakhel-e list-e `ALLOWED[from]` hast ya na — agar na, `INVALID_TRANSITION` ba message-e sarih ("Cannot transition from X to Y"). `extraEventForStatusChange` yek tabe-ye komaki-e sadeh ast ke moshakhas mikone aya alave bar `STATUS_CHANGED`, ye event-e dovom lazem ast: agar maghsad `CLOSED` bashad → `CLOSED`; agar az `CLOSED` be `OPEN` bere → `REOPENED`; agar `markResolvedEvent` true bashad va maghsad `PENDING` bashad → `RESOLVED` (in flag az UI miad — user explicit mige "in ra resolved hesab kon" hangam-e taghir be pending); dar gheyr in soorat `undefined` (faghat STATUS_CHANGED sabt mishe).

**Tabe va export haye asli:**
`TicketLifecycleError` — extends Error; `code` ya `INVALID_TRANSITION` ya `SAME_STATUS`.
`assertStatusTransition(from, to)` — void agar movafagh; throw `TicketLifecycleError` agar transition ghalat ya bi-taghir bashad.
`extraEventForStatusChange(from, to, markResolvedEvent?)` — barmigardune yeki az `"CLOSED" | "REOPENED" | "RESOLVED" | undefined`.

**Kojaha estefade mishe va che asari dare:**
`tickets.ts` dar `updateTicketStatus` in do tabe ro seda mizane: `assertStatusTransition` dakhel-e try/catch — agar `TicketLifecycleError` bashad be `TicketServiceError` ba code `"LIFECYCLE"` map mishavad ta API/UI payam-e sarih bebinand (na crash-e generic). Agar in map napashad, transition ghalat mishavad 500-e kham. `ticket-status-badge.tsx` / `status-form.tsx` dar UI ehtemalan az hamin `ALLOWED` shape-e mantighi peyravi mikonan vali logic-e vaghei faghat inja centralize shode.

**Vabastegi ha:**
Faghat type `TicketStatus` az `@prisma/client` — hich database call inja nist, pure function hast ta test-pazir bemoonad.

**Noktee mohem:**
`PENDING → CLOSED` majaz ast bedoon-e `markResolvedEvent` — yani ye ticket mitoone bedoon-e explicit "resolved" mostaghiman close beshe az pending; UI (`status-form.tsx`) tasmim migire key checkbox-e "mark resolved" ro key neshoon bede. In separation-e "transition-e majaz" az "event-e ezafi-e semantic" ejaze mide policy-e UI mostaghel az state machine taghir kone.

---

## `lib/services/tickets/assignment.ts`

**Kar chie:**
Mantiq-e round-robin baraye auto-assign-e ticket-haye jadid ra piade mikonad. `autoAssignOnCreate` aval list-e operator-haye active-e department ro migirad (`findActiveOperators`); agar hich operator-i nabashad, `{ assignedToId: null, advancedCursor: false }` barmigardune — yani ticket bedoon-e assignee mimoone (dar UI ba "بدون مسئول" namayesh dade mishavad). Agar operator bashad, `Department.lastAssignedUserId` (cursor-e round-robin) ra mikhoonad. Agar cursor null bashad (avvalin bar) ya operator-e cursor digar dar list nabashad (masalan deactivate shode), az avval-e list shoru mikonad (`operatorIds[0]`). Agar cursor peida beshe, index-e ba'di ra be soorat-e circular (`(idx + 1) % length`) entekhab mikonad. Dar akhar `updateDepartmentLastAssigned` cursor-e jadid ro sabt mikonad — in seda-zadan HAMISHE anjam mishavad vaghti ye operator entekhab shode, chon `advancedCursor: true` faghat dar in masir hast. `manualAssigneeOnCreate` yek helper-e sadeh ast — vaghti CRM khodesh assignee ro entekhab karde (create-time), cursor-e round-robin NABAYAD advance beshe, chon in yek entekhab-e dast-i ast na az navbat.

**Tabe va export haye asli:**
Type `AutoAssignResult` — `{ assignedToId: string | null; advancedCursor: boolean }`.
`autoAssignOnCreate(db, departmentId)` — hamishe movafagh, hargez throw nemikonad; agar operator nabashad `assignedToId: null` barmigardune (in "shekast" nist, halat-e ghabul-shode ast).
`manualAssigneeOnCreate(assignedToId)` — pure function, faghat object-e sadeh barmigardune, hich DB call nadarad.

**Kojaha estefade mishe va che asari dare:**
`tickets.ts` dar `createTicketInTransaction`: agar CRM khodesh `assignedToId` dade bashad, `autoAssignOnCreate` seda ZADE NEMISHAVAD (cursor dast nemikhorad) — faghat `isUserDepartmentOperator` check mishavad. Agar `assignedToId` nadade bashad, `autoAssignOnCreate` seda mishavad. Tavajjoh: `reassignTicket` dar `tickets.ts` in tabe ro seda NEMIZANAD — comment-e sarih dar `tickets.ts` mige "Manual reassignment must NOT advance Department.lastAssignedUserId", yani reassign hamishe manual hesab mishavad az did-e cursor, chah CRM assignee entekhab kone chah na. Agar in ghaede naghz beshe, round-robin baraye ticket-haye jadid ghair-monsef mishavad (yek operator bishtar az sahmesh migirad).

**Vabastegi ha:**
`findActiveOperators`, `updateDepartmentLastAssigned` az `repository.ts` — tanha nofoz be DB. `DbClient` type az `events.repository.ts` baraye transaction-safety.

**Noktee mohem:**
Agar operator-e cursor-e ghabli deactivate shavad (`idx === -1`), algorithm "silent-an" az avval-e list shoru mikonad — in mitoone baes beshe hamun operator-e avval-e list load-e bishtari begirad ta cursor dobare be array-e jadid "adapt" beshe. Niaz be barrasi bishtar nist chon raftar-e ghabul-shode ast (fallback-e amn), vali worth-e mentioning ast baraye kasi ke fairness-e daghigh-e round-robin ra expect dare.

---

## `lib/services/tickets/reassign-options.ts`

**Kar chie:**
Yek tabe-ye vahed baraye por kardan-e dropdown-haye form-e reassign (`reassign-form.tsx`) faraham mikonad. Do query-e mostaghel-e movazi (`Promise.all`) ejra mikonad: (1) tamam-e department-ha ba tartib `slug asc`, faghat id/nameFa; (2) tamam-e radif-haye `DepartmentOperator` ke `user.isActive: true` (operator-haye deactivate-shode filter mishavand), ba tartib `userId asc`. Natije-ye dovom map mishavad be shape-e sabok-tar (`userId`, `departmentId`, `name`, `mobile`) — bedoon-e nested `user` object, ta client-side mapping sade-tar bashad.

**Tabe va export haye asli:**
Type `TicketReassignDepartment` — `{ id, nameFa }`.
Type `TicketReassignOperator` — `{ userId, departmentId, name, mobile }`.
`listTicketReassignOptions()` — hamishe movafagh (joz DB down); barmigardune `{ departments, operators }`. Agar hich department ya operator nabashad, array-haye khali barmigardune, na error.

**Kojaha estefade mishe va che asari dare:**
Ehtemalan az yek route ya action seda zade mishavad ta `reassign-form.tsx` options-e dropdown ro bara-ye department va operator bebinad (bayad dar `02-actions-api-ui-core.md` daghigh-tar ravabet-e caller mostanad she). Agar filter-e `isActive: true` bardashte beshe, CRM mitoone ticket ro be operator-e deactivate-shode reassign kone — vali `isUserDepartmentOperator` dar `tickets.ts` in ra dobare check mikone dar zaman-e sabt, pas UI-only bug hast na security hole.

**Vabastegi ha:**
`prisma` mostaghim — chon in tabe faghat baraye options-e read-only UI ast, hich transaction ya write nadarad, niazi be `DbClient` abstraction nist.

**Noktee mohem:**
In tabe list-e KAMEL-e department-ha ro barmigardune (na faghat department-haii ke operator daran) — yani UI bayad khodesh handle kone agar CRM department-i ro entekhab kone ke operator-e active nadare (reassign-e assignee dar in halat bayad khodkar `null` ya forbidden she; behtar ast `03-replies-bulk.md` ya `02-...-ui-core.md` in UI-behavior ro tayid konad).

---

## `lib/services/tickets/notify.ts`

**Kar chie:**
Adapter-e beyn-e domain-e Tickets va system-e notification-e sarasari (`safe-emit`) ast. `TICKET_STATUS_LABELS_FA` label-haye Farsi-e status ro baraye vars-e notification negah midarad (chon notification template-ha Farsi hastand). `ticketHref` link-e sabet be `/tickets/{id}` misaze baraye tamam-e notification-ha. `ticketVars` object-e paye (ticketId, subject) ra ba extra vars merge mikonad. `recipientsForCreated` mantigh-e khas dare: agar ticket az ghabl assignee dashte bashad (create-time manual assign), faghat hamun yek nafar recipient ast; agar na, HAME-YE operator-haye active-e department recipient hastand (chon hich yek nafar-e moshakhas mas'ul nist). `notifyTicketCreated` in ra async va "fire-and-forget" (`void (async () => {...})().catch(...)`) seda mizanad — yani caller (`createTicket` dar `tickets.ts`) montazer-e in notification nemimoonad, va agar notification khodesh khata bede, faghat console.error mishavad, ticket-e sabt-shode ra ghat nemikonad. Baghiye tabe-ha (`notifyTicketAssigned`, `notifyTicketReassigned`, `notifyTicketReply`, `notifyTicketStatusChanged`) sync hastand (chon list-e recipient az ghabl ma'loom ast, DB call-e ezafi lazem nist) va faghat `safeEmitNotification` ra seda mizanand ke khodesh dakhelan async-e fire-and-forget ast. `recipientIds` helper (az `safe-emit.ts`) actor-e khodesh ra az list-e recipient-ha hazf mikonad ta user notification-e amal-e khodesh ra nabinad. `resolveSlaEscalationRecipientIds` (ADR-044) aval manager-e department ra check mikonad — agar manager active bashad, FAGHAT manager recipient ast; agar na, fallback be tamam operator-haye active.

**Tabe va export haye asli:**
`notifyTicketCreated(ticket, actor)` — fire-and-forget; movafaghiat ya shekast-e khodesh be caller bar nemigarde (void).
`notifyTicketAssigned(ticket, assigneeId, actor)` — agar recipient list (ba'd az hazf-e actor) khali bashe, hich chizi send nemishavad (early return).
`notifyTicketReassigned(ticket, assigneeId, actor)` — moshabeh-e assigned, event-key mojzas.
`notifyTicketReply(ticket, actor)` — recipient-ha createdBy + assignedTo (ba hazf-e actor); agar actor khodesh ham createdBy ham assignedTo bashad, recipient list khali mishavad va hich notify nemire.
`notifyTicketStatusChanged(ticket, from, to, actor)` — vars shamel label-e Farsi-e status-e ghabli va jadid.
`resolveSlaEscalationRecipientIds(departmentId)` — async; hamishe array barmigardune (khali agar na manager na operator).
`notifyTicketSlaAtRisk(ticket, recipientUserIds)` / `notifyTicketSlaBreached(ticket, recipientUserIds)` — recipient list az birun pass mishavad (az `resolveSlaEscalationRecipientIds` ya jaye digar), khodeshoon query nemizanand.

**Kojaha estefade mishe va che asari dare:**
`tickets.ts` chahar tabe-ye avval ro seda mizanad (create/assign/reassign/status). `replies.ts` ehtemalan `notifyTicketReply` ro seda mizanad. `sla-sweep.ts` (`04-sla-cron.md`) az `resolveSlaEscalationRecipientIds`, `notifyTicketSlaAtRisk`, `notifyTicketSlaBreached` estefade mikonad. Agar `TICKET_STATUS_LABELS_FA` yek status-e jadid nadashte bashad, fallback `?? to` raw enum-e English ra be user Farsi-zaban neshoon midahad (masalan "CLOSED" be jaye "بسته").

**Vabastegi ha:**
`safeEmitNotification`, `recipientIds` az `notifications/safe-emit` — chon in file NABAYAD khodesh error-handling ya queueing-e notification ro piade kone, faghat "che kasi, che payami" ro moshakhas mikonad. `findActiveOperators` az `repository.ts` baraye recipient-haye fallback.

**Noktee mohem:**
Tamam-e in tabe-ha "beste-band" (fire-and-forget) hastand — hich kodam throw nemikonand be caller, pas agar notification system-e sarasari (email/push) dovom khata bede, ticket-e asli hargez fail nemishavad. In tradeoff-e ghasdi ast: reliability-e ticket-creation mohem-tar az reliability-e notification ast.
