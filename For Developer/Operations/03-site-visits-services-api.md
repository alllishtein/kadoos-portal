# Operations — site-visits services va API (ghesmat 3)

In file sub-group B ra shoru' mikonad: hasht service-e site-visits (`visits`, `queries`, `repository`, `status`, `participants`, `reports`, `files`, `events`), server actions-e `lib/actions/site-visits.ts`, va hasht API route-e `admin/site-visits/**`. Bar khalaf-e missions ke be Company vasl ast, SiteVisit be Project vasl ast va scope-e dastresi-ash az tarigh-e `ProjectAssignment` control mishavad — in tafavot-e mafhoomi dar aksar-e file-haye zir takrar mishavad. Label-ha kamelan Finglish-an.

## `lib/services/operations/site-visits/visits.ts`

**Kar chie:**
In file CRUD-e asli-e site-visit ra midahad, mosha-e `missions/missions.ts` vali ba yek laye-ye ezafi-e scoping-e project. `createSiteVisit` ba'd az `assertSiteVisitAccess` va parse-e schema, check mikonad status-e avvaliyeh faghat SCHEDULED ya IN_PROGRESS mitavanad bashad (na REPORTED/CLOSED — anha bayad az tarigh-e transition beravand). Sepas `assertInspectorCanAccessProject(actor, input.projectId)` seda zade mishavad — agar actor FIELD_INSPECTOR bashad va be in project assign nabashad, throw FORBIDDEN mishavad ghabl az inke aslan mission-e create shavad. Ba'd check mikonad khod-e project vojood dashte va `isActive` bashad — chon project ghayr-e-fa'al (bayagani-shode) nabayad site-visit-e jadid begirad. `updateSiteVisit` jaleb-tar az mo'adel-e mission ast chon `projectId` mitavanad taghir konad: agar `input.projectId` motefavet az `existing.projectId` bashad, dobare `assertInspectorCanAccessProject` baraye project-e *jadid* ham check mishavad va vojood/active-budan-e project-e jadid ham tayid mishavad — in az "mostaghim taghir dadan-e project be yeki ke inspector be an dastresi nadarad" jelogiri mikonad.

**Tabe va export haye asli:**
`createSiteVisit(actor, raw)` — success → site-visit-e kamel; fail → VALIDATION/FORBIDDEN/NOT_FOUND. `updateSiteVisit(actor, siteVisitId, raw)` — mosha, plus check-e dogane-ye project agar taghir konad. `getSiteVisit(actor, siteVisitId)` — read-only, `assertInspectorCanAccessProject` dar akhar ham check mishavad (ba'd az peida shodan-e row, chon bayad projectId-esh ra bedanim).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/site-visits.ts`, `app/api/admin/site-visits/route.ts` va `[id]/route.ts`, va page-haye `admin/site-visits/**`. Agar `assertInspectorCanAccessProject` az `updateSiteVisit`/`getSiteVisit` hazf shavad, FIELD_INSPECTOR mitavanad bazdid-haye khareji az scope-e khodesh ra bebinad/virayesh konad — ye data-leak-e vaghei.

**Vabastegi ha:**
`createSiteVisitSchema`/`updateSiteVisitSchema` az validations. `assertInspectorCanAccessProject`, `assertSiteVisitAccess` az `../permissions`. `appendSiteVisitEvent` az `./events`. `createSiteVisitRecord`/`findSiteVisitById`/`findSiteVisitForMutation`/`updateSiteVisitRecord` az `./repository`. `isSiteVisitTerminal` az `../transitions`.

---

## `lib/services/operations/site-visits/queries.ts`

**Kar chie:**
In file list/filter-e site-visit-ha ra midahad, ba yek laye-ye scoping-e amniyati ke dar `missions/queries.ts` vojood nadarad: `buildSiteVisitWhere(filters, scopeProjectIds)` parametr-e dovom-e `scopeProjectIds` (`string[] | null`) migirad — agar `null` bashad (actor bypass-e project-assignment dare, masalan OPERATIONS_MANAGER), hich mahdodiyati ezafe nemishavad; agar array bashad (FIELD_INSPECTOR), `where.projectId = { in: scopeProjectIds }` ezafe mishavad. `listSiteVisits` aval `canBypassProjectAssignment(actor.role)` check mikonad; agar false, `listAssignedProjectIds` seda zade mishavad va agar khali bashad (hich pooroje-i assign nashode), zoud `{ items: [], total: 0 }` bar migardanad bedune query-e ezafi rooye DB. Yek edge-case-e digar handle shode: agar user filter-e `projectId`-e khas dade bashad vali in projectId dar `scopeProjectIds`-e khodesh nabashad, dobare khali bar migardad (na error) — chon az did-e UI in yani "hich chizi ba in filter nist", na "forbidden".

**Tabe va export haye asli:**
`buildSiteVisitWhere(filters, scopeProjectIds)` — Prisma where. `listSiteVisits(actor, rawFilters)` — `{ items, total, skip, take }`.

**Kojaha estefade mishe va che asari dare:**
`admin/site-visits/page.tsx` (SSR) va `app/api/admin/site-visits/route.ts` (GET). `site-visit-filters.tsx` UI-e in filter-ha ra render mikonad. Agar `canBypassProjectAssignment` ghalat return konad (masalan role-e jadid ke bayad bypass konad vali nemikonad), inspector-e jadid hich chizi nemibinad hata age dastresi dashte bashad.

**Vabastegi ha:**
`siteVisitFilterSchema`/`SiteVisitFilters` az validations. `assertSiteVisitAccess`, `canBypassProjectAssignment`, `listAssignedProjectIds` az `../permissions`. `parseDayBound` az `lib/utils/parse-day-bound`.

---

## `lib/services/operations/site-visits/repository.ts`

**Kar chie:**
In file layer-e khaam-e DB baraye SiteVisit ast, mosha-e `missions/repository.ts`. `siteVisitDetailInclude` include-object-e kamel ast: project (ba `companyId` ham, chon site-visit-e ye project momken ast be gozaresh-haye mali-e Company vasl shavad), createdBy, participants, `report` (ba `createdBy` va `attachments` sorted by createdAt), va `events`. `findSiteVisitForMutation` select-e sabok darad ke sarih-an `report: { select: { id: true } }` ra ham migirad — chon service-haye digar (masalan `status.ts` baraye check-e "REPORTED niaz be report darad") bayad bedanand report vojood darad ya na, bedune inke tamam-e attachments/notes ra bekeshand.

**Tabe va export haye asli:**
`siteVisitDetailInclude` — export baraye reuse. `findSiteVisitById(db, id)` — kamel ya null. `findSiteVisitForMutation(db, id)` — sabok, shaamel `report.id`. `createSiteVisitRecord(db, data)`. `updateSiteVisitRecord(db, id, data)`.

**Kojaha estefade mishe va che asari dare:**
`visits.ts`, `status.ts`, `participants.ts`, `reports.ts`, `files.ts` hameh in tabe-ha ra estefade mikonand be jaye mostaghim `prisma.siteVisit.*`. Agar `report: { select: { id: true } }` az `findSiteVisitForMutation` hazf shavad, `status.ts` (check-e REPORTED) va `files.ts` (check-e "report vojood darad ghabl az upload") crash mikonand chon `.report` undefined mishavad.

**Vabastegi ha:**
`DbClient` az recruitment repository.

---

## `lib/services/operations/site-visits/status.ts`

**Kar chie:**
In file `transitionSiteVisitStatus` ra midahad, mosha-e `missions/status.ts` vali ba do ghaede-ye ekhtesasi. Aval, `assertInspectorCanAccessProject` ghabl az transition check mishavad (scoping). Dovom, moqayese-ye khas: agar `to === "REPORTED"` va `!existing.report` (hanooz gozareshi sabt nashode), `OperationsServiceError("Report required before REPORTED status", "VALIDATION")` throw mishavad — in ghaede-ye business ta'min mikonad ke bazdid-i nemitavanad "gozaresh-shode" e'lam shavad bedune inke vaghean gozareshi vojood dashte bashad. `visitedAt` be soorat khodkar set mishavad agar `to` IN_PROGRESS ya REPORTED bashad va hanooz set nashode — mosha-e `departedAt` dar mission-ha, yani zaman-e vaghei-ye bazdid agar dasti vared nashode az ruye status-transition estekhraj mishavad. Do event-e ekhtesasi (CLOSED, CANCELLED) ba'd az STATUS_CHANGED ezafe mishavand agar be an hallat-ha beravad.

**Tabe va export haye asli:**
`transitionSiteVisitStatus(actor, siteVisitId, raw)` — success → site-visit-e be-ruz; fail → VALIDATION (transition-e nadorost ya report ghayeb)/NOT_FOUND/FORBIDDEN. Re-export `assertSiteVisitTransition`, `isSiteVisitTerminal`.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/site-visits.ts` (`transitionSiteVisitStatusAction`), `app/api/admin/site-visits/[id]/status/route.ts`, va `site-visit-panels.tsx` (dokme-haye next-status). Agar check-e "report required" bardashte shavad, site-visit-ha mitavanand bedun-e gozaresh CLOSED shavand — data-ye gozaresh-e maidani natakmil mimanad.

**Vabastegi ha:**
`siteVisitStatusSchema` az validations. `assertInspectorCanAccessProject`, `assertSiteVisitAccess` az `../permissions`. `assertSiteVisitTransition` az `../transitions`. `appendSiteVisitEvent` az `./events`. `findSiteVisitById`/`findSiteVisitForMutation`/`updateSiteVisitRecord` az `./repository`. `notifySiteVisitStatusChanged` az `../notify`.

---

## `lib/services/operations/site-visits/participants.ts`

**Kar chie:**
In file `addSiteVisitParticipant`/`removeSiteVisitParticipant` ra midahad, ba yek helper-e khosoosi-e mohem: `assertEligibleParticipant(db, projectId, userId)`. In helper mantegh-e "ki mitavanad participant-e site-visit shavad"-ra jodagane az missions ta'rif mikonad: agar target user SUPER_ADMIN ya OPERATIONS_MANAGER bashad, hamishe mojaz ast (bypass); agar role-e digari joz FIELD_INSPECTOR bashad, VALIDATION ("Participant role not allowed"); agar FIELD_INSPECTOR bashad, bayad `ProjectAssignment`-e monaseb (`projectId_userId`) dashte bashad — dar gheyr in soorat VALIDATION ("Participant not assigned to project"). In se-halate ba mission-participants-e mota'faveh ast (an ja list-e role-haye mamnoo sarih-tar bod: EXTERNAL_USER/COLLABORATING_ENGINEER/ACCOUNTANT); inja bar aks, faghat FIELD_INSPECTOR-e assign-shode ya admin/manager mojaz-and — in ma'ni darad chon site-visit yek amaliyat-e maidani-e takhassosi-tar ast. Notification (`notifySiteVisitAssigned`) khareje transaction va faghat baraye add (na remove) seda zade mishavad.

**Tabe va export haye asli:**
`addSiteVisitParticipant(actor, siteVisitId, raw)` — success → visit-e be-ruz; fail → VALIDATION/NOT_FOUND/CONFLICT/FORBIDDEN. `removeSiteVisitParticipant(actor, siteVisitId, userId)` — mosha.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/site-visits.ts`, `app/api/admin/site-visits/[id]/participants/route.ts`, `site-visit-panels.tsx`. Agar `assertEligibleParticipant` check-e ProjectAssignment ra bardarad, FIELD_INSPECTOR-e assign-nashode mitavanad be site-visit-e digari ezafe shavad — masaleh-ye scoping ke dar tamam-e module rعایat shode.

**Vabastegi ha:**
`siteVisitParticipantSchema` az validations. `assertInspectorCanAccessProject`, `assertSiteVisitAccess` az `../permissions`. `appendSiteVisitEvent` az `./events`. `findSiteVisitById`/`findSiteVisitForMutation` az `./repository`. `isSiteVisitTerminal` az `../transitions`. `notifySiteVisitAssigned` az `../notify`.

---

## `lib/services/operations/site-visits/reports.ts`

**Kar chie:**
In file `upsertSiteVisitReport` ra midahad — ye tabe-ye vaahed ke ham create va ham update-e `SiteVisitReport`-e yek-be-yek ra handle mikonad (chon relation `@unique` ast, har site-visit faghat yek report darad). Dakhel-e transaction, aval `visit.report` (az `findSiteVisitForMutation`) check mishavad: agar mojud bashad, `update` anjam mishavad va event REPORT_UPDATED sabt mishavad; agar nabashad, `create` anjam mishavad ba `createdById: actor.id` va event REPORT_ADDED. Natije-ye har do masir shape-e yeksan `{ visit, reportCreated }` darad ta caller (biroon az transaction) bedanad ayad notification-e "gozaresh sabt shod" (`notifySiteVisitReported`) faghat baraye halat-e *create*-e jadid ejra shavad, na har bar-e update — in az spam-e notification baraye har edit-e joz'i-e gozaresh jelogiri mikonad.

**Tabe va export haye asli:**
`upsertSiteVisitReport(actor, siteVisitId, raw)` — success → visit-e be-ruz (ba report jadid/be-ruz); fail → VALIDATION/NOT_FOUND/FORBIDDEN.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/site-visits.ts` (`upsertSiteVisitReportAction`), `app/api/admin/site-visits/[id]/report/route.ts` (PUT), `site-visit-panels.tsx`. `notifySiteVisitReported` faghat manager-ha ra khabar mikonad, na participant-haye ma'muli — chon manager-ha bayad az gozaresh-haye jadid motale' shavand baraye barresi.

**Vabastegi ha:**
`siteVisitReportSchema` az validations. `assertInspectorCanAccessProject`, `assertSiteVisitAccess` az `../permissions`. `appendSiteVisitEvent` az `./events`. `findSiteVisitById`/`findSiteVisitForMutation` az `./repository`. `isSiteVisitTerminal` az `../transitions`. `notifySiteVisitReported` az `../notify`.

---

## `lib/services/operations/site-visits/files.ts`

**Kar chie:**
In file sangin-tarin service-e sub-group ast chon ba storage-e khareji (file system/S3-mesl) kar mikonad. `uploadSiteVisitFile` yek zanjire-ye check-e sakht darad: dastresi, mojudiyat-e visit, terminal-nabudan, va sarih-an `!visit.report` → VALIDATION ("Create a report before uploading files") — yani file faghat mitavanad zamime-ye ye report-e mojud bashad, na khod-e visit. Ba'd size (`SITE_VISIT_FILE_MAX_BYTES` = 10MB), extension (`SITE_VISIT_ALLOWED_EXTENSIONS`), va MIME check mishavand — MIME-check dogane ast: `effectiveMime` (ya provided ya inferred az extension) bayad dar `SITE_VISIT_ALLOWED_MIMES` bashad, VA agar `providedMime` sarih vojood dashte bashad ham bayad khodesh dar list-e mojaz bashad — in az halat-i jelogiri mikonad ke browser MIME-e ghalat/khatarnak befrestad hata age extension dorost bashad. Nam-e file ba `randomBytes(8)` (token) + `sha256`-checksum (12 char) misazad ta collision-proof va predictable-nabashad, ba'd `storage.save(...)` seda mishavad *ghabl* az transaction-e DB. Agar transaction-e DB (create-e attachment record) fail shavad, catch-block sarih `storage.delete(stored.relativePath)` seda mizanad — in pattern-e "compensating action" ta orphan-file rooye disk namanad agar DB-write fail shavad (in do amaliyat atomic-e vaghei nistand chon storage khareje transaction-e Prisma ast). `removeSiteVisitFile` aks-e in ast: aval DB-delete dakhel-e transaction, ba'd `storage.delete(...).catch(() => undefined)` — inja agar delete-e file fiziki fail shavad, error khamoosh mishavad chon DB-record ghablan pak shode va nemikhahim khataye storage kar-e karbar ra mokhtal konad.

**Tabe va export haye asli:**
`uploadSiteVisitFile(actor, siteVisitId, { fileName, mimeType, buffer })` — success → visit-e be-ruz; fail → VALIDATION (size/type/report-missing)/NOT_FOUND/FORBIDDEN. `removeSiteVisitFile(actor, siteVisitId, fileId)` — mosha. `getSiteVisitFileForDownload(actor, fileId)` — `{ relativePath, absolutePath, fileName, mimeType, siteVisitId }` baraye response-e download; check mikonad file rooye storage vaghean vojood darad (`storage.exists`).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/site-visits.ts` (`uploadSiteVisitFileAction`, `deleteSiteVisitFileAction`), `app/api/admin/site-visits/[id]/report/files/route.ts` (POST/GET), `[attachmentId]/route.ts` (DELETE), `files/[fileId]/route.ts` (GET download). `getSiteVisitFileForDownload` sarih `assertInspectorCanAccessProject` seda mizanad ghabl az dadan-e path-e file — bedune in, ye inspector mitavanad file-e site-visit-e digari ra faghat ba dashtan-e `fileId` download konad.

**Vabastegi ha:**
`getStorageProvider` az `lib/providers/storage`. `SITE_VISIT_ALLOWED_EXTENSIONS`/`MIMES`/`MAX_BYTES` az validations. `assertInspectorCanAccessProject`, `assertSiteVisitAccess` az `../permissions`. `appendSiteVisitEvent` az `./events`. `findSiteVisitById`/`findSiteVisitForMutation` az `./repository`. `isSiteVisitTerminal` az `../transitions`. Node built-in `createHash`/`randomBytes`/`path`.

---

## `lib/services/operations/site-visits/events.ts`

**Kar chie:**
In file dar sakhtar aynan mosha-e `missions/events.ts` ast, faghat baraye `SiteVisitEvent` be jaye `MissionEvent`. `writeSiteVisitEvent` create-e event ra ba `appendAuditEvent` (entityType "SiteVisit") link mikonad, va `appendSiteVisitEvent` hamun logic-e "agar caller dar transaction nabashad khodesh besazad" ra darad. Wojood-e do file-e mojza baraye missions va site-visits (be jaye yek generic) amdi ast: type-e `MissionEventType`/`SiteVisitEventType` motefavet hastand va enum-haye Prisma jodagane, pas abstraction-e generic-tar niaz be type-gymnastics-e ezafi dasht ke arzesh-esh nabud baraye in andaze-ye code.

**Tabe va export haye asli:**
`appendSiteVisitEvent(db, input)` — `input: { siteVisitId, actorId, type, meta? }`. `listSiteVisitEvents(db, siteVisitId)` — array-e event-ha ba actor include.

**Kojaha estefade mishe va che asari dare:**
Tamam file-haye `site-visits/*.ts` in ra seda mizanand ba'd az har mutation. Timeline-e UI (`site-visit-panels.tsx`) az `siteVisitDetailInclude.events` estefade mikonad, na mostaghim az `listSiteVisitEvents`.

**Vabastegi ha:**
`appendAuditEvent` az `lib/services/audit/events`. `DbClient` az recruitment repository. `prisma`.

---

## `lib/actions/site-visits.ts`

**Kar chie:**
In file mo'adel-e `lib/actions/missions.ts` ast baraye site-visits: hamun pattern-e `actor()`, `mapError`, `revalidateSiteVisits(id?)`, va action-haye jodagane baraye har mutation. Tafavot-e asli `uploadSiteVisitFileAction` ast: chon file-upload niaz be `FormData` darad na JSON-e sadeh, in action `formData.get("file")` migirad, check mikonad `instanceof File` bashad (dar gheyr in soorat VALIDATION bedune seda zadan-e service), va `Buffer.from(await file.arrayBuffer())` misazad ghabl az pass-dadan be service — chon service-e `uploadSiteVisitFile` Buffer mikhahad na File-e web-standard, pas in tabdil dar layer-e action anjam mishavad ta service az web-API-ha (File/FormData) mostaghel bemanad.

**Tabe va export haye asli:**
Type `SiteVisitActionResult`. `createSiteVisitAction(raw)` — redirect on success. `updateSiteVisitAction(id, raw)`, `transitionSiteVisitStatusAction(id, status)`, `addSiteVisitParticipantAction(id, raw)`, `removeSiteVisitParticipantAction(id, userId)`, `upsertSiteVisitReportAction(id, notes)`, `uploadSiteVisitFileAction(id, formData)`, `deleteSiteVisitFileAction(id, attachmentId)`.

**Kojaha estefade mishe va che asari dare:**
`site-visit-form.tsx`, `site-visit-panels.tsx` in hasht action ra seda mizanand. Agar `Buffer.from`-conversion hazf shavad ya ghalat bashad, `uploadSiteVisitFile` (ke Buffer mikhahad) type-error migirad.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az session. `revalidateDashboardCache` az dashboard cache. `OperationsServiceError` va service-haye site-visits.

---

## `app/api/admin/site-visits/route.ts`

**Kar chie:**
In file `GET` (list, query-string → `listSiteVisits`) va `POST` (create, status 201) ra midahad, aynan mosha-e `app/api/admin/missions/route.ts` az nazar-e sakhtar: `requireOperationsActor` dar avval, ba'd `Object.fromEntries(searchParams.entries())` baraye tabdil-e query-string be object-e filter, va `try/catch` ba `operationsErrorResponse`. Tafavot-e vaghei nesbat be mission-equivalent dar sath-e route hich nist — hameh-ye scoping-e ekhtesasi-e site-visit (project-assignment baraye FIELD_INSPECTOR) kollan dakhel-e `listSiteVisits`/`createSiteVisit` (service) penhan shode, na inja. In tashabuh-e amdi baraye consistency-e API-shape ast ta consumer-haye khareji na majbur beshand pattern-e mokhtalefi baraye do resource-e mosha yad begirand.

**Tabe va export haye asli:**
`GET(request)` — `{ items, total, skip, take }`. `POST(request)` — `{ siteVisit }` status 201.

**Kojaha estefade mishe va che asari dare:**
Consumer-haye khareji/API; SSR-e dakheli az `listSiteVisits` mostaghim estefade mikonad.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `listSiteVisits`, `createSiteVisit`.

---

## `app/api/admin/site-visits/[id]/route.ts`

**Kar chie:**
In file `GET` (jozeiyat-e kamel-e ye site-visit) va `PATCH` (update-e field-haye ghair-status, masalan discipline/summary/scheduledAt) ra midahad. `context.params` (Promise-e `{ id }`) `await` mishavad ghabl az peredakht be service — pattern-e sabet-e in noskhe-ye Next.js dar hameh route-haye dinamik. Mosha-e mission-equivalent-esh, in route hich `DELETE` nadarad — site-visit-ha hazf-e sakht (hard-delete) nemishavand, faghat az tarigh-e state-machine be status-e CANCELLED mireand, ta history-e maidani (ki, koja, che vaght bazdid ejra shode) hamishe ghabel-e ru'yat bemanad hata age digar relevance-e amali nadashte bashad.

**Tabe va export haye asli:**
`GET(_request, context)` — `{ siteVisit }`. `PATCH(request, context)` — `{ siteVisit }`.

**Kojaha estefade mishe va che asari dare:**
`admin/site-visits/[id]/page.tsx` mostaghim `getSiteVisit` seda mizanad; in route baraye API-consumer-haye digar ast.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `getSiteVisit`, `updateSiteVisit`.

---

## `app/api/admin/site-visits/[id]/status/route.ts`

**Kar chie:**
In file tanha `POST` darad baraye seda zadan-e `transitionSiteVisitStatus` ba body-e JSON `{ status }`. Hich validation-e ezafi inja anjam nemishavad — Zod-parse va check-e graph-e transition (SCHEDULED→IN_PROGRESS→REPORTED→CLOSED) hameh dakhel-e service ast, be hamrah check-e ekhtesasi-e "REPORTED niaz be report-e mojud darad". Hamun jodaee-ye concern-e "edit-e ma'muli-ye field-ha" (dar `[id]/route.ts`) az "state-machine-transition" (dar in file) ke dar missions ham dide shod, inja ham takrar shode — in do masir-e API mostaghel az ham hastand ta agar dar ayande niaz be permission ya audit-e mota'faveti baraye transition-e status (masalan faghat manager haq-e cancel dashte bashad) peida shavad, tafkik-e az ghabl mojud bashad.

**Tabe va export haye asli:**
`POST(request, context)` — `{ siteVisit }`; fail → VALIDATION agar transition invalid ya report ghayeb bashad.

**Kojaha estefade mishe va che asari dare:**
`site-visit-panels.tsx` az tarigh-e server action estefade mikonad, na mostaghim in route; in route baraye consumer-e khareji ast.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `transitionSiteVisitStatus`.

---

## `app/api/admin/site-visits/[id]/participants/route.ts`

**Kar chie:**
In file `GET`/`POST`/`DELETE` ra midahad, aynan mosha-e mission-participants-route: `GET` az `getSiteVisit(...).participants` estekhraj mikonad (bedune query-e jodagane, chon `siteVisitDetailInclude` hamishe participants ra hamrah mikeshad); `POST` body-e `{ userId }` ra be `addSiteVisitParticipant` mideh (ke khodesh `assertEligibleParticipant` ra check mikonad — faghat SUPER_ADMIN/OPERATIONS_MANAGER ya FIELD_INSPECTOR-e assign-shode be hamun project mojaz-and); `DELETE` `userId` ra az query-string (`searchParams.get("userId")`) migirad, na az body, chon HTTP DELETE-e ma'mool body-e JSON nadarad — agar `userId` nabashad, mostaghim (bedune seda zadan-e service) 400 VALIDATION bar migardanad.

**Tabe va export haye asli:**
`GET(_request, context)` — `{ participants }`. `POST(request, context)` — `{ siteVisit }` status 201. `DELETE(request, context)` — `{ siteVisit }` ya 400 agar `userId` nabashad.

**Kojaha estefade mishe va che asari dare:**
Consumer-e khareji/API.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `getSiteVisit`. `addSiteVisitParticipant`, `removeSiteVisitParticipant`.

---

## `app/api/admin/site-visits/[id]/report/route.ts`

**Kar chie:**
In file `GET` (khandan-e gozaresh-e fe'li, ya `null` agar hanooz sabt nashode — estekhraj az `siteVisit.report`) va `PUT` (upsert — na POST, chon amaliyat idempotent ast va create/update ra hamzaman handle mikonad) ra midahad. Estefade az verb-e `PUT` be jaye `POST`/`PATCH` sarih-an nashan midahad ke in endpoint semantic-e "set the report to this state" darad, na "append a new report" — client hamishe matn-e kamel-e notes-e jadid ra mifrestad, na ye diff-e joz'i. Body-e JSON (`{ notes }`) mostaghim be `upsertSiteVisitReport` pass mishavad; validation-e vaghei (`siteVisitReportSchema` — notes bayad hadaghal 1 va hadaksar 10000 karakter bashad) dakhel-e service anjam mishavad.

**Tabe va export haye asli:**
`GET(_request, context)` — `{ report }`. `PUT(request, context)` — `{ siteVisit }`.

**Kojaha estefade mishe va che asari dare:**
`site-visit-panels.tsx` az server action (`upsertSiteVisitReportAction`) estefade mikonad; in route baraye consumer-e API-e khareji ast.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `upsertSiteVisitReport`. `getSiteVisit`.

---

## `app/api/admin/site-visits/[id]/report/files/route.ts`

**Kar chie:**
In file `GET` (list-e file-haye zamime-shode az `siteVisit.report?.attachments`, ya array-e khali agar report nabashad) va `POST` (upload) ra midahad. `POST` az `request.formData()` estefade mikonad (na `.json()`) chon body-e in endpoint multipart-form-data ast; check `instanceof File` mostaghim dar route anjam mishavad (bedune seda zadan-e service) ghabl az tabdil be Buffer — agar file nabashad, 400 VALIDATION ("فایل الزامی است.") bar migardad bedune resahandan be layer-e service.

**Tabe va export haye asli:**
`GET(_request, context)` — `{ files }`. `POST(request, context)` — `{ siteVisit }` status 201; fail → 400 agar file nabashad, ya VALIDATION az service (size/type/report-missing).

**Kojaha estefade mishe va che asari dare:**
`site-visit-panels.tsx` az server action (`uploadSiteVisitFileAction`) estefade mikonad; in route mostaghim baraye consumer-e API/khareji ast, masalan agar UI-e digari (widget-e site) bekhahad mostaghim file befrestad.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `uploadSiteVisitFile`. `getSiteVisit`.

---

## `app/api/admin/site-visits/[id]/report/files/[attachmentId]/route.ts`

**Kar chie:**
In file tanha `DELETE` darad baraye hazf-e ye zamime-ye khas (attachment), ba do param dinamik (`id` baraye khod-e site-visit, `attachmentId` baraye file-e khas) ke hardo az `context.params` (Promise) `await` mishavand. Amaliyat-e vaghei — check-e mojudiyat/terminal-nabudan, peida kardan-e `SiteVisitAttachment` ba `findFirst({ id: fileId, reportId: visit.report.id })` (ta'min mikonad file-e hadaf motealegh be hamun gozaresh bashad, na file-e ye visit-e digar), hazf-e DB-record, sabt-e event FILE_REMOVED, va talash-e "best-effort" baraye hazf-e file-e fiziki az storage — hameh dakhel-e `removeSiteVisitFile` (service) anjam mishavad. In route hich mantegh-e khasi joz auth+wiring nadarad; jodagane budan-e in masir az `[id]/report/files/route.ts` (list/upload) faghat baraye in ast ke `attachmentId` dar URL-path lazem ast, na query.

**Tabe va export haye asli:**
`DELETE(_request, context)` — `{ siteVisit }`; fail → NOT_FOUND agar attachment/report/visit nabashad.

**Kojaha estefade mishe va che asari dare:**
`site-visit-panels.tsx` az server action (`deleteSiteVisitFileAction`) estefade mikonad.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `removeSiteVisitFile`.

---

## `app/api/admin/site-visits/files/[fileId]/route.ts`

**Kar chie:**
In file masir-e mostaghel baraye *download*-e file (jodagane az CRUD-e report-files) ast, chon path-e URL sadeh-tar (`files/[fileId]` na nested-e zir-e `[id]/report/files/[attachmentId]`) baraye link-haye mostaghim/download-button monaseb-tar ast. `getSiteVisitFileForDownload` az service seda zade mishavad ke khodesh scoping (`assertInspectorCanAccessProject`) ra check mikonad, va natije be `privateFileDownloadResponse` (helper-e sarasari-e storage) dade mishavad ta response-e HTTP-e monaseb (headers-e Content-Disposition, streaming, etc.) sakhte shavad — in route hich logic-e khas nadarad, faghat wiring.

**Tabe va export haye asli:**
`GET(_request, context)` — response-e file-download (binary stream), na JSON. Fail → `operationsErrorResponse` (JSON) agar NOT_FOUND/FORBIDDEN.

**Kojaha estefade mishe va che asari dare:**
Link-haye "دانلود" dar `site-visit-panels.tsx` mostaghim be in URL ashare mikonand (`href`, na `fetch`), chon browser bayad khodesh file-e binary ra download konad.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `privateFileDownloadResponse` az `lib/providers/storage/download`. `getSiteVisitFileForDownload` az files service.
