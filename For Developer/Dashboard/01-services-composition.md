# Dashboard — services-e composition (ghesmat 1)

In file-ha maghz-e composition-e dashboard hastan: overview kolli, widget registry, "My Day" strip, va "Today's Activity". Label-ha kamelan Finglish-an; matn-haye UI ke ainan az code copy shodan Farsi mimonan chon literal-e string hastan.

## `lib/services/dashboard/overview.ts`

**Kar chie:**
In file orchestrator-e asli-e dashboard hast — hich table-e khodesh nadare, faghat domain service-ha ro (finance, operations, recruitment, tickets, payroll, organizations, charts, widgets) parallel seda mizane va yek `DashboardOverview` vahed misaze. `loadDashboardOverview` aval `getDashboardWidgetsForActor` ro seda mizane ta befahme kodum widget-ha baraye in actor enabled hastan, ba'd faghat baraye widget-haye enabled query-haye vaghei ro (ba `Promise.all`) run mikone — widget-haye disabled `null` migiran bedune hich DB call-e ezafi. `getDashboardOverview` yek layer-e cache-e ghasdi-ro ezafe mikone: agar role FIELD_INSPECTOR bashe (chon widget-haش hamishe user/project-scoped ast), cache bypass mishe va mostaghim `loadDashboardOverview` run mishe; dar gheyr in soorat `unstable_cache` ba key-e tarkibi-e `[role, userId, appRoleId, monthKey]` va TTL-e 45 sanie (`DASHBOARD_CACHE_TTL_SECONDS`) estefade mishe ta counter-haye shakhsi-e do user hich vaght ba ham mix nashan. `getDashboardSummary` faghat alias-e hamin tabe baraye API-e JSON ast — hich query-e ezafi nadare.

**Tabe va export haye asli:**
Type `DashboardOverview` — shape-e kamel-e payload: widgets, todayActivity, organizations, tickets, finance, operations (counters + showMissions), payroll, recruitment, charts. Har field mitune `null` bashe agar ACL forbid kone.
`getDashboardOverview(actor)` — success: DashboardOverview cached-shode; FIELD_INSPECTOR: mostaghim bedune cache.
`getDashboardSummary(actor)` — alias-e sabet baraye `/api/dashboard/summary`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/dashboard/page.tsx` (server component) va `app/api/dashboard/summary/route.ts` (JSON API baraye polling client) har do mostaghim in ro seda mizanand. Agar cache key-e `appRoleId` ro hazf koni, user-haye ba appRole-haye mokhtalef momkene payload-e ghalat bebinand ta TTL tamoom she. Agar widget enabled-check ghabl az query-ha nabashad, har role hame query-ha ro run mikone hata age forbidden bashe — performance va ACL leak risk.

**Vabastegi ha:**
`getFinanceCounters`, `getOperationsCounters`, `hasMissionAccess`, `getRecruitmentCounters` az domain-haye digar; `getDashboardWidgetsForActor` az `widgets.ts`; `getDashboardChartBundle`, `getDashboardOrganizationOverview`, `getDashboardPayrollOverview`, `getDashboardTicketOverview`, `getDashboardTodayActivity` az services-e hamsaye; cache helpers az `cache.ts`. Chera hame inja jam shodan: in file bayad "composition-only" bemoone — hich query-e Prisma mostaghim nadare, faghat call mikone.

**Noktee mohem:**
Comment dakhel code sarih mige widget/permission bayad hamishe live az actor ejra beshe, na dakhel-e cache-e jodagane — agar role user taghir kone (masalan demote), cache-e ghadimi nabayad permission-e ghadimi ro serve kone chon key khodesh shamel-e role va appRoleId ast. `charts` hamishe (bedune enabled-check dar in layer) seda zade mishe chon khod-e `getDashboardChartBundle` dakhelesh ACL-e mostaghel dare.

---

## `lib/services/dashboard/widgets.ts`

**Kar chie:**
In file registry-e widget-haye dashboard va permission-gate-e har kodum ro negah midare. `DASHBOARD_WIDGET_DEFINITIONS` ye object-e sabet ba haft widget (`todayActivity`, `organizations`, `tickets`, `operations`, `finance`, `payroll`, `recruitment`) hast — har kodum title/description/href/linkLabel Farsi dare ke mostaghim dar UI (badge-ha, section header-ha) namayesh dade mishe. `DASHBOARD_WIDGETS_BY_ROLE` ye map-e legacy-ye deprecated bud ke role ro mostaghim be list-e widget-ha map mikard (bedune permission catalog) — hala faghat baraye reference/fallback negah dashte shode. `WIDGET_ACCESS` ye map az widgetId be async predicate ast (`hasFinanceWidgetAccess`, …) ke har kodum permission-e mokhtass be khodesh ro dar `permissions.ts` ya `today-activity.ts` check mikonan. `getDashboardWidgetsForActor` roo hame widget-ID-ha loop mizane (sequential await, na Promise.all) va faghat unha ke access true midan ro barmigardune.

**Tabe va export haye asli:**
`DASHBOARD_WIDGET_DEFINITIONS` — const registry ba shape `DashboardWidgetDefinition`.
`DASHBOARD_WIDGETS_BY_ROLE` — `@deprecated`, static role→widget[] map, faghat baraye `getDashboardWidgetsForRole` legacy.
`getDashboardWidgetsForRole(role)` — `@deprecated` sync helper.
`getDashboardWidgetsForActor(actor)` — success: array-e `DashboardWidgetDefinition[]` faghat baraye widget-haye majaz; hich throw nadare, faghat filter mikone.

**Kojaha estefade mishe va che asari dare:**
`overview.ts` (`loadDashboardOverview`) ba in tasmim migire kodum query-ha ro run kone. `app/(app)/dashboard/page.tsx` ham mostaghim natije ro baraye render-e badge-haye "بخش‌های قابل مشاهده" va loop-e section-ha estefade mikone. Agar widget-e jadid ezafe koni va WIDGET_ACCESS-esh ro faramoosh koni, TypeScript error midahad (Record kamel bayad bashe) — in khodesh ye safety-net ast.

**Vabastegi ha:**
`hasFinanceWidgetAccess`, `hasOrganizationWidgetAccess`, `hasOperationsWidgetAccess`, `hasPayrollWidgetAccess`, `hasRecruitmentWidgetAccess`, `hasTicketWidgetAccess` az `./permissions`; `hasTodayActivityWidgetAccess` az `./today-activity` (jodagane chon khodesh composed az 3 permission-e mokhtalef ast). Type `Role` az Prisma faghat baraye legacy map.

**Noktee mohem:**
Do system-e parallel vojood dare: legacy role-based (`DASHBOARD_WIDGETS_BY_ROLE`) va permission-based (`WIDGET_ACCESS`). Source-of-truth-e fe'li permission-based ast; legacy map faghat baraye reference/backward-compat negah dashte shode va nabayad dar UI jadid estefade beshe — agar kasi ashtebahi `getDashboardWidgetsForRole` ro seda bezane, widget-haye jadid-e permission-based (mesle `dashboard.organizations` baraye role-haye jadid) dide nemishavand.

---

## `lib/services/dashboard/my-day.ts`

**Kar chie:**
In file snapshot-e "روز من" ro misaze — panjere-ye kootah az kar-haye fori: tiket-haye ارجاع‌شده be khod-e actor, bazdid-haye emrooz, va ma'mooriat-haye aghab-oftade. Se helper-e mostaghel dare: `loadAssignedTickets` (tiket-haye ghair-CLOSED ke `assignedToId` barabar actor.id, sort-shode bar asas priority+dueAt, take 5, ba tone "warning" agar overdue ya priority bala), `loadTodaySiteVisits` (bazdid-haye SCHEDULED/IN_PROGRESS emrooz ke actor sazande ya participant-esh bashe, mahdood be scope-e `getOperationsReadScope`), va `loadOverdueMissions` (ma'mooriat-haye overdue — az `overdueMissionWhere` — ke actor sazande ya participant bashe). Har se query mostaghelan permission-check mishavand (`hasTicketReadAccess`, `hasSiteVisitAccess`, `hasMissionAccess`) ghabl az run shodan; agar hich kodum ejaze nadahad, kolle tabe `null` barmigardune ta UI section ro kolan hide kone.

**Tabe va export haye asli:**
Type `MyDayItem` — id/title/subtitle/href/tone. Type `MyDaySnapshot` — se list + `sections` flags.
`breachedTicketWhere`/`atRiskCandidateWhere` inja nistan (dar `tickets.ts` hastan) — my-day mostaghim `computeTicketSlaBucket` ro seda nemizane, faghat dueAt<now check mikone baraye tone.
`getMyDaySnapshot(actor)` — success: MyDaySnapshot ba sections mokhtalef pur/khali; agar hich access nabashe: `null`.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/dashboard/page.tsx` in ro seda mizane, mostaghim az `getDashboardOverview` joda — parallel ba `Promise.all` run mishavand. `MyDayStrip` component in shape ro mostaghim render mikone. Agar `MY_DAY_LIMIT` (5) ro taghir bedi, tedad ردیف‌های har column avaz mishe bedune UI taghir. Agar `getOperationsReadScope` ghalat bashe, bazdid-haye site az project digaran leak mishavand.

**Vabastegi ha:**
`ticketWhereForRole` va `hasPermission` baraye scope+ACL tiket; `getOperationsReadScope`, `hasSiteVisitAccess`, `hasMissionAccess`, `overdueMissionWhere` az domain-e operations; `TICKET_STATUS_LABELS_FA`/`TICKET_PRIORITY_LABELS_FA`/`MISSION_AGENCY_LABELS_FA`/`VISIT_DISCIPLINE_LABELS_FA` baraye label-haye Farsi. Prisma mostaghim baraye se query.

**Noktee mohem:**
My Day joda az widget-haye dashboard-e asli ast — dashboard widget-ha "che didi" (counters) neshan midan, My Day "che bayad felan bokoni" (actionable list) neshan mide. Hich cache-e mostaghel nadare (bar-khalaf overview.ts) chon data-ash zaman-mahvar va per-user ast; har request taze run mishe.

---

## `lib/services/dashboard/today-activity.ts`

**Kar chie:**
In file widget-e "فعالیت امروز" (ADR-042) ro misaze bedune inke ye analytics warehouse-e jadid besazad — se metric ro tarkib mikone: bazdid-e sahat-e sayt (az `WebsiteAnalyticsEvent` mojood), sabt-nam-haye jadid (`User.createdAt`), va tiket-haye ijad-shode (`Ticket.createdAt` ba scope). Har se metric mostaghelan gate mishavand: `hasTodayActivityPageViewsAccess` (`canAccessWebsiteCmsAsync`), `hasTodayActivitySignupsAccess` (`users.read`), `hasTodayActivityTicketsAccess` (hamun `dashboard.tickets`). Agar hich kodum majaz nabashad, kolle tabe `null` barmigardune. Baraye anha ke majazand, `loadHourlyTimestamps` timestamp-haye khaam ro migire va dar bucket-haye sa'ati (0 ta sa'at-e feli) tarhrizi mikone ta chart-e "amroozi" besazad — faghat ta sa'at-e feli (`hourBucketIndex`) por mishe, na 24 sa'at kamel, chon rooz hanooz tamoom nashode.

**Tabe va export haye asli:**
Type `DashboardTodayActivity` — asOf/dayStart/dayEnd + se metric (har kodum `number | null`) + `chart` (ChartReadySeries | null).
`hasTodayActivityPageViewsAccess`, `hasTodayActivitySignupsAccess`, `hasTodayActivityTicketsAccess` — per-metric async predicate.
`hasTodayActivityWidgetAccess(actor)` — OR-e se ta bala; in ham dar `widgets.ts` estefade mishe baraye tasmim-e namayesh-e kolle widget.
`getDashboardTodayActivity(actor, now?)` — success: DTO kamel; hich access: `null`. Parametre `now` baraye test-pazir budan.

**Kojaha estefade mishe va che asari dare:**
`overview.ts` dar `loadDashboardOverview` seda mizane. `TodayActivityOverview` (client component) initial value ro migire va ba'd har 45 sanie (hamun TTL-e dashboard cache) az `/api/dashboard/summary` poll mikone ta adad-ha taze bemonan bedune transport-e jadid. Agar `hasTodayActivityWidgetAccess` be eshtebah true bede baraye role-i ke hich metric-esh majaz nist, se metric hame `null` migiran va UI se card-e khali render mikone — pas widget-level gate va metric-level gate bayad hamsaz bemonan.

**Vabastegi ha:**
`canAccessWebsiteCmsAsync` az website permissions; `countWebsitePageViewsInRange`/`listWebsitePageViewTimesInRange` az website analytics; `ticketWhereForRole` az crm visibility; `hasTicketWidgetAccess` az `./permissions`. Prisma mostaghim baraye User/Ticket count.

**Noktee mohem:**
Comment dakhel code sarih mige: "Null metrics mean ACL denied — never zero-fill a forbidden series." Yani agar user ejaze nadashte bashad, adad `0` nist, `null` ast — UI in tafavot ro estefade mikone ta card ro kolan hide kone (`filter((card) => card.value != null)`), na inke "۰" gomrah-konande neshan bede. Hich data-ye ghadimi-tar az emrooz negah dashte nemishavad — har call az start-of-local-day mohasebe mishe.
