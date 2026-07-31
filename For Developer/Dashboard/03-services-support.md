# Dashboard — services-e poshtibani: cache, constants, permissions (ghesmat 3)

In se file infrastructure-e mokhtass-e dashboard hastan: TTL/tag-e cache, mohasebat-e mah-e Jalali, va gate-haye permission-e widget-ha.

## `lib/services/dashboard/cache.ts`

**Kar chie:**
In file mantegh-e cache-invalidation va helper-haye mah-e Jalali-ye dashboard ro negah midare — khodesh Prisma nemikhoone. `shouldBypassDashboardCache(role)` faghat baraye `FIELD_INSPECTOR` true barmigardune, chon comment sarih mige widget-haye in role hamishe user/project-scoped hastan va nabayad dar cache-e moshtarek beravand (agar beravand, momkene data-ye ye field-inspector be field-inspector-e digar leak kone az tarigh-e cache key-e por-nashode). `getDashboardCacheMonthKey` yek key-e Jalali-e `YYYY-MM` misaze ta cache dar taghyir-e mah khod-be-khod invalid beshe (bakhshi az cache key dar `overview.ts`). `listRecentPersianMonthKeys(count)` ba `shiftPersianMonth` count-ta mah-e Jalali-ye ghabli ro (be tartib-e chronological, ghadimi-tarin aval) misaze — baraye chart-haye 6-mahe dar `charts.ts` estefade mishe. `revalidateDashboardCache` do kar mikone: `revalidateTag(DASHBOARD_CACHE_TAG, {expire:0})` baraye invalidation-e foori (comment mige Next.js 16 niaz be profile/expire config dare) va `revalidatePath("/dashboard")`.

**Tabe va export haye asli:**
Re-export `DASHBOARD_CACHE_TAG`, `DASHBOARD_CACHE_TTL_SECONDS` az `./constants` (baraye backward-compat-e import path).
`shouldBypassDashboardCache(role)` — boolean sync.
`getDashboardCacheMonthKey(now?)` — string `"YYYY-MM"` Jalali.
`listRecentPersianMonthKeys(count, now?)` — array-e `{year, month, key, label}` chronological.
`revalidateDashboardCache()` — side-effect, hich return-e mafhoomi nadare.

**Kojaha estefade mishe va che asari dare:**
`overview.ts` az `shouldBypassDashboardCache` va `getDashboardCacheMonthKey` baraye tasmim-giri-e cache-e asli estefade mikone. `charts.ts` az `listRecentPersianMonthKeys` baraye 6-mah-e trend estefade mikone. `revalidateDashboardCache` felan dar hich action-e in module seda zade nemishe (audit: momkene dar action-haye domain-e digar — masalan payroll run finalize — seda zade beshe ta counter-haye dashboard taze beshan; niaz be barrasi-e cross-module agar in mored-e enteghad bashad).

**Vabastegi ha:**
`getPersianDateParts`, `shiftPersianMonth` az `lib/utils/persian-date`; `DASHBOARD_CACHE_TAG`/`DASHBOARD_CACHE_TTL_SECONDS` az `./constants`. `revalidatePath`/`revalidateTag` az `next/cache`.

**Noktee mohem:**
`getDashboardCacheMonthKey` bakhshi az cache key ast, na faghat ye helper-e mostaghel — yani agar taghvim-e Jalali dar mah avaz beshe (masalan avval-e mah), cache-e dashboard khod-be-khod invalidate mishe hata bedune inke `revalidateDashboardCache` seda zade beshe, chon key-e `unstable_cache` digar match nemikone.

---

## `lib/services/dashboard/constants.ts`

**Kar chie:**
Koochiktarin file-e in module — faghat do const-e sabet export mikone ke dar chand ja (composition cache, UI polling interval) estefade mishavand. `DASHBOARD_CACHE_TTL_SECONDS = 45` — comment sarih mige "Short TTL only — dashboard composition, not auth or permissions" yani in TTL faghat baraye taze-negah-dashtan-e counter-haye aggregate ast, hargez baraye cache-kardan-e result-e permission-check ya session estefade nemishe (unha hamishe live check mishavand). `DASHBOARD_CACHE_TAG = "dashboard"` yek string-e sabet ast ke Next.js `unstable_cache` tags va `revalidateTag` az hamin estefade mikonan.

**Tabe va export haye asli:**
`DASHBOARD_CACHE_TTL_SECONDS` — number, 45.
`DASHBOARD_CACHE_TAG` — string, `"dashboard"`.

**Kojaha estefade mishe va che asari dare:**
`overview.ts` az TTL baraye `unstable_cache({revalidate: ...})` va az tag baraye `tags: [...]` estefade mikone. `cache.ts` hamun tag ro dar `revalidateTag` seda mizane. `TodayActivityOverview` (component) az TTL baraye `POLL_MS` (TTL*1000) estefade mikone ta polling-e client dorost ham-tarazi-e cache-e server bashe — agar TTL taghir kone, polling interval-e client khod-be-khod hamahang mishe bedune inke joda edit beshe.

**Vabastegi ha:**
Hich — pure constants, hich import-e digari nadare. Chera joda az `cache.ts`: ta component-haye client (mesle TodayActivityOverview) betavanand faghat in do const-e sabok ro import konand bedune inke tamam-e mantegh-e `cache.ts` (Prisma-adjacent, Persian-date) ro dar bundle-e client bekeshan.

**Noktee mohem:**
Taghyir-e in adad-e vahed (45) hamzaman roo se ja asar migozare: TTL-e server cache, tag-invalidation timing, va sor'at-e polling-e client — pas taghyir bayad ba deghat va agahi az har se asar sanjide beshe, na faghat baraye "cache-e server saritar beshe".

---

## `lib/services/dashboard/permissions.ts`

**Kar chie:**
In file gate-haye permission-e "widget-level" ro negah midare — jodagane az `today-activity.ts` chon oon file khodesh composed-e se permission-e mokhtalef ast. Ye set-e `@deprecated` sync helper-ha (`canViewFinanceWidget`, `canViewOperationsWidget`, `canViewPayrollWidget`, `canViewRecruitmentWidget`, `canViewTicketWidget`, `canViewOrganizationWidget`) ke mostaghim rooye legacy `Role` enum check mikonan (masalan `canViewTicketWidget` faghat SUPER_ADMIN/CRM_SUPPORT_AGENT/COLLABORATING_ENGINEER ro true midahad) — inha "source-of-truth" nistan digar, faghat baraye reference/legacy code negah dashte shodan. Set-e asli async ast va az permission catalog-e RBAC (`hasPermission(actor, "dashboard.X")`) estefade mikone — shesh permission-e mostaghel dar catalog hastan: `dashboard.tickets`, `dashboard.finance`, `dashboard.payroll`, `dashboard.operations`, `dashboard.recruitment`, `dashboard.organizations`.

**Tabe va export haye asli:**
`canView*Widget(role)` (shesh ta) — `@deprecated`, sync, boolean az Role enum mostaghim.
`hasFinanceWidgetAccess`, `hasOperationsWidgetAccess`, `hasPayrollWidgetAccess`, `hasRecruitmentWidgetAccess`, `hasTicketWidgetAccess`, `hasOrganizationWidgetAccess` (shesh ta) — async, `hasPermission(actor, "dashboard.X")` mostaghim.

**Kojaha estefade mishe va che asari dare:**
`widgets.ts` (`WIDGET_ACCESS` map) mostaghim az shesh `hasXWidgetAccess` estefade mikone baraye tasmim-e enabled/disabled. `charts.ts` az `hasPayrollWidgetAccess`, `hasTicketWidgetAccess`, `hasOperationsWidgetAccess` (na `hasFinanceWidgetAccess` — oonja `hasFinanceReportsAccess` estefade mishe, jodagane). Agar permission-e jadid `dashboard.X` be catalog ezafe she vali inja `hasXWidgetAccess` nasazi, widget hich vaght enabled nemishe hata age RBAC role/permission darad.

**Vabastegi ha:**
`hasPermission` az `lib/auth/permissions/resolve`; `canAccessCrmAdmin`, `canAccessFinance`, `canAccessSiteVisits`/`canManageMissions`, `canAccessPayrollReports`, `isReviewAdmin` — inha faghat baraye legacy sync helper-ha estefade mishavand, na baraye masir-e async-e asli.

**Noktee mohem:**
Do generation-e API dar yek file hamzaman zende hastan — sync/deprecated (bar-asas Role legacy) va async/permission-based (bar-asas AppRole catalog). Code-e jadid (widgets.ts, charts.ts) faghat az nesf-e dovom estefade mikone. Agar kasi ashtebahi ye jaye jadid `canViewXWidget` (sync) ro import kone, taghyir-e permission-e AppRole-e custom dar admin panel hich asari rooye oon widget nemizarad — chon sync helper-ha faghat legacy Role ro mibinand, na resolve-e kamel-e RBAC.
