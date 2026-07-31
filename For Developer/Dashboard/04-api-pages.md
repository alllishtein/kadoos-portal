# Dashboard — API, gate, page, loading (ghesmat 4)

In file-ha layer-e HTTP/route va page-e vaghei-e dashboard hastan — kolan thin va delegate-konande be layer-e services.

## `lib/api/dashboard.ts`

**Kar chie:**
In file do helper-e moshtarak baraye route-haye API-e dashboard darad: gate-e authentication (na permission-e widget) va mapper-e error-e ye-daste. `requireDashboardActor` aval `auth()` (Node NextAuth) ro migire; agar `session.user.id` nabashad, 401 UNAUTHORIZED Farsi barmigardune. Ba'd — bar-khalaf `requireAuth` dar `lib/auth/session.ts` ke `throw` mikone — inja mostaghim `loadActiveSessionUser` dobare seda zade mishe ta freshness-e DB (isActive) ta'iid beshe, va agar `null` bashad hamun 401 barmigarde (na exception). Agar OK bashad, ye `Actor` sabok (`{id, role, appRoleId}`) misaze — hamun shape-i ke tamam-e services-e dashboard entezar darand. `dashboardErrorResponse` ye union-e error-classes-e shesh-domain (Ticket, CrmAdmin, Financial, Operations, Payroll, RecruitmentReview) ro check mikone, code-esh ro migire, va be status/message-e Farsi-ye monaseb map mikone; agar error hich-kodum-e inha nabashad, `console.error` mikone va 500 INTERNAL generic barmigardune (jelogiri az error-leak-e detail-e dakheli be client).

**Tabe va export haye asli:**
`requireDashboardActor()` — success: `{ok:true, actor}`; fail: `{ok:false, response}` (already-built NextResponse-e 401) — pattern-e discriminated-union ta caller majbour beshe har do halat ro handle kone.
`dashboardErrorResponse(error)` — hamishe NextResponse barmigardune (404/403/400/500 bar asas code).

**Kojaha estefade mishe va che asari dare:**
`app/api/dashboard/summary/route.ts` faghat consumer-e in file ast fe'lan. Agar `loadActiveSessionUser` ro hazf koni, route-e API ba yek user-e deactivate-shode-i ke hanooz JWT edge dare kar mikone (ke bar-khalaf design-e Auth-e ADR mojood ast). Agar error-class-e jadid be list-e union ezafe nashe, error-esh generic 500 migire na code-e sahih-e khodesh.

**Vabastegi ha:**
`auth` az `@/auth`; `loadActiveSessionUser` az `lib/auth/active-user`; error classes az shesh domain-e mokhtalef; type `Actor` az crm visibility.

**Noktee mohem:**
In file mostaghim permission-e widget check nemikone — faghat authentication+active-check (mesle `lib/auth/session.ts`). Authorization-e har widget dar khod-e service-e mortabet (`hasXWidgetAccess`, `assertCrmAdminAccess`, …) anjam mishe, na inja. Pas "requireDashboardActor" faghat mige "in user zende ast", na "in user haghe didan-e dashboard ro darad".

---

## `app/api/dashboard/summary/route.ts`

**Kar chie:**
Route-e JSON-e dashboard baraye mobile/SPA-haye ayande — comment sarih mige "no duplicated queries", yani in route hich mantegh-e mostaghel nadare, faghat `requireDashboardActor` ro gate mikone va `getDashboardSummary` (alias-e `getDashboardOverview`) ro seda mizane. Agar gate fail beshe, response-e amade-ye 401 birun bar migardad. Dar try/catch, movafaghiat `{summary}` JSON barmigardune, va shekast be `dashboardErrorResponse` delegate mishe.

**Tabe va export haye asli:**
`GET()` — Next.js Route Handler, hich param-e ورودی migire (query-string nadare — hame chiz az actor-e session miyad).

**Kojaha estefade mishe va che asari dare:**
`TodayActivityOverview` (client component) har `DASHBOARD_CACHE_TTL_SECONDS*1000` millisecond in endpoint ro `fetch` mikone (`cache: "no-store"`) baraye taze-negah-dashtan-e "فعالیت امروز" bedune reload-e sahafe. Chon `getDashboardSummary` hamun cache-e `unstable_cache`-e 45-sanie ro seda mizane, polling-e client dar amal faghat vaghti data-ye vaghean taze migirad ke cache-e server ham expire shode bashad — bishtar az an, response az cache-e Next miyad.

**Vabastegi ha:**
`dashboardErrorResponse`, `requireDashboardActor` az `lib/api/dashboard`; `getDashboardSummary` az `lib/services/dashboard/overview`.

**Noktee mohem:**
In route hich response-caching-e HTTP-level (masalan `Cache-Control`) nadare — taze-negah-dashtan-e client mostaghim be `unstable_cache`-e server mottaki ast. Agar caching-e HTTP layer ezafe beshe bedune tavajoh be in, client momkene poll-e "no-store" ro anjam bede vali CDN/browser cache javab-e ghadimi bede.

---

## `app/(app)/dashboard/page.tsx`

**Kar chie:**
Server component-e asli-e sahafe-ye dashboard — nokte-ye kelidi: `requireAuth()` (throw-based, na `requireDashboardActor`) chon in ye page ast na API route, va middleware/layout-e bala-dast already gate-e login ro anjam dade. Actor-e sabok ro az `user` misaze va **hamzaman** (`Promise.all`) do source-e mostaghel ro migire: `getDashboardOverview` (widgets+counters+charts) va `getMyDaySnapshot` (action-e emrooz). Render bar do bakhsh taghsim mishe: (1) ye `<dl>` sabet-e "نقش فعلی" + "بخش‌های قابل مشاهده" (badge-e har widget-e enabled), va (2) `MyDayStrip` (agar mojood bashad) donbal-e ye loop-e bozorg rooye `overview.widgets` ke baraye har widget-ID ye `if` mizane va section-e monaseb (Today Activity, Organizations, Tickets+chart, Operations+chart, Finance+chart, Payroll+chart, Recruitment) ro render mikone — faghat agar ham widget dar list bashe **va** data-esh (`overview.X`) `!= null` bashad, chart-ha ham faghat agar `overview.charts.X != null` bashad mount mishavand (ADR-026 rule 4).

**Tabe va export haye asli:**
`metadata` — title "داشبورد".
Default export `DashboardPage()` — async Server Component, hich prop-e ورودی.

**Kojaha estefade mishe va che asari dare:**
In tanha entry-point-e vaghei-e dashboard baraye kaarbar-e login-shode ast (nav be `/dashboard`). Agar widget-ID jadid be `DASHBOARD_WIDGET_DEFINITIONS` ezafe beshe vali in loop-e `if` update nashe, widget dar list-e "بخش‌های قابل مشاهده" mibinim vali section-esh hich vaght render nemishe — ye no'-e drift ke bayad manual sync beshe.

**Vabastegi ha:**
`requireAuth` az `lib/auth/session`; `getDashboardOverview` va `getMyDaySnapshot`; tamam-e component-haye `components/dashboard/*` (section, card, empty-state, my-day-strip, overview-ha, lazy-chart-ha); `PipelineCounters` az recruitment/admin (mostaghim, na ye wrapper-e dashboard-e mostaghel); `ROLE_LABELS_FA` baraye label-e Farsi-ye role.

**Noktee mohem:**
Recruitment tanha widget-i ast ke component-e "overview"-e mostaghel-e khodesh dar `components/dashboard/` nadarad — mostaghim `PipelineCounters` (az admin recruitment) ro reuse mikone, bar-khalaf baghiye ke har kodum ye wrapper (`TicketOverview`, `PayrollOverview`, …) dar hamin module daran. Widget order dar UI hamun order-e `Object.keys(DASHBOARD_WIDGET_DEFINITIONS)` ast (az `ALL_WIDGET_IDS` dar widgets.ts), na order-e in `if`-chain.

---

## `app/(app)/dashboard/loading.tsx`

**Kar chie:**
Skeleton-e Next.js App Router baraye halat-e loading-e sahafe-ye dashboard (Suspense boundary-e khod-kar-e Next baraye route-e async). Structure-esh biroon mostaghim shabih-e vaghei-e page ast: ye header-skeleton (title+description), ye grid-e do-sotoni (mesle `dl` bakhsh-e "نقش/بخش‌ها" dar page vaghei), va ye grid-e 3-sotoni ba shesh cell (`skeletonCells`) ke shabih-e card-haye counter (DashboardCard) hastand. Hame bakhsh-ha `aria-hidden="true"` daran va faghat ye `<span className="sr-only">` motn-e vaghei baraye screen-reader ro migoyad; container-e biroon `role="status" aria-live="polite" aria-busy="true"` darad.

**Tabe va export haye asli:**
Default export `DashboardLoading()` — sync component, hich prop.

**Kojaha estefade mishe va che asari dare:**
Next.js App Router khod-be-khod in ro hangam-e navigate-shodan be `/dashboard` (ta vaghti-ke Server Component-e page resolve she) neshan midahad — hich import-e mostaghim dar ja-ye digar nadarad. Agar shape-e vaghei-e page (masalan tedad-e sotoon-ha dar dl) taghyir kone, in skeleton out-of-sync mishe va layout-shift-e mahsoos hangam-e taze-shodan-e vaghei etefagh mioftad.

**Vabastegi ha:**
Hich — pure presentational, hich import-e service ya component-e digar nadarad.

**Noktee mohem:**
`animate-pulse motion-reduce:animate-none` sarih baraye a11y — kaarbar-haye ba `prefers-reduced-motion` animation-e pulse ro nemibinand, faghat skeleton-e sabet. Chon tedad-e widget dar page vaghei dynamic ast (bar asas actor), skeleton hamishe faghat ye tarh-e generic-e "miyangin" ast, na ye namayesh-e daghigh-e tedad-e vaghei-e section-ha.
