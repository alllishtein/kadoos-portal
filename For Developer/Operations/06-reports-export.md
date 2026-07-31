# Operations — reports va export (sub-group D)

In file akharin sub-group-e Operations ra tozih midahad: chahar service-e gozaresh (`summary`, `overdue`, `breakdown`, `export`), shesh API route (se JSON-report, se CSV-export), se page (hub-e reports, safheh-ye summary, safheh-ye overdue), va yek component-e moshtarek-e filter/export-links. In sub-group aggregation-e read-only ast — hich mutation-i inja anjam nemishavad, faghat khandan va kholase-sazi-ye daade-haye missions/site-visits. Label-ha kamelan Finglish-an.

## `lib/services/operations/reports/summary.ts`

**Kar chie:**
In file do chiz midahad: parser-e moshtarek-e filter-e gozaresh-ha (`parseOperationsReportFilters`, ke tavassot-e `overdue.ts` va `breakdown.ts` ham reuse mishavad) va khod-e `getOperationsSummary`. Parser mosha-e `calendar/queries.ts` ast (hamun helper-e `optional()`, hamun do-masir-e "range-e sarih" ya "sal/mah-e Shamsi") vali max-range 366 rooz ast (na 62) chon gozaresh-ha (bar khalaf-e calendar-e mahi) mitavanand baraye ye sal-e kamel dide shavand. `getOperationsSummary` az `getOperationsReadScope` (module-e calendar/permissions — reuse-e cross-module) baraye scoping estefade mikonad, ba'd `Prisma.groupBy` rooye `status` baraye ham mission va ham site-visit mizanad (yek query-e vaahed baraye shomordan-e har status, be jaye N ta count-e jodagane) va natije ra be `Partial<Record<Status, number>>` tabdil mikonad. `completionRate`/`closureRate` darsad-e گرد-shode (`Math.round`) hastand va agar total sefr bashad, sarih 0 bar migardanand (na `NaN` az taghsim bar sefr).

**Tabe va export haye asli:**
`operationsReportQuerySchema` — Zod schema-ye Zod-e moshtarek. Type `OperationsReportFilters`. `parseOperationsReportFilters(raw)` — `{ filters, range }`; throw VALIDATION agar range invalid. `getOperationsSummary(actor, raw)` — `{ filters, range, missions: {...}, siteVisits: {...} }`.

**Kojaha estefade mishe va che asari dare:**
`overdue.ts` va `breakdown.ts` mostaghim `parseOperationsReportFilters` ra import mikonand — pas agar in tabe taghir konad (masalan max-range), hameh se gozaresh hamzaman ta'sir mipazirand. `app/api/admin/operations/reports/summary/route.ts`, `admin/operations/reports/summary/page.tsx`, `admin/operations/reports/page.tsx` (hub, faghat baraye namayesh-e adad-e kolli).

**Vabastegi ha:**
`getPersianDateParts`/`getPersianMonthBounds` az `lib/utils/persian-date`. `getOperationsReadScope` az `../calendar/permissions` (cross-import-e ba'ni-e bein-e do sub-module). `zod`.

---

## `lib/services/operations/reports/overdue.ts`

**Kar chie:**
In file gozaresh-e "mission-haye ma'vagh" (overdue) ra misazad — mission-hayi ke status-eshan hanooz SCHEDULED ya IN_PROGRESS ast vali `scheduledAt` az zaman-e fe'li gozashte. `overdueMissionWhere(now)` yek Prisma where-clause-e sadeh ast ke *export mishavad* (na private) chon `counters.ts` (dar file-e digar-e Operations) ham hamin definition ra baraye consistency reuse mikonad — in ye "single source of truth" baraye ma'ni-ye "overdue" ast dar sarasar-e module. `getOverdueMissions` aval scope check mikonad: agar `!scope.includeMissions` (yani FIELD_INSPECTOR-e sadeh bedun mission-access), zoud `{ items: [], total: 0 }` bar migardanad — chon mission-ha aslan barash namayan nistand. `effectiveTo = min(range.to, now)` mohasebe mishavad chon agar range-e darkhast-shode be ayande beravad, "overdue" ta'rif-e ma'ni-dari nadarad baraye tarikh-haye ayande. `overdueDays` baraye har item ba `Math.floor((now - scheduledAt) / 86400000)` mohasebe mishavad, va `Math.max(1, ...)` ta'min mikonad minimum 1 rooz namayesh dade shavad (na 0 baraye ma'muriyat-hai ke hamin emruz overdue shode-and).

**Tabe va export haye asli:**
`overdueMissionWhere(now?)` — `Prisma.FieldMissionWhereInput`, export baraye reuse. `getOverdueMissions(actor, raw)` — `{ filters, range, generatedAt, items, total }`; `items` shaamel `overdueDays`.

**Kojaha estefade mishe va che asari dare:**
`lib/services/operations/counters.ts` (`overdueMissions` counter) mostaghim `overdueMissionWhere` ra import mikonad. `app/api/admin/operations/reports/overdue/route.ts`, `admin/operations/reports/overdue/page.tsx`, `export.ts` (baraye CSV). Agar `overdueMissionWhere` ghalat taghir konad, ham dashboard-counter va ham safheh-ye gozaresh hamzaman ghalat mishavand.

**Vabastegi ha:**
`getOperationsReadScope` az `../calendar/permissions`. `parseOperationsReportFilters` az `./summary`.

---

## `lib/services/operations/reports/breakdown.ts`

**Kar chie:**
In file sangin-tarin service-e gozaresh ast va char no' tajzieh (breakdown) hamzaman misazad: bar asas-e agency-e mission, status-e mission, discipline-e site-visit, va yek "workload per inspector" — hameh dar yek pass rooye do array-e daade (missions, siteVisits) mohasebe mishavand ba `for`-loop-e sadeh va helper-e `incrementRecord(record, key)` (Record<T, number> ra increment mikonad, `?? 0`-safe). `inspectorId` scope: agar actor khodesh FIELD_INSPECTOR bashad, `inspectorId = actor.id` hamishe force mishavad (bedune tavajjoh be filter-e vorodi) — yani inspector faghat mitavanad workload-e KHODESH ra bebinad, hata age sarih filter-e digari bedahad. `inspectorRow(user)` helper-e mahali ast ke faghat FIELD_INSPECTOR-ha ra dar `workloadMap` jam mikonad (na SUPER_ADMIN/OPERATIONS_MANAGER ke ham mitavanand participant bashand vali "workload" barayeshan ma'ni-dar nist), va hamun scope-e "faghat khodam" ra dobare check mikonad (`if (actor.role === "FIELD_INSPECTOR" && user.id !== actor.id) return null`) — in defense-in-depth ast, chon nabayad hata age query-e bala ghalati konad, in laye row-e digaran ra be inspector neshan dahad. `openSiteVisitCount` bazdid-haee ra mishomarad ke status-eshan CLOSED/CANCELLED *nist* — yani hanooz "kar-e baz" hastand.

**Tabe va export haye asli:**
Type `InspectorWorkloadRow`. `getOperationsBreakdown(actor, raw)` — `{ filters, range, byAgency, missionByStatus, byDiscipline, projects (sorted by total desc), inspectorWorkload (sorted by total-work desc) }`.

**Kojaha estefade mishe va che asari dare:**
`admin/operations/reports/summary/page.tsx` (BreakdownTable-ha) va `export.ts` (`exportInspectorWorkloadCsv`). Agar `inspectorRow`-e double-check hazf shavad, ye bug-e ehtemali dar query-e bala mitavand data-ye inspector-e digar ra leak konad.

**Vabastegi ha:**
`getOperationsReadScope` az `../calendar/permissions`. `parseOperationsReportFilters` az `./summary`.

---

## `lib/services/operations/reports/export.ts`

**Kar chie:**
In file se tabe-ye export-e CSV ra midahad ke hameh az `assertOperationsExportAccess` (permission-e ekhtesasi-e `ops.reports`, jodagane az `ops.missions`/`ops.site_visits`) shoru' mishavand — yani export CSV mitavanad permission-e jodagane az didan-e safheh dashte bashad. Har se tabe (`exportOperationsSummaryCsv`, `exportOverdueMissionsCsv`, `exportInspectorWorkloadCsv`) az ye pattern-e vaahed peyravi mikonand: seda zadan-e service-e gozaresh-e monaseb (summary+breakdown, overdue, ya breakdown), ba'd yek generator-function (`function* rows()`) ke satr-be-satr array-e CSV yield mikonad — estefade az generator (na sakht-e array-e kamel dar hafeze) baraye streaming-e memory-efficient ast, mohem baraye report-haye bozorg. `createCsvStream(rows())` in generator ra be ReadableStream tabdil mikonad ke mostaghim be Response dade mishavad. Header-e CSV kamelan Farsi ast (masalan "شناسه", "سازمان مقصد") chon file baraye baz-shodan dar Excel-e Farsi-zaban tarahi shode. `formatPersianDate` baraye tarikh-ha estefade mishavad ta CSV-e nahaee ham Shamsi bashad, na Miladi.

**Tabe va export haye asli:**
`exportOperationsSummaryCsv(actor, raw)` — `{ fileName, stream }`; CSV-e do-bakhshi (shakhes-ha + jadval-e pooroje-ha). `exportOverdueMissionsCsv(actor, raw)` — CSV-e list-e kamel-e mission-haye ma'vagh ba `overdueDays`. `exportInspectorWorkloadCsv(actor, raw)` — CSV-e workload-e har inspector.

**Kojaha estefade mishe va che asari dare:**
Se API route-e `export/summary`, `export/overdue`, `export/workload`. `OperationsExportLinks` (component) link-e in se endpoint ra render mikonad, faghat baraye actor-haee ke `showMissions` (yani `hasMissionAccess`) darand — agar `assertOperationsExportAccess` sarih-tar ya sostgar-tar az `hasMissionAccess` bashad, in do laye (UI-visibility va service-permission) mitavanand az ham divergence peida konand.

**Vabastegi ha:**
`FIELD_MISSION_STATUS_LABELS_FA`, `MISSION_AGENCY_LABELS_FA` az constants. `createCsvStream` az `lib/utils/csv-stream`. `formatPersianDate` az `lib/utils/persian-date`. `assertOperationsExportAccess` az `../calendar/permissions`. `getOperationsBreakdown`, `getOverdueMissions`, `getOperationsSummary`.

---

## `app/api/admin/operations/reports/summary/route.ts`

**Kar chie:**
In file yek `GET` sadeh darad ke query-string-e request (`from`/`to` ya `year`/`month`, `projectId`, `inspectorId`) ra be object tabdil karda va mostaghim be `getOperationsSummary` mideh — hich parse ya validation-e ezafi inja anjam nemishavad, chon `parseOperationsReportFilters` (dakhel-e service) khodesh Zod-safeParse va check-e range (max 366 rooz) ra anjam midahad. Pattern-e sarasari-e in module tekrar mishavad: `requireOperationsActor` dar avval (agar fail, response-e 401/403 zoud bar migardad), ba'd `try/catch` ba `operationsErrorResponse` baraye tabdil-e `OperationsServiceError` be status-code-e HTTP-e monaseb.

**Tabe va export haye asli:**
`GET(request)` — JSON-e kamel-e summary.

**Kojaha estefade mishe va che asari dare:**
Consumer-e khareji/API; page-e `summary/page.tsx` mostaghim service ra seda mizanad na in route.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `getOperationsSummary`.

---

## `app/api/admin/operations/reports/overdue/route.ts`

**Kar chie:**
In file mosha-e kamel-e route-e summary ast vali be jaye `getOperationsSummary`, `getOverdueMissions` ra seda mizanad — hamun tabdil-e query-string be object, hamun `requireOperationsActor`/`try/catch`/`operationsErrorResponse`. Hich tafavot-e sakhtari nadarad; agar actor FIELD_INSPECTOR-e sadeh bashad (bedune mission-access), service khodesh `{ items: [], total: 0 }` bar migardanad na error, chon mission-ha aslan barash mafhoom nadarand.

**Tabe va export haye asli:**
`GET(request)` — JSON-e list-e overdue.

**Kojaha estefade mishe va che asari dare:**
Consumer-e khareji/API.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `getOverdueMissions`.

---

## `app/api/admin/operations/reports/breakdown/route.ts`

**Kar chie:**
In file mosha-e do route-e bala ast vali `getOperationsBreakdown` ra seda mizanad, ke natije-ash char no' tajzieh hamzaman bar migardanad: byAgency, missionByStatus, byDiscipline, list-e project-ha (sorted), va inspector-workload (sorted). Hamun pattern-e sabet-e `requireOperationsActor`+`try/catch`+`operationsErrorResponse` tekrar mishavad. Jaleb-e tavajjoh in ast ke UI (page-haye `summary`/`overdue`) in endpoint-e khas ra mostaghim seda nemizanand — safheh-ye summary mostaghim `getOperationsBreakdown` ra az service (SSR, na az tarigh-e fetch-e HTTP) seda mizanad, pas in route sarih baraye consumer-haye API-e khareji (masalan integration-e digar) negah dashte shode, na baraye khod-e portal.

**Tabe va export haye asli:**
`GET(request)` — JSON-e breakdown-e kamel.

**Kojaha estefade mishe va che asari dare:**
Consumer-e khareji/API.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `getOperationsBreakdown`.

---

## `app/api/admin/operations/reports/export/summary/route.ts`

**Kar chie:**
In file bar khalaf-e se route-e JSON-e bala, `NextResponse.json` bar nemigardanad — mostaghim `new Response(file.stream, { headers })` misazad ba `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="..."` (majbur mikonad browser file ra download konad na inline neshan dahad), va `Cache-Control: private, no-store` (chon data-ye gozaresh hassas ast va nabayad cache shavad, na dar CDN na dar browser).

**Tabe va export haye asli:**
`GET(request)` — `Response` (binary/text stream-e CSV), na JSON.

**Kojaha estefade mishe va che asari dare:**
`OperationsExportLinks` dar `summary/page.tsx` link-e mostaghim be in URL misazad (`<Link href>`, na fetch) chon download-e file niaz be navigation-e browser darad.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `exportOperationsSummaryCsv`.

---

## `app/api/admin/operations/reports/export/overdue/route.ts`

**Kar chie:**
In file mosha-e route-e `export/summary` ast vali `exportOverdueMissionsCsv` ra seda mizanad — hamun se header-e HTTP-e sabet (`Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="overdue-missions.csv"`, va `Cache-Control: private, no-store`). Body-e CSV-e natije shaamel-e satr-e header-e Farsi ("شناسه", "سازمان مقصد", …) va yek radif be azaye har mission-e ma'vagh ast, ba `overdueDays` (roz-e ta'khir) va list-e participant-ha be soorat-e ye string-e joined ba "، ".

**Tabe va export haye asli:**
`GET(request)` — `Response` CSV-e mission-haye ma'vagh.

**Kojaha estefade mishe va che asari dare:**
`OperationsExportLinks` dar `overdue/page.tsx`.

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `exportOverdueMissionsCsv`.

---

## `app/api/admin/operations/reports/export/workload/route.ts`

**Kar chie:**
In file mosha-e do route-e export-e bala ast vali `exportInspectorWorkloadCsv` ra seda mizanad, hamun se header-e sabet-e download (`Content-Type`, `Content-Disposition` ba `filename="inspector-workload.csv"`, `Cache-Control: private, no-store`). CSV-e natije az `getOperationsBreakdown` migirad va faghat sotoon-haye "بازرس", "تعداد مأموریت", "تعداد بازدید", "بازدید باز", va "مجموع کار" ra darad — ye khalase-ye ekhtesasi baraye manager-ha ta bar-e kari-ye har bazras ra moghayese konand.

**Tabe va export haye asli:**
`GET(request)` — `Response` CSV-e workload.

**Kojaha estefade mishe va che asari dare:**
`OperationsExportLinks` dar `summary/page.tsx` (ye link-e dovom kenar-e "خروجی خلاصه CSV").

**Vabastegi ha:**
`operationsErrorResponse`, `requireOperationsActor`. `exportInspectorWorkloadCsv`.

---

## `app/(app)/admin/operations/reports/page.tsx`

**Kar chie:**
In file hub-e sadeh-ye do gozaresh-e mojud (`summary`, `overdue`) ast. `getOperationsSummary(actor, {})` ba filter-e khali seda zade mishavad (yani range-e default-e "mahe Shamsi-e fe'li") faghat baraye namayesh-e do adad-e kolli (`{total} مأموریت · {total} بازدید`) rooye card-e link-e "خلاصه عملیات". Card-e "مأموریت‌های معوق" hich query-e ezafi nemikeshad, faghat matn-e sabet neshan midahad — behine-sazi-ye amdi baraye safheh-ye landing sabok.

**Tabe va export haye asli:**
`metadata` — `{ title: "گزارش‌های عملیات" }`. `OperationsReportsPage()` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/operations/reports`. Link be `/admin/operations/reports/summary`, `/admin/operations/reports/overdue`, va `/admin/operations/calendar`.

**Vabastegi ha:**
`requireAuth`, `getOperationsSummary`, `hasSiteVisitAccess`/`hasMissionAccess`.

---

## `app/(app)/admin/operations/reports/summary/page.tsx`

**Kar chie:**
In file sangin-tarin page-e module ast az nazar-e composition: `showMissions` (`hasMissionAccess`) moshakhas mikonad `OperationsExportLinks` (do link-e CSV) neshan dade shavand ya na — inspector-e sadeh export nemibinad. Se query-e movazi (`getOperationsSummary`, `getOperationsBreakdown`, `listOperationsCalendarOptions`) hamzaman ejra mishavand. Body-e safheh char bakhsh darad: grid-e 4-adad-e kolli (mission/completion-rate/visit/closure-rate), do `BreakdownTable` (status-e mission, status-e bazdid) plus do `BreakdownTable` (agency, discipline) dar yek grid-e 2-sotooni, jadval-e project-ha (sorted by total), va jadval-e inspector-workload. `BreakdownTable` ye component-e mahali-e in file ast (na export-e mostaghel), generic ke `rows: Array<[string, number]>` migirad va agar khali bashad "داده‌ای نیست." neshan midahad.

**Tabe va export haye asli:**
`metadata` — `{ title: "خلاصه عملیات" }`. `OperationsSummaryPage({ searchParams })` — default export. `BreakdownTable({ title, rows })` — helper-e local (function jodagane dar hamun file, na export-shode az module).

**Kojaha estefade mishe va che asari dare:**
Route `/admin/operations/reports/summary`. `OperationsReportFilters`+`OperationsExportLinks` az `components/operations/reports/report-filters`.

**Vabastegi ha:**
`requireAuth`, char label-constant, `listOperationsCalendarOptions`, `getOperationsBreakdown`, `getOperationsSummary`, `hasSiteVisitAccess`/`hasMissionAccess`.

---

## `app/(app)/admin/operations/reports/overdue/page.tsx`

**Kar chie:**
In file jadval-e mission-haye ma'vagh ra namayesh midahad, sadeh-tar az summary-page. `OperationsReportFilters` inja `projects={[]}` migirad (array-e khali sarih) chon overdue-report filter-e project nadarad — faghat `year`/`month`/`inspectorId`. Jadval sotoon-haye: sazman-e maghsad (link be mission), sherkat, wazeiyat, tarikh-e barnameh (Shamsi ba `formatPersianDate`), va roz-e ta'khir. Agar `report.items.length === 0`, ye radif-e vaahed ba `colSpan={5}` matn-e "مأموریت معوقی در این بازه نیست." neshan midahad.

**Tabe va export haye asli:**
`metadata` — `{ title: "مأموریت‌های معوق" }`. `OverdueMissionsPage({ searchParams })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/operations/reports/overdue`.

**Vabastegi ha:**
`requireAuth`, `FIELD_MISSION_STATUS_LABELS_FA`/`MISSION_AGENCY_LABELS_FA`, `listOperationsCalendarOptions`, `getOverdueMissions`, `hasSiteVisitAccess`/`hasMissionAccess`, `formatPersianDate`.

---

## `components/operations/reports/report-filters.tsx`

**Kar chie:**
In file do component-e Server-renderable-e moshtarek baraye har do safheh-ye gozaresh (summary, overdue) sader mikonad. `OperationsReportFilters` ye form-e GET-mesl (`action={action}` — sarih migirad chon do safheh-ye mokhtalef in ra estefade mikonand ba maghsad-haye motefavet) ba field-haye year/month/projectId/inspectorId; dokme-ye "پاک‌کردن" mostaghim be `action` (bedun query) link mikonad. `OperationsExportLinks` mostaghel ast: `values` (filter-haye fe'li) ra be query-string tabdil mikonad va be har ye az `exports` (array-e `{path, label}`) ezafe mikonad — yani agar karbar filter-e khasi (masalan `year=1403&month=5`) zade bashad, link-e CSV ham hamun filter ra dar khodesh dashte bashad, ta export motabegh-e namayesh-e safheh bashad. `prefetch={false}` rooye in link-ha sarih set shode ta Next.js pish az click file-e CSV-e sangin ra prefetch nakonad (masraf-e bihude-ye bandwidth/server).

**Tabe va export haye asli:**
Type `OperationsReportFilterValues`. `OperationsReportFilters({ action, values, projects, inspectors })` — component. `OperationsExportLinks({ values, exports })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/operations/reports/summary/page.tsx` va `overdue/page.tsx` har do in do component ra ba `action`, `values`, va `exports`-e mokhtalef estefade mikonand.

**Vabastegi ha:**
`Link` az `next/link`. Hich constant-e Operations mostaghim import nashode (label-ha sarih dar JSX).
