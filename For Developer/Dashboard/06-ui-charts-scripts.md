# Dashboard — chart-ha va script (ghesmat 6)

In file-ha rendering-e vaghei-e chart (ADR-026, recharts, client-only) va yek smoke-script hastan. Chahar joft chart/lazy-chart tekrar-e ye pattern-e sabet hastand — baraye ijaz az tekrar, tafavot-haye har chart baraz shodan.

## `components/dashboard/charts/chart-shell.tsx`

**Kar chie:**
In file do primitive-e moshtarak-e hame-ye chart-ha ro darad: `ChartErrorBoundary` (class component, chon React error boundary faghat class mitune bashad) ke agar rendering-e recharts crash kone, faghat oon ye chart ro ba ye payam-e Farsi jaygozin mikone ("نمایش نمودار ... با خطا مواجه شد. سایر بخش‌های داشبورد همچنان در دسترس هستند") va `console.error` mikone — baghiye dashboard donbal mishe, crash sarasari nemishe. `ChartShell` khodesh ye `<figure>` semantic misaze ba `<figcaption>` (title visible + `sr-only` summary baraye screen reader) va chart-e vaghei ro dakhel-e `ChartErrorBoundary` mipichad. `ChartSkeleton` ye placeholder-e sabet (bar-haye animate-nashode ba ertefa'-haye mokhtalef) ast ke `next/dynamic`-e har lazy-chart hangam-e loading namayesh midahad.

**Tabe va export haye asli:**
`ChartErrorBoundary` (internal, export nashode) — class component.
`ChartSkeleton({ className? })` — presentational, `aria-hidden`.
`ChartShell({ title, summary, children, className? })` — wrapper-e asli-e hame-ye chart-e panj-gane.

**Kojaha estefade mishe va che asari dare:**
Hame-ye panj chart-e vaghei (`ticket-trend-chart.tsx`, `finance-trend-chart.tsx`, `payroll-trend-chart.tsx`, `operations-trend-chart.tsx`, `today-activity-chart.tsx`) `ChartShell`-esh ro mipichand. Hame-ye panj `lazy-*` file `ChartSkeleton` ro baraye `loading` fallback-e `next/dynamic` estefade mikonan. Agar `ChartErrorBoundary` hazf beshe, ye bug-e recharts (masalan data-shape-e ghalat) mitune kolle sahafe-ye dashboard ro sefid kone (React unmount az root).

**Vabastegi ha:**
`cn` az utils. React `Component`, `useId`.

**Noktee mohem:**
`ChartErrorBoundary` per-chart ast, na per-page — yani agar chart-e tiket crash kone, chart-e finance/payroll/operations hanooz kar mikonan chon har kodum boundary-e mostaghel-e khodeshun ro daran (nested dar `ChartShell`-e khodeshun).

---

## `components/dashboard/charts/chart-theme.ts`

**Kar chie:**
In file rang-ha va margin-e sabet-e hame-ye chart-haye recharts ro tarif mikone — hich rang-e hardcode ya default-e recharts estefade nemishe, hame chiz az CSS custom properties-e `app/globals.css` (`--ink`, `--ink-soft`, `--blueprint`, `--line`, `--paper`, `--signal`) miyad ta chart-ha ba theme-e blueprint-e site (dark/light agar bashad) hamrang bemanand. `grid` az `color-mix` baraye ye khat-e nazok-e transparent ("hairline grid, technical drawing feel") estefade mikone. `CHART_SERIES_FILLS` yek array-e se-rangi ast baraye dataset-haye chandgane (index%3) — yani agar chart-i bishtar az se dataset dashte bashad, rang-ha takrar mishavand.

**Tabe va export haye asli:**
`CHART_COLORS` — object-e sabet-e rang-ha (var(--X) strings).
`CHART_MARGIN` — `{top:8, right:8, left:4, bottom:4}`.
`CHART_SERIES_FILLS` — array-e se rang baraye dataset-e chandgane.

**Kojaha estefade mishe va che asari dare:**
Hame-ye panj chart-e vaghei in const-ha ro import mikonan baraye `stroke`/`fill`/`tick.fill`/etc. Agar `--ink`/`--blueprint`/… dar `globals.css` avaz beshan, hame chart-ha hamzaman theme-eshun avaz mishe bedune taghyir-e in file.

**Vabastegi ha:**
Hich — pure constants, mottaki bar CSS custom properties-e global (runtime-resolved, na build-time).

**Noktee mohem:**
In file "no default recharts palette" ast — commented sarih (ADR-026). Agar kasi dar ye chart-e jadid mostaghim rang-e hardcode (masalan `"#3b82f6"`) benevisad, ba theme-e site out-of-sync mishe va dar dark-mode (agar mojood bashad) khoondan-nashodani mishavad.

---

## `components/dashboard/charts/use-prefers-reduced-motion.ts`

**Kar chie:**
Ye hook-e client-e koochak ke `window.matchMedia("(prefers-reduced-motion: reduce)")` ro subscribe mikone va boolean-e mortabet ro barmigardune. `useEffect` listener-e `change` ro register mikone ta agar kaarbar dar hamun session OS-setting-esh ro avaz kone (nadir vali momken), state live update beshe; cleanup listener-esh ro remove mikone hangam-e unmount ta memory-leak nadashte bashe. In hook mostaghim `window` ro dar module-scope seda nemizane (faghat dakhel-e `useEffect`) chon `"use client"` ast va bayad SSR-safe bemanad — Next.js hangam-e server-render `window` nadarad, pas agar in check bala-ye component (bedune useEffect) mizadi, build crash mikard.

**Tabe va export haye asli:**
`usePrefersReducedMotion(): boolean` — default `false` ta hydration-mismatch nadashte bashim (server hamishe `false` mide, client sync mikone ba'd az mount).

**Kojaha estefade mishe va che asari dare:**
Hame-ye panj chart-e vaghei in ro seda mizanan va natijesh ro be `isAnimationActive={!reduceMotion}` (recharts prop) pass midahand — agar kaarbar reduced-motion khaste bashe, bar-ha va area-ha bedune animation-e transition render mishavand.

**Vabastegi ha:**
`useEffect`, `useState` az React. Hich import-e digar.

**Noktee mohem:**
Default-e `false` (motion enabled) ast ta hangam-e SSR/first-paint hich flash-e "no animation vs animation" nabashad — agar OS setting reduce bashad, faghat ba'd az mount-e client tashkhis dade mishe va chart az hamun render-e badi bedune animation mishe (ye frame-e delay dare, ghabul-e ghabul).

---

## `components/dashboard/charts/ticket-trend-chart.tsx`

**Kar chie:**
Chart-e miladi-bar (BarChart) baraye "روند تیکت و SLA" (ADR-044/ADR-026) — se dataset: `created` (ijad-shode), `breached` (naghz-shode-ye SLA), `at_risk` (dar khatar). `buildSummary` ye jomle-ye Farsi-e khoolase misaze (baraye `sr-only` summary-e `ChartShell`) ke avval/akhar-e har dataset ro migoyad ("از X به Y") — in summary baraye screen-reader ast, chart-e visual khodesh faghat baraye chashm ast. Agar `labels`/`datasets` khali bashand, ye halat-e "داده‌ای برای نمایش وجود ندارد" render mishe (na chart-e khali-ye gomrah-konande). Plot-e vaghei dakhel `<div dir="ltr">` ast — comment mige "LTR plot geometry; Jalali labels stay verbatim from the DTO" chon recharts ba RTL moshkel darad, vali label-haye Jalali (fa) hamun tori ke az DTO amadan namayesh dade mishavand (tabdil nemishavand).

**Tabe va export haye asli:**
`buildSummary(series)` (internal) — string.
`TicketTrendChart({ series })` — main export, `series` az no' `ChartReadySeries` (kind "tickets").

**Kojaha estefade mishe va che asari dare:**
Faghat `lazy-ticket-trend-chart.tsx` in ro dynamic-import mikone. Data-esh az `overview.charts.tickets` (build-shode dar `lib/services/dashboard/charts.ts`) miyad.

**Vabastegi ha:**
`recharts` (Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis); `ChartShell` az `./chart-shell`; `CHART_COLORS`/`CHART_MARGIN`/`CHART_SERIES_FILLS` az `./chart-theme`; `usePrefersReducedMotion`.

**Noktee mohem:**
Agar `series.labels.length > 4` bashad, X-axis label-ha 25-daraje angle migiran va height-e axis 48px mishe (na 28px) — layout-e responsive-e khodesh bar asas tedad-e mah-haye vaghei tasmim migire, na ye breakpoint-e CSS-e sabet.

---

## `components/dashboard/charts/lazy-ticket-trend-chart.tsx`

**Kar chie:**
Bridge-e client-only baraye `TicketTrendChart` — `next/dynamic` ba `ssr:false` va `loading: () => <ChartSkeleton />`. Comment sarih mige hadaf "recharts stays out of the server bundle and is not requested for roles that never mount this island" — yani agar role-e actor widget-e tickets ro nadashte bashe, in chunk-e JS-e recharts hich vaght az server darkhast/download nemishavad (code-splitting-e vaghei, na faghat lazy-render).

**Tabe va export haye asli:**
`LazyTicketTrendChart({ series })` — wrapper-e sabet dor-e `TicketTrendChartDynamic`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat in ro import mikone (na mostaghim `TicketTrendChart`), faghat vaghti `overview.charts.tickets != null`.

**Vabastegi ha:**
`next/dynamic`; `ChartSkeleton` az `./chart-shell`; type `ChartReadySeries`.

**Noktee mohem:**
Pattern-e in file dar chahar chart-e digar (`lazy-finance-*`, `lazy-payroll-*`, `lazy-operations-*`, `lazy-today-activity-*`) ainan tekrar mishavad — faghat import-path-e chart-e vaghei avaz mishe. Agar chart-e jadid-i ezafe beshe, hamin pattern bayad copy beshe (hich abstraction-e generic-e "makeLazyChart" vojood nadarad).

---

## `components/dashboard/charts/finance-trend-chart.tsx`

**Kar chie:**
BarChart baraye "روند مالی (درآمد / هزینه)" — do dataset: `income`, `expense`. `buildSummary` faghat akharin adad-e har do dataset ro migoyad (na trend-e kamel mesle tickets/operations) chon comment-e implicit-e code hich range-e "az X be Y" nadarad, faghat "آخرین درآمد ... آخرین هزینه ...". Y-axis in chart (bar-khalaf tickets/operations) `tickFormatter` darad ke adad-ha ro ba `Intl.NumberFormat("fa-IR")` format mikone (chon adad-haye mali bozorg-tar hastand va khanande-pazir-tar bayad bashand), va `width={52}` (bishtar az 36-e tickets) baraye ja-ye bishtar-e raghm-ha.

**Tabe va export haye asli:**
`buildSummary(series)` (internal).
`FinanceTrendChart({ series })` — `series` kind "finance".

**Kojaha estefade mishe va che asari dare:**
Faghat `lazy-finance-trend-chart.tsx`. Data az `buildFinanceTrend` dar `charts.ts` ke khodesh az `hasFinanceReportsAccess` (na `hasFinanceWidgetAccess`) gate mishe.

**Vabastegi ha:**
Hamun set-e `recharts`, `ChartShell`, `chart-theme`, `usePrefersReducedMotion`.

**Noktee mohem:**
Agar `income`/`expense` dataset-ha (bar asas `id`) peida nashavand dar `buildSummary`, tabe khali-tarin fallback-e Farsi ro migardune — pas taghyir-e `id`-haye dataset dar `charts.ts` (masalan "income" be "revenue") bayad hamzaman inja ham sync beshe.

---

## `components/dashboard/charts/lazy-finance-trend-chart.tsx`

**Kar chie:**
Hamun pattern-e `lazy-ticket-trend-chart.tsx` — `next/dynamic({ssr:false})` dor-e `FinanceTrendChart`, ba `ChartSkeleton` fallback baraye halat-e loading. Hadaf-e in file mesle chahar `lazy-*` digar ye chizeh: chunk-e `finance-trend-chart.tsx` (va vabastegi-e sangin-esh, `recharts`) faghat vaghti download/parse mishavad ke component-e vaghean mount beshe dar client — agar role-e actor widget-e finance ro nadashte bashad ya `overview.charts.finance` `null` bashad, `page.tsx` in component ro kolan render nemikone, pas import-e dynamic hich vaght trigger nemishe va hich JS-e ezafi baraye oon kaarbar load nemishe.

**Tabe va export haye asli:**
`LazyFinanceTrendChart({ series })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat vaghti `overview.charts.finance != null`.

**Vabastegi ha:**
`next/dynamic`, `ChartSkeleton`, type `ChartReadySeries`.

**Noktee mohem:**
Chon `hasFinanceReportsAccess` (na widget-ACL) gate-e in chart ast, mumken ast role-i widget-e finance-e counters ro bebine vali in chart-e trend hich vaght load nashavad — pas bandwidth-e chunk-e recharts baraye oon role sarfe-joyi mishe hata age counters-esh visible bashad.

---

## `components/dashboard/charts/payroll-trend-chart.tsx`

**Kar chie:**
BarChart baraye "روند حقوق (ناخالص / خالص)" — do dataset: `gross`, `net`, bar asas 6 dore-ye akhir-e payroll (na 6 mah-e taghvimi — dore-haye vaghei-e payroll ke mumken ast har mah yek dore nabashand, masalan agar dore-i skip beshe ya do dore dar yek mah baste beshe). Structure-e visual/code-esh identik ba `finance-trend-chart.tsx` ast (hamun Y-axis-e `tickFormatter` baraye format-e Farsi-ye adad-haye bozorg, hamun width 52 baraye ja-ye bishtar-e raghm), faghat label-ha "دوره اخیر" hastand na "ماه اخیر" chon vahed-e zamani-e domain-e payroll dore ast na taghvim-e Jalali-ye khaam. `buildSummary` akharin gross/net ro migoyad, na trend-e kamel-e az-avval-ta-akhar.

**Tabe va export haye asli:**
`buildSummary(series)` (internal). `PayrollTrendChart({ series })` — kind "payroll".

**Kojaha estefade mishe va che asari dare:**
Faghat `lazy-payroll-trend-chart.tsx`. Data az `buildPayrollTrend` (`charts.ts`) ke `hasPayrollWidgetAccess` ra gate mikone — inja ham-ahang-e widget-ACL-e payroll ast (bar-khalaf finance ke gate-e mostaghel darad).

**Vabastegi ha:**
Hamun set-e `recharts`/`ChartShell`/`chart-theme`/`usePrefersReducedMotion`.

**Noktee mohem:**
Agar `history.items` khali bashad (hich payroll run vojood nadashte bashad), `buildPayrollTrend` (dar `charts.ts`) ye series-e "khali ba id-ha por" barmigardune (labels:[], datasets ba gross/net khali) na `null` — pas in chart empty-state-esh ro bar asas `series.labels.length === 0` tashkhis midahad, na bar asas `series === null`.

---

## `components/dashboard/charts/lazy-payroll-trend-chart.tsx`

**Kar chie:**
Hamun pattern-e lazy-bridge — `next/dynamic({ssr:false})` dor-e `PayrollTrendChart`, ba `ChartSkeleton` baraye halat-e loading. Chon `buildPayrollTrend` (dar `charts.ts`) hich vaght `null` barnemigardune baraye role-haye majaz (agar dore-i nabashe series-e khali-ye ba id-ha por barmigardune), in lazy-component har bar-i ke widget-e payroll enabled bashe mount mishavad — bar-khalaf finance ke gate-e ACL-esh mostaghel ast va mumken ast series-esh vaghean `null` bashad.

**Tabe va export haye asli:**
`LazyPayrollTrendChart({ series })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat vaghti `overview.charts.payroll != null`.

**Vabastegi ha:**
`next/dynamic`, `ChartSkeleton`, type `ChartReadySeries`.

**Noktee mohem:**
Chon `buildPayrollTrend` momken ast series-e ba `labels:[]` (na `null`) barmigardune, `overview.charts.payroll != null` hamishe true ast agar widget-e payroll enabled bashe (hata age hich dore-i vojood nadashte bashe) — pas in lazy-component tarigh-e ye "empty-but-not-null" series ro hamishe mount mikone, khodesh dakhelesh empty-state ro handle mikone.

---

## `components/dashboard/charts/operations-trend-chart.tsx`

**Kar chie:**
BarChart baraye "روند عملیات" — datasets dynamic hastand: `site-visits` hamishe hast, `missions` faghat agar `scope.includeMissions` (dar `charts.ts`) true bashe be `unshift` ezafe mishe (yani mission dataset avval mizarad agar mojood bashe). `buildSummary` mesle tickets/operations az "az X be Y" estefade mikone (na faghat akharin adad mesle finance/payroll). Structure-e visual-esh (Y-axis bedune tickFormatter, width 36) shabih-e `ticket-trend-chart.tsx` ast, na finance/payroll — chon adad-hash (tedad-e mission/visit) kamtar-ast az adad-haye mali va niaz be format-e Farsi-ye khas nadarad.

**Tabe va export haye asli:**
`buildSummary(series)` (internal). `OperationsTrendChart({ series })` — kind "operations".

**Kojaha estefade mishe va che asari dare:**
Faghat `lazy-operations-trend-chart.tsx`. Data az `buildOperationsTrend` (`charts.ts`) ke `hasOperationsWidgetAccess` ra gate mikone.

**Vabastegi ha:**
Hamun set-e `recharts`/`ChartShell`/`chart-theme`/`usePrefersReducedMotion`.

**Noktee mohem:**
Tedad-e dataset dar in chart (1 ya 2) bar asas role-e actor (FIELD_INSPECTOR-e bedune mission-access faghat site-visits mibinad) dynamic ast — component-e chart khodesh hich role-check nadarad, faghat `series.datasets.length` ro render mikone, harche bashad.

---

## `components/dashboard/charts/lazy-operations-trend-chart.tsx`

**Kar chie:**
Hamun pattern-e lazy-bridge — `next/dynamic({ssr:false})` dor-e `OperationsTrendChart`, ba `ChartSkeleton` baraye halat-e loading. In component gate-e mostaghel-e khodesh nadarad, faghat `series` ro forward mikone be chart-e vaghei — tasmim-e "aya bayad mount she ya na" kamelan dar `page.tsx` (`overview.charts.operations != null`) gerefte mishe. Tedad-e dataset (1 ya 2, bar asas `scope.includeMissions`) dar khod-e `series` moshakhas ast, in lazy-bridge hich agahi az an nadarad.

**Tabe va export haye asli:**
`LazyOperationsTrendChart({ series })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat vaghti `overview.charts.operations != null`.

**Vabastegi ha:**
`next/dynamic`, `ChartSkeleton`, type `ChartReadySeries`.

**Noktee mohem:**
Ainan mesle baghiye lazy-bridge-ha — hich mantegh-e ekhtesasi nadarad, faghat import-path avaz mishe.

---

## `components/dashboard/charts/today-activity-chart.tsx`

**Kar chie:**
Tanha chart-e in module ke `AreaChart` ast (na `BarChart`) — chon data-esh ye trend-e sa'ati-e "amroozi" ast (hourly, na monthly/period), area behtar continuity-e zaman ro neshan midahad. Ta se dataset momken ast: `pageViews`, `signups`, `ticketsCreated` (bar asas ACL-e actor, har kodum mumken ast nabashad). `buildSummary` jam'-e kol-e har dataset ro migoyad ("X, Y, Z ta"), na az-ta-be mesle chart-haye digar, chon "amrooz" ye range-e sabet-e chandin-mahe nist. Legend faghat agar `datasets.length > 1` bashad namayesh dade mishe (agar faghat ye metric majaz bashad, legend-e ye-khati bi-fayede ast). Tooltip-e in chart formatter-e khasi darad ke dataset-e mortabet ro az `id` peida mikone ta label-e Farsi-esh ro (na `id`-e English-e khaam) neshan bedahad.

**Tabe va export haye asli:**
`buildSummary(series)` (internal). `TodayActivityChart({ series })` — kind "today_activity".

**Kojaha estefade mishe va che asari dare:**
Faghat `lazy-today-activity-chart.tsx`, ke khodesh faghat dakhel `TodayActivityOverview` (client-polling component) estefade mishe — pas in tanha chart-i ast ke dar ye component-e client-e digar (na mostaghim page.tsx) nested ast.

**Vabastegi ha:**
`recharts` (Area, AreaChart, …); `ChartShell`, `chart-theme`, `usePrefersReducedMotion`.

**Noktee mohem:**
X-axis-e in chart `interval="preserveStartEnd"` va `minTickGap={28}` darad (na `interval={0}` mesle baghiye) chon tedad-e label (sa'at-ha, ta 24-ta) mitune ziad bashad — recharts khodesh entekhab mikone kodum tick-ha ro neshan bedahad ta overlap nashavand, bar-khalaf chart-haye mahane ke tedad-e mah kam ast (≤6) va hame label-ha hamishe neshan dade mishavand.

---

## `components/dashboard/charts/lazy-today-activity-chart.tsx`

**Kar chie:**
Hamun pattern-e lazy-bridge — `next/dynamic({ssr:false})` dor-e `TodayActivityChart`, ba `ChartSkeleton` baraye halat-e loading. In tanha lazy-bridge-e in module ast ke consumer-esh ye Server Component nist, balke ye client component-e digar (`TodayActivityOverview`) ast — pas `next/dynamic` inja dakhel-e ye component-e client-e digar seda zade mishe, na mostaghim dar `page.tsx`; in kamakan kar mikone chon `next/dynamic` mahdood be Server Component nist, faghat `ssr:false`-esh niaz be ye client boundary dare ke already mojood ast.

**Tabe va export haye asli:**
`LazyTodayActivityChart({ series })`.

**Kojaha estefade mishe va che asari dare:**
`components/dashboard/today-activity-overview.tsx` faghat vaghti `activity.chart != null`. In tanha lazy-chart ast ke consumer-esh ye component-e client ast, na server page.

**Vabastegi ha:**
`next/dynamic`, `ChartSkeleton`, type `ChartReadySeries`.

**Noktee mohem:**
Chon parent-esh (`TodayActivityOverview`) khodesh poll mikone va `activity.chart` ro har bar avaz mikone, in lazy-chart har `POLL_MS` ba `series`-e jadid re-render mishe — recharts khodesh transition-e data ro handle mikone (animation agar `usePrefersReducedMotion` false bashad).

---

## `scripts/verify-dashboard-today-activity.ts`

**Kar chie:**
Smoke-script-e khodkafa (CLI, bedune Prisma/DB) baraye tayid-e ACL-composition-e widget-e "فعالیت امروز" (ADR-042) — hich API-e vaghei-e module ro import nemikone, balke mantegh-e permission-e sadeh ro **dobare-neveshte** (`canPageViews`, `canSignups`, `canTickets`, `hasWidget`) ta bedune Prisma/session vaghei betavanad be soorat-e mostaghel test she. Har case (SUPER_ADMIN, MANAGING_DIRECTOR, ACCOUNTANT, FIELD_INSPECTOR, CRM_SUPPORT_AGENT, HR_MANAGER, OPERATIONS_MANAGER) entezar-e `expectWidget`/`expectPageViews`/`expectSignups`/`expectTickets` ro moghayese mikone ba `LEGACY_ROLE_PERMISSIONS[role]` (permission-set-e legacy-role-mapping-e vaghei). Agar ye mored fail beshe, `console.error` mikone va dar payan `process.exit(1)` — pas in dar CI/manual run mitune fail-e explicit bede.

**Tabe va export haye asli:**
`canPageViews`, `canSignups`, `canTickets`, `hasWidget`, `pack` (internal helpers). Hich export — script-e run-mostaghim (`npx tsx scripts/verify-dashboard-today-activity.ts`).

**Kojaha estefade mishe va che asari dare:**
Hich ja-ye digar import nemishe — faghat manual/CI check. Agar permission-haye vaghei dar `today-activity.ts` (`hasTodayActivityPageViewsAccess`, etc.) avaz beshavand vali in script-e **duplicate-e mantegh** update nashe, script momkene PASS bede dar hali ke code-e vaghei digar hamun raftar ro nadarad (false confidence) — chon in script mantegh ro test nemikone, copy-e mantegh ro test mikone.

**Vabastegi ha:**
`LEGACY_ROLE_PERMISSIONS` az `lib/auth/permissions/legacy-map`; type `PermissionKey` az `lib/auth/permissions/catalog`; type `Role` az Prisma.

**Noktee mohem:**
Comment-e bala-ye file sarih mige "Smoke checks for Today's Activity ACL composition (ADR-042)" — in ye unit-test-e vaghei nist (hich test-runner, hich import-e code-e asli), balke ye "parity check" beyn-e do implementation-e mostaghel (vaghei dar service, copy-shode dar script). Agar mantegh-e vaghei taghir kone, in script bayad manual sync beshe — bar khalaf ye test-e vaghei ke khod-be-khod fail mishod agar import-e mostaghim dashte bashad.
