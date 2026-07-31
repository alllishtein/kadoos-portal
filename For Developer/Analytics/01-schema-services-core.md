# Analytics — schema va service-e core (ghesmat 1)

In file-ha model-e Prisma va laye-ye service-e ERP analytics overview (ADR-043) ro shamel mishavand. Label-ha kamelan Finglish-an.

## `prisma/schema.prisma` — `WebsiteAnalyticsEvent`

**Kar chie:**
In model yek "event log"-e vahed baraye tamam-e ravidad-haye analytics-e site-e omoomi ast (`page_view`, `cta_click`, `form_submit`, `search`, `funnel_step`, va chand type-e digar ke faghat dar `analytics.ts` schema-ye Zod tarif shodan). Hich model-e jodagane baraye har event-type nist — hameshun yek row-e vahed-e polymorphic-e sabok hastan ba `eventType: String` (na enum-e Prisma, chon rooshan az tarigh-e ADR-043 in list mitune tabdil beshe bedune migration). Setoon-haye ezafe-shode dar ADR-043 (`visitorHash`, `userAgent`, `referrer`, `utmSource/Medium/Campaign`, `trafficSource`) hameshun nullable hastan — additive-only migration bedune rename/removal-e setoon-haye ghadimi (`path`, `sessionHash`, `ipHash`, `occurredAt`). `visitorHash` faghat vaghti karbar consent dade bashad por mishavad; `userAgent` raw ast (comment-e schema sarih "ADR-043 retention debt" ro ejra mikone — yani hich purge/TTL felan tarahi nashode). Panj `@@index` mojood baraye query-haye moteadedi ke `overview.ts` va `analytics.ts` (website) mizanan: `[eventType, occurredAt]`, `[path, occurredAt]`, `[sessionHash, occurredAt]`, `[visitorHash, occurredAt]`, `[trafficSource, occurredAt]` — har panj index composite hastan chon aghlab query-ha ham filter-e field va ham range-e occurredAt daran.

**Tabe va export haye asli:**
In yek model-e Prisma ast, na tabe. Field-haye asli: `id` (cuid), `eventType`, `path`, `label`, `metadata` (Json), `sessionHash`, `ipHash`, `visitorHash`, `userAgent`, `referrer`, `utmSource`, `utmMedium`, `utmCampaign`, `trafficSource`, `occurredAt` (default now()). Prisma Client az in model `prisma.websiteAnalyticsEvent.*` misaze.

**Kojaha estefade mishe va che asari dare:**
`lib/services/analytics/overview.ts` (ERP aggregation), `lib/services/website/analytics.ts` (capture + website-CMS dashboard), `app/api/website/analytics/collect/route.ts` (write), va do script-e verify hameshun mostaghim ba in model kar mikonan. Agar yek index hazf beshe, `groupBy` va `count`-haye sangin dar `getErpAnalyticsOverview` mumkene full table scan bokhoran (jadval mitune ba gozasht-e zaman kheyli bozorg beshe chon har page view yek row ast).

**Vabastegi ha:**
Hich relation-e `@relation` be model-e digar nadare — kamelan mostaghel/append-only (bedune foreign key). In amdi ast: hich domain-e digar be in model vabaste nist, faghat khodesh be `User`/`Ticket` (az tarigh-e `createdAt`, na relation) baraye signup/ticket count dar `overview.ts` query mizanad.

**Noktee mohem:**
ADR-043 khodesh sarih mige raw `userAgent` "PII-adjacent" ast va "accepted debt" — yani hich retention/purge/anonymization felan pياده nashode, va comment-e schema-ye ro'e in field ham hamin-ro ta'kid mikone. Har kasi ke in model-ro migire bayad in debt-e sanad-shode-ro dar zehn dashte bashad, chon amalan raw User-Agent-e har bazdid-konande baraye moddate namahdood zakhire mimune.

---

## `lib/services/analytics/overview.ts`

**Kar chie:**
In file service-e asli-e ERP analytics overview ast — tabe-ye vahed-e `getErpAnalyticsOverview(actor, rawQuery)` ke safheye `/admin/analytics` va API-esh be'esh vabaste hastan. Aval `assertAnalyticsReadAccess(actor)` check mishe (throw agar dastresi nabashe), ba'd `parseAnalyticsRange` bazeye zamani-ro resolve mikone. Ba'd 10 query-ye Prisma hamzaman (`Promise.all`) ejra mishavand: count-e page view, `groupBy` rooye `visitorHash` (baraye shomordan-e bazdidkonande-ye yekta — faghat non-null), count-e signup (`User.createdAt` dar range), count-e ticket-e jadid, top 20 `path` bar asas count, top 20 `trafficSource` bar asas count, va se `findMany`-ye `select: { occurredAt/createdAt }` baraye sakht-e trend (page view, signup, ticket) be tafkik-e sa'at ya rooz. Dar akhar `userAgent`-haye khaam ba `classifyUserAgent` (az `ua-parse.ts`) dar hafeze (na dar DB) be device/browser tabdil mishavand va shomarde mishavand. `buildEmptyTrend` aval yek Map-e khali (hame bucket=0) misaze motabegh-e granularity (sa'ati baraye "today", roozane baraye baghiye) ta trend hich "hole"-i nadashte bashad hata age dar an bazeh hich event-i nabashad.

**Tabe va export haye asli:**
`getErpAnalyticsOverview(actor, rawQuery)` — export-e asli, async, khorooji `ErpAnalyticsOverview`. Type `ErpAnalyticsOverview`, `AnalyticsTrendPoint`, `AnalyticsBreakdownRow` — export shode baraye estefade dar UI/route (agarche noskheye "client-safe" dobare dar `types.ts` tarif shode). Helper-haye `pad2`, `dayKey`, `hourKey`, `jalaliDayLabel`, `buildEmptyTrend`, `bump` — internal, export nemishavand.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/analytics/route.ts` va `app/(app)/admin/analytics/page.tsx` har do mostaghim in tabe-ro seda mizanand (yeki baraye API JSON, yeki baraye SSR-e sath-e page). Agar in tabe query-e jadidi ezafe kone (masalan yek metric-e jadid), bayad hamzaman `ErpAnalyticsOverview` type, `types.ts` (client-safe dobare), va UI-e marboote (KPI strip ya chart) ham update beshavand — chon hich sync-e khodkar beynshun nist.

**Vabastegi ha:**
`prisma` mostaghim baraye 10 query. `Actor` az `crm/visibility`. `getPersianDateParts` az `lib/utils/persian-date` baraye label-e jalali-e trend. `assertAnalyticsReadAccess` az `./permissions`. `parseAnalyticsRange` az `./range`. `classifyUserAgent` az `./ua-parse`.

**Noktee mohem:**
`uniqueVisitors` faghat `visitorHash: { not: null }` ro mishomare — yani bazdidkonande-hayi ke consent nadade-and (`visitorHash` null) hargez dar in adad zaher nemishavand, na "0" na error. Comment-e ADR-043-based dar khod-e UI (`admin/analytics/page.tsx`) in-ro sarih tozih midahad: "unique visitors under-count until visitors grant consent" — in yek design-e amdi ast, na bug, vali kasi ke DB-ro raw mibinad mumkene fekr kone adad ghalat ast.

---

## `lib/services/analytics/range.ts`

**Kar chie:**
In file mas'ool-e resolve-kardan-e bazeye zamani-e analytics az query-param-ha ast. Chahar preset dare: `today`, `7d`, `30d`, `custom`. Baraye `today`, `from`=start-of-local-day, `to`=end-of-local-day, granularity=`hour` (chon faghat yek rooz ast, trend-e sa'ati manтagh-tare). Baraye `7d`/`30d`, bazeye n-roozeye akhir (shamel emrooz) ba granularity=`day`. Baraye `custom`, `from`/`to` az query gerefte mishavand (ba `parseDayBound` — shared helper-e "finance report discipline"), `assertRangeSize` check mikone bazeh az `from` bishtar az `to` nabashe va span-e mahname az `ANALYTICS_REPORT_MAX_MONTHS` (36) ziad-tar nabashe — hardo throw `AnalyticsServiceError VALIDATION` mikonan. Yek case-e khas: agar `from`/`to`-ye custom hamun yek rooz bashand (sameDay check), granularity be `hour` taghir mikone (na `day`) — yani custom-e "faghat emrooz" raftar-e mosabeh-e preset `today` migire.

**Tabe va export haye asli:**
`ANALYTICS_REPORT_MAX_MONTHS` (36) — constant-e sabet, hamsu ba disciplin-e gozaresh-haye mali. `ANALYTICS_PRESETS` — array-e sabet-e 4 preset. `AnalyticsPreset` type. `AnalyticsRange` type — `{ preset, from, to, granularity }`. `parseAnalyticsRange(raw, now?)` — tanha tabe-ye asli, parametr-e dovom-e `now` baraye testability (dependency injection-e zaman).

**Kojaha estefade mishe va che asari dare:**
`overview.ts` in-ro dar avval-e `getErpAnalyticsOverview` seda mizane. `app/(app)/admin/analytics/page.tsx` khodesh ham (be tor-e ghair-mostaghim, az tarigh-e `overview.range`) natije-ye in-ro namayesh midahad. Agar `ANALYTICS_REPORT_MAX_MONTHS` avaz beshe, hamzaman UI-ye `AnalyticsRangeFilters` (matn-e "حداکثر بازه مجاز") bayad update beshavad — sync-e dasti ast, na khodkar.

**Vabastegi ha:**
`zod` baraye `querySchema`. `parseDayBound` az `lib/utils/parse-day-bound` (reuse-e shared, na re-implement dar in file). `AnalyticsServiceError` az `./errors`.

**Noktee mohem:**
`startOfLocalDay`/`endOfLocalDay` az `Date.setHours` estefade mikonan — yani in-ha timezone-e server-e Node ro estefade mikonan (local time-e process), na UTC va na timezone-e karbar-e end-user. Agar server dar timezone-e digari deploy beshavad (masalan UTC be jaye Iran), marz-e "امروز" taghir mikone bedune hich taghir-e code.

---

## `lib/services/analytics/types.ts`

**Kar chie:**
In file yek copy-ye "client-safe" (bedune hich Prisma/Node import) az type-haye asli-e `overview.ts` ast — comment-e file sarih mige "Keep in sync with lib/services/analytics/overview.ts" ke ye hoshdar-e dasti-boodan-e in sync ast. Dalil-e vojoodesh: Client Component-ha (mesle chart-ha ke `"use client"` daran) nemitunan mostaghim az `overview.ts` import konan chon an file be tor-e transitive Prisma-ro import mikone (va Prisma dar bundle-e client crash mikone). Pas har jaee ke type lazem ast dar UI-e client-side, az in file import mishavad, na az `overview.ts`.

**Tabe va export haye asli:**
`AnalyticsTrendPoint`, `AnalyticsBreakdownRow`, `AnalyticsPreset`, `ErpAnalyticsOverviewDto` — hame duplicate-e mostaghim-e shape-haye dar `overview.ts` (ba yek esm-e "Dto" farogh baraye kolli).

**Kojaha estefade mishe va che asari dare:**
Chart-ha (`analytics-trend-chart.tsx`, `analytics-breakdown-chart.tsx`), `analytics-labels.ts`, `analytics-kpi-strip.tsx` (be tor-e implicit az tarigh-e props), va `analytics-range-filters.tsx` (`AnalyticsPreset`) hameshun az in file, na `overview.ts`, type import mikonan. Agar `overview.ts` ye field-e jadid be `ErpAnalyticsOverview` ezafe kone vali in file-ro update nakonan, TypeScript error nemidahad (chon in do type mostaghel hastan, na `import type`-e mostaghim) — faghat runtime-e UI mumkene field-e jadid-ro nabinad.

**Vabastegi ha:**
Hich — file kamelan mostaghel ast, faghat plain TypeScript type-ha.

**Noktee mohem:**
In pattern (do noskhe-ye mostaghel-e hamun type, yeki server-only yeki client-safe) dar Payroll va domain-haye digar-e in codebase ham dide mishavad — yek convention-e ta'in-shode ast baraye jeloogiri az "Prisma leak be client bundle", na accident-e in module.

---

## `lib/services/analytics/ua-parse.ts`

**Kar chie:**
In file classificaton-e sath-e paein-e User-Agent ro dar "query time" anjam midahad (na dar write time) — yani `WebsiteAnalyticsEvent.userAgent` raw zakhire mishavad, va device/browser faghat vaghti-ke `overview.ts` gozaresh misaze az an mohasebe mishavand (comment-e file sarih in-ro ta'kid mikone: "presentation-only aggregation"). Tashkhis be tartib anjam mishavad: aval bot-detection (regex-e vasi' baraye bot/crawl/spider/facebookexternalhit/wget/curl/python-requests) ke fori `{ deviceType: "bot", browser: "bot" }` barmigardune. Age bot nabud, `deviceType` bar asas regex-e tablet (ipad/tablet/kindle/silk/android-non-mobile) ya mobile (mobi/iphone/ipod/android-mobile/windows-phone) tay mishavad, default `desktop`. `browser` bar asas cheshm-e sabtane-ye string (edg/, opr/opera, chrome (na edge), safari (na chrome), firefox, msie/trident) tay mishavad — tartib-e check mohem ast chon Chrome/Edge/Opera hameshun `webkit`/`chrome`-mabna hastan va substring-e ham-poosh daran.

**Tabe va export haye asli:**
`DeviceBrowserBucket` type — `{ deviceType: "mobile"|"tablet"|"desktop"|"bot"|"unknown", browser: string }`. `classifyUserAgent(ua)` — tanha tabe, voroodi `string | null | undefined`, khorooji hamishe yek bucket-e motabegh-e struct-e bala (hargez throw nemikone).

**Kojaha estefade mishe va che asari dare:**
`overview.ts` in-ro dar loop-e `userAgents.findMany` seda mizane baraye har row (mumkene sad-ha ya hezaran bar dar yek request-e overview, bar asas hajm-e page view-haye bazeh). Agar in classification ghalat bashad (masalan browser-e jadid tashkhis dade nashavad), faghat dar "other"/"unknown" bucket mioftad — hich error-i ijad nemishavad, faghat gozaresh-e device/browser kam-daghigh mishavad.

**Vabastegi ha:**
Hich — pure function, hich import-e khareji. Kamelan client-safe agarche felan faghat server-side (dar `overview.ts`) estefade mishavad.

**Noktee mohem:**
Chon classification dar query-time anjam mishe (na write-time), agar in logic-e classification dar ayande behtar/taghir konad, tamam-e data-ye tarikhi (rows-e ghadimi) khodkar ba logic-e jadid dobare-classify mishavand — hich re-processing-e DB lazem nist. Hazine-esh in ast ke har bar overview khaste beshavad, hame-ye userAgent-haye an bazeh dobare CPU-parse mishavand (hich cache-e classification-e per-event nist).

---

## `lib/services/analytics/permissions.ts`

**Kar chie:**
In file kolle ACL-e ERP Analytics ro dar do tabe-ye kootah kholase mikone — bar-khalaf-e domain-haye digar ke chandin `canAccessX` mokhtalef daran, Analytics faghat yek permission-e vahed (`analytics.read`) dare (ADR-043 "Option A": dashtan-e in permission tamam-e payload-e ERP analytics — page view, unique visitor, signup-e organization-wide, ticket-e organization-wide — ro baz mikone bedune per-metric nulling). `hasAnalyticsReadAccess` faghat wrapper-e `hasPermission(actor, "analytics.read")` az RBAC-e configurable ast. `assertAnalyticsReadAccess` agar false bashad, `AnalyticsServiceError("Forbidden", "FORBIDDEN")` throw mikone.

**Tabe va export haye asli:**
`hasAnalyticsReadAccess(actor)` — async, boolean. `assertAnalyticsReadAccess(actor)` — async, void ya throw.

**Kojaha estefade mishe va che asari dare:**
`overview.ts` (`assertAnalyticsReadAccess` dar avval-e tabe), `app/api/admin/analytics/route.ts` va `app/(app)/admin/analytics/page.tsx` (`hasAnalyticsReadAccess` baraye 403/redirect ghabl az seda zadan-e service). Do noghte-ye check (route + service) amdan hastan: route zood-tar 403 mide bedune ejra-ye query-haye sangin, service dobare check mikone baraye defense-in-depth (agar service-e digar mostaghim in tabe-ro seda bezanad bedune route).

**Vabastegi ha:**
`hasPermission` az `lib/auth/permissions/resolve` (RBAC configurable-e markazi). `Actor` az `crm/visibility`. `AnalyticsServiceError` az `./errors`.

**Noktee mohem:**
ADR-043 sarih mige default grant faghat `SUPER_ADMIN` ast (`ALL_PERMISSION_KEYS`), hich pack-e legacy-e digar auto-grant nemikone — admin-ha bayad dasti az tarigh-e AppRole matrix (ADR-037) in permission-ro be role-haye digar bedahand. In ba'zi domain-haye digar (ke chand role default daran) motafavet ast — Analytics amdan "opt-in" ast, na "opt-out".

---

## `lib/services/analytics/errors.ts`

**Kar chie:**
In file yek class-e error-e ekhtesasi (`AnalyticsServiceError`) baraye kolle module-e Analytics tarif mikone, motabegh ba pattern-e mo'mooli-e "ServiceError" dar sarasar-e in codebase (mesle `SearchServiceError`, `WebsiteServiceError`). Se code-e mojood: `FORBIDDEN` (ACL fail), `VALIDATION` (range/filter ghalat), `UNAUTHORIZED` (agarche felan hich jaee dar module-e Analytics in code-ro throw nemikone — service-ha be jash mostaghim `getCurrentUser`-ro dar route check mikonan va 401 barmigardanand ghabl az seda zadan-e service).

**Tabe va export haye asli:**
`AnalyticsErrorCode` type — union-e `"FORBIDDEN" | "VALIDATION" | "UNAUTHORIZED"`. `AnalyticsServiceError` class — extends `Error`, property-e `readonly code: AnalyticsErrorCode`, `name = "AnalyticsServiceError"`.

**Kojaha estefade mishe va che asari dare:**
`permissions.ts` (`FORBIDDEN`), `range.ts` (`VALIDATION` dar do ja: range-e ghalat va span-e ziyad-e az had), `overview.ts` (implicit az tarigh-e in do dependency). `app/api/admin/analytics/route.ts` va `app/(app)/admin/analytics/page.tsx` `instanceof AnalyticsServiceError` check mikonan ta code-ro be status-e HTTP ya matn-e Farsi map konand.

**Vabastegi ha:**
Hich — pure TypeScript, extends native `Error`.

**Noktee mohem:**
`UNAUTHORIZED` dar in enum vojood dare vali hich ja-i dar module-e Analytics estefade nemishavad (grep tayid mikone) — in ehtemalan baraye consistency-e API ba domain-haye digar (mesle Search-e ke hamun se code-ro dare) negah dashte shode, na chon vaghean lazem ast; auth-e "kist" dar sath-e route (`getCurrentUser`) jodagane handle mishavad, na dakhel-e in error class.

---

## `scripts/seed-analytics-verify.ts`

**Kar chie:**
In script baraye sakhtan-e data-ye test-e Analytics dar database-e local ast ta live verification faghat rooye table-e khali anjam nashavad. Aval list-e koochaki az user-ha ra ba Prisma mikhoonad va count-e event-haye mojood va event-haye consent-shode ra print mikone; agar hich user-i nabashad, be jaye create kardan-e user ya crash, payam mide ke seed-e asli bayad avval ejra shavad va kharej mishavad. Agar user mojood bashad, do visitor hash-e random ba HMAC-SHA256 va pepper-e haman `AUTH_SECRET` ya `NEXTAUTH_SECRET` misazad, ba'd panj row-e `WebsiteAnalyticsEvent` createMany mikone. Row-ha amdan mix hastand: chand `page_view` consent-shode ba Safari mobile, Chrome desktop, referral va UTM; va do page view bedune consent ba `visitorHash: null`, Firefox, ya UA-e null. Timestamp-ha chandin daghigh-e ghabl az `now` hastand ta dar bazeye local-e emrooz ghatean ja begirand. In tarahi metric-e page view, unique visitor, device/browser, traffic source, va under-count-e consent ra hamzaman ghabel-e mashahade mikone.

**Tabe va export haye asli:**
`main()` orchestration-e script ast: user-ha ra migirad, pre-count log mikone, visitor hash-ha va `rows` ra misazad, `createMany` anjam midahad, va count-e ba'd az seed ra print mikone. `pepper()` secret-e HMAC ra resolve mikone va `hashVisitor(raw)` string-e test ro ba prefix-e `website-visitor:` hash mikone. Hich export-e module-i baraye application nadarad; `main()` dar enteha seda زده mishavad va `finally` hameshe `prisma.$disconnect()` ra ejra mikone.

**Kojaha estefade mishe va che asari dare:**
In script ghatan ghabl az `scripts/live-verify-analytics.ts` ejra mishavad ta check-e KPI expected data-e emrooz va hadaghal yek unique visitor dashte bashad. Ba `npx tsx scripts/seed-analytics-verify.ts` va environment-e hamansan ba DB-e target ejra mishavad. Row-ha append mishavand, update ya cleanup nemishavand; pas har ejra count-ra bishtar mikone va unique visitor-haye random-e jadid ezafe mikone. Baraye production ya DB-e share-shode monaseb nist, chon data-ye `/services`, `/about`, `/contact` va attribution-e test ra amdan zakhire mikone.

**Vabastegi ha:**
`PrismaClient` az `@prisma/client` baraye read/write-e model, va `createHmac`/`randomBytes` az Node crypto baraye visitor hash estefade mishavand. Shape-e row-ha bayad ba `WebsiteAnalyticsEvent` schema hamahang bemanad. Hash logic copy-e mostaghli az consent service ast, na import-e mostaghim; dar natije agar prefix ya algorithm-e service taghir kone, script ham bayad dasti sync she.

**Noktee mohem:**
Script raw visitor cookie zakhire nemikone; faghat hash-e random-e masrafi ra mostaghim dar DB minevise. In ba shekl-e row-e persisted hamkhan ast, ama flow-e cookie/consent route ra test nemikone. Baraye tayid-e inke collect endpoint vaghean consent ra enforce mikone, live-verify ra ham ejra konid.

---

## `scripts/live-verify-analytics.ts`

**Kar chie:**
In script check-e zende-ye marhale-ye live verification-e Analytics ast ke service, HTTP, session, ACL, consent cookie, va write-e vaghei DB ra ba ham test mikone. `DATABASE_URL` ra az environment ya default local migirad, `.env` ra load mikone, va `BASE_URL` default `http://127.0.0.1:3000` ast; pas dev server bayad ghablan run bashad. Aval health endpoint ra check mikone. `check1_serviceKpis` `getErpAnalyticsOverview` ra mostaghim ba SUPER_ADMIN seda mizane va invariant-haye pageViews >= uniqueVisitors, page view-e seeded, trend-e non-empty, va granularity-e roozane baraye 7d ra check mikone. `check2_aclService` tayid mikone SUPER_ADMIN `analytics.read` dare va FIELD_INSPECTOR nadare. `check3_httpPageAndRedirect` ba OTP session-e vaghei safhe va API admin ra test mikone, matn/KPI/consent note ra dar HTML check mikone, va denial-e inspector ra be `NEXT_REDIRECT` be dashboard check mikone. `check4_consentCollect` yek event bedune consent va yek event ba cookie-haye grant-shode mifereste va row-haye DB ra mostaghim verify mikone.

**Tabe va export haye asli:**
`main()` tartib-e health va chahar check ra ejra mikone. `fail` process ra ba exit code 1 mibandad va `ok` milestone log mikone. `loginAs` OTP challenge-e test misaze, OTP verify route ra seda mizane, va cookie jar barmigardune. `parseSetCookies` va `cookieJarFromSet` Set-Cookie-haye Node fetch ra be header-e Cookie tabdil mikonan. `hashOtp` code-e test ra ba haman secret hash mikone. Chahar `check*` internal-an; script export-e application-i nadarad va dar `finally` Prisma disconnect mishavad.

**Kojaha estefade mishe va che asari dare:**
Operator pas az `seed-analytics-verify.ts` va start-e app, script ra ba `DATABASE_URL=... npx tsx scripts/live-verify-analytics.ts` ejra mikone. Check-e consent do event-e jadid ba path-haye `/verify-no-consent` va `/verify-with-consent` insert mikone va OTP challenge-haye test ba code `424242` misazad; pas script read-only nist. Natije-ye movafagh `ALL LIVE CHECKS PASSED` ast. Failure dar har check process ra fail mikone ta problem-e ACL, server, seed, cookie parsing, ya aggregation pahn konde nashavad.

**Vabastegi ha:**
`PrismaClient`, `Role`, Node `crypto`, `dotenv`, global `fetch`, API route-haye auth/health/admin analytics/website analytics, va service-haye Analytics dependencies-e amali-an. Baraye login, user-e active ba role-haye SUPER_ADMIN va FIELD_INSPECTOR lazeme; baraye KPI, data-ye seeded-e emrooz lazeme. `AUTH_SECRET` ya `NEXTAUTH_SECRET` baraye hash-e OTP zaroori ast.

**Noktee mohem:**
In verification idempotent nist: har run OTP row va hadaghal do analytics event ezafe mikone. `scripts/seed-analytics-verify.ts` ham data add mikone. Faghat rooye DB-e local/disposable ejra shavad ya operator ba'dan data-ye test ra pak konad. `NEXT_REDIRECT` dar HTML expected ast, chon App Router redirect hamishe HTTP 307-e sarih nist.
