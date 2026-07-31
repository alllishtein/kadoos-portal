# Operations — calendar (sub-group C)

In file kamel-e zir-module-e calendar-e Operations ra tozih midahad: se service (`queries.ts`, `events.ts`, `permissions.ts`), yek API route, yek page, va se component (`calendar-views`, `calendar-filters`, `unscheduled-panel`). Calendar do jaryan-e daade (missions + site-visits) ra dar yek namayesh-e vaahed (Persian-calendar-based) merge mikonad. Label-ha kamelan Finglish-an.

## `lib/services/operations/calendar/queries.ts`

**Kar chie:**
In file mantegh-e asli-e sakht-e daade-haye calendar ra darad, ba yek Zod schema-ye khas (`calendarQuerySchema`) ke helper-e `optional()` darad — in helper (`z.preprocess`) sarih string-e khali ya `null`/`undefined` ra be `undefined` tabdil mikonad ghabl az `.optional()`, chon query-string-haye URL hamishe as string mian (masalan `?year=`) va Zod-e ma'muli in ra be onvan-e string-e khali (na undefined) mibinad. `resolveRange` do masir darad: agar `from`/`to` sarih dade shode bashand (bayad har do bashand, na yeki), parse mishavand va check mishavad range bishtar az 62 rooz nabashad (jelogiri az query-haye sangin/DoS-e ghair-amdi); dar gheyr in soorat, az `year`/`month`-e Shamsi (ya mahe fe'li agar nadahad) `getPersianMonthBounds` seda zade mishavad ta bazeh-ye Miladi-e mote'naz ba ye mahe kamel-e Shamsi mohasebe shavad — in yani UI-ye default-e calendar hamishe "in mahe Shamsi" ast, na "in 30 rooz". `getOperationsCalendar` se query-ye movazi mizanad: mission-haye scheduled dar range, site-visit-haye scheduled dar range (ba scope-e project az `getOperationsReadScope`), va `unscheduledMissions` (mission-haye bedun `scheduledAt`, max 50-ta, sorted by createdAt desc — baraye panel-e jodagane-ye "bedun zaman-bandi"). Filter-e `kind`/`status` ba do type-guard (`isMissionStatus`/`isSiteVisitStatus`) check mishavand ta status-e mission dar filter-e site-visit (ya bar aks) eshtebahi apply nashavad — agar `status` be enum-e hich kodam ta'lugh nadashte bashad, hardo jaryan khali mishavand (na error).

**Tabe va export haye asli:**
Type `OperationsCalendarFilters` — `z.infer` az query schema. `getOperationsCalendar(actor, raw)` — `{ filters, range, events, unscheduledMissions }`; `events` array-e merge/sort-shode az mission+site-visit (`missionToCalendarEvent`/`siteVisitToCalendarEvent`). `listOperationsCalendarOptions(actor)` — `{ projects, inspectors }` baraye dropdown-haye filter, scoped bar asas-e `getOperationsReadScope` (agar FIELD_INSPECTOR bashad, faghat khodesh dar list-e inspectors mibashad va faghat pooroje-haye assign-shode).

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/operations/calendar/route.ts` va `admin/operations/calendar/page.tsx` (SSR-e mostaghim). Agar `resolveRange` check-e 62-rooz ra bardarad, client mitavanad range-e kheili bozorg bekhahad va DB ra zir feshar bebarad.

**Vabastegi ha:**
`getPersianDateParts`/`getPersianMonthBounds` az `lib/utils/persian-date`. `assertOperationsReadAccess`/`getOperationsReadScope` az `./permissions`. `missionToCalendarEvent`/`siteVisitToCalendarEvent` az `./events`. `zod`.

---

## `lib/services/operations/calendar/events.ts`

**Kar chie:**
In file do tabe-ye pure-e "adapter" darad ke row-e khaam-e Prisma-ye mission/site-visit ra be yek shape-e vaahed-e `OperationsCalendarEvent` (discriminated union bar asas-e `kind`) tabdil mikonand — in yani UI-e calendar faghat ye type-e vaahed ra mibinad va lazem nist mostaghim FieldMission/SiteVisit ra beshenasad. `missionToCalendarEvent` ye `title` misazad ke agar companyLabel/company vojood dashte bashad, format `"{agency} — {company}"` ast, dar gheyr in soorat faghat agency; hamintor `href` sabet be `/admin/missions/{id}` misazad ta component-e calendar bedune manteq-e route-building mostaghim link konad. `siteVisitToCalendarEvent` mosha ast ba format `"{project} — {discipline}"`. `participantNames` helper-e moshtarek ast ke `name ?? mobile` ra baraye har participant estekhraj mikonad — in fallback dar tamam-e UI-e Operations tekrar mishavad (har ja user-e bedun-name bayad namayesh dade shavad, mobile jaygozin mishavad).

**Tabe va export haye asli:**
Type `OperationsCalendarEvent` — union `MISSION | SITE_VISIT` ba field-haye moshtarek (id, title, status, scheduledAt, href, participantNames) va ekhtesasi (agency/companyLabel baraye mission; projectId/projectName/discipline baraye site-visit). `missionToCalendarEvent(mission)`, `siteVisitToCalendarEvent(visit)`.

**Kojaha estefade mishe va che asari dare:**
`queries.ts` (`getOperationsCalendar`) faghat consumer-e in file ast. `calendar-views.tsx` (client) type-e `CalendarEventView` khodesh ra jodagane tarif mikonad (bedun import-e mostaghim az in file, chon Date-ha be string tabdil shode-and baraye serialize-shodan be client) — vali shape-esh hamsan-e in union ast.

**Vabastegi ha:**
`MISSION_AGENCY_LABELS_FA`, `VISIT_DISCIPLINE_LABELS_FA` az constants.

---

## `lib/services/operations/calendar/permissions.ts`

**Kar chie:**
In file layer-e authorization-e ekhtesasi-e calendar ast, jodagane az `lib/services/operations/permissions.ts` chon calendar niaz be "scope-e vahed-e khandan" darad ke ham missions va ham site-visits ra hamzaman dar bar begirad. `assertOperationsReadAccess` sadeh: agar actor hich kodam az `hasMissionAccess`/`hasSiteVisitAccess` ra nadashte bashad, FORBIDDEN. `assertOperationsExportAccess` mostaghel ast va `hasOpsReportsAccess` check mikonad — baraye export-e gozaresh-ha, na calendar-e ma'muli. `getOperationsReadScope` mohem-tarin tabe-ye in file ast: agar actor `hasMissionAccess` dashte bashad (masalan OPERATIONS_MANAGER), scope-e "hameh chiz" bar migardanad (`includeMissions: true`, `siteVisitWhere: {}` khali yani bedun mahdodiyat, `assignedProjectIds: null`). Agar nadashte bashad (FIELD_INSPECTOR-e sadeh), `listAssignedProjectIds` seda zade mishavad va scope be `{ includeMissions: false, siteVisitWhere: { projectId: { in: assignedProjectIds } }, assignedProjectIds }` mahdud mishavad — yani in nafar mission-ha ra aslan nemibinad (chon `includeMissions=false`) va site-visit-ha ra faghat baraye pooroje-haye khodesh.

**Tabe va export haye asli:**
`assertOperationsReadAccess(actor)` — throw FORBIDDEN agar hich dastresi nabashad. `assertOperationsExportAccess(actor)` — throw FORBIDDEN agar `ops.reports` nadashte bashad. `getOperationsReadScope(actor)` — `{ includeMissions, siteVisitWhere, assignedProjectIds }`.

**Kojaha estefade mishe va che asari dare:**
`calendar/queries.ts` (`getOperationsCalendar`, `listOperationsCalendarOptions`) mostaghim in ra seda mizanad. `admin/operations/calendar/page.tsx` khodesh mostaghim `hasMissionAccess`/`hasSiteVisitAccess` (az permissions-e asli, na in file) ra check mikonad baraye gate-e safheh — pas do laye-ye check dar do file mokhtalef vojood darad, ke ham-ma'na hastand vali baraye concern-haye mokhtalef (gate-e safheh dar page, scope-e daade dar service).

**Vabastegi ha:**
`hasMissionAccess`, `hasOpsReportsAccess`, `hasSiteVisitAccess`, `listAssignedProjectIds` az `../permissions`. `OperationsServiceError` az `../errors`.

---

## `app/api/admin/operations/calendar/route.ts`

**Kar chie:**
In file yek `GET` sadeh darad ke query-string ra be `getOperationsCalendar` mideh, aynan pattern-e sarasari-e `requireOperationsActor` + `operationsErrorResponse`. Hich `listOperationsCalendarOptions` inja seda zade nemishavad — options-e dropdown (projects/inspectors) faghat az tarigh-e SSR-e page migiran, na az in API — pas in route faghat baraye consumer-haye khareji/client-fetch-e ehtemali-e "events-e calendar" ast.

**Tabe va export haye asli:**
`GET(request)` — `{ filters, range, events, unscheduledMissions }`.

**Kojaha estefade mishe va che asari dare:**
Estefade-ye asli az tarigh-e SSR-e `admin/operations/calendar/page.tsx` ast; in route baraye consumer-e mostaghel/API-e khareji (masalan agar client-side re-fetch niaz shavad).

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor` az `lib/api/operations`. `getOperationsCalendar`.

---

## `app/(app)/admin/operations/calendar/page.tsx`

**Kar chie:**
In file safheh-ye Server Component-e calendar ast, sangin-tarin az in sub-group chon Persian-calendar-mapping ra khodesh handle mikonad. Aval gate-e "hich kodam az mission/site-visit access nabashad → redirect". `showMissions = hasMissionAccess` moshakhas mikonad panel-e unscheduled ra neshan dahad ya na. `year`/`month` az query-string parse mishavand ba validation-e range (1300–1600 baraye sal, 1–12 baraye mah); agar invalid bashad, `getPersianDateParts(new Date())` (Shamsi-e emruz) fallback mishavad. `calendarHref(values, year, month)` helper-e mahali baraye sakht-e link-e "mahe ghabl/badi" ast — tamam-e query-param-haye digar ra hefz mikonad be joz `year`/`month` ke override mishavand. `title` ba `Intl.DateTimeFormat("fa-IR-u-ca-persian", ...)` format mishavad — in locale-e vaghei-e Persian-calendar ast (na faghat digit-e Farsi), yani mah/sal-e Shamsi-e vaghei namayesh dade mishavad. `eventViews` array-e `calendar.events` ra ba `scheduledAt.toISOString()` tabdil mikonad chon Server Component nemitavanad `Date` object ra mostaghim be Client Component (`OperationsCalendarViews`) pass konad — bayad serializable (string) bashad.

**Tabe va export haye asli:**
`metadata` — `{ title: "تقویم عملیات" }`. `OperationsCalendarPage({ searchParams })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/operations/calendar`. `OperationsCalendarFilters`, `OperationsCalendarViews`, `UnscheduledMissionsPanel` ra compose mikonad. Link be `/admin/operations/reports`.

**Vabastegi ha:**
`requireAuth`, `getOperationsCalendar`/`listOperationsCalendarOptions`, `hasSiteVisitAccess`/`hasMissionAccess`, `getPersianDateParts`/`shiftPersianMonth` az `lib/utils/persian-date`.

---

## `components/operations/calendar/calendar-views.tsx`

**Kar chie:**
In file client component-e asli-e namayesh ast, ba do view: "month" (grid-e 7-sotooni-e haftegi ba `leading` cell-haye khali baraye alignment-e ruz-e avval-e mah — `(days[0].getUTCDay() + 1) % 7` chon haftе dar Iran az Shanbeh shoru' mishavad, na Yekshanbeh) va "list" (jadval-e sade-ye sorted-by-date). `eventsByDay` yek `Map<string, CalendarEventView[]>` misazad az `dateKey` (ISO-date-slice, na full timestamp) ta event-haye hamun ruz group shavand. Click-e rooye har event (`EventButton` ya row-e list) state-e `selected` ra set mikonad ke ye drawer-e RTL (`justify-end`, panel az samt-e rast) baz mikonad ba jozeiyat (tarikh, wazeiyat, participant-ha, va link-e "مشاهده صفحه کامل" be `href`-e mahsool-e adapter-e bala). Drawer ba `onClick={() => setSelected(null)}` rooye overlay baste mishavad vali `stopPropagation` rooye khod-e panel jelogiri mikonad az bastan-e nakhواسته. Rang-bandi-e event-ha bar asas-e `kind` motefavet ast (signal-color baraye MISSION, blueprint-color baraye SITE_VISIT) ta be sorat-e visual tafkik shavand dar grid.

**Tabe va export haye asli:**
Type `CalendarEventView` — shape-e serializable (scheduledAt: string, na Date). `OperationsCalendarViews({ events, from, to, view })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/operations/calendar/page.tsx` in ra ba `eventViews` (az `calendar.events` serialize-shode) render mikonad. Agar `dateKey` format-e ISO-slice avaz shavad bedune sync-e `eventsByDay`, event-ha dar ruz-e ghalat namayesh dade mishavand.

**Vabastegi ha:**
`FIELD_MISSION_STATUS_LABELS_FA`, `SITE_VISIT_STATUS_LABELS_FA` az constants (baraye `statusLabel` dar drawer).

---

## `components/operations/calendar/calendar-filters.tsx`

**Kar chie:**
In file Server-renderable form-e filter-e calendar ast, ba `action="/admin/operations/calendar"` (na `method="get"` bedun action — sarih ast chon page-e maghsad hamishe sabet ast). `input type="hidden" name="view"` sarih view-e fe'li (month/list) ra hefz mikonad ta submit-e filter view-e kaarbar ra pak nakonad. Field-ha: `year`/`month` (input-e a'dad-e Shamsi, na date-picker-e Miladi — chon calendar-e in system bar mabnaye Shamsi ast), `kind` (MISSION/SITE_VISIT), `status` (merge-e do enum-e status: `{...FIELD_MISSION_STATUS_LABELS_FA, ...SITE_VISIT_STATUS_LABELS_FA}` — chon status-haye do enum overlap-e ma'nayi darand masalan har do "CANCELLED" darand, in merge-e sadeh key-haye moshtarek ra dobare neveshtan nemikonad, faghat label-e akhar mimanad), `projectId`, `inspectorId`.

**Tabe va export haye asli:**
`OperationsCalendarFilters({ values, projects, inspectors })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/operations/calendar/page.tsx` ba `values` (az searchParams-e normalize-shode) va `options.projects`/`options.inspectors` render mikonad.

**Vabastegi ha:**
`FIELD_MISSION_STATUS_LABELS_FA`, `SITE_VISIT_STATUS_LABELS_FA` az constants.

---

## `components/operations/calendar/unscheduled-panel.tsx`

**Kar chie:**
In file panel-e sadeh-ye Server-renderable ast ke list-e `unscheduledMissions` (mission-haye bedun `scheduledAt`) ra namayesh midahad — chon in mission-ha rooye grid-e calendar (ke bar mabnaye `scheduledAt` sazmandehi shode) jaee nadarand, panel-e jodagane baraeshan lazem ast ta gom nashavand. Header-e panel `items.length` ra be onvan-e badge-e mono namayesh midahad. Har item link be safheh-ye detail-e mission ast, ba matn `"{agency} — {company}"` (agar company mojud bashad) va badge-e status.

**Tabe va export haye asli:**
`UnscheduledMissionsPanel({ items })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/operations/calendar/page.tsx` faghat agar `showMissions` (yani `hasMissionAccess`) true bashad in ra render mikonad — FIELD_INSPECTOR in panel ra hich vaght nemibinad chon aslan mission-access nadarad.

**Vabastegi ha:**
`FIELD_MISSION_STATUS_LABELS_FA`, `MISSION_AGENCY_LABELS_FA` az constants.
