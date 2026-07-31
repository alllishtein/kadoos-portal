# Finance — report va export (ghesmat 2)

In file service-haye `lib/services/financial/reports/*` ra tozih midahad: filter-e report, aggregate-e amar, bundle-e API, va CSV export. Label-ha kamelan Finglish-an.

## `lib/services/financial/reports/index.ts`

**Kar chie:**
In file yek "barrel" (public entry point) ast baraye kol-e pooshe-ye `reports/` — hich mantegh-e khodesh nadarad, faghat exports-e panj file-e digar (`bundle.ts`, `export.ts`, `csv.ts`, `filters.ts`, `aggregate.ts`) ra dar yek ja jam mikonad va dobare export mikonad. Hadaf in ast ke consumer-haye biroon (masalan `lib/actions/financial.ts` ya `app/api/admin/financial/reports/route.ts`) faghat yek path-e vahed (`@/lib/services/financial/reports`) ra import konand, bedune niaz be danestan-e inke har tabe dar kodum sub-file-e dakheli zendegi mikonad. Agar file-e jadidi be pooshe-ye `reports/` ezafe beshavad, bayad export-e an ham inja ezafe beshavad — dar gheyr in soorat consumer-haye biroon be an dastresi nadarand magar inke mostaghim path-e dakheli-e file ra import konand.

**Tabe va export haye asli:**
`getFinanceReports`, `FinanceReportBundle` (type) — az `./bundle`.
`exportFinanceSummaryCsv`, `exportFinanceTransactionsCsv` — az `./export`.
`createCsvStream`, `csvCell`, `csvRow` — az `./csv`.
`parseFinanceReportQuery`, `buildFinanceReportWhere`, `FINANCE_REPORT_DEFAULT_MONTHS`, `FINANCE_REPORT_MAX_MONTHS` — az `./filters`.
`aggregateFinanceReports` — az `./aggregate`.
Hich kodum az inha dar khod-e `index.ts` ta'rif nashodand — faghat re-export hastand, pas "success/failure"-e vaghei mostaghim be tabe-e asli-e har kodam bar migarde (tozih-e komel dar section-haye jodagane-ye har file).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/financial.ts` `getFinanceReports` ra az hamin `@/lib/services/financial/reports` import mikonad (na az `./bundle` mostaghim). `app/api/admin/financial/reports/route.ts` hamintor. `app/api/admin/financial/reports/export/summary/route.ts` va `.../transactions/route.ts` bar-aks, mostaghim az `@/lib/services/financial/reports/export` import mikonand (na az `index.ts`) — yani estefade az barrel dar in module 100% consistent nist, ba'zi consumer-ha mostaghim be sub-file miravand.

**Vabastegi ha:**
Hich vabastegi-e mostaghim-e biroon nadarad — faghat re-export az panj file-e khahar-e khodesh (`bundle.ts`, `export.ts`, `csv.ts`, `filters.ts`, `aggregate.ts`).

**Noktee mohem:**
Chon ba'zi az route-haye export (`reports/export/summary`, `reports/export/transactions`) mostaghim az `./export` import mikonand na az `index.ts`, in barrel 100% enforce nemishavad dar sarasar-e codebase — [niaz be barrasi bishtar baraye yeksan-sazi-e import-path dar hameye consumer-ha, agarche in faghat masaleh-ye style ast na bug].

---

## `lib/services/financial/reports/filters.ts`

**Kar chie:**
Manteq-e moshtarek-e "che bazeh-ye zamani va che filter-i baraye HTML report va CSV export estefade beshavad" — hadaf sarih dar comment-e code amade: "Single entry point... identical filter semantics" ta report-e safheh va export-e CSV hargez adad-haye mokhtalef nadahand. `resolveFinanceReportRange` se halat darad: (1) hich `createdFrom`/`createdTo` — bazeh-e default-e 12-mahe (`FINANCE_REPORT_DEFAULT_MONTHS`) ta "hala" (end-of-day-e emrooz) sakhte mishavad, flag `isDefault: true` mishavad; (2) faghat `from` (ya har do) — `from` ba `parseDayBound` (start-of-day) parse mishavad, `to` ya explicit ast ya "hala"; agar `from > to` ya bazeh bishtar az `FINANCE_REPORT_MAX_MONTHS` (36 mah) bashad, `FinancialServiceError("VALIDATION")` throw mishavad — in guardrail jelogiri mikonad az query-e unbounded rooye jadval-e bozorg; (3) faghat `to` — `from` khodkar 12 mah aghab-tar az `to` mahsub mishavad. `buildFinanceReportWhere` az `buildTransactionWhere` (hamun tabe-ye moshtarek dar `queries.ts`) shoru mikonad, sepas `createdFrom`/`createdTo` ra ba bazeh-ye resolve-shode override mikonad, `source` ra agar explicit filter shode ezafe mikonad, va agar `status === "VOIDED"` bashad, `voidedAt: { not: null }` set mikonad — in yani default (bedune status ya status ghair az VOIDED) hamchenan radif-haye ghair-voided ra neshan midahad (chon `buildTransactionWhere` khodesh in default ra darad), vali agar user explicit "VOIDED" bekhahad, mitavanad faghat voided-ha ra bebinad.

**Tabe va export haye asli:**
`FINANCE_REPORT_DEFAULT_MONTHS` (12), `FINANCE_REPORT_MAX_MONTHS` (36) — sabet-haye policy.
`FinanceReportRange` type — `{from, to, isDefault}`.
`resolveFinanceReportRange(filters)` — success: `FinanceReportRange`. Failure: `FinancialServiceError("VALIDATION")` agar tarikh na-motabar bashad, bazeh ma'kus bashad, ya bazeh bishtar az 36 mah bashad.
`buildFinanceReportWhere(filters, range)` — hamishe `Prisma.TransactionWhereInput` barmigardanad, throw nemikonad (pure, chon range ghablan validate shode).
`ParsedFinanceReportQuery` type — `{filters, range, where}`.
`parseFinanceReportQuery(raw)` — nogte-ye vorood-e vahed baraye hameye consumer-haye report/export. Success: `ParsedFinanceReportQuery`. Failure: `FinancialServiceError("VALIDATION")` agar Zod schema (`financeReportFilterSchema`) fail beshavad ya `resolveFinanceReportRange` throw konad.

**Kojaha estefade mishe va che asari dare:**
`bundle.ts` (baraye HTML/JSON report-e safheh) va `export.ts` (baraye do CSV) har do az `parseFinanceReportQuery` shoru mikonand — agar in tabe taghir konad, hardo masir hamzaman asar mibinand va hamsu mimanand. Agar `FINANCE_REPORT_MAX_MONTHS` bala berravad bedune barresi-ye performance, query-haye report/export mitavanand rooye database-haye bozorg sangin beshavand.

**Vabastegi ha:**
`buildTransactionWhere`/`parseDayBound` az `../queries` — reuse-e mostaghim-e mantegh-e filter-e list-e ma'muli, ta "list" va "report" hamsu bemanand. `financeReportFilterSchema`/`FinanceReportFilters` az `@/lib/validations/finance`. `FinancialServiceError` baraye throw-e yeksan.

**Noktee mohem:**
`FINANCE_REPORT_MAX_MONTHS` (36 mah) faghat vaghti enforce mishavad ke `from` explicit dade shode bashad — agar faghat `to` dade beshavad, code mostaghim 12 mah aghab mahsub mikonad va cap-e 36-mahe ra check nemikonad (chon dar in shakh, mahdudiat khodkar 12 mah ast, hargez bishtar nemishavad) [niaz be barrasi bishtar baraye motmaen shodan az edge-case-haye tarikh-e ma'kus dar in masir-e sevom].

---

## `lib/services/financial/reports/aggregate.ts`

**Kar chie:**
Motor-e amar-giri-e asli — yek query-e vahed (`prisma.transaction.findMany` ba `where`-ye vorodi) mizanad va sepas dar hafeze (JS, na SQL `GROUP BY`) natije ra be chandin shekl-e mokhtalef aggregate mikonad: bar-hasab-e mah-e jalali (`byMonth` — az `getPersianDateParts` baraye tabdil-e miladi be jalali estefade mishavad, chon report-ha bayad be tavim-e Farsi bashand), bar-hasab-e category-e income/expense, bar-hasab-e sherkat (`byCompany` — kelid ya `companyId` ya `label:{companyLabel}` baraye radif-haee ke sherkat-e vaghei nadarand), va bar-hasab-e project. `pendingChecks` az hamun rows-e ghablan load-shode filter mishavad (checkDueDate >= emrooz), sort bar-hasab-e nazdik-tarin sarresid, va be 50 ta mahdud mishavad — comment-e code explicit mige in kar ta az yek query-ye dovom-e jodagane jelogiri koni (performance). Tamam-e in dar hafeze anjam mishavad chon range-e report mahdud (max 36 mah) ast, pas tedad-e radif-ha manageable farz shode.

**Tabe va export haye asli:**
`FinanceReportAggregates` type — shape-e komel-e natije (`byMonth`, `byIncomeCategory`, `byExpenseCategory`, `byCompany`, `byProject`, `pendingChecks`, `transactionCount`).
`toDateInputValue(d)` — format `YYYY-MM-DD` (miladi, baraye `<input type="date">` dar UI).
`describeReportFilters(filters, range)` — object-e khalase-e filter-ha baraye namayesh dar header-e report/CSV (tarikh-ha be format-e input, category, status, source, isDefaultRange).
`aggregateFinanceReports(where)` — success: hamishe `FinanceReportAggregates` barmigardanad (array-haye khali agar hich radif nabashad), throw nemikonad be joz Prisma-level error (database down, va gheyre).

**Kojaha estefade mishe va che asari dare:**
`bundle.ts` (`getFinanceReports`) va `export.ts` (`exportFinanceSummaryCsv`) har do `aggregateFinanceReports` ra ba hamun `where` seda mizanand — pas natije-ye "report-e safheh" va "CSV-e summary" hamishe identical hastand chon az yek query-e vahed miayand. `lib/services/dashboard/charts.ts` az `getFinanceReports` (ke in ra dar zir seda mizanad) baraye chart-e trend-e dashboard estefade mikonad.

**Vabastegi ha:**
`getPersianDateParts` az `@/lib/utils/persian-date` — hayati baraye group-bandi-e sahih-e "mah" bar-hasab-e tavim-e jalali (na miladi), chon system baraye user-haye Irani mah-ha ra jalali neshan midahad.

**Noktee mohem:**
Hameye aggregation-ha dar JavaScript anjam mishavand, na dar SQL — baraye range-e mahdud (max 36 mah, va dar amal tedad-e transaction-e mahdud) in acceptable ast, vali agar tedad-e transaction-e system be shekl-e ziyadi zyad beshavad (masalan dah-ha hezar radif dar 36 mah), in `findMany`-e bedune pagination mitavanad memory/latency-e ziyadi begirad [niaz be barrasi bishtar baraye migration be SQL aggregate agar scale bala beravad].

---

## `lib/services/financial/reports/bundle.ts`

**Kar chie:**
Yek layer-e nazok ke `parseFinanceReportQuery` + `aggregateFinanceReports` + `describeReportFilters` ra tarkib mikonad va yek shape-e vahed-e "JSON-ready" (`FinanceReportBundle`) baraye API/UI barmigardanad — hich mantegh-e ejba'i-e jadid inja nist, faghat orchestration. Comment-e code (`P2 M3`) sarih mige ke ACCOUNTANT ejaze darad report-e filtered ra bebinad ta betavanad hamun UX-e export ra estefade konad (yani decision-e product-e ghabli).

**Tabe va export haye asli:**
`FinanceReportBundle` type — shape-e nahaee baraye API response (filters + hame array-haye aggregate, bedune `transactionCount` — in field dar bundle hazf shode nesbat be `FinanceReportAggregates` kham).
`getFinanceReports(actor, rawFilters?)` — success: `FinanceReportBundle`. Failure: `FinancialServiceError("FORBIDDEN")` (az `assertFinanceAccess`), ya `VALIDATION` (az `parseFinanceReportQuery` dakheli).

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/financial/reports/route.ts` (`GET`) mostaghim `getFinanceReports` ra seda mizanad va JSON barmigardanad — `app/(app)/admin/financial-reports/page.tsx` in API ra (mostaghim ya via fetch) baraye render-e safheh-e report seda mizanad. `lib/services/dashboard/charts.ts` (`buildFinanceTrend`) az hamin tabe estefade mikonad baraye chart-e mokhtasar-e dashboard — bedune filter-e khas (rawFilters default `{}`, pas bazeh-e 12-mahe-e default estefade mishavad).

**Vabastegi ha:**
`assertFinanceAccess` az `../permissions` baraye gate. `aggregateFinanceReports`/`describeReportFilters` az `./aggregate`. `parseFinanceReportQuery` az `./filters`.

**Noktee mohem:**
Chon `getFinanceReports` bedune parametr (`rawFilters = {}`) qabel-e seda-zadan ast, do consumer-e mokhtalef (safheh-ye report-e komel ba filter-e dast-e user, va widget-e mokhtasar-e dashboard) az hamun tabe estefade mikonand — agar signature-e in tabe taghir konad, har do bayad hamzaman check beshavand.

---

## `lib/services/financial/reports/csv.ts`

**Kar chie:**
Faghat yek re-export-e nazok az `@/lib/utils/csv-stream` — hich mantegh-e khas-e Finance inja nist. Hadaf-e in file yeksan negah dashtan-e "import path" baraye consumer-haye dakhel-e `reports/` ast (`./csv` be jaye reference-e mostaghim be utility-e sarasari), va exposure-e in se helper az tarigh-e `index.ts`. In alagoo-ye "barrel re-export" dar sarasar-e pooshe-ye `reports/` tekrar mishavad — `filters.ts`, `aggregate.ts`, `bundle.ts`, `csv.ts`, va `export.ts` hame az tarigh-e `index.ts` be birun az module expose mishavand, ta consumer-haye biroon faghat `@/lib/services/financial/reports` ra import konand, na path-haye dakheli-e har file ra jodagane. Agar in file hazf beshavad va `export.ts` mostaghim az `@/lib/utils/csv-stream` import kone, hich taghir-e functional-i ijad nemishavad — faghat consistency-e import-path az beyn miravad.

**Tabe va export haye asli:**
`csvCell`, `csvRow`, `createCsvStream` — hame mostaghim az utility-e moshtarek-e sarasari-e `@/lib/utils/csv-stream` re-export mishavand. Behavior-e daghigh-eshan dar in module tozih dade nemishavad chon Finance-specific nist.

**Kojaha estefade mishe va che asari dare:**
`export.ts` (dar hamin folder) `createCsvStream` ra baraye do CSV export (`transactions.csv`, `financial-summary.csv`) seda mizanad.

**Vabastegi ha:**
`@/lib/utils/csv-stream` — utility-e sarasari-e system baraye stream-e CSV (probable estefade dar module-haye digar ham, masalan Payroll export).

**Noktee mohem:**
Hich noktee-ye khas-e Finance nadarad — faghat facade. Agar utility-e sarasari `csv-stream` taghir konad (masalan encoding ya escape rule), tamam-e CSV-haye Finance khodkar asar mibinand.

---

## `lib/services/financial/reports/export.ts`

**Kar chie:**
Do generator-e CSV misazad: yeki "row-by-row" (`exportFinanceTransactionsCsv` — har radif-e Transaction yek satr) va yeki "monthly summary" (`exportFinanceSummaryCsv` — bar-hasab-e `byMonth`-e aggregate-shode). Har do avval `assertFinanceExportAccess` (sakht-tar az `assertFinanceAccess` — niaz be permission-e `finance.export`) check mikonand, sepas `parseFinanceReportQuery` ra ejra mikonand. `exportFinanceTransactionsCsv` mostaghim `prisma.transaction.findMany` mizanad (na az `aggregateFinanceReports`) ba select-e mahdud, va header-e Farsi (13 sotoon: shomare, no', manba', dastebandi, mablagh, ravesh-e pardakht, sarresid chek, sherkat, project, kod-e project, sharh, tarikh, vaziyat). `categoryLabel` helper-e dakheli category-e Farsi-e drost ra bar-hasab-e `type` entekhab mikonad. Tamam-e label-ha (no', manba', ravesh-e pardakht) az `@/lib/constants/finance` (naghshe-e enum → Farsi) miayand ta CSV baraye user-e nahaee khanadani bashe, na enum-e kham-e English. `exportFinanceSummaryCsv` az `aggregateFinanceReports` estefade mikonad va CSV-e mokhtasar (4 sotoon: mah, daramad, hazine, khales) be-hamrah-e satr-haye jam'-e koll dar akhar tolid mikonad.

**Tabe va export haye asli:**
`exportFinanceTransactionsCsv(actor, raw)` — success: `{fileName: "transactions.csv", stream}` (stream-e CSV-e generator-based, baraye response-e streaming dar route). Failure: `FinancialServiceError("FORBIDDEN")` (az `assertFinanceExportAccess`), ya `VALIDATION` (az `parseFinanceReportQuery`).
`exportFinanceSummaryCsv(actor, raw)` — success: `{fileName: "financial-summary.csv", stream}`. Failure: hamun set-e bala.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/financial/reports/export/transactions/route.ts` (`GET`) `exportFinanceTransactionsCsv` ra seda mizanad va stream ra mostaghim be response-e HTTP pipe mikonad (Content-Type CSV, Content-Disposition attachment). `app/api/admin/financial/reports/export/summary/route.ts` hamintor `exportFinanceSummaryCsv` ra seda mizanad. `components/financial/export-links.tsx`/`report-filters.tsx` link-e download ra be in do route point mikonand — agar query-string-e filter-ha (masalan `from`/`to`) az UI ghalat sakhte beshavad, CSV-e download-shode ba report-e safheh mote-favet mishavad chon hardo az hamun `parseFinanceReportQuery` migozarand vali ba query-string-haye mokhtalef seda zade mishavand.

**Vabastegi ha:**
`EXPENSE_CATEGORY_LABELS_FA`/`INCOME_CATEGORY_LABELS_FA`/`PAYMENT_METHOD_LABELS_FA`/`TRANSACTION_SOURCE_LABELS_FA`/`TRANSACTION_TYPE_LABELS_FA` az `@/lib/constants/finance` — naghshe-e enum-e Prisma be label-e Farsi-e khanadani. `formatPersianDate` az `@/lib/utils/persian-date` baraye tarikh-e Farsi dar CSV. `assertFinanceExportAccess` (sakht-tar az read/write) baraye gate-e export. `aggregateFinanceReports`/`describeReportFilters`/`parseFinanceReportQuery`/`createCsvStream` az file-haye khahar.

**Noktee mohem:**
`exportFinanceTransactionsCsv` permission-e joda darad (`finance.export`) nesbat be list-e ma'muli (`finance.read`/`finance.write`) — yani mumken ast yek user betavanad transaction-ha ra dar UI bebinad vali natavanad CSV export begirad, ya bar-aks bar-hasab-e RBAC config. Ham-chenin, tamam-e CSV-e output-shode be Farsi ast — agar consumer-e external (integration) natavanad Farsi ra parse konad, niaz be format-e English-e jodagane khahad bood [niaz be barrasi bishtar agar in requirement matrah beshavad].
