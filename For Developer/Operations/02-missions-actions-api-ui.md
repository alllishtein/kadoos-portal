# Operations — missions actions, API va UI (ghesmat 2)

In file adame-ye sub-group A hast: server actions-e mission (`lib/actions/missions.ts`), validation/constants/api-shared-e sarasari-e module, tamam-e API route-haye `admin/missions`, se page-e App Router, va shesh component-e UI (jadval, form, filter, panel-ha, counters-strip, pagination). Label-ha kamelan Finglish-an.

## `lib/actions/missions.ts`

**Kar chie:**
In file layer-e "use server" ast ke UI-e client-side (form-ha va panel-ha) ra be service-haye `lib/services/operations/missions/*` vasl mikonad, bedune inke component-ha mostaghim Prisma ya service ra bebinand. Har action se marhale darad: `actor()` (`requireAuth` + estekhraj-e id/role), seda zadan-e service-e monaseb, va `mapError` baraye tabdil-e har error be shape-e sabet-e `{ ok: false, code, message }` ba payam-e Farsi az jadval-e `FA`. `revalidateMissions(id?)` ba'd az har mutation-e movafagh seda zade mishavad ta ham list (`/admin/missions`) va ham (agar id bashad) safheh-ye detail revalidate shavand, va hamzaman `revalidateDashboardCache()` ham seda mishavad chon counters-e dashboard az hamin data misazand. `createMissionAction` khas ast: agar movafagh bashad `redirect` be safheh-ye detail-e mission-e jadid mizanad (na return-e sadeh) — in yani agar `redirect` throw-e Next.js ra bebinim, tabe hargez be khat-e badi nemiresad; error-handling faghat dar `try` ghabl az redirect ast.

**Tabe va export haye asli:**
Type `MissionActionResult` — union-e discriminated `{ ok: true; data? } | { ok: false; code; message }`. `createMissionAction(raw)` — success → redirect; fail → result-e ok:false. `updateMissionAction(id, raw)`, `transitionMissionStatusAction(id, status)`, `addMissionParticipantAction(id, raw)`, `removeMissionParticipantAction(id, userId)`, `addMissionCommentAction(id, body)`, `updateMissionCommentAction(id, commentId, body)` — hameh hamin pattern-e try/mapError ra donbal mikonand.

**Kojaha estefade mishe va che asari dare:**
`mission-form.tsx` (create/update), `mission-panels.tsx` (status/participants/comments) mostaghim in action-ha ra seda mizanand az client. Agar `mapError` digar `UnauthorizedError` ra tashkhis nadahad, user-e session-e monghazi-shode be jaye "لطفاً دوباره وارد شوید" ye payam-e generic-e 500 mibinad.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az `lib/auth/session`. `revalidateDashboardCache` az `lib/services/dashboard/cache`. `OperationsServiceError` va tamam-e service-haye missions az `lib/services/operations/**`.

---

## `lib/validations/operations.ts`

**Kar chie:**
In file tamam-e Zod schema-haye Operations (ham missions ham site-visits, chon do zir-module hamsaye-hastand va inputs-e mosha darand) ra dar yek ja jam mikonad. `createMissionSchema` az `nativeEnum(MissionAgency)` baraye agency, `companyId`/`companyLabel` optional/nullable, va se field-e tarikh (`scheduledAt`, `departedAt`, `returnedAt`) ba pattern-e `z.string().datetime().or(z.string().min(1))` — in ejaze midahad ham ISO-e kamel va ham string-e ghair-standard-e "hich-chi khali nist" ra red nakonad, chon UI gahi format-e local misazad ke `parseOptionalDate` dar service khodesh dorost mikonad. `updateMissionSchema` mostaghim `.partial()` az create ast — hameh field-ha optional mishavand baraye PATCH. `missionFilterSchema` filter-haye jadval ra tarif mikonad ba `z.coerce.number()` baraye `skip`/`take` (chon query-string hamishe string ast, coerce lazem ast) va max `take=100` baraye jelogiri az DoS-e ghair-amdi ba take-e bozorg. Hamin do-alegoo (create/update/filter) baraye site-visits takrar mishavad, ba tafavot-e `updateSiteVisitSchema` ke `projectId` ra az omit khaarej mikonad va bad dobare optional ezafe mikonad (chon projectId nabayad taghir konad dar update-e ma'muli, vali schema bayad flexible bemanad).

**Tabe va export haye asli:**
`createMissionSchema`, `updateMissionSchema`, `missionFilterSchema`, `missionParticipantSchema`, `missionCommentSchema`, `missionStatusSchema` — union-e mission-side. `createSiteVisitSchema`, `updateSiteVisitSchema`, `siteVisitFilterSchema`, `siteVisitParticipantSchema`, `siteVisitReportSchema`, `siteVisitStatusSchema` — site-visit-side. Sabet-ha: `SITE_VISIT_ALLOWED_EXTENSIONS`, `SITE_VISIT_ALLOWED_MIMES`, `SITE_VISIT_FILE_MAX_BYTES` (10MB) baraye upload-e file. Type-ha: `CreateMissionInput`, `UpdateMissionInput`, `MissionFilters`, `CreateSiteVisitInput`, `UpdateSiteVisitInput`, `SiteVisitFilters` (hameh `z.infer`).

**Kojaha estefade mishe va che asari dare:**
Tamam-e service-haye `missions/*.ts` va `site-visits/*.ts` in schema-ha ra baraye `safeParse` seda mizanand ghabl az har mutation. `site-visits/files.ts` `SITE_VISIT_ALLOWED_EXTENSIONS`/`MIMES`/`MAX_BYTES` ra baraye validate-e upload estefade mikonad. Agar `take` max ra bardari, client-e badkhah mitavanad ba `take=100000` DB ra zir feshar begozarad.

**Vabastegi ha:**
`zod`. Enum-haye `FieldMissionStatus`, `MissionAgency`, `MissionParticipantRole`, `SiteVisitStatus`, `VisitDiscipline` az `@prisma/client`.

---

## `lib/constants/operations.ts`

**Kar chie:**
In file tamam-e label-haye Farsi-e Operations ra ba Record-e type-safe (`Record<Enum, string>`) tarif mikonad ta UI va service-ha az string-e khaam-e enum (masalan "IN_PROGRESS") mostaghim estefade nakonand va hamishe label-e ensani ra az inja begirand. `FIELD_MISSION_STATUS_LABELS_FA` panj status ra be Farsi map mikonad, `SITE_VISIT_STATUS_LABELS_FA` panj-taye digar. `MISSION_PARTICIPANT_ROLE_LABELS_FA` do-taye (LEAD="سرپرست", COMPANION="همراه"). `MISSION_EVENT_LABELS_FA` va `SITE_VISIT_EVENT_LABELS_FA` label-e har `MissionEventType`/`SiteVisitEventType` ra midahand baraye render-e timeline dar `mission-panels.tsx`/`site-visit-panels.tsx` — agar enum-e jadid ezafe shavad be Prisma schema vali label ezafe nashavad, TypeScript error midahad chon Record kamel bayad hame key-ha ra dashte bashad. `MISSION_AGENCY_LABELS_FA` va `VISIT_DISCIPLINE_LABELS_FA` az `lib/constants/finance` import va re-export mishavand — in ye cross-module coupling-e amdi ast chon in do enum aslan dar Finance ham estefade mishavand (masalan gozaresh-haye mali-e ma'muriyat) va Operations nemikhahad duplicate-e definition dashte bashad.

**Tabe va export haye asli:**
`FIELD_MISSION_STATUS_LABELS_FA`, `SITE_VISIT_STATUS_LABELS_FA`, `MISSION_PARTICIPANT_ROLE_LABELS_FA`, `MISSION_EVENT_LABELS_FA`, `SITE_VISIT_EVENT_LABELS_FA` — tamam Record-e mahali. `MISSION_AGENCY_LABELS_FA`, `VISIT_DISCIPLINE_LABELS_FA` — re-export az finance.

**Kojaha estefade mishe va che asari dare:**
Hameh UI component-haye Operations (`mission-table`, `mission-form`, `mission-filters`, `mission-panels`, va mo'adel-hayeshan dar site-visits) in label-ha ra baraye render-e dropdown/badge/timeline estefade mikonand. `notify.ts` ham `FIELD_MISSION_STATUS_LABELS_FA`/`SITE_VISIT_STATUS_LABELS_FA` ra baraye vars-e payam-e notification estefade mikonad. Agar `lib/constants/finance` label-e MissionAgency ra hazf konad, in file build-error midahad chon import mostaghim ast.

**Vabastegi ha:**
Type-haye enum az `@prisma/client`. `MISSION_AGENCY_LABELS_FA`/`VISIT_DISCIPLINE_LABELS_FA` az `@/lib/constants/finance` (module-e digar).

---

## `lib/api/operations.ts`

**Kar chie:**
In file do helper-e sarasari-e API-route-haye Operations ra farham mikonad ta code-e takrari dar har route.ts hazf shavad. `requireOperationsActor()` be jaye estefade az `requireAuth` (ke `UnauthorizedError` throw mikonad), mostaghim `auth()` (raw session) va `loadActiveSessionUser` ra seda mizanad va yek discriminated union bar migardanad: `{ ok: true, actor }` ya `{ ok: false, response }` — in pattern-e "return, na throw" baraye API route-ha rahat-tar ast chon caller mitavanad mostaghim `if (!authResult.ok) return authResult.response;` benevisad bedune try/catch-e ejbari baraye authentication. Chera do-bar check (session + loadActiveSessionUser)? chon Edge JWT mitavanad stale bashad — agar user dar in fasele deactivate shode, `loadActiveSessionUser` `null` bar migardanad va UNAUTHORIZED midahad, hata agar JWT hanooz valid be nazar berasad. `operationsErrorResponse(error)` `OperationsServiceError` ra be status-code-e HTTP monaseb map mikonad: NOT_FOUND→404, FORBIDDEN/UNAUTHORIZED→403, CONFLICT→409, VALIDATION (default)→400; error-haye nashenakhte ra log karde va 500 bar migardanad.

**Tabe va export haye asli:**
`requireOperationsActor()` — Promise-e union `{ ok: true, actor: Actor } | { ok: false, response: NextResponse }`. `operationsErrorResponse(error)` — `NextResponse` ba status va body-e `{ error: code, message }`.

**Kojaha estefade mishe va che asari dare:**
Har yek az davazdah API route-e zir `app/api/admin/missions/**` va `app/api/admin/site-visits/**` (va calendar/reports) in do tabe ra dar avval va dar catch-block estefade mikonand — pattern-e sabet-e "authResult → try/catch → operationsErrorResponse". Agar `operationsErrorResponse` FORBIDDEN ra be 403 na 401 map konad (ke inja hamintor ast), client-side bayad in tafavot ra dar UI handle konad.

**Vabastegi ha:**
`auth` az `@/auth`. `loadActiveSessionUser` az `lib/auth/active-user`. `Actor` type az `lib/services/crm/visibility`. `OperationsServiceError` az `lib/services/operations/errors`.

---

## `app/api/admin/missions/route.ts`

**Kar chie:**
In file do endpoint-e sarasari-e mission darad: `GET` baraye list (query-string ra be object tabdil karda va be `listMissions` mideh — jaee ke Zod khodesh coerce/validate mikonad) va `POST` baraye create (body-e JSON khaam be `createMission` dade mishavad). Har do az `requireOperationsActor` estefade mikonand va agar auth fail shavad zoud `authResult.response` bar migardanad. `POST` status `201` bar migardanad ta REST convention ra ra'ayat konad.

**Tabe va export haye asli:**
`GET(request)` — `{ items, total, skip, take }`. `POST(request)` — `{ mission }` ba status 201.

**Kojaha estefade mishe va che asari dare:**
Consumer-haye khareji (agar client-side fetch bashad be jaye Server Component) az in endpoint estefade mikonand; safheh-haye asli (`admin/missions/page.tsx`) mostaghim `listMissions` ra SSR seda mizanand va az in route obur nemikonand.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `createMission` az missions service. `listMissions` az queries service.

---

## `app/api/admin/missions/[id]/route.ts`

**Kar chie:**
In file `GET` (jozeiyat-e yek mission) va `PATCH` (update-e field-haye ghair-status) ra midahad. Har do `context.params` ra `await` mikonand (Next.js-e in noskhe params ra be soorat Promise midahad — bar khalaf-e noskhe-haye ghadimi-tar). Hich `DELETE` vojud nadarad — yani mission-ha hich vaght hard-delete nemishavand, faghat status-e CANCELLED migirand; in ye tasmim-e amdi-e "audit-friendly" ast.

**Tabe va export haye asli:**
`GET(_request, context)` — `{ mission }`, NOT_FOUND agar nabashad. `PATCH(request, context)` — `{ mission }`.

**Kojaha estefade mishe va che asari dare:**
`admin/missions/[id]/page.tsx` beh soorat SSR mostaghim `getMission` ra seda mizanad, na in route ro; in route baraye client-side/khareji consumer-ha ast.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `getMission`, `updateMission` az missions service.

---

## `app/api/admin/missions/[id]/status/route.ts`

**Kar chie:**
In file tanha ye `POST` darad ke body-e JSON (`{ status }`) ra mostaghim be `transitionMissionStatus` mideh — hich validation-e ezafi inja nist chon service khodesh Zod-parse va graph-check-e transition ra anjam midahad. Jodagane budan-e in route az `[id]/route.ts` amdi ast: PATCH baraye "edit-e ma'muli"-e field-ha, va in route baraye "state-machine-transition" — in do concern-e mokhtalef hastand va API-consumer/UI mitavanad permission ya UI-e mota'faveti barayeshan dashte bashad agar dar ayande lazem shavad.

**Tabe va export haye asli:**
`POST(request, context)` — `{ mission }` ba status-e jadid; fail → VALIDATION (invalid transition) az `operationsErrorResponse`.

**Kojaha estefade mishe va che asari dare:**
`mission-panels.tsx` (`transitionMissionStatusAction` → in nist mostaghim, action mostaghim service ra seda mizanad) — dar vaghe in route baraye consumer-haye khareji/API ast, chon UI-e dakheli az server action-e `lib/actions/missions.ts` obur mikonad na in route.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `transitionMissionStatus` az `missions/status.ts`.

---

## `app/api/admin/missions/[id]/participants/route.ts`

**Kar chie:**
In file se ravesh darad: `GET` (list-e participants az tarigh-e `getMission` — chon mission-e kamel hamishe participants ra include mikonad, in route nafeh-taab-e digari nadarad joz estekhraj-e hamin field), `POST` (add, status 201), va `DELETE` — jaleb ke `DELETE` `userId` ra az query-string migirad (`searchParams.get("userId")`) na az body, chon HTTP DELETE-e a'am body-e JSON nadarad be soorat standard; agar `userId` nabashad, mostaghim (bedune seda zadan-e service) 400 VALIDATION bar migardanad.

**Tabe va export haye asli:**
`GET(_request, context)` — `{ participants }`. `POST(request, context)` — `{ mission }` status 201. `DELETE(request, context)` — `{ mission }` ya 400 agar `userId` query-param nabashad.

**Kojaha estefade mishe va che asari dare:**
Estefade-ye asli az tarigh-e client-side action nist (`mission-panels.tsx` az server action estefade mikonad), pas in route baraye consumer-haye khareji/mostaghim ast.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `getMission` az missions service. `addMissionParticipant`, `removeMissionParticipant` az participants service.

---

## `app/api/admin/missions/[id]/comments/route.ts`

**Kar chie:**
In file `GET` (list-e comments) va `POST` (add-e comment jadid, status 201) ra midahad. `GET` mostaghim `getMission` ra seda mizanad va faghat field-e `comments` az natije-ye an ra estekhraj mikonad — hich query-e jodagane-ye "faghat comments" dar service vojood nadarad, chon `missionDetailInclude` hamishe comments ra ba mission-e kamel hamrah mikeshad, pas in route sarfe-joee-ye code ast na performance (hanooz hameh mission fetch mishavad). `POST` body-e JSON-e khaam ra bedune parse-e ezafi mostaghim be `addMissionComment` mideh — validation-e vaghei (`missionCommentSchema.safeParse`) dakhel-e service anjam mishavad, na inja; route faghat wiring-e HTTP ast. Sadeh-tarin route-e in group ast chon comment-e mission edit-e mostaghim nadarad — edit-e ye comment-e mojud dar `[commentId]/route.ts` jodagane pياده shode, chon niaz be param-e dovom (`commentId`) darad ke dar in masir vojood nadarad.

**Tabe va export haye asli:**
`GET(_request, context)` — `{ comments }`. `POST(request, context)` — `{ mission }` status 201.

**Kojaha estefade mishe va che asari dare:**
Consumer-e khareji/API — UI-e dakheli az server action estefade mikonad.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `addMissionComment` az comments service. `getMission` az missions service.

---

## `app/api/admin/missions/[id]/comments/[commentId]/route.ts`

**Kar chie:**
In file tanha `PATCH` darad baraye virayesh-e ye comment-e mojud, ba do param dinamik (`id`, `commentId`) ke har do az `context.params` (Promise) `await` mishavand. Chera do param jodagane az `id` lazem ast: chon `MissionComment` khodesh yek `id`-e mostaghel darad (na faghat index dar array-e comments), pas URL bayad ham mission-e parent (baraye scoping-e authorization) va ham comment-e khas (baraye peida kardan-e radif-e dorost) ra moshakhas konad. Authorization-e vaghei — "faghat author-e khod-e comment ya role-e SUPER_ADMIN/OPERATIONS_MANAGER ejaze-ye virayesh darand" — kollan dakhel-e service (`updateMissionComment`) anjam mishavad, na inja; in route hich mantegh-e khasi nadarad, faghat body-e JSON ra migirad va se param (`id`, `commentId`, `body`) ra be service pass mikonad, ba'd natije ra be `{ mission }` ya khata (az `operationsErrorResponse`) tabdil mikonad.

**Tabe va export haye asli:**
`PATCH(request, context)` — `{ mission }`; fail → FORBIDDEN agar author-e digari va actor admin/manager nabashad, NOT_FOUND agar comment/mission nabashad.

**Kojaha estefade mishe va che asari dare:**
Consumer-e khareji/API.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `updateMissionComment` az comments service.

---

## `app/(app)/admin/missions/page.tsx`

**Kar chie:**
In file Server Component-e list-e mission-ha ast. Aval `requireAuth` va check `hasMissionAccess` (`redirect("/dashboard")` agar nadashte bashad — pattern-e sarasari-e Operations, na `notFound`, chon user-e bi-ejaze bayad be dashboard bargardad na 404 bebinad). `searchParams` (Promise dar in noskhe-ye Next.js) ra migirad va filter-haye khali/undefined ra hazf mikonad (`Object.entries(params).filter(...)`). Sepas se query-e movazi (`Promise.all`): `listMissions`, `getOperationsCounters`, va list-e company-haye active baraye dropdown-e filter — in se mostaghel az ham hastand pas movazi ejra shodanshan zaman-e safheh ra kam mikonad.

**Tabe va export haye asli:**
`metadata` — `{ title: "مأموریت‌ها" }`. `MissionsListPage({ searchParams })` — default export, Server Component async.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/missions`. `OperationsCountersStrip`, `MissionFilters`, `MissionTable`, `ListPagination` ra compose mikonad. Link be `/admin/missions/new` baraye create.

**Vabastegi ha:**
`requireAuth` az session, `prisma` mostaghim baraye company-list, `getOperationsCounters`, `listMissions`, `hasMissionAccess` az service-ha.

---

## `app/(app)/admin/missions/new/page.tsx`

**Kar chie:**
In file safheh-ye sadeh-ye create-e mission ast. Ba'd az `requireAuth` va check-e `hasMissionAccess` (redirect be dashboard agar nadashte bashad — hamun pattern-e sarasari-e Operations), yek query-e vaahed rooye `prisma.company.findMany` mizanad ba `where: { isActive: true }` va `orderBy: { sortOrder: "asc" }` ta faghat sherkat-haye fa'al va ba tartib-e dorost dar dropdown-e form neshan dade shavand — sherkat-haye archive-shode dar list-e create nabayad entekhab-pazir bashand. `MissionForm` ra ba `mode="create"` va `companies`-e fetch-shode render mikonad. In page hich state-e server-side-e digari (masalan pre-fill-e default) nadarad chon submit-e vaghei tavassot-e server action (`createMissionAction`, dar `lib/actions/missions.ts`) dar khod-e component-e client anjam mishavad — page faghat data-ye avvaliyeh (list-e sherkat-ha) ra farham mikonad va control ra be component-e client vagozar mikonad.

**Tabe va export haye asli:**
`metadata` — `{ title: "مأموریت جدید" }`. `NewMissionPage()` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/missions/new`, link-shode az safheh-ye list.

**Vabastegi ha:**
`MissionForm` component, `requireAuth`, `prisma`, `hasMissionAccess`.

---

## `app/(app)/admin/missions/[id]/page.tsx`

**Kar chie:**
In file safheh-ye detail-e mission ast, sangin-tarin az se page-e in sub-group. `getMission` ra dakhel-e `try/catch` seda mizanad ta agar `OperationsServiceError` ba code NOT_FOUND bashad, `notFound()`-e Next.js seda zade shavad (404-e vaghei, bar khalaf-e list-page ke redirect mikonad — chon inja ID-e ghalat vaghean "peida nashod" ast, na "ejaze nadari"); har error-e digar rethrow mishavad. Ba'd movazi (`Promise.all`) company-list va `staffUsers` (list-e user-haye active ba role-haye khas: SUPER_ADMIN, OPERATIONS_MANAGER, CRM_SUPPORT_AGENT, FIELD_INSPECTOR, DEPARTMENT_LEADER — hamun role-haye mojaz baraye participant-shodan) ra migirad. `isMissionTerminal(mission.status)` moshakhas mikonad form/panel-ha `readOnly` bashand ya na. Data-ye mission be shakl-e `initial` be `MissionForm` pass mishavad ba tabdil-e `Date` be ISO-string (`toISOString()`).

**Tabe va export haye asli:**
`generateMetadata({ params })` — title-e dynamic ba 8 harf-e avval-e id. `MissionDetailPage({ params })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/missions/[id]`. `MissionForm` (mode edit) va `MissionPanels` (status/participants/comments/timeline) ra compose mikonad.

**Vabastegi ha:**
`requireAuth`, `FIELD_MISSION_STATUS_LABELS_FA`/`MISSION_AGENCY_LABELS_FA`, `prisma`, `OperationsServiceError`, `getMission`, `isMissionTerminal`, `hasMissionAccess`.

---

## `components/operations/missions/mission-table.tsx`

**Kar chie:**
In file Server-renderable (bedun `"use client"`) jadval-e mission-ha ast. Agar `items` khali bashad, `Alert` ba tone info neshan midahad ("مأموریتی نیست"). Har radif link be safheh-ye detail dare (rooye agency-label), badge-e status, name-ya-mobile-e createdBy, va tarikh-e `scheduledAt` ba `Intl.DateTimeFormat("fa-IR")` (format-e Farsi-e vaghei, na Latin) format mishavad. `data-latin-nums="true"` rooye cell-haye a'dad (tarikh) set mishavad — in attribute-e sarasari-e site ast baraye majbur kardan-e font/CSS be namayesh-e a'dad ba raqam-e Latin be jaye Farsi dar context-haye khas (masalan code/id).

**Tabe va export haye asli:**
Type `MissionRow` — shape-e minimal-e row (id, agency, status, companyLabel, scheduledAt, createdAt, company, createdBy, `_count`). `MissionTable({ items })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/missions/page.tsx` in ra ba natije-ye `listMissions` render mikonad. Agar `_count` az query hazf shavad, TypeScript error midahad chon `MissionRow` an ra required midanad — vali khod-e component fe'lan `_count` ra render nemikonad (mojud baraye tose'e-ye ayande, masalan badge-e "3 comment").

**Vabastegi ha:**
`Alert`, `Badge` az `components/ui`. `FIELD_MISSION_STATUS_LABELS_FA`, `MISSION_AGENCY_LABELS_FA` az constants.

---

## `components/operations/missions/mission-form.tsx`

**Kar chie:**
In file client component-e do-manzore ast: `mode="create"` baraye safheh-ye jadid, `mode="edit"` baraye safheh-ye detail (ba `readOnly` agar mission terminal bashad). `isoToLocalDateTime`/`localDateTimeToIso` (shared helper) tabdil-e beyn-e ISO-string-e DB va format-e local-e datetime-input ra anjam midahand — in jodagane az `parseOptionalDate`-e service ast (an service-side ast, in client-side baraye namayesh). Field-haye `departedAt`/`returnedAt` faghat dar `mode="edit"` neshan dade mishavand chon dar create hanooz ma'na nadarand (mission tazegi sakhte shode, hanooz harekat nakarde). `onSubmit` payload ra misazad va agar `mode==="create"` sarih `status: "DRAFT"` ezafe mikonad (bar khalaf-e service ke default DRAFT darad, UI sarih mikonad ta ravshan bashad). Baraye create, agar action redirect nakonad (masalan error), `error` state set mishavad; baraye edit, ba'd az movafaghiyat `router.refresh()` seda zade mishavad ta Server Component-e detail-page dobare data-ye taze bekeshad.

**Tabe va export haye asli:**
Type `Option` (id+name baraye company dropdown). `MissionForm({ mode, missionId?, companies, readOnly?, initial? })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/missions/new/page.tsx` (create) va `admin/missions/[id]/page.tsx` (edit). Vasl be `createMissionAction`/`updateMissionAction` az `lib/actions/missions.ts`.

**Vabastegi ha:**
`createMissionAction`, `updateMissionAction`. `Alert`, `Button`, `DateTimePickerInput`, `FormField` az `components/ui`. `MISSION_AGENCY_LABELS_FA` az constants. `isoToLocalDateTime`/`localDateTimeToIso` az `lib/utils/date-input`.

---

## `components/operations/missions/mission-filters.tsx`

**Kar chie:**
In file ye form-e Server-renderable (bedun `"use client"`) ast ke ba `method="get"` kar mikonad — yani submit-e form mostaghim URL-e safheh ra ba query-string-e jadid taghir midahad va Next.js khodesh safheh ro dobare (server-side) render mikonad, bedune niaz be JS-e client baraye state-management. Field-ha: `q` (jostojoo-ye azad), `status`, `agency`, `companyId` (dropdown-ha az constants/prop), va `dateFrom`/`dateTo` (`DatePickerInput`). `defaultValue` az `values` (query-string-e fe'li) por mishavad ta filter-e ghabli hefz shavad ba'd az reload. Dokme-ye "پاک کردن" link-e sadeh be `/admin/missions` (bedun query) ast.

**Tabe va export haye asli:**
`MissionFilters({ values, companies })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/missions/page.tsx` ba `filters` (az searchParams) va `companies` render mikonad. Natije-ye submit mostaghim be hamun page barmigardad ba query-e jadid ke `listMissions` an ra parse mikonad.

**Vabastegi ha:**
`DatePickerInput` az `components/ui/date-picker`. `FIELD_MISSION_STATUS_LABELS_FA`, `MISSION_AGENCY_LABELS_FA` az constants.

---

## `components/operations/missions/mission-panels.tsx`

**Kar chie:**
In file bozorg-tarin component-e client-e sub-group ast va char panel-e mostaghel ra dar yek ja jam mikonad: STATUS (dokme-haye "next status" az `nextMissionStatuses(status)`), PARTICIPANTS (list + add/remove ba dropdown-e `staffUsers` va role), COMMENTS (list + add + inline-edit ba `editingId`/`editBody` state), va TIMELINE (read-only, render-e `events` ba shomare-ye `E-01`, `E-02`, … format-shode ba `padStart`). Helper-e moshtarek `run(fn)` yek pattern-e sabet ra tekrar mikonad: `setLoading(true)`, seda zadan-e action, agar `!result.ok` error set mikonad, dar gheyr in soorat `router.refresh()` (ta Server Component-e parent data-ye taze bekeshad), va dar akhar `setLoading(false)` (dar `finally`, hatta agar throw shavad). Hameh panel-ha agar `terminal===true` bashad, control-haye taghir (dokme-ye status, remove-participant, add-comment) ra makhfi mikonand — faghat namayesh-e read-only mimanad.

**Tabe va export haye asli:**
Type-ha: `UserOpt`, `Participant`, `Comment`, `EventItem` — shape-haye vorodi. `MissionPanels({ missionId, status, terminal, participants, comments, events, staffUsers })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/missions/[id]/page.tsx` in ra ba data-ye kamel-e mission render mikonad. Vasl be shesh action-e mokhtalef az `lib/actions/missions.ts`.

**Vabastegi ha:**
Shesh action az `lib/actions/missions.ts`. `Alert`, `Button` az `components/ui`. `FIELD_MISSION_STATUS_LABELS_FA`, `MISSION_EVENT_LABELS_FA`, `MISSION_PARTICIPANT_ROLE_LABELS_FA` az constants. `nextMissionStatuses` az `lib/services/operations/transitions` — in import-e mostaghim-e service dar ye client component amdi ast chon in tabe pure/sync ast (bedune DB) va safe baraye bundle-e client.

---

## `components/operations/counters/operations-counters.tsx`

**Kar chie:**
In file strip-e a'dad-e Operations ra render mikonad, ba do hallat: `showMissions=true` (default, panj cell — mission-haye active/man/completed-mahe/overdue + upcoming-visits) va `showMissions=false` (faghat ye cell, baraye page-haye ke faghat site-visit-access darand, masalan FIELD_INSPECTOR). Array-e `cells` dinamik sakhte mishavad ba spread-e conditional (`...(showMissions ? [...] : [])`), va grid-e CSS (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-5` ya `lg:grid-cols-1`) mota'ghayer ast bar asas-e tedad-e cell-ha ta layout monaseb bemanad.

**Tabe va export haye asli:**
`OperationsCountersStrip({ counters, showMissions? })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/missions/page.tsx` (showMissions=true, default) va motemel-an dar `admin/site-visits/page.tsx` (showMissions=false, agar user faghat inspector bashad). Kod-e "O-01" ta "O-05" pishvand-e mahali-e site (drawing-code style) ast baraye tazayon, mosha ba "OPS-01"/"DWG-No" dar `SectionHeader`-ha.

**Vabastegi ha:**
`OperationsCounters` type az `lib/services/operations/counters`.

---

## `components/operations/list-pagination.tsx`

**Kar chie:**
In file ye pagination-e generic ast ke tavassot-e ham missions va ham site-visits (va gozaresh-ha) reuse mishavad. `hrefFor` URL-e badi/ghabli ra misazad ba hefz-e tamam-e query-param-haye fe'li (`params`) be joz `skip`/`take` (chon anha khodesh dobare set mishavand), va `skip` ra faghat agar `>0` bashad ezafe mikonad (URL-e tamiz-tar baraye safheh-ye avval). Agar `total <= take && skip === 0` (yani hameh dar yek safheh jaa mishavand), component `null` bar migardanad — hich pagination-i render nemishavad. `from`/`to` baraye namayesh-e "1–50 از 120" mohasebe mishavand.

**Tabe va export haye asli:**
`ListPagination({ basePath, total, skip, take, params })` — component; `null` agar lazem nabashad.

**Kojaha estefade mishe va che asari dare:**
`admin/missions/page.tsx`, `admin/site-visits/page.tsx`, va potentially page-haye gozaresh ba list. Chon Server-renderable ast (link-haye `<Link>` sadeh, bedun state), hich JS-e ezafi baraye client nemikeshad.

**Vabastegi ha:**
`Link` az `next/link`.
