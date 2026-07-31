# Operations — schema va missions services (ghesmat 1)

In file schema-e Prisma-e ma'muriyat-ha (missions) va service-haye shared-e module Operations (errors, permissions, transitions, notify, counters) ra tozih midahad, ba'd az an ham panj file-e sub-service-e mission-ha (`missions.ts`, `queries.ts`, `repository.ts`, `status.ts`, `participants.ts`, `comments.ts`, `events.ts`). Label-ha kamelan Finglish-an. Cross-link: CRM Admin project assignments barae inspector-scoping estefade mishavad, va Global Search adapter-haye missions/site-visits ra index mikonad — jozeiyat-e anha dar doc-haye khodeshan hast.

## `prisma/schema.prisma` (Operations models)

**Kar chie:**
In bakhsh az schema hasht enum va panj model-e core baraye do zir-module-e Operations (missions + site-visits) tarif mikonad. `MissionAgency` no'-e sazman-e maghsad (INSURANCE, TAX, ENGINEERING_ORG, COMPANY_REGISTRY, OTHER) ra neghah midarad. `FieldMissionStatus` panj hallat-e cherkhe-ye omr-e ma'muriyat ast: DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED/CANCELLED — in enum ba `MISSION_STATUS_TRANSITIONS` dar `transitions.ts` ham-rastaband. Model `FieldMission` khodesh scheduledAt/departedAt/returnedAt/completedAt ra jodagane negah midarad ta timeline-e vaghei-ye safar (barnamerizi shode, cheh vaght harekat karde, cheh vaght bargashte, cheh vaght tamam shode) qabel-e gozaresh bashad. `companyId` optional ast va `companyLabel` free-text — chon barkhi ma'muriyat-ha be ye Company-e mojud vasl nistand (masalan sazman-e dولati). `MissionParticipant` ba `@@unique([missionId, userId])` az do-bar ezafe shodan-e yek user jelogiri mikonad, va `role` (LEAD/COMPANION) moshakhas mikonad ke ki masool-e asli ast. `MissionComment` va `MissionEvent` do jarayan-e mostaghel hastand: comment matn-e azad-e kaarbaran ast, event append-only audit-trail-e system ast (CREATED, STATUS_CHANGED, PARTICIPANT_ADDED, …) ke UI ba anha timeline misazad. Baraye site-visits, `SiteVisit` be `Project` vasl ast (na Company) chon bazdid-e maidani hamishe be ye pooroje marbut ast; `SiteVisitReport` yek-be-yek (`@unique` rooye `siteVisitId`) ba SiteVisit ast — yani har bazdid faghat yek gozaresh dare, va `SiteVisitAttachment` file-haye zamime-ye an gozaresh ra negah midarad.

**Tabe va export haye asli:**
Model-ha: `FieldMission`, `MissionParticipant`, `MissionComment`, `MissionEvent`, `SiteVisit`, `SiteVisitParticipant`, `SiteVisitReport`, `SiteVisitAttachment`, `SiteVisitEvent`. Enum-ha: `MissionAgency`, `FieldMissionStatus`, `MissionParticipantRole`, `MissionEventType`, `VisitDiscipline`, `SiteVisitStatus`, `SiteVisitEventType`. Hameh dar `@prisma/client` generate mishavand va tamam service-haye Operations az inja type migirand.

**Kojaha estefade mishe va che asari dare:**
Har chizi zir-e `lib/services/operations/**`, `lib/actions/missions.ts`, `lib/actions/site-visits.ts`, API route-ha, va UI component-ha be in model-ha vabaste hastand. Agar index-haye `[status, scheduledAt]` ya `[createdAt]` hazf shavand, list query-haye filter/pagination-e mission-table va site-visit-table kond mishavand. Agar `@@unique([missionId, userId])` bardashte shavad, do-bar add-e hamun participant momken mishavad — logic-e `participants.ts` ke rooye "already a participant" takye mikonad deghat mikone.

**Vabastegi ha:**
`Company` va `Project` baraye relation-haye FieldMission/SiteVisit. `User` baraye createdBy/actor/author dar hameh model-ha. Migration-e in bakhsh bayad additive-only bashe: field-e jadid faghat nullable ya ba default ezafe shavad ta production data nashkanad.

---

## `lib/services/operations/errors.ts`

**Kar chie:**
In file yek class-e vaahed-e khata, `OperationsServiceError`, tarif mikonad ke tamam-e service-haye Operations (missions, site-visits, calendar, reports) az an estefade mikonand. Payam-e Error standard-e JS ast (baraye log/debug) va yek `code` az union-e mahdood `"FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "CONFLICT" | "UNAUTHORIZED"` — in adad-e kam-e code-ha amdi ast ta layer-e API betavanad ba yek switch sade be status HTTP map konad, na hazaran error-e mokhtalef. Chon in class dar sar-e list-e import-ha dar aghlab-e file-haye service hast, ta'rif-e sade-ye an be maani-ye an ast ke hich business logic ya side-effect nadarad — faghat carrier-e error.

**Tabe va export haye asli:**
`OperationsServiceError` — class extends `Error`; constructor `(message, code)` migirad. `error.code` baraye tashkhis noe khata dar layer-e bala (`lib/api/operations.ts`, `lib/actions/missions.ts`, `lib/actions/site-visits.ts`) estefade mishavad.

**Kojaha estefade mishe va che asari dare:**
Hameh file-haye zir `lib/services/operations/**` in ra throw mikonand. `lib/api/operations.ts` (`operationsErrorResponse`) `instanceof` check karde va be status 400/403/404/409 map mikonad. `lib/actions/missions.ts` va `lib/actions/site-visits.ts` hamin ra be payam-e Farsi map mikonand baraye UI. Agar code jadidi (masalan "RATE_LIMITED") ezafe shavad, bayad ham map-e API va ham map-e action-ha be-ruz shavad, vagarna default be 400/INTERNAL mioftad.

**Vabastegi ha:**
Hich; faghat `Error` az JS native.

---

## `lib/services/operations/permissions.ts`

**Kar chie:**
In file layer-e ejaze-ha (authorization) baraye do zir-module (missions, site-visits) va gozaresh-ha ra moshakhas mikonad, va do model-e mokhtalef ra hamzaman poshtibani mikonad: legacy role-check-e sync (`canManageMissions`, `canAccessSiteVisits`, `canBypassProjectAssignment` — hameh deprecated) va RBAC-e jadid-e async ke az `hasPermission(actor, key)` estefade mikonad (`hasMissionAccess`, `hasSiteVisitAccess`, `hasOpsReportsAccess`). Tabe-haye `assert*` be sadegi check-e boolean ra migirand va agar false bood `OperationsServiceError("Forbidden", "FORBIDDEN")` throw mikonand — in pattern kar-e service-haye digar ra sade mikonad chon faghat ye khat mizanand: `await assertMissionAccess(actor)`. Jaleb-tarin tabe `assertInspectorCanAccessProject` ast: aval check mikonad agar actor mission-access (ops manager) dashte bashad, mostaghim ejaze midahad (bypass); dar gheyr in soorat bayad hadeaghal site-visit-access dashte bashad, va ba'd bayad dar jadval `ProjectAssignment` be an pooroje-ye khas assign shode bashad — yani FIELD_INSPECTOR faghat be pooroje-haye khodesh dastresi dare, na hameh.

**Tabe va export haye asli:**
`canManageMissions(role)`, `canAccessSiteVisits(role)`, `canBypassProjectAssignment(role)` — deprecated, sync, faghat rooye legacy `Role` enum. `hasMissionAccess(actor)`, `hasSiteVisitAccess(actor)`, `hasOpsReportsAccess(actor)` — async, RBAC key-haye `ops.missions` / `ops.site_visits` / `ops.reports`. `assertMissionAccess(actor)`, `assertSiteVisitAccess(actor)` — throw agar nadashte bashad. `listAssignedProjectIds(db, userId)` — array az projectId-haye assign-shode. `assertInspectorCanAccessProject(actor, projectId, db?)` — scoping-e site-visit baraye inspector-ha.

**Kojaha estefade mishe va che asari dare:**
Tamam-e file-haye `missions/*.ts` va `site-visits/*.ts` in ra seda mizanand dar avval-e har mutation/query. Page-haye `admin/missions` va `admin/site-visits` az `hasMissionAccess`/`hasSiteVisitAccess` baraye redirect estefade mikonand. Agar `assertInspectorCanAccessProject` hazf shavad, FIELD_INSPECTOR mitavanad bazdid-haye khareji az assignment-hayesh ra bebinad — in yek data-leak-e jodi ast, chon site-visit-ha scope-e project-based darand na global.

**Vabastegi ha:**
`hasPermission` az `lib/auth/permissions/resolve` baraye RBAC. `prisma` va `DbClient` (az recruitment repository, shared type) baraye query-e `ProjectAssignment`. `Actor` type az `lib/services/crm/visibility`.

**Noktee mohem:**
Do-model budan (legacy sync + RBAC async) mojaz ast faghat chon deprecated-ha hanooz jaee estefade nashavand ya be tadrij hazf shavand — kod-e jadid bayad hamishe az noskhe-ye async estefade konad chon RBAC dynamic ast (role-haye jadid mitavanand permission begirand bedune taghir-e code).

---

## `lib/services/operations/transitions.ts`

**Kar chie:**
In file "single source of truth" baraye graph-e transition-e status-e mission va site-visit ast, ke ham dar service-haye backend va ham dar UI (dropdown-e "next status") estefade mishavad ta do-ja jodagane ta'rif nashavad. `MISSION_STATUS_TRANSITIONS` ye Record ast az har status be array-e status-haye mojaz-e badi: DRAFT → [SCHEDULED, CANCELLED], SCHEDULED → [IN_PROGRESS, CANCELLED], IN_PROGRESS → [COMPLETED, CANCELLED], va COMPLETED/CANCELLED terminal-and (array-e khali). `SITE_VISIT_STATUS_TRANSITIONS` mosha be hamin: SCHEDULED → IN_PROGRESS → REPORTED → CLOSED, ba CANCELLED dar har marhale ghabl az terminal mojaz. `assertMissionTransition(from, to)` aval check mikonad from === to nabashad (ta'ghir-e bi-ma'na), ba'd check mikonad `to` dar list-e mojaz-e `from` bashad — dar gheyr in soorat `OperationsServiceError` VALIDATION throw mikonad. `isMissionTerminal`/`isSiteVisitTerminal` baraye check-e sarih-e "in item digar ghabel-e taghir nist" dar service-haye digar (mesalan jelogiri az ezafe kardan-e comment be mission-e COMPLETED) estefade mishavand.

**Tabe va export haye asli:**
`MISSION_STATUS_TRANSITIONS`, `SITE_VISIT_STATUS_TRANSITIONS` — Record-e ghabel-e export baraye UI. `nextMissionStatuses(status)`, `nextSiteVisitStatuses(status)` — wrapper-e sade baraye khandani-tar shodan. `assertMissionTransition(from, to)`, `assertSiteVisitTransition(from, to)` — throw agar invalid. `isMissionTerminal(status)`, `isSiteVisitTerminal(status)` — boolean.

**Kojaha estefade mishe va che asari dare:**
`missions/status.ts` va `site-visits/status.ts` `assert*Transition` ra seda mizanand ghabl az update-e DB. `missions/missions.ts`, `participants.ts`, `comments.ts` hameh `isMissionTerminal` ra check mikonand ta ejaze-ye taghir be mission-e tamam-shode nadahand. `mission-panels.tsx` (UI) mostaghim `nextMissionStatuses` ra import mikonad ta dokme-haye "next status" ra render konad — agar in graph avaz shavad, ham backend va ham UI hamzaman sync mimanand chon yek file hastand.

**Vabastegi ha:**
Faghat `OperationsServiceError` az `./errors` va type-haye `FieldMissionStatus`/`SiteVisitStatus` az `@prisma/client`.

---

## `lib/services/operations/notify.ts`

**Kar chie:**
In file layer-e sakht-e notification-haye Operations ast — har vaghti mission ya site-visit status avaz mikonad, comment ezafe mishavad, ya gozaresh sabt mishavad, in file mas'ool-e ta'in-e "ki bayad khabar dar konad" va seda zadan-e `safeEmitNotification` ast. Helper-haye khosoosi `missionParticipantUserIds`/`siteVisitParticipantUserIds` list-e participant-ha ra be hamrah createdBy jam mikonand, va `recipientIds(...)` (az safe-emit) khod-e actor-e fe'li ra az list hazf mikonad ta kasi ke khodesh yek action anjam dade be khodesh notification nagirad. Agar list-e recipient khali bashad (masalan actor tanha nafar-e daargir ast), tabe zoud return mikonad bedune seda zadan-e emit — in az notification-e khali/be-fayede jelogiri mikonad. `notifySiteVisitReported` khasstar ast: chon manager-ha participant-e site-visit nistand, in tabe async ye query-e jodagane rooye `User` mizanad baraye peida kardan-e hameh SUPER_ADMIN/OPERATIONS_MANAGER-e active, va IIFE-e async (`void (async () => {...})()`) ra ba `.catch` mibandad ta khataye dakheli safe-emit fire-and-forget ra crash nakonad va be caller propagate nashavad.

**Tabe va export haye asli:**
`notifyMissionStatusChanged(mission, from, to, actor)` — eventKey `MISSION_STATUS_CHANGED`. `notifyMissionCommentAdded(mission, actor)` — eventKey `MISSION_COMMENT_ADDED`. `notifySiteVisitAssigned(siteVisitId, participantUserId, actor)` — eventKey `SITE_VISIT_ASSIGNED`, baraye yek nafar-e khas. `notifySiteVisitStatusChanged(visit, from, to, actor)` — eventKey `SITE_VISIT_STATUS_CHANGED`. `notifySiteVisitReported(siteVisitId, actor)` — fire-and-forget, be manager-ha khabar midahad.

**Kojaha estefade mishe va che asari dare:**
`missions/status.ts` va `missions/comments.ts` ba'd az commit-e transaction in tabe-ha ra (bedune await) seda mizanand — pas notification hich vaght transaction-e DB ra block nemikonad ya fail nemikonad. Hamin tarh dar `site-visits/status.ts`, `site-visits/participants.ts`, `site-visits/reports.ts` tekrar mishavad. Agar in file eventKey ghalat bedahad, panel-e notifications dar frontend template-e monaseb peida nemikonad va ya khali mimanad.

**Vabastegi ha:**
`FIELD_MISSION_STATUS_LABELS_FA`/`SITE_VISIT_STATUS_LABELS_FA` az `lib/constants/operations` baraye label-e Farsi dar vars. `prisma` baraye query-e manager-list. `recipientIds`/`safeEmitNotification` az `lib/services/notifications/safe-emit` — safe yani agar emit fail konad, error ra khodesh catch mikonad na inke bala biyayad.

---

## `lib/services/operations/counters.ts`

**Kar chie:**
In file panj shomarande (`activeMissions`, `myMissions`, `upcomingSiteVisits`, `completedMissionsThisMonth`, `overdueMissions`) ra baraye strip-e dashboard-e Operations mohasebe mikonad, ba scoping-e ma'kool base bar dastresi-e actor. Aval `hasMissionAccess`/`hasSiteVisitAccess` ra hamzaman check mikonad; agar hich kodam nabashad throw FORBIDDEN. Agar `canMissions` bashad, panj query-ye Prisma ba `Promise.all` movazi ejra mishavand: تعداد mission-haye IN_PROGRESS, tedad-e mission-haye active-e marbut be khod-e actor (createdBy ya participant), tedad-e COMPLETED dar mahe jari (`startOfMonth`/`endOfMonth` helper-haye mahali), va tedad-e overdue (az `overdueMissionWhere` — reuse-e logic-e gozaresh-e overdue baraye consistency). Baraye site-visits, agar actor faghat FIELD_INSPECTOR bashad (canMissions=false), aval `listAssignedProjectIds` seda mishavad ta filter-e project scope-e ejbari ezafe shavad; agar hich pooroje-i assign nashode, zoud `0` bar migardad bedune query-e ezafi. In separation ta'min mikonad ke inspector faghat count-e bazdid-haye marbut be pooroje-haye khodesh ra bebinad, na hameh-ye system.

**Tabe va export haye asli:**
Type `OperationsCounters` — shape-e panj adad-e bala. `getOperationsCounters(actor)` — Promise-e OperationsCounters; throw FORBIDDEN agar hich dastresi nabashad.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/missions/page.tsx` va `OperationsCountersStrip` component in ra render mikonand baraye namayesh-e ye redif adad dar bala-ye list. Agar `overdueMissionWhere` az reports/overdue.ts taghir konad, in adad hamzaman avaz mishavad chon reuse mishavad — in amdi ast ta do ja jodagane "overdue" ta'rif nashavad.

**Vabastegi ha:**
`prisma`, `Actor` type, `OperationsServiceError`, `hasMissionAccess`/`hasSiteVisitAccess`/`listAssignedProjectIds` az `./permissions`, va `overdueMissionWhere` az `./reports/overdue` (cross-import-e dakheli-e module).

---

## `lib/services/operations/missions/missions.ts`

**Kar chie:**
In file CRUD-e asli-e mission (bedune status-transition, participants, comments — anha jodagane hastand) ra pياده mikonad: `createMission`, `updateMission`, `getMission`. `parseOptionalDate` yek helper-e mahali ast ke string-e tarikh ra be `Date` tabdil mikonad ya `null` bar migardanad agar khali bashad, va agar parse-e tarikh invalid bashad `OperationsServiceError("Invalid date", "VALIDATION")` throw mikonad — in ejaze midahad forms hamishe string beferestand bedune negarani az format. `createMission` ba'd az `assertMissionAccess` va `safeParse`, status-e avvaliyeh ra ya az input migirad ya default DRAFT mizanad, vali sarih check mikonad ke status faghat DRAFT ya SCHEDULED mitavanad bashad — nemitavan mostaghim ba IN_PROGRESS/COMPLETED mission besazi (bayad az `transitionMissionStatus` ejra shavad). Hameh dar `prisma.$transaction` anjam mishavad ta create-e mission va sabt-e `MissionEvent` (type CREATED) atomic bashand. `updateMission` fields-e ghabel-e taghir (agency, companyId, companyLabel, tarikh-ha, notes) ra migirad vali agar `status` dar payload bashad rad mikonad — sarih migoyad "Use transitionMissionStatus". Hamchenin agar mission mojud terminal (COMPLETED/CANCELLED) bashad, kollan ejaze-ye update nemidahad.

**Tabe va export haye asli:**
`createMission(actor, raw)` — success → mission-e kamel ba include (az `findMissionById`); fail → throw VALIDATION/FORBIDDEN. `updateMission(actor, missionId, raw)` — mosha, plus NOT_FOUND agar mission nabashad. `getMission(actor, missionId)` — read-only, throw NOT_FOUND agar nabashad.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/missions.ts` (`createMissionAction`, `updateMissionAction`) va API route-haye `app/api/admin/missions/route.ts`+`[id]/route.ts` mostaghim in se tabe ra seda mizanand. Page-haye `admin/missions/page.tsx`, `new/page.tsx`, `[id]/page.tsx` ham `getMission`/`listMissions` (az queries.ts) ra baraye SSR seda mizanand. Agar check-e "status avvaliyeh faghat DRAFT/SCHEDULED" bardashte shavad, mission-i mitavanad mostaghim COMPLETED create shavad bedune anke ghablan IN_PROGRESS bude bashad — in audit-trail-e ma'ni-dar ra khadeshedar mikonad.

**Vabastegi ha:**
`createMissionSchema`/`updateMissionSchema` az `lib/validations/operations`. `assertMissionAccess` az `../permissions`. `appendMissionEvent` az `./events`. `createMissionRecord`/`findMissionById`/`findMissionForMutation`/`updateMissionRecord` az `./repository`. `isMissionTerminal` az `../transitions`.

---

## `lib/services/operations/missions/queries.ts`

**Kar chie:**
In file mas'ool-e list/filter-e mission-ha ast baraye safheh-ye jadval (`admin/missions/page.tsx`). `buildMissionWhere(filters)` yek `Prisma.FieldMissionWhereInput` misazad az filter-haye validate-shode: status, companyId, agency, participantId (`some` rooye relation-e participants), va `q` (jostojoo dar notes ba `contains`/`insensitive`). Bakhsh-e jaleb-tarin filter-e tarikh ast: chon barkhi mission-ha `scheduledAt` nadarand (hanooz zaman-bandi nashode), filter-e tarikh faghat rooye scheduledAt kafi nist — pas ye `OR` misazad: ya `scheduledAt` dar bazeh bashad, ya (`scheduledAt` null bashad AND `createdAt` dar bazeh bashad) — in ta'min mikonad mission-haye bedun-e zaman-bandi ham dar filter-e tarikh-e "created" peida shavand na inke gom shavand. `listMissions` ba'd az `assertMissionAccess` va parse-e filters, hamzaman (`Promise.all`) do query mizanad: `findMany` ba include-e sangin (company, createdBy, participants+user, `_count` baraye comments/events) va `count` baraye total-e pagination.

**Tabe va export haye asli:**
`buildMissionWhere(filters)` — Prisma where clause, reusable dar jaee digar agar niaz bashad. `listMissions(actor, rawFilters)` — `{ items, total, skip, take }`. Re-export `FieldMissionStatus` type baraye rahati-e import dar file-haye digar.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/missions/page.tsx` mostaghim `listMissions` ra baraye SSR seda mizanad. `mission-filters.tsx` UI form-e in filters ra render mikonad. `app/api/admin/missions/route.ts` (GET) hamin tabe ra baraye API-consumer-ha (agar client-side fetch bashad) expose mikonad. Default `take=50` va max `100` — agar client bishtar bekhad, safhe khali bar migardad, na error.

**Vabastegi ha:**
`missionFilterSchema`/`MissionFilters` az validations. `assertMissionAccess` az `../permissions`. `parseDayBound` (shared helper) az `lib/utils/parse-day-bound` baraye tabdil-e tarikh-e string be start/end-of-day.

---

## `lib/services/operations/missions/repository.ts`

**Kar chie:**
In file layer-e dastresi-e khaam-e DB baraye FieldMission ast, jodagane az business logic ta unit-test/reuse rahat-tar bashad. `missionDetailInclude` yek Prisma include-object-e sabet ast (satisfies `Prisma.FieldMissionInclude`) ke company, createdBy, participants (ba user), comments (ba author), va events (ba actor) ra ba tartib-e monaseb (`orderBy: createdAt asc`) mikeshad — in shape-e vaahed dar hameh ja-i ke mission-e "kamel" lazem ast (`findMissionById`) reuse mishavad. `findMissionForMutation` yek select-e sabok-tar ast (faghat id, status, departedAt, returnedAt, completedAt, createdById) baraye masir-haye ke faghat niaz be check-e ejaze/status darand, na tamam-e relations — in bara performance-e mutation-ha mohem ast chon digar niazi be JOIN-e sangin nist.

**Tabe va export haye asli:**
`missionDetailInclude` — Prisma include object, export baraye reuse. `findMissionById(db, id)` — mission-e kamel ya `null`. `findMissionForMutation(db, id)` — row-e sabok baraye authorize/validate. `createMissionRecord(db, data)` — insert khaam. `updateMissionRecord(db, id, data)` — update khaam ba `Prisma.FieldMissionUncheckedUpdateInput`.

**Kojaha estefade mishe va che asari dare:**
`missions.ts`, `status.ts`, `participants.ts`, `comments.ts` hameh in tabe-ha ra be jaye mostaghim seda zadan-e `prisma.fieldMission.*` estefade mikonand — in yani agar shape-e "mission-e kamel" avaz shavad (masalan field-e jadid dar include), faghat inja taghir mikonad va hameh-ye consumer-ha automatic be-ruz mishavand.

**Vabastegi ha:**
`DbClient` type az `lib/services/recruitment/repository` (shared abstraction baraye `prisma` ya `Prisma.TransactionClient`) — in ejaze midahad tabe-ha ham dakhel-e transaction va ham biroon az an seda zade shavand.

---

## `lib/services/operations/missions/status.ts`

**Kar chie:**
In file mas'ool-e transition-e status-e mission ast, ba side-effect-haye jaanebi-ye monaseb baraye har hallat. `transitionMissionStatus` ba'd az `assertMissionAccess` va validate-e schema, dakhel-e ye `prisma.$transaction` mission-e mojud ra migirad (`findMissionForMutation`), `assertMissionTransition(from, to)` seda mizanad (throw agar invalid), va ba'd ye `patch` object misazad: agar `to === "IN_PROGRESS"` va hanooz `departedAt` set nashode, zaman-e fe'li set mishavad (yani "khorooj-e vaghei" hamzaman ba tafir-e status sabt mishavad agar dasti vared nashode bashad). Agar `to === "COMPLETED"`, hamintor `returnedAt` (agar khali) va `completedAt` set mishavand. Agar `to === "CANCELLED"`, `completedAt` ra `null` mikonad (ehtiyat baraye hallati ke ghablan completedAt set shode bood va bad be eshtebah cancel shode — inja pak mishavad ta gozaresh-haye "completed this month" ghalat nashavand). Ba'd az patch, hamishe ye `MissionEvent` STATUS_CHANGED sabt mishavad, va agar be COMPLETED ya CANCELLED beravad, ye event-e dovom-e ekhtesasi (COMPLETED/CANCELLED) ham ezafe mishavad — yani do event baraye yek transition-e terminal, ke UI timeline ra ghani-tar mikonad. Notification (`notifyMissionStatusChanged`) *biroon az* transaction seda zade mishavad, ba'd az commit-e movafagh — in ejaze midahad agar notification fail shavad, khod-e transition-e DB rollback nashavad.

**Tabe va export haye asli:**
`transitionMissionStatus(actor, missionId, raw)` — success → mission-e be-ruz-shode; fail → throw VALIDATION (invalid transition ya status unchanged)/NOT_FOUND/FORBIDDEN. Re-export `assertMissionTransition`, `isMissionTerminal` az `../transitions` baraye rahati-e import dar consumer-haye ke faghat in file ra mishenasand.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/missions.ts` (`transitionMissionStatusAction`) va `app/api/admin/missions/[id]/status/route.ts` (POST) mostaghim seda mizanand. `mission-panels.tsx` dokme-haye "next status" ra ba in action vasl mikonad. Agar hallat-e IN_PROGRESS→departedAt-auto-set hazf shavad, gozaresh-haye modat-e ma'muriyat (departed to returned) ghalat mishavand chon field khali mimanad.

**Vabastegi ha:**
`missionStatusSchema` az validations. `assertMissionAccess` az `../permissions`. `assertMissionTransition` az `../transitions`. `appendMissionEvent` az `./events`. `findMissionById`/`findMissionForMutation`/`updateMissionRecord` az `./repository`. `notifyMissionStatusChanged` az `../notify`.

---

## `lib/services/operations/missions/participants.ts`

**Kar chie:**
In file `addMissionParticipant` va `removeMissionParticipant` ra pياده mikonad, ba se laye-ye validation-e mota'aleghe be ham. Aval `assertMissionAccess`. Dar `addMissionParticipant`, dakhel-e transaction check mishavad mission terminal nabashad (`isMissionTerminal`), ba'd user-e hadaf az DB khande mishavad ba select-e mahdood (id, isActive, role) — agar nabud ya `isActive` false bashad NOT_FOUND. Sepas ye check-e sarih-e role-based ast: role-haye `EXTERNAL_USER`, `COLLABORATING_ENGINEER`, va `ACCOUNTANT` mojaz be participant shodan dar mission nistand (VALIDATION) — chon mission-ha kar-e edari-ye dakheli hastand, na baraye external/collaborator/accountant. Ba'd check-e uniqueness (`missionId_userId`) — agar mojud CONFLICT. Dar akhar, `MissionParticipantRole` default `COMPANION` ast agar sarih moshakhas nashode. `removeMissionParticipant` sadegi-tar ast: check terminal, peida kardan-e participant-e mojud (NOT_FOUND agar nabashad), delete, va sabt-e event PARTICIPANT_REMOVED ba meta shaamel-e role-e ghabli (baraye audit — ta ba'dan bedanand ki che naghshi dasht).

**Tabe va export haye asli:**
`addMissionParticipant(actor, missionId, raw)` — success → mission-e be-ruz-shode (ba participant jadid); fail → VALIDATION/NOT_FOUND/CONFLICT/FORBIDDEN. `removeMissionParticipant(actor, missionId, userId)` — mosha, plus NOT_FOUND agar participant nabashad.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/missions.ts` (`addMissionParticipantAction`, `removeMissionParticipantAction`) va `app/api/admin/missions/[id]/participants/route.ts` (POST/DELETE/GET). `mission-panels.tsx` UI-e add/remove-e participant ra render mikonad ba dropdown-e `staffUsers`. Agar list-e role-haye mamnoo (EXTERNAL_USER, …) taghir konad bedune sync-e UI, form momken ast option-haye ghalat neshan dahad ke sepas dar service rad mishavand — behtar in filter dar query-e `staffUsers` (dar page) ham a'mal shavad.

**Vabastegi ha:**
`missionParticipantSchema` az validations. `assertMissionAccess` az `../permissions`. `appendMissionEvent` az `./events`. `findMissionById`/`findMissionForMutation` az `./repository`. `isMissionTerminal` az `../transitions`.

---

## `lib/services/operations/missions/comments.ts`

**Kar chie:**
In file `addMissionComment` va `updateMissionComment` ra midahad. `addMissionComment` dakhel-e transaction: check-e mojudiyat va terminal-nabudan, create-e `MissionComment` ba `authorId: actor.id`, ba'd sabt-e event COMMENT_ADDED. Ba'd az commit-e movafagh (khareje transaction), `notifyMissionCommentAdded` seda zade mishavad. `updateMissionComment` jaleb-tar ast: ba'd az peida kardan-e comment (`findFirst` ba `{ id: commentId, missionId }` — ta'min mikonad commentId motealegh be haman mission bashad, na yeki digar), yek authorization-check-e ekhtesasi anjam mishavad: faghat khod-e author (`comment.authorId === actor.id`) ya role-haye SUPER_ADMIN/OPERATIONS_MANAGER ejaze-ye virayesh darand — yani ye COMPANION-e sadeh nemitavanad comment-e ye nafar-e digar ra virayesh konad, faghat mal-e khodesh ya agar admin/manager bashad.

**Tabe va export haye asli:**
`addMissionComment(actor, missionId, raw)` — success → mission-e be-ruz; fail → NOT_FOUND/VALIDATION/FORBIDDEN. `updateMissionComment(actor, missionId, commentId, raw)` — mosha, plus FORBIDDEN agar author-e digari bashad va actor admin/manager nabashad.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/missions.ts` (`addMissionCommentAction`, `updateMissionCommentAction`) va `app/api/admin/missions/[id]/comments/route.ts` + `[commentId]/route.ts`. `mission-panels.tsx` UI-e list/edit/add-e comment-ha ra render mikonad (state-e `editingId` baraye inline-edit). Agar authorization-check bardashte shavad, har user-e mission-access-dar mitavanad comment-e digaran ra virayesh konad — regression-e amniyati.

**Vabastegi ha:**
`missionCommentSchema` az validations. `assertMissionAccess` az `../permissions`. `appendMissionEvent` az `./events`. `findMissionById`/`findMissionForMutation` az `./repository`. `isMissionTerminal` az `../transitions`. `notifyMissionCommentAdded` az `../notify`.

---

## `lib/services/operations/missions/events.ts`

**Kar chie:**
In file responsible-e append-only-e `MissionEvent` ast va hamzaman an ra be audit-trail-e sarasari-e system vasl mikonad. `writeMissionEvent` (dakheli, faghat rooye `Prisma.TransactionClient`) ye `missionEvent.create` anjam midahad va bala-fasele ye `appendAuditEvent` (module OPERATIONS, entityType FieldMission) seda mizanad ba `metadata: { domainEventId: event.id }` — in link-e do-tarafe beyn-e "domain event-e mahalli" va "audit event-e sarasari" ejaze midahad ke tim-e audit betavanad az yek jadval-e vaahed hameh module-ha ra gozaresh dahad, dar hali ke har module ham event-haye khas-e khodesh ra dar jadval-e mahali darad. `appendMissionEvent` yek wrapper-e hooshmand ast: agar `db === prisma` (yani caller dakhel-e transaction nabude), khodesh ye transaction-e jadid misazad ta atomicity hefz shavad; agar `db` az ghabl ye `TransactionClient` bashad (caller dar hal-e transaction ast), mostaghim az an estefade mikonad — in ejaze midahad hamin tabe ham az dakhel-e transaction-haye digar (create/update mission) va ham mostaghil seda zade shavad bedune duplicate-e transaction.

**Tabe va export haye asli:**
`appendMissionEvent(db, input)` — `input: { missionId, actorId, type, meta? }`; bar migardanad `MissionEvent`. `listMissionEvents(db, missionId)` — array-e event-ha ba `actor` include-shode, sorted by createdAt/id asc.

**Kojaha estefade mishe va che asari dare:**
Hameh file-haye `missions/*.ts` (missions, status, participants, comments) in ra seda mizanand ba'd az har mutation. `listMissionEvents` masraf-e mostaghim kamtari darad chon `missionDetailInclude` ham events ra mikeshad, vali baraye query-haye jodagane (agar niaz bashad) mojud ast. Agar `appendAuditEvent` fail konad va an ra catch nakonad, khod-e `writeMissionEvent` (va pas dakhel-e transaction-e bozorg-tar) fail mishavad — yani agar audit-log-e sarasari down bashad, mutation-e mission ham rollback mishavad; in ye tasmim-e amdi-e "consistency over availability" ast.

**Vabastegi ha:**
`appendAuditEvent` az `lib/services/audit/events` — jadval-e audit-e sarasari-e system. `DbClient` az recruitment repository. `prisma` baraye tashkhis-e "transaction-e jadid lazem ast ya na".
