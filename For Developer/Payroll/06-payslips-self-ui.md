# Payroll — reports/export (sub-group E) va employee self-service/payslip PDF (sub-group F)

In file do bakhsh-e mostaghel az payroll ro mipoushune ke hardo **read-only** hastan (hich taghir-e state-e run ro anjam nemidan): gozaresh-haye mali/tarikhi baraye admin, va portal-e khod-karmandi baraye didan/download-e fish-e hoghugh-e khodesh. Label-ha kamelan Finglish-an.

## `lib/services/payroll/reports/summary.ts`

**Kar chie:**
In file ghalb-e query-builder-haye moshtarak-e gozaresh-ha ast. `buildPayrollLineReportWhere` va `buildPayrollRunReportWhere` do `Prisma.WhereInput` az ru-ye hamun `PayrollReportFilters` (year/month/status/employeeId) misazan — yeki baraye query-haye sath-e khat, digari baraye sath-e run (ba tafavot-e mohem: run-where agar `employeeId` nabashad, `lines: { some: {} }` ezafe mikone ta run-haye bedun-khat, masalan DRAFT-haye khali, az gozaresh hazf beshan). `getPayrollSummary` se query-e movazi (`$transaction`) mizanad: `aggregate` (sum-e grossAmount/deductionsTotal/advanceRecoveryTotal/netAmount + count), `findMany distinct employeeId` (tedad-e karmand-e monhaser-be-fard, na tedad-e khat), va `findMany` status-haye run baraye sakhtan-e `statusBreakdown`. `paymentStatus` se halat dare: `"NONE"` (hich run-i matabegh nist), yek status-e vahed (agar hameye run-ha hamun status ro dashte bashand), ya `"MIXED"` (chandin status). `getHistoricalPayrollReport` list-e paginated-e run-ha (sorted `year desc, month desc, createdAt desc`) ba Decimal-ha be `.toString()` serialize-shode barmigardune. `listPayrollReportEmployees` list-e sadeh-e karmandan baraye por-kardan-e dropdown-e filter.

**Tabe va export haye asli:**
`PayrollReportFilters` (type) — `{ year?, month?, status?, employeeId? }`.
`buildPayrollLineReportWhere(filters)`, `buildPayrollRunReportWhere(filters)` — Prisma where-clause-ha, reuse-shode dar `advances.ts` va `export.ts` ham.
`getPayrollSummary(actor, raw)` → aggregate-e tak-radif ba `statusBreakdown`.
`getHistoricalPayrollReport(actor, raw)` → `{ items, total, page, pageSize, filters }`.
`listPayrollReportEmployees(actor)` → array-e sadeh baraye dropdown.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/reports/page.tsx` (history), `reports/summary/page.tsx` (summary). `advances.ts` va `export.ts` (hamin sub-group) `buildPayrollLineReportWhere`/`buildPayrollRunReportWhere` ro import mikonan ta filter-e yeksan dar hameye gozaresh-ha eteba beshe. Agar `lines: { some: {} }` az `buildPayrollRunReportWhere` hazf beshe, run-haye khali (DRAFT-e bedune generate) dar amar-e "تعداد اجرا" zaher mishavand va adad-ha gomrah-konande mishan.

**Vabastegi ha:**
`payrollHistoryReportQuerySchema`, `payrollSummaryReportQuerySchema` az `@/lib/validations/payroll` (sub-group A). `assertPayrollReportAccess` az `../permissions` (sub-group A) — RBAC-e jodagane az `assertPayrollAccess`-e edit-oriented.

---

## `lib/services/payroll/reports/advances.ts`

**Kar chie:**
Gozaresh-e "register-e bazyaft-e mo'aseleh" — har radif yek `PayrollLineItem` az no `ADVANCE_RECOVERY` ast ke be yek `SalaryAdvance` link dare. `buildRecoveryWhere` filter-e moshtarak-e report-ha ro tarkib mikone ba `kind: "ADVANCE_RECOVERY"` va `sourceAdvanceId: { not: null }`. `getAdvanceRecoveryRegister` item-ha ro (ba tamam-e nested include-e employee/run/period) migire, ba'd `advanceIds` monhaser-be-fard ro estekhraj mikone va yek query-e jodagane be `salaryAdvance` mizane ta `originalBalance`/`outstandingBalance`/`advanceStatus` ro be har radif zamimeh kone (N+1 nist — yek batch-query baraye tamam-e advance-ha, na per-row). `getAllAdvanceRecoveryRows` baraye export-e CSV (ke bayad HAMEYE radif-ha ro dashte bashe, na yek safheh) sakhte shode: page-size ro be 100 fix mikone va agar `total > pageSize`, dar loop safheh-be-safheh hameye radif-ha ro jam mikone — in pattern-e "fetch-all-pages" mahsus baraye jelogiri az OOM dar export-haye bozorg (100-ta 100-ta, na hame-ba-yekja).

**Tabe va export haye asli:**
`getAdvanceRecoveryRegister(actor, raw)` → `{ items, total, page, pageSize, filters }`; har item shamel `employeeName`, `originalBalance`, `outstandingBalance`, `recoveredAmount`, `run`.
`getAllAdvanceRecoveryRows(actor, raw)` → array-e flat-e tamam-e radif-ha (bedun pagination) — faghat baraye export.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/reports/advances/page.tsx` (paginated view). `export.ts` (`exportAdvanceRegisterCsv`) `getAllAdvanceRecoveryRows` ro seda mizane. Agar `advanceIds` batch-lookup hazf beshe va be jash per-row query she, gozaresh-haye bozorg N+1 mishan va kond.

**Vabastegi ha:**
`payrollAdvanceReportQuerySchema` az validations. `assertPayrollReportAccess` az `../permissions`. `PayrollReportFilters` az `./summary`.

---

## `lib/services/payroll/reports/export.ts`

**Kar chie:**
Se export-e CSV mostaghel: summary (tak-radif-e aggregate), lines (tamam-e khat-haye matabegh-e filter), advances (register-e kamel). Hameshun `assertPayrollExportAccess` (jodagane az `assertPayrollReportAccess` — didan-e gozaresh dar UI mojavvez-tar az download-e file-e khaam ast, RBAC-e sath-e export sakht-tar). `exportPayrollSummaryCsv` mostaghim rooye natije-ye `getPayrollSummary` yek radif-e tak misaze ba header-haye Farsi va `paymentStatus` tarjome-shode. `exportPayrollLinesCsv` khodesh mostaghim query mizane (na `getHistoricalPayrollReport`, chon niaz be sath-e khat dare na run) va az `function* rows()` (generator) estefade mikone ta `createCsvStream` betoone radif-be-radif stream kone bedun-e negahdashtan-e kolle CSV dar memory. `exportAdvanceRegisterCsv` mostaghim `getAllAdvanceRecoveryRows` ro migire va generator-e mosheabeh misaze. Hameye header-haye CSV be Farsi hastan ("سال، ماه، وضعیت پرداخت، …") — file baraye Excel/consumer-e Farsi-zaban tarahi shode.

**Tabe va export haye asli:**
`createCsvStream` (re-export az `@/lib/utils/csv-stream`).
`exportPayrollSummaryCsv(actor, raw)` → `{ fileName: "payroll-summary.csv", stream }`.
`exportPayrollLinesCsv(actor, raw)` → `{ fileName: "payroll-lines.csv", stream }`.
`exportAdvanceRegisterCsv(actor, raw)` → `{ fileName: "advance-register.csv", stream }`.

**Kojaha estefade mishe va che asari dare:**
Se API route-e `reports/export/*` mostaghim in tabe-ha ro seda mizanan va `stream` ro mostaghim be `Response` mideh (bedun-e buffer-e kamel dar memory — mohem baraye export-e bozorg). Dokme-haye "خروجی … CSV" dar `export-links.tsx` mostaghim be in route-ha link mizanan (na fetch-e JS, `<a>`/`<Link>` sadeh ba `Content-Disposition: attachment`).

**Vabastegi ha:**
`createCsvStream` az `@/lib/utils/csv-stream`. `PAYROLL_RUN_STATUS_LABELS_FA` az constants. `assertPayrollExportAccess` az `../permissions`. `getAllAdvanceRecoveryRows` az `./advances`. `buildPayrollLineReportWhere`, `getPayrollSummary` az `./summary`.

---

## `app/api/admin/payroll/reports/summary/route.ts`

**Kar chie:**
`GET` — aval `requirePayrollActor()` seda mishavad (sub-group A helper); agar session-e zende/active nabashad, `401` bar migardad. Sepas `assertPayrollReportAccess(actor)` dakhele `getPayrollSummary` check mishavad (`403` FORBIDDEN agar role ejaze-ye gozaresh-e mali nadashte bashad — in RBAC jodagane az `assertPayrollAccess`-e edit-oriented ast). Query-string ro mostaghim be `getPayrollSummary(actor, raw)` mide — `payrollSummaryReportQuerySchema` dakhele service filter-haye `year`/`month`/`status`/`employeeId` ra parse mikonad va agar ghalat bashand `400` (VALIDATION) az `payrollErrorResponse` bar migardad. Movafaghiyat, JSON-e aggregate-e tak-radif (jam'-e nakhales/kosurat/mo'aseleh/khales, tedad-karmand, `statusBreakdown`, `paymentStatus`) barmigardune. Hich param-e ezafe rooye khod-e route parse nemishe (kolle parse dar service ba Zod).

**Tabe va export haye asli:**
`GET(request)` → aggregate-e summary.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/reports/summary/page.tsx` mostaghim service ro seda mizane (Server Component) — in route baraye client-fetch/API-consumer.

**Vabastegi ha:**
`getPayrollSummary` az `@/lib/services/payroll/reports/summary`.

---

## `app/api/admin/payroll/reports/history/route.ts`

**Kar chie:**
`GET` — hamun pattern-e sayer-e route-haye report: aval `requirePayrollActor()` seda mishavad va agar session-e zende/active nabashad `401` bar migardad. Sepas query-string (`year`, `month`, `status`, `employeeId`, `page`, `pageSize`) mostaghim be `getHistoricalPayrollReport(actor, raw)` dade mishavad — service `payrollHistoryReportQuerySchema` ra parse mikonad (`400` VALIDATION agar ghalat bashad) va `assertPayrollReportAccess` ra check mikonad (`403` agar role ejaze-ye gozaresh nadashte bashad). Movafaghiyat, `{ items, total, page, pageSize, filters }` — list-e paginated-e run-ha (sorted `year desc, month desc, createdAt desc`) ba Decimal-ha be `string` serialize-shode — bar migardad.

**Tabe va export haye asli:**
`GET(request)` → `{ items, total, page, pageSize, filters }`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/reports/page.tsx` mostaghim service ro seda mizane.

**Vabastegi ha:**
`getHistoricalPayrollReport` az `lib/services/payroll/reports/summary`.

---

## `app/api/admin/payroll/reports/advances/route.ts`

**Kar chie:**
`GET` — aval `requirePayrollActor()` seda mishavad (`401` agar session-e zende/active nabashad). Query-string (`year`, `month`, `status`, `employeeId`, `page`, `pageSize`) mostaghim be `getAdvanceRecoveryRegister(actor, raw)` dade mishavad — service `payrollAdvanceReportQuerySchema` ra parse mikonad (`400` VALIDATION agar ghalat bashad) va `assertPayrollReportAccess` ra check mikonad (`403` agar role ejaze nadashte bashad). Movafaghiyat, `{ items, total, page, pageSize, filters }` bar migardad — har item yek `PayrollLineItem` az no' `ADVANCE_RECOVERY` ast hamrah `originalBalance`/`outstandingBalance`/`advanceStatus`-e batch-lookup-shode az `salaryAdvance`.

**Tabe va export haye asli:**
`GET(request)` → `{ items, total, page, pageSize, filters }`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/reports/advances/page.tsx` mostaghim service ro seda mizane.

**Vabastegi ha:**
`getAdvanceRecoveryRegister` az `lib/services/payroll/reports/advances`.

---

## `app/api/admin/payroll/reports/export/summary/route.ts`

**Kar chie:**
`GET` — aval `requirePayrollActor()` seda mishavad (`401` agar session-e zende/active nabashad). Sepas `exportPayrollSummaryCsv(actor, raw)` seda mishavad ke `assertPayrollExportAccess` ra check mikonad — in RBAC sakht-tar az `assertPayrollReportAccess`-e didan-e UI ast (masalan `ACCOUNTANT` hatta ba `payroll.admin` ejaze-ye export nadarad), pas `403` momken ast hata baraye kesi ke gozaresh-e UI ro mibinad bar migarde. Natije-ye `stream` ro mostaghim dar yek `Response`-e khaam (na `NextResponse.json`) barmigardune, ba header-haye `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="…"`, va `Cache-Control: private, no-store` (jelogiri az cache-e proxy/browser rooye dade-ye mali-e hassas).

**Tabe va export haye asli:**
`GET(request)` → `Response` (CSV stream, na JSON).

**Kojaha estefade mishe va che asari dare:**
Link-e "خروجی خلاصه CSV" dar `export-links.tsx` (dar `reports/summary/page.tsx`) mostaghim be in URL point mikone (`prefetch={false}` ta Next accidentally fetch-e file ro pish az click anjam nadahad).

**Vabastegi ha:**
`exportPayrollSummaryCsv` az `lib/services/payroll/reports/export`.

---

## `app/api/admin/payroll/reports/export/lines/route.ts`

**Kar chie:**
Hamun pattern-e `export/summary`: `requirePayrollActor()` (`401`), `assertPayrollExportAccess` dakhele `exportPayrollLinesCsv(actor, raw)` (`403` agar role ejaze-ye export nadashte bashad — RBAC-e sakht-tar az didan-e gozaresh dar UI), sepas `stream`-e CSV mostaghim dar yek `Response`-e khaam ba hamun header-haye `Content-Type`/`Content-Disposition`/`Cache-Control` bar migardad. `exportPayrollLinesCsv` khodesh mostaghim query mizanad (na `getHistoricalPayrollReport`, chon niaz be sath-e khat dare na run) va az generator estefade mikonad ta radif-be-radif stream shavad — file-e `payroll-lines.csv` bar migardad, hich buffer-e kamel-e CSV dar memory negah dashte nemishavad.

**Tabe va export haye asli:**
`GET(request)` → `Response` (CSV stream).

**Kojaha estefade mishe va che asari dare:**
Link-e "خروجی ردیف‌های حقوق CSV" dar hardo `reports/page.tsx` va `reports/summary/page.tsx`.

**Vabastegi ha:**
`exportPayrollLinesCsv` az `lib/services/payroll/reports/export`.

---

## `app/api/admin/payroll/reports/export/advances/route.ts`

**Kar chie:**
Hamun pattern baraye `exportAdvanceRegisterCsv`: `requirePayrollActor()` (`401`), `assertPayrollExportAccess` dakhele service (`403` agar role ejaze-ye export nadashte bashad), sepas `stream`-e CSV mostaghim dar `Response`-e khaam ba header-haye `Content-Type`/`Content-Disposition`/`Cache-Control`-e monaseb bar migardad. `exportAdvanceRegisterCsv` mostaghim `getAllAdvanceRecoveryRows` ro migirad (ke fetch-all-pages, 100-ta 100-ta, anjam midahad ta OOM nashavad rooye export-e bozorg) va generator-e mosheabeh misazad ta file-e `advance-register.csv` radif-be-radif stream shavad.

**Tabe va export haye asli:**
`GET(request)` → `Response` (CSV stream).

**Kojaha estefade mishe va che asari dare:**
Link-e "خروجی بازیافت مساعده CSV" dar `reports/advances/page.tsx`.

**Vabastegi ha:**
`exportAdvanceRegisterCsv` az `lib/services/payroll/reports/export`.

---

## `app/(app)/admin/payroll/reports/page.tsx`

**Kar chie:**
Server Component-e "gozaresh-e tarikhi" — landing page-e bakhsh-e reports. Filter-ha (`year`, `month`, `status`, `employeeId`) az query-string khande va normalize mishavand, ba'd `getHistoricalPayrollReport` va `listPayrollReportEmployees` movazi fetch mishavand. `pageHref` helper-e local baraye sakht-e link-e pagination hamrah hameye filter-haye active. Faghat yek export-link dashte (`export/lines`) — bar-khalaf `summary/page.tsx` ke do export-link dare, chon in page khodesh amar-e aggregate nadare.

**Tabe va export haye asli:**
`PayrollReportsPage({ searchParams })` — default export.
`normalized`, `pageHref` (local helpers).

**Kojaha estefade mishe va che asari dare:**
Route-e `/admin/payroll/reports` — nav-hub-e bakhsh-e reports, link be `reports/summary` va `reports/advances`.

**Vabastegi ha:**
`requireAuth`, `hasPayrollAdminAccess`/`canExportPayroll` (sub-group A permissions), `getHistoricalPayrollReport`/`listPayrollReportEmployees` (`./summary`), `PayrollExportLinks`/`PayrollReportFilters`/`PayrollHistoryTable`.

---

## `app/(app)/admin/payroll/reports/summary/page.tsx`

**Kar chie:**
Server Component-e "khalaseh-ye hoghugh" — bad az `requireAuth`, agar `hasPayrollAdminAccess(actor)` false bashad `redirect("/dashboard")` mizanad, va agar `canExportPayroll(user.role)` false bashad, link-haye export render nemishavand. Filter-ha (`year`/`month`/`status`/`employeeId`) az query-string khande va be `getPayrollSummary` va `listPayrollReportEmployees` (movazi, `Promise.all`) dade mishavand — agar `getPayrollSummary` `PayrollServiceError("FORBIDDEN")` throw konad (masalan role bad az session taghir karde), safheh crash mikonad (hich `try/catch`-e local nadarad, bar-khalaf `app/(app)/payroll/page.tsx`-e self-service). Namayesh: aggregate-e sath-e bala (7 card) + jadval-e `statusBreakdown` (chand run az har status). Do export-link dare (summary + lines) chon in page ham amar-e aggregate va ham ghablyat-e didan-e ru-be-ru-ye radif-ha ro dare.

**Tabe va export haye asli:**
`PayrollSummaryPage({ searchParams })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route-e `/admin/payroll/reports/summary`. `PayrollSummaryCards` va jadval-e status-breakdown-e local (mostaghim dar page, na component-e jodagane) ro render mikone.

**Vabastegi ha:**
`requireAuth`, `hasPayrollAdminAccess`/`canExportPayroll`, `PAYROLL_RUN_STATUS_LABELS_FA` (constants), `getPayrollSummary`/`listPayrollReportEmployees`, `PayrollExportLinks`/`PayrollReportFilters`/`PayrollSummaryCards`.

---

## `app/(app)/admin/payroll/reports/advances/page.tsx`

**Kar chie:**
Server Component-e "register-e bazyaft-e mo'aseleh". Bad az `requireAuth` va gate-e `hasPayrollAdminAccess` (redirect `/dashboard`), filter-ha az query-string khande mishavand va be `getAdvanceRecoveryRegister`/`listPayrollReportEmployees` (movazi) dade mishavand — service `assertPayrollReportAccess` ra check mikonad (`FORBIDDEN` agar role ejaze nadashte bashad, ke inja be `redirect`/error-boundary miravad, na status-code-e HTTP chon Server Component ast). Tafavot-e mohem ba do page-e digar: default-e filter-e `status` ro **`"PAID"`** mizare (na khali) — chon bazyaft-e mo'aseleh faghat baraye run-haye pardakht-shode ma'ni dare, ama karbar mitoone az query-string in ro override kone. Faghat agar `canExportPayroll(user.role)` true bashad, `PayrollExportLinks` render mishavad.

**Tabe va export haye asli:**
`AdvanceRecoveryReportPage({ searchParams })` — default export.
`pageHref` (local helper).

**Kojaha estefade mishe va che asari dare:**
Route-e `/admin/payroll/reports/advances`. `AdvanceRegisterTable` ro render mikone.

**Vabastegi ha:**
`requireAuth`, `hasPayrollAdminAccess`/`canExportPayroll`, `getAdvanceRecoveryRegister` (`../advances`), `listPayrollReportEmployees` (`../summary`), `PayrollExportLinks`/`PayrollReportFilters`/`AdvanceRegisterTable`.

---

## `components/payroll/reports/summary-cards.tsx`

**Kar chie:**
Grid-e 7 card-e amari (Server-agnostic, faghat presentational, hich fetch/mutation nemikonad): tedad-karmand, tedad-e ejra, jam-e nakhales/kosurat/mo'aseleh/khales, va `paymentStatus` (tarjome-shode be "بدون داده"/"ترکیبی"/label-e status az `PAYROLL_RUN_STATUS_LABELS_FA`). `summary`-e vorodi mostaghim natije-ye `getPayrollSummary` ast (aggregate-e sath-e bala + `statusBreakdown`), pas component faghat map/format mikonad, hich mahasebe-ye jadid anjam nemidahad. `amount()` az `Intl.NumberFormat("fa-IR")` estefade mikone (na `toLocaleString` mostaghim mesle sayer component-ha — hamun natije, syntax-e motefavet). Har card yek `<dt>`/`<dd>` sadeh ast bedune icon ya rang-e khas — layout-e grid faghat az Tailwind (`grid-cols-*`) miad, hich chart/visualization-e digar dar in component nist.

**Tabe va export haye asli:**
`PayrollSummaryCards({ summary })` — component.

**Kojaha estefade mishe va che asari dare:**
`reports/summary/page.tsx`.

**Vabastegi ha:**
`PAYROLL_RUN_STATUS_LABELS_FA` az constants.

---

## `components/payroll/reports/history-table.tsx`

**Kar chie:**
Jadval-e list-e run-haye tarikhi ba 8 sotoon (dore, shomare-e link-dar be detail, status, karmand, nakhales, kosurat, mo'aseleh, khales+currency). Sadeh, bedun-e state — faghat props-driven presentation: `items`-e vorodi mostaghim natije-ye `getHistoricalPayrollReport` ast (Decimal-ha az ghabl be `string` serialize-shode), va component faghat `.map()` mikonad be radif-haye `<tr>` — hich fetch, sort, ya filter-e ezafei dar khod-e component anjam nemishavad, hameye anha az query-string dar `reports/page.tsx` control mishavand. Status-e har run az `PAYROLL_RUN_STATUS_LABELS_FA[status]` (label-e Farsi-e sadeh, na badge-e rangi) namayesh dade mishavad.

**Tabe va export haye asli:**
`PayrollHistoryTable({ items })` — component.

**Kojaha estefade mishe va che asari dare:**
`reports/page.tsx`.

**Vabastegi ha:**
`PAYROLL_RUN_STATUS_LABELS_FA` az constants.

---

## `components/payroll/reports/advance-register-table.tsx`

**Kar chie:**
Jadval-e list-e radif-haye bazyaft-e mo'aseleh — 8 sotoon (karmand, shenase-ye mo'aseleh, mablagh-e avvalie, manedeh-ye fe'li, mablagh-e bazyaft, shomare-ye ejra, dore, vaziat). `items`-e vorodi mostaghim natije-ye `getAdvanceRecoveryRegister` ast (ba `originalBalance`/`outstandingBalance`/`advanceStatus`-e batch-lookup-shode az service), pas component faghat presentational ast, hich query-e ezafei nemizanad. `amount()` local `null`-safe ast (`"—"` agar value null bashe — chon `originalBalance`/`outstandingBalance` mitoonand null bashand agar `salaryAdvance` marboote digar vojood nadashte bashe, masalan hazf-shode). Sotoon-e "vaziat" status-e `PayrollRun`-e marboote ast (`PAYROLL_RUN_STATUS_LABELS_FA`), na status-e khod-e `SalaryAdvance` — chon default-e page-e parent (`reports/advances/page.tsx`) filter-e `status: "PAID"` migozarad, in sotoon dar amal aksaran hamun label ra tekrar mikonad magar caller filter ra override kone.

**Tabe va export haye asli:**
`AdvanceRegisterTable({ items })` — component.

**Kojaha estefade mishe va che asari dare:**
`reports/advances/page.tsx`.

**Vabastegi ha:**
`PAYROLL_RUN_STATUS_LABELS_FA` az constants.

---

## `components/payroll/reports/report-filters.tsx`

**Kar chie:**
Form-e moshtarak-e filter-e se-tayi-ye gozaresh (year/month/status/employeeId), estefade shode dar har se report-page. Server-driven ast — `<form action={action}>` GET-submit sade (bedun-e JS/client-state), na `useRouter`/`onChange` mesle `run-filters.tsx`. `action` prop mokhtalef ast baraye har page (`/admin/payroll/reports`, `.../summary`, `.../advances`) ta submit be hamun page-e mabda' bargarde.

**Tabe va export haye asli:**
`PayrollReportFilterValues` (type, export-shode baraye reuse dar page-ha va `export-links.tsx`).
`PayrollReportFilters({ action, values, employees })` — component.

**Kojaha estefade mishe va che asari dare:**
Har se report-page (`page.tsx`, `summary/page.tsx`, `advances/page.tsx`).

**Vabastegi ha:**
`PAYROLL_RUN_STATUS_LABELS_FA` az constants.

---

## `components/payroll/reports/export-links.tsx`

**Kar chie:**
Sakht-e link-haye CSV-export ba hamun query-string-e filter-haye jari (`values`) monzam be `path`-haye moteghayer (per-page: yeki, do, ya se link, bar-hasab-e `exports` prop). Component hich fetch/mutation nemikonad — faghat `<Link href={"${path}?${queryString}"}>` misazad ta URL-e download hamun filter-haye active-e safheh (year/month/status/employeeId) ra hamrah dashte bashad. `prefetch={false}` rooye har `<Link>` ta Next.js pish-fetch-e file-e CSV ro anjam nadahad (jelogiri az download-e nakhaste-e ghayr-zaruri) — click-e vaghei-e karbar ast ke `GET`-e route-e `reports/export/*` ra trigger mikonad va browser-e vaghei file ra download mikonad.

**Tabe va export haye asli:**
`PayrollExportLinks({ values, exports })` — component; `exports: Array<{ path, label }>`.

**Kojaha estefade mishe va che asari dare:**
Har se report-page, faghat vaghti `canExportPayroll(user.role)` true bashad render mishavad (page khodesh in check ro mikonad ghabl az render-e component).

**Vabastegi ha:**
`PayrollReportFilterValues` (type-e local az `./report-filters`).

---

## `lib/services/payroll/employee/access.ts`

**Kar chie:**
Hamtaye `runs/events.ts` baraye layer-e self-service — audit-e dual-write baraye `PayrollAccessEvent` (`PAYSLIP_VIEWED`, `PAYSLIP_DOWNLOADED`). `resolveRunId` helper-e local, agar `runId` mostaghim dade nashode bashad, az ru-ye `lineId` peida mikonad (baraye link-e audit be run, na faghat khat). Hardo `write*` tabe hamzaman ye `PayrollAccessEvent` domain-row va ye `AuditEvent` ba `sensitivity: "SENSITIVE"` (bar-khalaf `runs/events.ts` ke `"INTERNAL"` ast — chon dide-shodan/download-e hoghugh-e shakhsi hassas-tar az taghir-e workflow-e edari ast) misazand. Hamun pattern-e `db === prisma` → transaction-e jadid, dar gheyr-in-soorat reuse.

**Tabe va export haye asli:**
`recordPayslipViewed(db, { lineId, actorId, source?, runId? })` → `PayrollAccessEvent`.
`recordPayslipDownloaded(db, { lineId, actorId, source?, meta?, runId? })` → `PayrollAccessEvent`.

**Kojaha estefade mishe va che asari dare:**
`employee/queries.ts` (`getMyPayrollLine`) → `recordPayslipViewed` har bar karmand jozieat-e fish ro bebine. `pdf/download.ts` (`downloadMyPayslip`) → `recordPayslipDownloaded` har bar PDF-e vagheI download beshe (na `ensureMyPayslipArtifact` ke faghat generate mikone bedune download-audit — comment-e khodesh sarih mige "no download audit"). Agar in file-ha seda nashan, hich radi az didan/download-e fish-e hoghugh-e karmandan sabt nemishe — in yek ghap-e compliance/privacy jeddi ast baraye dade-ye hassas-e mali.

**Vabastegi ha:**
`appendAuditEvent` az Audit module. `DbClient`, `prisma`.

---

## `lib/services/payroll/employee/permissions.ts`

**Kar chie:**
In file kolle model-e RBAC-e self-service ro dar yek tabe khalaseh mikone: dastresi be self-service **faghat** az tarigh-e vojood-e `EmployeeProfile`-e link-shode be `userId`-e actor ast, na az ru-ye role. `requireEmployeePayrollProfile` profile ro az ru-ye `actor.id` (session-e mostaghim, na parameter-e ghabel-taghir) peida mikone — comment sarih mige "callers cannot choose an employeeId or userId" ke yani hich API/action nemitoone be jaye khodesh, fish-e karmand-e digari ro darkhast kone. Agar profile nabashad ya `user.isActive` false bashad, `FORBIDDEN` throw mishe — yek karmand-e ghayr-fa'al (masalan akhraj-shode) fori dastresi ro az dast midahad hata agar session-esh hanooz zende bashad.

**Tabe va export haye asli:**
`EmployeePayrollProfile` (type, az return-e `findEmployeeProfileByUserId` estekhraj shode ba `NonNullable`).
`requireEmployeePayrollProfile(db, actor)` → profile; nabudan ya inactive → `FORBIDDEN`.

**Kojaha estefade mishe va che asari dare:**
`employee/queries.ts` (do tabe), `pdf/download.ts` (do tabe) hameshun avval in ro seda mizanan ghabl az har query-e digar — yani hich khati bedun-e in gate khande nemishe. Agar in check hazf beshe ya `isActive` check bardashte beshe, kolle model-e "faghat sahebe khodesh" az bein mire va data-leak-e beyn-karmandi ehtemali mishe.

**Vabastegi ha:**
`findEmployeeProfileByUserId` az `./repository`. `PayrollServiceError` az `../errors`.

---

## `lib/services/payroll/employee/queries.ts`

**Kar chie:**
Do query-e asli-e self-service, hardo dakhele `prisma.$transaction` (baraye consistency-e profile-lookup + data-fetch). `serializeHistoryLine` generic-e Decimal-to-string ast (reuse-shode beyn history va detail). `listMyPayrollHistory` faghat khat-haye `run.status === "PAID"` ro barmigardune — DRAFT/GENERATED/IN_REVIEW/… hich vaght baraye karmand ghabl-e pardakht namayan nistan, hata agar khat-e khodesh bashe (in guard dar `repository.ts` `findPaidPayrollLines` hardcode shode, na inja). `getMyPayrollLine` yek khat-e vahed migirad ba `findOwnedPaidPayrollLine` (hamzaman `employeeId` va `PAID` status check mikone dar yek query) — agar khat vojood nadashte bashad YA motaalegh be karmand-e digari bashad YA hanoz PAID nashode bashad, natije yeksan `null` ast va comment sarih mige "Deliberately do not reveal whether another employee's line exists" (yani hamishe `NOT_FOUND` generic, na `FORBIDDEN` — jelogiri az enumeration-e id-haye vaghei-e digaran). Movafaghiyat, `recordPayslipViewed` audit misazad.

**Tabe va export haye asli:**
`listMyPayrollHistory(actor, raw)` → `{ items, total, page, pageSize, filters }`.
`getMyPayrollLine(actor, lineId, options?)` → jozieat-e kamel-e khat (base salary, items, …) + audit-e view.

**Kojaha estefade mishe va che asari dare:**
`app/api/payroll/route.ts`, `app/api/payroll/[lineId]/route.ts` (`source: "API"`). `app/(app)/payroll/page.tsx`, `[lineId]/page.tsx` mostaghim seda mizanan (`source: "PAGE"`). `lib/actions/payroll-employee.ts` (`source: "ACTION"`) — se masir-e mokhtalef ba `source` motefavet baraye tafkik-e audit-e "az kojaa didan shode".

**Vabastegi ha:**
`myPayslipListQuerySchema`, `payslipLineIdParamSchema` az validations. `recordPayslipViewed` az `./access`. `requireEmployeePayrollProfile` az `./permissions`. `countPaidPayrollLines`, `findOwnedPaidPayrollLine`, `findPaidPayrollLines` az `./repository`.

---

## `lib/services/payroll/employee/repository.ts`

**Kar chie:**
Query-shape-ha va DB-access-e paeen-tarin-sath baraye self-service. `employeePayrollHistorySelect` select-e sabok (baraye list) va `employeePayrollDetailSelect` (ezafe: baseSalary, earningsTotal, notes, items, **`payslipArtifact`**) baraye detail. Enclude-shodan-e `payslipArtifact` dar select mohem ast — `[lineId]/page.tsx` az ru-ye vojood-e in ro tashkhis mide "PDF az ghabl amade shode ya na" bedun-e query-e jodagane. `findEmployeeProfileByUserId` mostaghim `userId` (unique) ro migardad — yek karmand faghat yek `EmployeeProfile` dare. `countPaidPayrollLines`/`findPaidPayrollLines`/`findOwnedPaidPayrollLine` hameshun hardcode `run: { status: "PAID" }` dar where-clause daran (na parameter-e ghabel-taghir) — in yek design-choice-e amdi ast: safety az tarigh-e repository, na faghat service, ta agar service-e jadidi in repository-toabe ro reuse kone, ehtemal-e forgetting-the-PAID-filter kamtar beshe.

**Tabe va export haye asli:**
`employeePayrollHistorySelect`, `employeePayrollDetailSelect` — Prisma select object-ha.
`findEmployeeProfileByUserId(db, userId)` → profile ya `null`.
`countPaidPayrollLines(db, employeeId, periodFilter)` → number.
`findPaidPayrollLines(db, employeeId, periodFilter, pagination)` → array.
`findOwnedPaidPayrollLine(db, lineId, employeeId)` → khat ya `null`.

**Kojaha estefade mishe va che asari dare:**
`employee/permissions.ts`, `employee/queries.ts` mostaghim in select/query-ha ro estefade mikonan. Agar `status: "PAID"` az in file bardashte beshe (masalan tosee-dahande-i bekhad "faghat filter dar service bashe"), khat-haye DRAFT/IN_REVIEW mitoonan tasadofan dar self-service leak beshan.

**Vabastegi ha:**
`Prisma` types, `DbClient`.

---

## `lib/services/payroll/pdf/generator.ts`

**Kar chie:**
PDF-generator-e RTL-e Farsi ba `pdfkit`. Chalesh-e asli: `pdfkit` az RTL/Arabic-shaping bomi poshtibani nemikone, pas `rtl()` az `arabic-persian-reshaper` (`PersianShaper.convertArabic`) baraye shape-kardan-e horoof-e Farsi (chasbandegi-e horoof) estefade mikone, ba'd `Array.from(shaped).reverse().join("")` — chon `pdfkit` text ro chap-be-rast render mikone, motn-e Farsi-e shaped ro bayad manually **ma'kus** kard ta visual-e RTL-e dorost dashte bashe (bedun-e vaghei GSUB-shaping-e font). `writeRight()` helper-e ekhtesasi baraye align-e rast (`x = xRight - width`) chon `pdfkit` khodesh align-e RTL nadare. Font-e sabet `Vazirmatn-Regular.ttf` az `assets/fonts/` load mishavad (mostaghim path, na system-font — deployment bayad in file ro dashte bashad). PDF layout: header (nam-e sherkat, "فیش حقوقی کارکنان", dore, shomare-ejra, tarikh-pardakht) → jodakonande → etelaate karmand (nam, shomare-personeli, hesab-e maskshode-e ekhtiyari) → jadval-e item-ha (mablagh chap-align be soorat Latin-numeral, nou'/label rast-align be Farsi) ba pagination-e dasti (`if (y > doc.page.height - 120) doc.addPage()`) → jodakonande → totals (5 radif) → do jomle-ye hoshdar-e sabet → yaddasht-e ekhtiyari agar bashad.

**Tabe va export haye asli:**
`PayslipPdfItem`, `PayslipPdfInput` (type-ha).
`generatePayslipPdf(input)` → `Promise<Buffer>` — PDF-e kamel dar memory (na stream-e file, chon dar `pdf/storage.ts` mostaghim buffer be storage save mishavad).

**Kojaha estefade mishe va che asari dare:**
`pdf/download.ts` (do tabe: `downloadMyPayslip`, `ensureMyPayslipArtifact`) faghat vaghti artifact-e cache-shode vojood nadare in ro seda mizanad (lazy generate-once). Agar font-e Vazirmatn nabashad ya path-esh avaz beshe, generate-e PDF fail mishavad va download-e karmand 500 migirad.

**Vabastegi ha:**
`arabic-persian-reshaper` (npm) baraye shaping. `pdfkit` baraye rendering. `node:path`, `node:stream` (Node-only — in file dar Edge runtime kar nemikonad).

**Noktee mohem:**
Do jomle-ye hoshdar-e sabet dar payin-e har fish ("این سند بر اساس اقلام ثبت‌شده... محاسبه مجدد نمی‌شود" va "در صورت ابطال اجرای حقوق، فیش از دسترس کارمند خارج می‌شود") comment-e implicit-e mohem-i darand: PDF snapshot-e immutable ast va ba void-shodan-e run, artifact hazf mishavad (`pdf/cleanup.ts`) — in do jomle in raftar ro be karmand ettela midahand.

---

## `lib/services/payroll/pdf/storage.ts`

**Kar chie:**
Layer-e persistence-e PDF (mostaghel az generation). `payslipStoragePath(lineId)` masir-e sabet `payroll/payslips/${lineId}.pdf` misazad. `buildPayslipFileName` nam-e file-e download-shode ro misazad (`payslip-{employeeNumber}-{year}-{month}.pdf`, ba sanitize-e `employeeNumber` ba regex baraye jelogiri az path-traversal/special-chars dar filename). `savePayslipArtifact` PDF ro be `getStorageProvider()` (private storage — comment "Never returns absolute paths to API/UI callers" sarih ast) mineveisad, ba'd `upsert` rooye `PayslipArtifact` (unique-per-`lineId`) — agar `P2002` (race-e do-request-e hamzaman) bokhore, artifact-e mojood-e taze-neveshte-shode ro peida mikone va barmigardune (idempotent-e sakht); agar hich chi peida nashod, file-e taze-save-shode ro delete mikone (`storage.delete(...).catch(() => undefined)` — cleanup-e best-effort) va error ro rethrow mikone (jelogiri az orphan-file dar storage).

**Tabe va export haye asli:**
`payslipStoragePath(lineId)`, `buildPayslipFileName({ employeeNumber, year, month })` — helper-haye pure.
`findPayslipArtifact(db, lineId)` → row ya `null`.
`savePayslipArtifact(db, { lineId, buffer, fileName, generatedById })` → artifact row.
`readPayslipArtifactBytes(artifact)` → `Buffer | null` (agar file rooye storage vojood nadashte bashad, `null`; agar vojood dashte ama khandane nashe, throw `NOT_FOUND`).

**Kojaha estefade mishe va che asari dare:**
`pdf/download.ts` hameye 4 tabe ro estefade mikone. `pdf/cleanup.ts` `payslipStoragePath` ro (fallback agar artifact-row nabashad) estefade mikone.

**Vabastegi ha:**
`getStorageProvider` az `@/lib/providers/storage` (Shared storage abstraction). `PayrollServiceError` az `../errors`.

---

## `lib/services/payroll/pdf/download.ts`

**Kar chie:**
Orchestration-e "lazy-generate-and-cache" baraye payslip PDF-ha — do tabe-ye movazi ba hadaf-e motefavet. `downloadMyPayslip` (baraye API-e vaghei-e download): profile+khat ro tayid mikonad (`employeeId` + `status: PAID`), agar artifact-e ghabli vojood dashte bashad **va file-e vaghei rooye storage hanooz vojood dashte bashad** (`storage.exists`), az cache estefade mikone (`cached = true`); dar gheyr-in-soorat (artifact nabud ya file gom-shode-az-storage) az no `generatePayslipPdf` misazad va save mikonad. Dar payan, `recordPayslipDownloaded` audit misazad hamrah meta (`cached`, `fileName`, `sizeBytes`) — pas har download, cache-hit bashad ya na, hamishe audit mishavad. `ensureMyPayslipArtifact` (baraye server action-haye ke faghat mikhahand URL-e download-e amade-ro bargardanand, bedun-e stream-e vaghei-e bytes) hamun logic-e cache-check ro dare ama **hich audit-e download nemisaze** — audit-e vaghei faghat vaghti route-e `download/route.ts` (ke `downloadMyPayslip` seda mizane) vaghean bytes ro barmigardune anjam mishavad. In do-marhale-i budan (action → ensure-artifact-and-get-URL, browser → GET-e vaghei-e download) baraye jelogiri az server-action-ha mahdudiyat-e size-e response-e Next.js dar streaming-e binary ast.

**Tabe va export haye asli:**
`PayslipDownloadResult` (type — `PrivateFileDescriptor & { cached: boolean }`).
`downloadMyPayslip(actor, lineId)` → file descriptor kamel + audit.
`ensureMyPayslipArtifact(actor, lineId)` → `{ lineId, fileName, sizeBytes, downloadPath, cached }` (URL-e nesbi, bedun-e audit).

**Kojaha estefade mishe va che asari dare:**
`app/api/payroll/[lineId]/download/route.ts` → `downloadMyPayslip`. `lib/actions/payroll-employee.ts` (`downloadPayslipAction`) → `ensureMyPayslipArtifact`, ba'd client (`payslip-download-button.tsx`) `window.location.assign(downloadPath)` mikone ta browser-e vaghei GET-e download ro bezanad va audit-e vaghei sabt beshe.

**Vabastegi ha:**
`generatePayslipPdf` az `./generator`. `buildPayslipFileName`, `findPayslipArtifact`, `readPayslipArtifactBytes`, `savePayslipArtifact` az `./storage`. `recordPayslipDownloaded` az `../employee/access`. `requireEmployeePayrollProfile` az `../employee/permissions`. `getStorageProvider` az Shared. `PrivateFileDescriptor` az `@/lib/providers/storage/download`.

---

## `lib/services/payroll/pdf/cleanup.ts`

**Kar chie:**
Cleanup-e best-effort baraye vaghti run-i az PAID be VOIDED miravad — payslip PDF-hayesh digar nabayad az self-service ghabel-dastresi bashand. `cleanupPayslipArtifact(lineId)` file ro az storage delete mikonad (agar delete fail beshe, faghat `console.warn`, exception nist) va agar `PayslipArtifact` row vojood dashte bashad, hazfesh mikonad — comment sarih mige "Does not touch PayrollAccessEvent history" yani tarikhche-ye kie kie fish ro dide/download karde HAMCHENAN baghi mimanad (audit-e tarikhi immutable ast, faghat file-e vaghei pak mishavad). `cleanupRunPayslipArtifacts(runId)` roo hameye khat-haye ye run loop mizanad va per-line failure-ha ro joda joda log mikonad va edame midahad (yek khataye ye file kolle cleanup ro nemishkanad) — natije-ye `{ attempted, failed }` baraye caller (mesalan `void.ts`) baraye log-e khalaseh.

**Tabe va export haye asli:**
`cleanupPayslipArtifact(lineId)` → `Promise<void>`, hich vaght throw nemikonad (khataha khodesh dar darun swallow mishavand).
`cleanupRunPayslipArtifacts(runId)` → `{ attempted: number; failed: number }`.

**Kojaha estefade mishe va che asari dare:**
`lib/services/payroll/runs/void.ts` (sub-group D) faghat vaghti `fromStatus === "PAID"` bashad, be soorat fire-and-forget (`void cleanupRunPayslipArtifacts(runId).then(...).catch(...)`) seda mizanad — agar in seda-zadan hazf beshe, PDF-haye run-e void-shode hamchenan dar storage/DB baghi mimanand va (agar `PayslipArtifact` row hanooz vojood dashte bashad) `[lineId]/page.tsx` mitavanad hanooz "فایل فیش آماده است" neshan bedahad, dar hali ke run digar VOIDED ast — comment-e in file va void.ts sarih migoyad in yek gap-e shenakhte-shode ast, na bug.

**Vabastegi ha:**
`getStorageProvider` az Shared. `payslipStoragePath` az `./storage`. `prisma`.

---

## `lib/services/payroll/notify-payslip.ts`

**Kar chie:**
Notify-e jodagane az `notify.ts` (chon in yek notify-e **per-line** ast, na per-run). `notifyPayrollPayslipReady(runId, actor)` bad az commit-e `payPayrollRun` seda mishavad — run ro ba tamam-e `lines` (va `employee.user`) migirad, tayid mikonad `run.status === "PAID"` (double-check dar barabar-e race — agar run digar PAID nabashad, hich agahi-i ferestade nemishavad), va **be ezaye har khat-e run yek notification-e joda** be `PAYROLL_PAYSLIP_READY` seda mizanad (na yek notify-e vahed baraye kol-e run mesle `notifyPayrollPaid`) — chon gerande-ha karmandan-e mokhtalef hastan, har kodam faghat bayad az fish-e KHODESH khabar dar biavarand. Karmandane bedune `userId` (profile-e vaghean link-nashode) ya `user.isActive === false` skip mishavand.

**Tabe va export haye asli:**
`notifyPayrollPayslipReady(runId, actor)` — void, fire-and-forget.

**Kojaha estefade mishe va che asari dare:**
`lib/services/payroll/runs/pay.ts` (sub-group D) bad az `notifyPayrollPaid` seda mizanad. `href: /payroll/{lineId}` mostaghim be page-e detail-e self-service link mikonad — agar in URL avaz beshe (masalan route-e self-service jaba-ja beshavad), link-e agahi-haye ghadimi-ye zakhire-shode ghalat mishavand.

**Vabastegi ha:**
`recipientIds`, `safeEmitNotification` az Notifications module. `prisma`.

---

## `lib/actions/payroll-employee.ts`

**Kar chie:**
Se server action baraye self-service-e karmand, hameshun `"use server"`, hamun pattern-e error-mapping-e Farsi ke `lib/api/payroll.ts` (sub-group A) baraye API-route-ha darad — ama in file mostaghel ast (na reuse az `lib/api/payroll.ts`, chon actions niaz be `NextResponse` nadaran, faghat plain object). `actor()` helper-e local `requireAuth()` ro seda mizanad va `{ id, role }` sadeh barmigardanad (na `appRoleId` — self-service RBAC mostaghim az `EmployeeProfile` ast, na az App Role catalog). `mapError` `UnauthorizedError` (az Auth) va `PayrollServiceError` (az Payroll) ro be `{ code, message }`-e Farsi tarjome mikonad.

**Tabe va export haye asli:**
`PayrollEmployeeActionResult<T>` (type — union-e ok/fail).
`listMyPayrollHistoryAction(raw)` → wrapper-e `listMyPayrollHistory`.
`getMyPayrollLineAction(lineId)` → wrapper-e `getMyPayrollLine` ba `source: "ACTION"`.
`downloadPayslipAction(lineId)` → wrapper-e `ensureMyPayslipArtifact` — barmigardune `downloadPath`, na bytes-e vaghei.

**Kojaha estefade mishe va che asari dare:**
`payslip-download-button.tsx` (`downloadPayslipAction`) — component-e client-e tanha ke in file-ro seda mizanad. `listMyPayrollHistoryAction`/`getMyPayrollLineAction` currently export shodan ama page-ha (`app/(app)/payroll/**`) mostaghim service-ha ro seda mizanand (Server Component), pas in do action beeshtar baraye ayande/client-side re-fetch dar nazar gerefte shodan.

**Vabastegi ha:**
`requireAuth`, `UnauthorizedError` az Auth module. `getMyPayrollLine`, `listMyPayrollHistory` az `../services/payroll/employee/queries`. `PayrollServiceError` az `../services/payroll/errors`. `ensureMyPayslipArtifact` az `../services/payroll/pdf/download`.

---

## `app/api/payroll/route.ts`

**Kar chie:**
`GET` — tarikhche-ye fish-haye khodam. Hamun `requirePayrollActor`/`payrollErrorResponse` (sub-group A) estefade mishavad — jaleb ast ke in helper-e "admin-oriented"-e API baraye self-service ham reuse shode (chon `requirePayrollActor` faghat session-e zende/active ro check mikonad va `401` midahad agar nabashad; RBAC-e vagheI-e "faghat karmand-e sahebe khodesh" dar service ba `requireEmployeePayrollProfile` anjam mishe — `403` FORBIDDEN agar `EmployeeProfile` nabashad ya `user.isActive` false bashad). Query-string be `listMyPayrollHistory(actor, raw)` dade mishavad, ke faghat khat-haye `run.status === "PAID"` ra bar migardanad — DRAFT/GENERATED/IN_REVIEW hich vaght baraye karmand namayan nistan hata agar khat-e khodesh bashad.

**Tabe va export haye asli:**
`GET(request)` → `{ items, total, page, pageSize, filters }`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/payroll/page.tsx` mostaghim service ro seda mizanad; in route baraye client-consumer.

**Vabastegi ha:**
`listMyPayrollHistory` az `lib/services/payroll/employee/queries`.

---

## `app/api/payroll/[lineId]/route.ts`

**Kar chie:**
`GET` — jozieat-e yek fish-e khodam. `requirePayrollActor()` aval seda mishavad (`401` agar session-e zende/active nabashad), sepas `getMyPayrollLine(actor, lineId, { source: "API" })` seda mishavad — service aval `requireEmployeePayrollProfile` ra check mikonad (`403` agar profile-e karmand nabashad ya `isActive` false bashad), ba'd `findOwnedPaidPayrollLine` ra migirad ke hamzaman `employeeId` va `status: PAID` ra check mikonad. Agar khat vojood nadashte bashad YA motaalegh be karmand-e digari bashad YA hanoz PAID nashode bashad, natije yeksan `404` (NOT_FOUND) ast — service amdan `FORBIDDEN` bar nemigardanad ta enumeration-e id-haye vaghei-e digaran jelogiri shavad. Movafaghiyat, `{ line }` bar migardad va yek `PayrollAccessEvent` (`PAYSLIP_VIEWED`, `source: "API"`) audit misazad.

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{ line }`.

**Kojaha estefade mishe va che asari dare:**
Fetch-e client-e ehtemali; `[lineId]/page.tsx` mostaghim service ro seda mizanad ba `source: "PAGE"`.

**Vabastegi ha:**
`getMyPayrollLine` az `lib/services/payroll/employee/queries`.

---

## `app/api/payroll/[lineId]/download/route.ts`

**Kar chie:**
`GET` — download-e vaghei-e bytes-e PDF. `requireEmployeePayrollProfile` dakhele `downloadMyPayslip(actor, lineId)` aval check mishavad (`403` agar profile-e karmand nabashad ya `isActive` false bashad), sepas khat-e `PAID`-e sahebe khodesh peida mishavad (`404` agar nabashad — hamun pattern-e "generic not-found" baraye jelogiri az enumeration). `downloadMyPayslip` file descriptor migirad — agar `PayslipArtifact` az ghabl vojood dashte bashad va file rooye storage hanooz mojood bashad az cache estefade mikonad, dar gheyr in soorat `generatePayslipPdf` ra az no seda mizanad. Ba'd `privateFileDownloadResponse` (Shared storage helper) response-e binary-e vaghei ba header-haye monaseb (`Content-Disposition`, mime-type) misazad. Header-e ekhtesasi `X-Payslip-Cached` ezafe mishavad (`"1"`/`"0"`) — signal baraye debugging/monitoring aya PDF az cache amade ya taze-generate shode. Hamin farakhani, sarf-e nazar az cache-hit budan, hamishe yek `PayrollAccessEvent` (`PAYSLIP_DOWNLOADED`) audit misazad.

**Tabe va export haye asli:**
`GET(_request, ctx)` → `Response` (binary PDF stream).

**Kojaha estefade mishe va che asari dare:**
`payslip-download-button.tsx` `window.location.assign(downloadPath)` mikonad ke browser mostaghim in URL ro GET mikonad — in yek navigation-e vaghei ast, na `fetch`, chon PDF bayad be soorat file-download dar browser ejra beshavad.

**Vabastegi ha:**
`privateFileDownloadResponse` az `@/lib/providers/storage/download` (Shared). `downloadMyPayslip` az `lib/services/payroll/pdf/download`.

---

## `app/(app)/payroll/page.tsx`

**Kar chie:**
Server Component-e "سوابق حقوق من" — list-e fish-haye pardakht-shode-e khod-e karmand. `try/catch` mostaghim rooye `listMyPayrollHistory` gozashte shode: `FORBIDDEN` (yani karmand-profile nadarad — masalan naghsh-e edari-e sirf) redirect `/dashboard`; `VALIDATION` (masalan `page` ghayr-adadi) redirect be `/payroll` (pak-kardan-e query-e ghalat); har khataye digar rethrow (crash-e vaghei, na silent). Filter-e `year`/`month` GET-form-e sadeh (bedun JS).

**Tabe va export haye asli:**
`EmployeePayrollPage({ searchParams })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route-e `/payroll` — nogh-te-ye vorood-e self-service dar nav (link az sayer bakhsh-ha, masalan dashboard, be inja mizanand).

**Vabastegi ha:**
`requireAuth` (Auth). `listMyPayrollHistory` az `lib/services/payroll/employee/queries`. `PayrollServiceError` az `lib/services/payroll/errors`.

---

## `app/(app)/payroll/[lineId]/page.tsx`

**Kar chie:**
Server Component-e jozieat-e yek fish. Error-mapping motefavet az `page.tsx`-e list: `FORBIDDEN` → redirect `/dashboard`, ama `NOT_FOUND` **va** `VALIDATION` hardo → `notFound()` (404-e vaghei-e Next.js, na redirect) — chon jozieat-e ye khat-e mo'ayan agar vojood nadashte bashad (ya karmand nist ya id ghalat ast) manteghi-tar ast 404 bashe ta redirect-e khamush. Ba'd az `getMyPayrollLine` (ba `source: "PAGE"` — moje-e audit "این کاربر صفحه را باز کرد"), namayesh-e kamel: header + dokme-ye download, 4-tayi-e amar-e sath-bala, jadval-e item-ha, 5-tayi-e totals, va card-e "فایل فیش آماده است" **faghat agar** `line.payslipArtifact` vojood dashte bashad (be jaye query-e jodagane).

**Tabe va export haye asli:**
`EmployeePayrollDetailPage({ params })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route-e `/payroll/[lineId]`. `PayslipDownloadButton` ro render mikonad.

**Vabastegi ha:**
`requireAuth`, `PAYROLL_LINE_ITEM_KIND_LABELS_FA` (constants), `getMyPayrollLine`, `PayrollServiceError`, `PayslipDownloadButton`.

---

## `components/payroll/self-service/payslip-download-button.tsx`

**Kar chie:**
Client component-e tak-dokme baraye download. `useTransition` baraye state-e pending (bedune manual `useState(loading)`). `onClick` `downloadPayslipAction` ro seda mizanad (ensure-artifact, faghat URL migirad — hich bytes-e vaghei inja monaghel nemishavad), va agar movafagh bashad `window.location.assign(result.data.downloadPath)` mikonad — in yek navigation-e vaghei-e browser ast (na fetch/blob), yani `GET /api/payroll/[lineId]/download` mostaghim tavassot-e browser seda mishavad va PDF be soorat file-download-e native namayesh dade mishavad. Agar action fail beshe, error-e Farsi neshan dade mishavad be jaye navigation.

**Tabe va export haye asli:**
`PayslipDownloadButton({ lineId })` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/payroll/[lineId]/page.tsx` — tanha masraf-konande.

**Vabastegi ha:**
`downloadPayslipAction` az `lib/actions/payroll-employee.ts`.
