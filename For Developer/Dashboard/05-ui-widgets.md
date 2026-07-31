# Dashboard — UI shell widgets (ghesmat 5)

In file-ha component-haye presentational hastan zir-e `components/dashboard/` (na `charts/`) — kolan primitive-haye moshtarak (card, section, empty-state) va overview-e mokhtass-e har domain.

## `components/dashboard/dashboard-card.tsx`

**Kar chie:**
Koochiktarin va por-estefade-tarin primitive-e UI-e in module — ye card-e vahed-e "code + label + value + detail-e ekhtiari" ke sabk-e blueprint-e site (`border-b border-e`, monospace code) ro donbal mikone. `code` (masalan "T-01") ba `font-mono` va `data-latin-nums="true"` render mishe ta adad-haye Latin dar bafte-ye Farsi-e RTL be soorat-e sahih namayesh dade beshan (na tabdil be adad-e Farsi-e khod-kar). `value` ham hamin attribute ro darad chon ma'mulan adad ast. `detail` ekhtiari ast va agar bashe dar `mt-auto pt-2` mimonad ta hamishe ta pain-e card besbad (flex-column ba `min-h-28`), va agar nabashe card kotah-tar render mishe.

**Tabe va export haye asli:**
`DashboardCard({ code, label, value, detail? })` — presentational, hich state ya effect nadarad. `value`/`detail` az no' `ReactNode` hastand (na faghat string) ta caller betavanad JSX ham pass kone.

**Kojaha estefade mishe va che asari dare:**
Tamam-e overview-component-haye in module (`TicketOverview`, `PayrollOverview`, `OrganizationOverview`, `TodayActivityOverview`) az in estefade mikonan — faghat `FinanceOverview` va `OperationsOverview` mostaghim in ro estefade nemikonan chon anha component-e moshtarak-e domain-e khodeshun (`FinanceCountersStrip`, `OperationsCountersStrip`) ro reuse mikonan. Agar `data-latin-nums` hazf beshe, adad-ha dar theme-e Farsi-ye site momkene khod-be-khod be raghm-e Farsi tabdil beshan va ba adad-haye digar-e panel ham-ahang nabashan.

**Vabastegi ha:**
Hich — pure Tailwind, hich import-e service ya hook.

**Noktee mohem:**
`aria-label={label}` rooye khod-e `<article>` ast, na rooye value — yani screen reader avval label ro migoyad, ba'd mohtava-ye kamel (value+detail) ro. `code` ba `aria-hidden="true"` az screen reader makhfi ast chon faghat decorative/technical-drawing-style ast, hich mafhoom-e ezafi nadarad baraye kaarbar-e nabina.

---

## `components/dashboard/dashboard-section.tsx`

**Kar chie:**
Wrapper-e sabet baraye har bakhsh-e dashboard (masalan "نمای تیکت‌ها", "نمای مالی") ke title+description+optional-link+children ro dar ye `<section>` semantic mipichad. `useId()` do bar seda zade mishe (`headingId`, `descriptionId`) ta `aria-labelledby`/`aria-describedby` unique bashan hata age chandin section hamzaman dar sahafe render beshan (SSR-safe unique IDs). Agar `href` va `linkLabel` har do dade beshan, ye `<Link>` dar samt-e digar-e header namayesh dade mishe ba `aria-label` tarkibi (`"${linkLabel} — ${title}"`) ta screen reader beganad in link mahsoos be kodum bakhsh ast, na faghat "مشاهده".

**Tabe va export haye asli:**
`DashboardSection({ title, description?, href?, linkLabel?, children })` — presentational, hich state.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` har bakhsh-e widget ro dar in mipichad — organizations/tickets/todayActivity hich `href` nemidan (link-e mostaghel nadarand dar page-e feli), vali operations/finance/payroll/recruitment `href`+`linkLabel` az `DASHBOARD_WIDGET_DEFINITIONS` migiran. Agar `href` bedune `linkLabel` (ya bar-aks) pass beshe, link kolan render nemishe (har do bayad hamzaman bashan).

**Vabastegi ha:**
`next/link`; `useId` az React.

**Noktee mohem:**
`description` optional ast va agar nabashe `aria-describedby` khodesh `undefined` mishe (na ye ID-e khali) — jelogiri az screen-reader-i ke se'y kone ye ID-e nadarad ro peida kone.

---

## `components/dashboard/dashboard-empty-state.tsx`

**Kar chie:**
Ye placeholder-e vahed baraye vaghti-i ke hich widget-i baraye role-e feli enabled nist (`overview.widgets.length === 0`) — masalan EXTERNAL_USER ke hich permission-e `dashboard.*` nadarad va tamam-e query-haye widget-i dar `overview.ts` skip mishavand. `title` default-e Farsi darad ("داده‌ای برای نمایش نیست") vali `description` hamishe bayad az caller biyad chon in ye component-e generic ast ke mitune dar ja-haye digar-e site ham (na faghat dashboard) reuse beshe agar niaz bashad. `role="status" aria-live="polite"` dare ta screen reader-ha khod-be-khod motn ro elam konand vaghti in component mount mishe (masalan ba'd az navigate ya taghyir-e role-e user dar yek session-e taze). Hich state ya effect nadarad — sarfan render-e static bar asas do prop-e vorodi.

**Tabe va export haye asli:**
`DashboardEmptyState({ title = "داده‌ای برای نمایش نیست", description })` — presentational.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/dashboard/page.tsx` in ro seda mizane, faghat vaghti `overview.widgets.length === 0` (masalan EXTERNAL_USER ke hich `dashboard.*` permission nadarad). Agar hich widget enabled nabashe vali code-e page ashtebahan in check ro nadashte bashe, sahafe mostaghim khali render mishe bedune payam-e monaseb.

**Vabastegi ha:**
Hich.

**Noktee mohem:**
Border-e `dashed` (`border-dashed`) in card ro az baghiye-ye card-haye "solid" (DashboardCard) motamayez mikone dar sabk-e blueprint — vizually ye "empty slot" ro peyda mikone, na ye card-e por-e mo'mooli.

---

## `components/dashboard/my-day-strip.tsx`

**Kar chie:**
Client-agnostic (server-renderable) component-e se-sotooni baraye "روز من" — har sotoon (`MyDayColumn`) yek az sections-e `MyDaySnapshot` ro namayesh midahad (tiket-haye man, bazdid-haye emrooz, ma'mooriat-haye aghab-oftade). Columns ba `.filter()` misazand — agar `snapshot.sections.X` false bashe, hamun sotoon kolan az array hazf mishe (na hide-e CSS). Agar hich sotooni item nadashte bashad (`hasItems === false`), kolle component `null` barmigardune — yani "روز من" faghat vaghti namayesh dade mishe ke aghal-lan ye item-e vaghei baraye neshan dadan vojood dashte bashad, hata age section-esh permission-esh ro dashte bashad. Item-haye ba `tone: "warning"` ye border-e samt-e chap-e rangi (`border-s-2 border-s-signal`) migiran ta chashm sari' motavajeh-e mored-e forii beshe.

**Tabe va export haye asli:**
`MyDayColumn` (internal, export nashode) — presentational-e ye sotoon.
`MyDayStrip({ snapshot })` — main export, `null` agar hame sotoon-ha khali bashan.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat agar `myDay` (az `getMyDaySnapshot`) `!= null` bashad in ro render mikone — pas do-layer null-check vojood dare (khod-e snapshot va ba'd dakhel-e in component ham `hasItems`). Har item link mostaghim be sahafe-ye domain-e khodesh mizane (`/tickets/{id}`, `/admin/site-visits/{id}`, `/admin/missions/{id}`).

**Vabastegi ha:**
`MyDayItem`/`MyDaySnapshot` types az `lib/services/dashboard/my-day`; `cn` az utils baraye class-merge conditional.

**Noktee mohem:**
Agar snapshot.sections.tickets true bashe vali `assignedTickets` khali bashe, sotoon hanooz render mishe (ba `emptyLabel`) — faghat vaghti KOLLE strip hide mishe ke HAME se sotoon-e enabled khali bashan hamzaman. Pas "hasItems" ye OR-e sarasari ast, na per-column.

---

## `components/dashboard/today-activity-overview.tsx`

**Kar chie:**
Tanha component-e client-e "stateful" (bedune shomordan-e chart-haye khodeshun) dar in list — `"use client"` dashte va self-polling darad. Aval `initial` (az server) ro namayesh midahad; agar `initial.asOf` avaz beshe (yani ye re-render-e server-e jadid, masalan az navigation), state-e `polled` reset mishe ta baseline-e jadid bargirad. Ba'd az mount, ye `setInterval` har `POLL_MS` (=`DASHBOARD_CACHE_TTL_SECONDS*1000`) `/api/dashboard/summary` ro `fetch` mikone; agar movafagh nabashe (network error), silently ignore mikone va data-ye ghadimi ro negah midarad ta poll-e badi. Card-ha ba `.filter((card) => card.value != null)` faghat metric-haye majaz ro neshan midahand — pas tedad-e card-e vaghei bar asas ACL-e actor 0 ta 3 ta mitune bashad.

**Tabe va export haye asli:**
`TodayActivityOverview({ initial })` — client component; `initial` az no' `DashboardTodayActivity` (server-fetched).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat agar widget "todayActivity" enabled bashad va `overview.todayActivity != null` bashad in ro mount mikone. Poll-e in component load-e ezafi rooye `/api/dashboard/summary` migozarad baraye har kaarbar-e ba widget-e todayActivity active — agar TTL-e cache kam beshe, load bishtar mishe.

**Vabastegi ha:**
`LazyTodayActivityChart` az `./charts/lazy-today-activity-chart`; `DashboardCard`; `DASHBOARD_CACHE_TTL_SECONDS` az constants; type `DashboardTodayActivity`.

**Noktee mohem:**
Effect-e `setInterval` array-e dependency-esh khali ast (`[]`) — yani interval faghat yek bar rooye mount setup mishe va hich vaght rooye re-render dobare register nemishe; in amdi ast chon `POLL_MS` sabet ast, vali agar kasi bekhad `POLL_MS` ro dynamic kone bayad in effect ro ham update kone.

---

## `components/dashboard/ticket-overview.tsx`

**Kar chie:**
Presentational-e do-mode baraye counter-haye tiket, mostaghim az `overview.mode` (union discriminant) tasmim migire kodum grid ro render kone — "agent" (4 card: T-01 ta T-04, tiket-haye ijad/ارجاع-shode be khodesh) ya "admin" (5 card: T-01 ta T-05, aggregate-e sarasari + created-this-month). Do const-e motn-e Farsi-ye sabet (`breachedDetail`, `atRiskDetail`) tozih midahand ke "نقض‌شده" yani sررسید-e gozashte-ye SLA-dar, va "در خطر" yani kamtar az 20% zaman-e SLA baghi-mande — in adad-e "20%" faghat dar copy-text ast, mantegh-e vaghei-esh dar `computeTicketSlaBucket` (Tickets domain) ast.

**Tabe va export haye asli:**
`TicketOverview({ overview })` — `overview` az no' `DashboardTicketOverview` (union).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat baraye widget "tickets" seda zade mishe, hamrah ba `LazyTicketTrendChart` agar `overview.charts.tickets != null` bashe. Agar copy-text-e "20%" dar in file taghyir kone vali boundary-e vaghei dar `sla.ts` avaz nashe, motn-e UI ba mantegh-e vaghei nahamahang mishe.

**Vabastegi ha:**
`DashboardCard`; type `DashboardTicketOverview` az `lib/services/dashboard/tickets`.

**Noktee mohem:**
Grid-e "admin" mode `xl:grid-cols-5` darad (5 card mosavi) vali "agent" mode `lg:grid-cols-4` — layout-e responsive-e mokhtalef bar asas tedad-e card, na ye grid-e sabet-e vahed baraye har do mode.

---

## `components/dashboard/finance-overview.tsx`

**Kar chie:**
Sadatarin wrapper-e in module — hich mantegh-e khodesh nadarad, faghat `FinanceCountersStrip` (component-e moshtarak-e domain-e Finance, kharej az in module) ro dar ye `<div role="group" aria-label="شاخص‌های مالی">` mipichad. Vojood-e in wrapper dalil-e mo'mari darad, na functional: hame widget-ha dar `page.tsx` bayad shakl-e yeksani (ye component-e `dashboard/*-overview.tsx` ke props-e `overview`/`counters` migire) dashte bashan ta kod-e page consistent bemanad, hata age mantegh-e vaghei dar domain-e digari (Finance) zende bashe.

**Tabe va export haye asli:**
`FinanceOverview({ counters })` — `counters` az no' `FinanceCounters` (az Finance domain, na az Dashboard).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat baraye widget "finance" seda zade mishe, hamrah ba `LazyFinanceTrendChart` agar `overview.charts.finance != null` bashad. Agar `FinanceCountersStrip` dar Finance domain shape-e props-esh avaz beshe, in wrapper bayad hamzaman update beshe (coupling-e mostaghim).

**Vabastegi ha:**
`FinanceCountersStrip` az `components/financial/counters`; type `FinanceCounters` az `lib/services/financial/queries`.

**Noktee mohem:**
Bar-khalaf `TicketOverview`/`PayrollOverview`/`OrganizationOverview` ke khodeshun `DashboardCard` ro mostaghim estefade mikonan, in file hich `DashboardCard` nadarad — mantegh-e namayesh (grid, code-ha) kamelan dar Finance domain zende ast, in faghat ye "adapter shell" ast.

---

## `components/dashboard/payroll-overview.tsx`

**Kar chie:**
Grid-e sesh-cardi (P-01 ta P-06) baraye khoolase-ye payroll — akharin dore, akharin vaziat-e ejra, kaarkonan-e fa'al, jam'-e nakhales/khales, va vaziat-e pardakht. Helper-e mahalli `amount(value:string)` string-e decimal ro (chon service anaha ro be soorat string barmigardune baraye jelogiri az float precision) be `Number` tabdil karde va ba `Intl.NumberFormat("fa-IR")` format mikone. `paymentLabel` se halat darad: "بدون اجرا" (agar run vojood nadashte bashad), "پرداخت‌شده"/"پرداخت‌نشده" (bar asas `run.paid`). Agar `period` ya `run` `null` bashan, card-haye mortabet fallback-e Farsi ("بدون دوره"، "۰") neshan midahand na inke crash konand ya khali bemanand.

**Tabe va export haye asli:**
`amount(value: string): string` — internal helper, export nashode.
`PayrollOverview({ overview })` — `overview` az no' `DashboardPayrollOverview`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat baraye widget "payroll" seda zade mishe, hamrah ba `LazyPayrollTrendChart` agar `overview.charts.payroll != null`. Agar `PAYROLL_PERIOD_STATUS_LABELS_FA`/`PAYROLL_RUN_STATUS_LABELS_FA` (az `lib/constants/payroll`) status-e jadid nadashte bashan, render crash mikone (index-e undefined) — bayad hamzaman ba enum-e Prisma sync bemanand.

**Vabastegi ha:**
`DashboardCard`; `PAYROLL_PERIOD_STATUS_LABELS_FA`, `PAYROLL_RUN_STATUS_LABELS_FA` az `lib/constants/payroll`; type `DashboardPayrollOverview`.

**Noktee mohem:**
`amount()` az `Number(value)` estefade mikone ke baraye adad-haye kheili bozorg (bishtar az `Number.MAX_SAFE_INTEGER`) precision-loss darad — baraye namayesh-e dashboard (rounding-e visual) ghabul-e ghabul ast, vali in DTO nabayad baraye mohasebat-e vaghei (payroll ledger) estefade beshe, faghat display.

---

## `components/dashboard/operations-overview.tsx`

**Kar chie:**
Mesle `FinanceOverview`, in ham ye adapter-shell-e sabok ast — mostaghim `OperationsCountersStrip` (az Operations domain) ro dar `<div role="group" aria-label="شاخص‌های عملیات روزانه">` mipichad va prop `showMissions` ro pass midahad ta component-e Operations tasmim begirad aya bakhsh-e ma'mooriat-ha ro neshan bedahad ya faghat bazdid-ha (baraye role-haye ke `hasMissionAccess` nadarand vali `hasSiteVisitAccess` daran).

**Tabe va export haye asli:**
`OperationsOverview({ counters, showMissions })` — `counters` az no' `OperationsCounters` (Operations domain).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat baraye widget "operations" seda zade mishe (`overview.operations.counters` + `overview.operations.showMissions`), hamrah ba `LazyOperationsTrendChart` agar `overview.charts.operations != null`.

**Vabastegi ha:**
`OperationsCountersStrip` az `components/operations/counters/operations-counters`; type `OperationsCounters` az `lib/services/operations/counters`.

**Noktee mohem:**
`showMissions` az `hasMissionAccess(actor)` dar `overview.ts` miyad, na az khod-e `OperationsCounters` — pas do query-e mostaghel (`getOperationsCounters` + `hasMissionAccess`) natijeh-eshan dar in ye prop combine mishavand.

---

## `components/dashboard/organization-overview.tsx`

**Kar chie:**
Grid-e panj-cardi (S-01 ta S-05) baraye khoolase-ye sazmani — kol/fa'al-e sherkat-ha, kol/fa'al-e proje-ha, va kaarkonan-e takhsis-yafte. Sadatarin overview-e in module az nazar-e mantegh (hich helper-e formatting-e mostaghel nadarad, hich conditional-e complex) — faghat panj `DashboardCard` mostaghim, bedune fallback ya format-e khas chon hame-ye adad-ha `number`-e sabet hastand (na string-e decimal mesle payroll). Grid-esh `sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5` ast ta dar sahafe-haye kootah panj card dar do-se radif beshkanad va dar sahafe-haye bozorg dar yek radif jaa beshavand, hamahang ba baghiye overview-haye in module.

**Tabe va export haye asli:**
`OrganizationOverview({ overview })` — `overview` az no' `DashboardOrganizationOverview`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` faghat baraye widget "organizations" seda zade mishe — in tanha widget-e "sazmani" ast ke hich chart-e mortabet nadarad (bar-khalaf tickets/finance/payroll/operations ke har kodum `charts.X` daran).

**Vabastegi ha:**
`DashboardCard`; type `DashboardOrganizationOverview` az `lib/services/dashboard/organizations`.

**Noktee mohem:**
"کارکنان تخصیص‌یافته" (S-05) ye count-e unique-e user ast (az `groupBy`), na majmoo-e assignment-ha — yani agar ye kaarmand be se proje takhsis dashte bashad, faghat yek bar shomorde mishe dar in adad.
