# Finance — forecast va check calendar (ghesmat 5)

In file service-haye `lib/services/financial/forecast/*` va `calendar/*`, route-haye API-e motanazer, safheh-ye `/admin/financial/forecast`, va component-haye UI-e forecast/calendar ra tozih midahad (ADR-045). Label-ha kamelan Finglish-an.

**Cross-link:** `components/dashboard/cashflow-forecast-teaser.tsx` + `overview.cashflowForecast` dar `lib/services/dashboard/overview.ts` — teaser-e dashboard az `getCashflowForecastTeaser` taghzieh mishavad; mostanad-e komel-e dashboard dar `For Developer/Dashboard/` zendegi mikonad. Local feature-flag: `docs/ops/local-dev-site-features.md`.

## `lib/services/financial/forecast/buckets.ts`

**Kar chie:**
Helper-haye khales (pure) baraye bucket-bandi-e zamani-e forecast: `overdue`, `d0_30`, `d31_60`, `d61_90`. `startOfLocalDay` ba counters-e finance hamsu ast. `bucketForDate(due, today)` bar-asase tafavot-e rooz (local) bucket-id barmigardanad; tarikh-haye bishtar az +90 rooz `null` (kharej az horizon). `addToBucket` inflow/outflow/net ra bar-hasab-e `TransactionType` update mikonad. `bucketsToList` Record ra be array-e sabet-e tartib-shode tabdil mikonad.

**Tabe va export haye asli:**
`ForecastBucketId`, `ForecastBucketTotals`, `startOfLocalDay`, `emptyBuckets`, `bucketForDate`, `addToBucket`, `bucketsToList`.

**Kojaha estefade mishe va che asari dare:**
Faqat `forecast/index.ts`. Taghir-e marz-e bucket (masalan 0–45) bayad ham UI label-ha ham ADR-045 ra be-roz konad.

**Vabastegi ha:** Hich — TypeScript-only, Prisma nadarad.

**Noktee mohem:**
Overdue hargez ba 0–30 merge nemishavad (decision-e Stage 0).

---

## `lib/services/financial/forecast/index.ts`

**Kar chie:**
Composition-e asli-e cashflow forecast. `getCashflowForecast(actor)` avval `assertFinanceAccess`, sepas check-haye non-voided ba `paymentMethod: CHECK` va `checkDueDate` dar overdue-ya-ta-+90 ra load mikonad. Payroll: agar `hasPayrollAdminAccess` false bashad, `payroll: null` (null-gate — hichgah zero-fill). Agar true, `listPayrollRuns` ra page mikonad (max 5×50) va faqat status-haye GENERATED / IN_REVIEW / APPROVED / LOCKED ra ba anchor-e `period.endDate` bucket mikonad (DRAFT/PAID/VOIDED kharej). `getCashflowForecastTeaser` hamun forecast ra be shape-e kootah (netNext30, overdueNet, checkCounts) tabdil mikonad baraye dashboard.

**Tabe va export haye asli:**
`getCashflowForecast`, `getCashflowForecastTeaser`, type-haye `CashflowForecast`, `CashflowForecastTeaser`, `ForecastCheckLine`, `ForecastPayrollLine`.

**Kojaha estefade mishe va che asari dare:**
Safheh-ye forecast (Server Component), `GET /api/admin/financial/forecast`, `lib/services/dashboard/overview.ts` (teaser).

**Vabastegi ha:**
`assertFinanceAccess`, `prisma.transaction`, `hasPayrollAdminAccess` + `listPayrollRuns` (soft-compose — payroll service, na merge-e ledger), `./buckets`.

**Noktee mohem:**
OPEN period bedune GENERATED+ run dar forecast nist. PAID run (ledger bridge anjam shode) kharej ast. ACCOUNTANT ba `finance.read` forecast mibinad; payroll panel faqat ba `payroll.admin`.

---

## `lib/services/financial/calendar/events.ts`

**Kar chie:**
Mapper-e radif-e Transaction (CHECK) be `CheckCalendarEvent` — title Farsi (shomare + no' + company), `status` PENDING ya OVERDUE bar-asase `checkDueDate` vs start-of-local-day, `href` be `/admin/financial/{id}`.

**Tabe va export haye asli:**
`checkToCalendarEvent`, `CheckCalendarEvent`, `CheckCalendarStatus`.

**Kojaha estefade mishe va che asari dare:**
`calendar/queries.ts` baraye events va overdue panel.

**Vabastegi ha:** `TRANSACTION_TYPE_LABELS_FA`.

**Noktee mohem:**
Status faghat bar-asase due date ast, na `createdAt`.

---

## `lib/services/financial/calendar/queries.ts`

**Kar chie:**
`getCheckCalendar(actor, filters)` — gate finance, resolve-e range (explicit `from`/`to` ya mah-e jalali `year`/`month` ba default mah-e jari), query-e CHECK non-voided dar range, map be events, plus overdue panel (due < today, limit 100). Zod `calendarQuerySchema` validation; har do `from`/`to` lazeman ba ham.

**Tabe va export haye asli:**
`getCheckCalendar`, `CheckCalendarFilters`, `CheckCalendarResult`.

**Kojaha estefade mishe va che asari dare:**
Safheh-ye forecast + `GET /api/admin/financial/calendar`.

**Vabastegi ha:**
`getPersianDateParts` / `getPersianMonthBounds`, `assertFinanceAccess`, `checkToCalendarEvent`, `FinancialServiceError`.

**Noktee mohem:**
Calendar finance-owned ast — ops calendar import nemishavad (copy UX faqat).

---

## `lib/services/financial/calendar/index.ts`

**Kar chie:**
Barrel — re-export az `queries` va `events`.

**Tabe va export haye asli:**
`getCheckCalendar`, types, `checkToCalendarEvent`.

**Kojaha estefade mishe va che asari dare:**
Consumer-ha az `@/lib/services/financial/calendar` import mikonand.

**Vabastegi ha:** Sub-file-haye khahar.

**Noktee mohem:** Hich.

---

## `app/api/admin/financial/forecast/route.ts`

**Kar chie:**
`GET` — session/actor, `getCashflowForecast`, JSON `{ forecast }`. Error map mesle digar financial routes.

**Tabe va export haye asli:**
`GET` handler.

**Kojaha estefade mishe va che asari dare:**
Client/API consumers; safheh-ye asli Server Component mostaghim service seda mizanad (na hatman in route).

**Vabastegi ha:** `getCashflowForecast`, auth helper-e financial API.

**Noktee mohem:**
Hich query-string — forecast as-of "today" sabet.

---

## `app/api/admin/financial/calendar/route.ts`

**Kar chie:**
`GET` ba filter-haye query-string → `getCheckCalendar`, JSON ba `events`/`overdue` (ISO dates).

**Tabe va export haye asli:**
`GET` handler.

**Kojaha estefade mishe va che asari dare:**
Optional client refresh; safheh Server Component mostaghim service.

**Vabastegi ha:** `getCheckCalendar`.

**Noktee mohem:**
Validation failure → 400 via FinancialServiceError.

---

## `app/(app)/admin/financial/forecast/page.tsx`

**Kar chie:**
Safheh-ye «پیش‌بینی نقدینگی» — `hasFinanceAccess` → else redirect `/dashboard`. Parallel load `getCashflowForecast` + `getCheckCalendar` (mah-e jalali az searchParams). Render: bucket cards, check list, payroll panel (agar `payroll !== null`), overdue panel, calendar filters/views, link-haye nav be ledger/reports.

**Tabe va export haye asli:**
`FinancialForecastPage` (default), `metadata`.

**Kojaha estefade mishe va che asari dare:**
Nav `lib/constants/app-nav.ts` («پیش‌بینی نقدینگی»), teaser dashboard, link az list/reports.

**Vabastegi ha:**
Forecast/calendar services, component-haye zir, `hasFinanceAccess`.

**Noktee mohem:**
ACL = hamun finance reports (ACCOUNTANT in). Payroll block conditional.

---

## `components/financial/forecast/bucket-cards.tsx`

**Kar chie:**
Card-haye chahar bucket (سررسید گذشته / 0–30 / 31–60 / 61–90) ba inflow/outflow/net.

**Tabe va export haye asli:**
`ForecastBucketCards`.

**Kojaha estefade mishe va che asari dare:**
Faqat safheh-ye forecast.

**Vabastegi ha:** Type-haye bucket az service (ya prop shape).

**Noktee mohem:**
Presentation-only — adad az server miayad.

---

## `components/financial/forecast/check-list.tsx`

**Kar chie:**
List-e check line-ha ba deep-link be transaction, group/filter bar-asase bucket ehtemali.

**Tabe va export haye asli:**
`ForecastCheckList`.

**Kojaha estefade mishe va che asari dare:**
Safheh-ye forecast.

**Vabastegi ha:** `ForecastCheckLine` shape.

**Noktee mohem:** Hich.

---

## `components/financial/forecast/payroll-panel.tsx`

**Kar chie:**
Panel-e payroll upcoming — agar prop `null` render nemishavad; array khali empty-state.

**Tabe va export haye asli:**
`ForecastPayrollPanel`.

**Kojaha estefade mishe va che asari dare:**
Safheh-ye forecast.

**Vabastegi ha:** `ForecastPayrollLine`.

**Noktee mohem:**
Null ≠ empty — null yani ACL payroll nadarad.

---

## `components/financial/calendar/calendar-filters.tsx`

**Kar chie:**
Filter-e mah/sal jalali (+ optional type) baraye calendar — URL searchParams.

**Tabe va export haye asli:**
`CheckCalendarFilters`.

**Kojaha estefade mishe va che asari dare:**
Safheh-ye forecast.

**Vabastegi ha:** Next Link / form GET.

**Noktee mohem:**
Pattern shabih ops calendar, import az ops nist.

---

## `components/financial/calendar/calendar-views.tsx`

**Kar chie:**
Namayesh-e mahane/list-e event-haye check (Jalali).

**Tabe va export haye asli:**
`CheckCalendarViews`, `CheckCalendarEventView`.

**Kojaha estefade mishe va che asari dare:**
Safheh-ye forecast.

**Vabastegi ha:** Event view types.

**Noktee mohem:** Hich.

---

## `components/financial/calendar/overdue-panel.tsx`

**Kar chie:**
Panel-e «سررسید گذشته» — list-e overdue checks joda az bucket 0–30.

**Tabe va export haye asli:**
`CheckOverduePanel`.

**Kojaha estefade mishe va che asari dare:**
Safheh-ye forecast.

**Vabastegi ha:** Overdue events az `getCheckCalendar`.

**Noktee mohem:**
Hadaf-e product: overdue hargez dar 0–30 gharar nemigirad.

---

## `components/dashboard/cashflow-forecast-teaser.tsx`

**Kar chie:**
Strip-e kootah rooye dashboard (net 30-rooz, overdue, check count) ba link be `/admin/financial/forecast`. Hich ACL-e ezafe — parent faqat vaghti `overview.cashflowForecast` non-null bashad render mikonad.

**Tabe va export haye asli:**
`CashflowForecastTeaserCard`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx`.

**Vabastegi ha:** `CashflowForecastTeaser` type az forecast service.

**Noktee mohem:**
Cross-module UI — inventory dar TODO-e Finance ba checkbox; full dashboard docs joda.
