# Analytics — admin API va UI (ghesmat 3)

In file-ha route-e API-e ERP admin, safheye `/admin/analytics`, va component-haye ghair-chart (KPI, filter, table, label mapping) ro shamel mishavand. Label-ha kamelan Finglish-an.

## `app/api/admin/analytics/route.ts`

**Kar chie:**
In file route handler-e `GET /api/admin/analytics` ast — API-e JSON baraye ERP analytics overview, motabegh-e ADR-043. Aval `getCurrentUser()` check mishavad (401 age null). Ba'd `actor` az `{ id, role, appRoleId }` sakhte mishavad va `hasAnalyticsReadAccess(actor)` mostaghim dar khod-e route check mishavad (403 age false) — in ye check-e ezafi ast pish az seda zadan-e service, chon service (`getErpAnalyticsOverview`) khodesh ham dobare in-ro check mikone (`assertAnalyticsReadAccess`). Query params (`preset`, `from`, `to`) az `URL(request.url).searchParams` khande mishavand va mostaghim be `getErpAnalyticsOverview` pass mishavand — hich validation-e ejtemai-e ezafi dar route nist. Header `Cache-Control: private, no-store` rooye tamam-e response-ha (movafagh va khata) set mishavad chon data per-actor va sensitiv ast.

**Tabe va export haye asli:**
`GET(request: Request)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
Hich UI-e client-side-e feli in route-ro fetch nemikone (bar-khalaf-e Global Search ke dialog-esh client-fetch mikone) — `app/(app)/admin/analytics/page.tsx` mostaghim `getErpAnalyticsOverview`-ro (na az tarigh-e in route) seda mizane chon Server Component ast. In route baraye consumer-haye khareji/future (masalan dashboard-e digar, ya integration) negah dashte shode. `scripts/live-verify-analytics.ts` (`check3_httpPageAndRedirect`) in route-ro mostaghim ba cookie-e login-shode test mikone.

**Vabastegi ha:**
`getCurrentUser` az `lib/auth/session`. `AnalyticsServiceError`, `getErpAnalyticsOverview`, `hasAnalyticsReadAccess` az `lib/services/analytics/*`.

**Noktee mohem:**
Do bar-check-e permission (route + service) dar in file va service ba ham hamsu hastan, ama check-e route zoodtar 403 mide bedune seda zadan-e service (kam-hazine-tar) — agarche service ham khodesh check mikone, pas hata age kasi mostaghim service-ro seda bezanad (masalan az ye script), amniat hanooz hefz mishavad.

---

## `app/(app)/admin/analytics/page.tsx`

**Kar chie:**
In file safheye asli-e ERP Analytics (`/admin/analytics`) ast — SSR-e kamel, hich client-fetch nadarad (be joz chart-haye lazy-e dakheli). `requireAuth()` avval seda zade mishavad, ba'd `hasAnalyticsReadAccess` check mishavad — agar false, `redirect("/dashboard")` (comment sarih mige "Same convention as /admin/audit"). `overview` va `loadError` be surat-e try/catch az `getErpAnalyticsOverview` gerefte mishavand — agar `AnalyticsServiceError`, matn-e Farsi-e monaseb set mishavad (FORBIDDEN → "دسترسی مجاز نیست", VALIDATION → hoshdar-e bazeye 36-mahe); age error-e digar bashad, `throw error` (crash-e vaghei, na khamoosh). `resolveFilterPreset` yek helper-e local ast baraye hefz-e consistency-e preset-e active dar UI-e filter, hata age `overview` null bashe (masalan error). Bakhsh-e `Alert tone="info"` matn-e Farsi-ye toolani darad ke sarih tozih midahad chera "unique visitor" mitune az "page view" kamtar bashad va inke in metric-ha ghabl az consent ya ghabl az deploy-e feature natamam hastand — in matn mostaghim az ADR-043 consequences miad.

**Tabe va export haye asli:**
`AdminAnalyticsPage({ searchParams })` — default export, async Server Component.

**Kojaha estefade mishe va che asari dare:**
Nav-e admin (site-feature-gated az tarigh-e `analytics.read`) be in route link midahad. Component-haye `AnalyticsKpiStrip`, `AnalyticsRangeFilters`, `AnalyticsTopPagesTable`, `LazyAnalyticsTrendChart`, `LazyAnalyticsBreakdownChart` (do bar, baraye traffic source va device/browser) hameshun az inja render mishavand ba props-e mostaghim az `overview`.

**Vabastegi ha:**
`AnalyticsKpiStrip`, `AnalyticsRangeFilters`, `AnalyticsTopPagesTable`, `LazyAnalyticsBreakdownChart`, `LazyAnalyticsTrendChart` (component-haye khahar), `labelBrowser`/`labelDevice`/`labelTrafficSource`/`withFaLabels` az `analytics-labels.ts`. `requireAuth` az `lib/auth/session`. `AnalyticsServiceError`, `getErpAnalyticsOverview`, `hasAnalyticsReadAccess` az services. `AnalyticsPreset` type az `types.ts` (client-safe, na `overview.ts`). `formatPersianDate` az `lib/utils/persian-date`.

**Noktee mohem:**
`resolveFilterPreset` avaliyat ro be `loaded` (preset-e vaghean-estefade-shode az `overview.range.preset`) mide, na `param`-e khaam-e URL — yani agar `overview` movafagh loaded shode bashad, UI-e filter hamishe preset-e vaghean-ejra-shode-ro neshan midahad, na chizi ke shayad karbar dar URL neveshte (masalan typo). Faghat vaghti `overview` null ast (error), fallback be `param`-e URL ya `"30d"` miravad.

---

## `app/(app)/admin/website/analytics/page.tsx`

**Kar chie:**
In file safheye "تحلیل وب‌سایت" (`/admin/website/analytics`) ast — mostaghel az `/admin/analytics`-e ERP, ba ACL-e mostaghel (`canAccessWebsiteCmsAsync`, na `analytics.read`). In safhe dashboard-e CMS-specific (`getWebsiteAnalyticsDashboard`) ro namayesh midahad ke metric-haye website-marketing-focused darad (CTA, form submit, funnel, newsletter, top searches) — motafavet-e kamel az ERP overview (ke bishtar rooye page view/unique/signup/ticket motamarkez ast). Design-e safhe kamelan static-render ast: array-haye tuple-e `[label, value]` baraye KPI-ha va widget-ha be jaye component-e mostaghel (bar-khalaf `AnalyticsKpiStrip`-e ERP), yani in safhe UI-e sadeh-tar/kham-tar darad.

**Tabe va export haye asli:**
`WebsiteAnalyticsAdminPage()` — default export, async Server Component, hich `searchParams` (bazeye sabet-e 30 rooz, hardcoded).

**Kojaha estefade mishe va che asari dare:**
Bakhsh-e Website CMS-e nav in-ro link mide, na bakhsh-e ERP Analytics. Hich chizi az `lib/services/analytics/*` (ERP) estefade nemikone — 100% az `lib/services/website/analytics.ts` (capture module) miad.

**Vabastegi ha:**
`SectionHeader` (UI shared). `requireAuth` az `lib/auth/session`. `getWebsiteAnalyticsDashboard` az `lib/services/website/analytics`. `canAccessWebsiteCmsAsync` (aliased `canAccessWebsiteCms`) az `lib/services/website/permissions`.

**Noktee mohem:**
ADR-043 sarih mige "CMS `/admin/website/analytics` remains Website-CMS ACL and unchanged in role" — yani in safhe amdan az ERP Analytics jodagane negah dashte shode va gheyre ADR-043-e jadid taghir nakarde. Do safhe (in yeki va `/admin/analytics`) hardo "تحلیل" hastand ama audience va ACL-eshun motafavet ast — bayad in tafavot dar zehn bemune, na yeki-ro be jaye digari eshtebah gereft.

---

## `components/analytics/analytics-kpi-strip.tsx`

**Kar chie:**
In component 5 KPI-e asli-e ERP overview (page views, unique visitors, ratio-e beynehashun, signups, tickets) ro dar yek grid-e responsive (1/2/5 sotoon bar asas breakpoint) namayesh midahad, har KPI dar yek `DashboardCard` (component-e shared-e Dashboard module, na mostaghel-e Analytics) ba code-haye `AN-01` ta `AN-05` (esm-gozari-e "blueprint style"-e in codebase). `ratio` (bazdid be bazdidkonande-ye yekta) faghat vaghti `uniqueVisitors > 0` mohasebe mishavad, dar gheyr in soorat "—" neshan dade mishavad. `detail`-e har card matn-e touzihi-e kootah darad (masalan "فقط بازدیدکنندگانی که رضایت کوکی داده‌اند") ke user-ro az ma'na-ye vaghei-e adad agah mikone, motabegh ba ta'kid-e ADR-043 rooye "consent under-counting".

**Tabe va export haye asli:**
`AnalyticsKpiStrip({ pageViews, uniqueVisitors, signups, ticketsCreated })` — tanha export.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/admin/analytics/page.tsx` in-ro render mikone, mostaghim ba field-haye `overview.totals`.

**Vabastegi ha:**
`DashboardCard` az `components/dashboard/dashboard-card` (reuse-e component-e Dashboard module, na duplicate). `Intl.NumberFormat("fa-IR")` baraye format-e adad-e Farsi.

**Noktee mohem:**
`AN-03` (ratio) `detail`-esh conditional ast: age `uniqueVisitors === 0`, matn migire "هنوز visitorHash ثبت نشده است" (implying hich consent-e daryafti nashode, na "hich bazdid nabude") — in ye touzih-e daghigh-e UX ast ta karbar-e admin ghalat fekr nakone site hich bazdidi nadashte.

---

## `components/analytics/analytics-range-filters.tsx`

**Kar chie:**
In component filter-e bazeye zamani ro namayesh midahad — se dokme-ye preset (امروز/۷ روز/۳۰ روز, harkodam `Link` be `?preset=X`, na form-submit, chon in-ha state-less navigate hastand) va yek form-e "custom range" ba do `DatePickerInput` (`from`/`to`, hardo `required`). Form-e custom `method="get"` darad ba `<input type="hidden" name="preset" value="custom" />` ta submit-e form hamishe `preset=custom&from=...&to=...` besazad. Matn-e paeen ("حداکثر بازه مجاز ۳۶ ماه است") mostaghim be `ANALYTICS_REPORT_MAX_MONTHS` az `range.ts` eshare mikone (agarche adad-e 36 dar in file hardcoded neveshte shode, na import-shode).

**Tabe va export haye asli:**
`AnalyticsRangeFilters({ preset, from, to })` — tanha export, `"use client"` (chon `cn` va Link-e interactive lazem darad — agarche khodesh state-e React nadare).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/analytics/page.tsx` in-ro render mikone ba `preset`/`from`/`to` az `resolveFilterPreset` va `toDayInput`-e mohasebe-shode dar page.

**Vabastegi ha:**
`DatePickerInput` az `components/ui/date-picker`. `AnalyticsPreset` type az `lib/services/analytics/types` (client-safe). `cn` az `lib/utils/cn`.

**Noktee mohem:**
Matn-e "حداکثر بازه مجاز ۳۶ ماه" adad-e 36 ro hardcode neveshte, na az `ANALYTICS_REPORT_MAX_MONTHS` import karde (chon an constant dar `range.ts` ast ke Prisma-heavy ast, client-unsafe) — agar in constant dar service taghir kone, in matn-e UI bayad dasti sync beshavad, hich enforcement-e khodkar nist.

---

## `components/analytics/analytics-labels.ts`

**Kar chie:**
In file map-haye label-e Farsi baraye do breakdown-e coarse (device, browser) va yek tabe-ye pattern-based baraye traffic source ro tarif mikone. `labelTrafficSource(key)` hich map-e sabet nadarad — chon `trafficSource` ye string-e "structured" ast (`direct`, `unknown`, `utm:*`, `referral:*` — az `deriveTrafficSource` dar `analytics-consent.ts` miad), in tabe pattern-match mikone: prefix `utm:` → `"UTM: {source}"`, prefix `referral:` → `"ارجاع: {host}"`, baghiye mostaghim map. `labelDevice`/`labelBrowser` map-haye sabet-e key→Farsi daran (mesle `mobile`→"موبایل", `chrome`→"کروم") ba fallback `key` khodesh (age key nashenakhte bashad, raw key namayesh dade mishavad — behtar az hich chizi).

**Tabe va export haye asli:**
`labelTrafficSource(key)`, `labelDevice(key)`, `labelBrowser(key)` — tabe-haye map-kardan. `withFaLabels(rows, labeler)` — helper-e omoomi ke array-e `AnalyticsBreakdownRow[]` ro migire va `label`-e har row-ro ba natije-ye `labeler(row.key)` avaz mikone (row.key hamun mimune, faghat label taghir mikone — bara sort-e ghabli be ham nemikhore).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/analytics/page.tsx` `withFaLabels(overview.trafficSources, labelTrafficSource)` va monasib baraye devices/browsers seda mizane ghabl az pass-dadan be `LazyAnalyticsBreakdownChart`. Agar `classifyUserAgent` (dar `ua-parse.ts`) yek `deviceType`/`browser`-e jadid ezafe kone (masalan browser-e jadid), in file bayad hamzaman label-e Farsi-e mosabesh-ro ezafe kone, vagarna raw English key (masalan `"opera"`) khodesh dar UI namayesh dade mishavad (fallback amn ama less-polished).

**Vabastegi ha:**
`AnalyticsBreakdownRow` type az `lib/services/analytics/types` (client-safe).

**Noktee mohem:**
`labelTrafficSource` baraye `referral:{host}` faghat host-ro neshan midahad (bedune protocol/path) — in matabegh ba `deriveTrafficSource` ast ke hamishe `host.slice(0, 120)` zakhire mikone, pas hich data-ye ezafi baraye namayesh vojood nadarad, faghat hamun host truncate-shode.

---

## `components/analytics/analytics-top-pages-table.tsx`

**Kar chie:**
In component yek jadval-e sadeh-e do-sotooni (مسیر / بازدید) baraye "صفحات پربازدید" render mikone. Age `rows.length === 0`, halat-e khali ba matn-e "در این بازه بازدید صفحه‌ای ثبت نشده است" (`role="status"` baraye accessibility) neshan dade mishavad. Jadval khodesh `overflow-x-auto` darad ta rooye mobile-screen-e kootah scroll-e ofoghi konad. `data-latin-nums="true"` rooye path va count set shode — attribute-e in codebase ke ehtemalan CSS/JS global-i darad ta adad-ha ba font-e Latin (na Farsi-digit) namayesh dahad, hata dar RTL context.

**Tabe va export haye asli:**
`AnalyticsTopPagesTable({ rows })` — tanha export.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/admin/analytics/page.tsx` in-ro render mikone, kenar-e `LazyAnalyticsBreakdownChart`-e traffic source dar yek grid-e 2-sotooni.

**Vabastegi ha:**
`AnalyticsBreakdownRow` type az `lib/services/analytics/types`. `Intl.NumberFormat("fa-IR")` baraye format-e count.

**Noktee mohem:**
Path-ha (`row.label`) `font-mono` render mishavand chon URL-path-ha bayad LTR va monospace-ghabel-e-khandan bemounan, hata dar safheye RTL — in convention-e visual bayad baraye har namayesh-e digar-e path/URL/code dar in codebase ham reayat beshavad.

---

## `components/analytics/analytics-trend-chart.tsx`

**Kar chie:**
In component chart-e client-side baraye namayesh-e trend-e ERP Analytics ast. `points`-e server-sakhte shode ra migirad ke har point label-e zamani va count-e `pageViews`, `signups`, va `tickets` dare, va anha ra ba Recharts be se Area rooye yek mehvar tabdil mikone. Onvan bar asas `granularity` entekhab mishavad: `hour` yani روند saati emrooz, va `day` yani روند roozane-ye bazeye entekhab-shode. Dar halat-e bedune point, hanuz `ChartShell` ba kholase-ye ghabel-e dastres render mishavad va matn-e khali ba `role="status"` neshan dade mishavad; pas chart-e khali canvas-e mobham ya error nist. Mahvar-ha LTR va `data-latin-nums` hastand ta label-e date/number dar safheye RTL ghati nashavad, vali number-ha ba `fa-IR` format mishavand. Tooltip va Legend esm-haye Farsi-ye series ra az constant-e sabet `SERIES` migirand. `usePrefersReducedMotion` animation-e Area-ha ra baraye karbar-e reduced-motion khamosh mikone.

**Tabe va export haye asli:**
`AnalyticsTrendChart({ points, granularity })` export-e asli ast. `points` array-e `AnalyticsTrendPoint` az type-haye client-safe Analytics ast; `granularity` faghat `"hour"` ya `"day"` ast. `SERIES` constant-e dakheli, mapping-e key-haye payload (`pageViews`, `signups`, `tickets`) be label-e Farsi va rang-e chart ra yekja negah midarad. `faNumber` ham formatter-e dakheli ast; API ya state-e data-fetch-e mostaghli dar in component vojood ندارد.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/analytics/page.tsx` an ra az tarigh-e `LazyAnalyticsTrendChart` render mikone va `overview.trend` hamrah ba `overview.range.granularity` pass midahad. Natije yani service-e `overview.ts` masool-e bucket-sazi va zero-fill ast, in component faghat presentation anjam midahad. Agar key-e yek series dar service ya type avaz she vali `SERIES` va `Area dataKey` update nashavad, chart momkene blank ya incomplete shavad bi anke query-e backend error bede.

**Vabastegi ha:**
`recharts` baraye AreaChart, `ChartShell` va constant-haye theme az Dashboard, `usePrefersReducedMotion` baraye accessibility, va `AnalyticsTrendPoint` az `lib/services/analytics/types` estefade mishavand. Import-e `overview.ts` ya Prisma nadarad; in tafkik client bundle ra az dependency-haye Node safe negah midarad.

**Noktee mohem:**
In chart count-ha ra re-aggregate nemikone va hich timezone logic-i nadarad. Label va bucket ghablan dar service sakhte shode, pas har taghir dar granularity, marz-e rooz, ya Jalali formatting bayad dar `range.ts`/`overview.ts` anjam she. Chart faghat data-ye dade-shode ra neshan midahad.

---

## `components/analytics/analytics-breakdown-chart.tsx`

**Kar chie:**
In component chart-e ستوني-ye client-side baraye breakdown-haye ERP Analytics ast; yek `title` va array-e `AnalyticsBreakdownRow` migirad va har row-ra be yek bar ba label va count tabdil mikone. Safheye admin hamin component ra baraye traffic source, device va browser reuse mikone, pas component hich farz-e domaini darbare-ye key-haye row nadarad. `summary` tedad-e daste-ha va majmoo-e count-ha ra baraye `ChartShell` misazad ta data faghat visual nabashe va summary-e ghabel-e dastres ham dashte bashad. Agar `rows` khali bashad, be jaye sakhtan-e BarChart-e bi-maani, `ChartShell` va empty state-e `role="status"` render mishavad. Agar row-ha bishtar az chahar ta bashand, label-haye X axis angle migirand va height-e axis bozorgtar mishavad ta label-ha rooye ham nayayand. Tooltip, grid, format-e adad-e Farsi, layout-e LTR baraye chart, va reduced-motion behavior hame yekdast ba trend chart hastand.

**Tabe va export haye asli:**
`AnalyticsBreakdownChart({ title, rows, emptyLabel, valueKey })` export-e asli ast. `emptyLabel` optional ast va fallback-e Farsi dare. `valueKey` default `count` ast va data map-shode ra ba key-e dynamic be Recharts midahad; data source-e feli count ast, vali in option component ra baraye payload-e ham-shape flexible negah midarad. `faNumber` formatter-e dakheli ast va export nemishavad.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/analytics/page.tsx` ba `LazyAnalyticsBreakdownChart` se instance misazad: traffic source, device, va browser. Ghabl az pass-dadan, `analytics-labels.ts` key-haye service ra be label-e Farsi tabdil mikone; in component label raw ra translate nemikone. Pas agar caller `withFaLabels` ra faramoosh kone, chart hanuz kar mikone vali key-e raw ra neshan midahad. `rows.reduce` majmoo ra az count-haye caller hesab mikone, pas duplicate ya categorization ghalat dar service be hamun shekl dar UI asar darad.

**Vabastegi ha:**
`recharts`, `ChartShell`, theme-e chart-e Dashboard, `usePrefersReducedMotion`, va type-e client-safe `AnalyticsBreakdownRow` vabastegi-haye asli hastand. Hich fetch, Prisma, auth, ya mapping-e RBAC dar file nist; ACL va aggregation pish az render dar safhe/service anjam shode.

**Noktee mohem:**
`valueKey` faghat key-e data-e chart ra taghir midahad, amma `summary` hamishe `row.count` ra jam mizane. Agar rooz-i caller valueKey-e gheyr-az-count bedahad, summary momkene ba bar-ha motabegh nabashe. Ta vaghti type-e Analytics faghat `count` dare, default ra negah darid.

---

## `components/analytics/lazy-analytics-trend-chart.tsx`

**Kar chie:**
In component wrapper-e lazily-loaded baraye chart-e trend ast. Ba `next/dynamic`, module-e sangin-e `analytics-trend-chart.tsx` va dependency-e Recharts ta vaghti in component dar client load nashavad be bundle-e avvaliye ezafe nemishavad. `ssr: false` sarieh ast, pas chart-e browser-dependent dar Server Component render nemishavad va mismatch-e SVG/measurement dar SSR pish nemiad. Ta chunk ya component asli amade shavad, `ChartSkeleton` ba class-e `h-64` neshan dade mishavad; in height ba chart-e asli hamkhan ast va az jump-e ziad-e layout dar safheye admin jologiri mikone. Wrapper hich aggregation, fetch, state, ya logic-e chart nadarad: prop-ha bedune taghir be component-e dynamic forward mishavand. Hadaf az in file separation-e performance ast, na separation-e business logic.

**Tabe va export haye asli:**
`LazyAnalyticsTrendChart(props)` export-e asli ast. `Props` shamel `points: AnalyticsTrendPoint[]` va `granularity: "hour" | "day"` ast va amdan ham-shape ba props-e `AnalyticsTrendChart` negah dashte shode. `AnalyticsTrendChartDynamic` constant-e dakheli ast ke named export-e chart-e asli ra be default export-e mored-e niaz-e `dynamic` tabdil mikone.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/analytics/page.tsx` in wrapper ra render mikone, na chart-e asli ra. In yani SSR safhe, KPI-ha va table ra zood midahad, vali JavaScript-e Recharts ba chunk-e joda miayad. Agar import path ya named export-e chart-e asli taghir kone, fallback skeleton momkene bemanad ya build fail she. Agar `ssr: false` hazf she, bayad compatibility-e chart va Recharts ba Server rendering dobare tayid shavad.

**Vabastegi ha:**
`next/dynamic` baraye code splitting, `ChartSkeleton` az chart shell-e Dashboard, va type-e `AnalyticsTrendPoint` az types-e client-safe Analytics. In file mostaghim Recharts import nemikone; hamin chiz sabab-e sabok mandan-e chunk-e wrapper mishavad.

**Noktee mohem:**
Lazy loading hich data-ra defer nemikone: `overview.trend` ghablan dar server page load shode va ba props be client ferestade mishavad. Faghat code-e renderer defer mishavad. Pas agar overview service kond bashad, in wrapper tanha problem-e bundle/render ra kam mikone, na latency-e query-e database ra.

---

## `components/analytics/lazy-analytics-breakdown-chart.tsx`

**Kar chie:**
In wrapper hamta-ye lazy baraye `AnalyticsBreakdownChart` ast. Chart-haye breakdown dar safheye admin chand bar render mishavand, va hame be Recharts vabaste-and; in file ba dynamic import baes mishavad code-e chart va library ta client-time joda load shavand. `ssr: false` renderer-e chart ra az server dur negah midarad va fallback-e `ChartSkeleton` ta amade-shodan chunk neshan dade mishavad. Wrapper yek component-e `"use client"` ast, vali be jaye dubl-kardan-e behavior-e chart, faghat props-e title, rows, va emptyLabel ra forward mikone. Dar natije, empty state, formatter, animation, label rotation, va accessibility hamagi tanha dar chart-e asli malikiyat darand va divergence beyn lazy va direct render pish nemiad.

**Tabe va export haye asli:**
`LazyAnalyticsBreakdownChart(props)` export-e asli ast. `Props` shamel `title`, `rows: AnalyticsBreakdownRow[]`, va `emptyLabel?` ast. `AnalyticsBreakdownChartDynamic` constant-e dakheli ba `dynamic` sakht-e shode; `then` named export-e `AnalyticsBreakdownChart` ra be default module shape tabdil mikone. `valueKey` dar Props-e wrapper nist, pas consumer-e feli hamishe behavior-e default-e `count` ra migirad.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/analytics/page.tsx` an ra baraye breakdown-e traffic source, device, va browser estefade mikone. Hameye in instance-ha chunk-e chart-e asli ra share mikonan; lazy wrapper baes nemishavad se noskhe-ye Recharts load shavad. Agar caller be `valueKey` custom-e chart-e asli niaz peyda kone, bayad Props-e wrapper ham agahaneh update she; dar gheyr in soorat interface-e lazy incomplete va type-safe khahad mand.

**Vabastegi ha:**
`next/dynamic`, `ChartSkeleton`, va `AnalyticsBreakdownRow` dependencies-e mostaghim-and. Import-e chart-e asli faghat dar dynamic callback ast, pas module dar initial server graph render nemishavad. Hich auth ya service dependency-i inja nist.

**Noktee mohem:**
Skeleton-e in wrapper height-e explicit nadarad, bar-khalaf trend wrapper ke `h-64` midahad. Height-e pishfarz az `ChartSkeleton`/container miayad. Agar chart-e asli height-esh taghir kone, layout shift-e fallback ra ham ba browser check konid; in wrapper hich guarantee-e automatic baraye ham-qadi nadarad.
