# Analytics — capture va consent (ghesmat 2)

In file-ha masool-e sabt-e ravidad-haye analytics-e website-e omoomi va mekanizm-e consent-gated visitor cookie (ADR-043) hastan. Label-ha kamelan Finglish-an.

## `lib/services/website/analytics.ts`

**Kar chie:**
In file laye-ye service-e "first-party website analytics" ast — ham masool-e sabt-e event (`collectPublicAnalyticsEvent`/`recordWebsiteAnalyticsEvent`) va ham masool-e sakht-e dashboard-e website-CMS (`getWebsiteAnalyticsDashboard`) ast. `websiteAnalyticsCollectSchema` (Zod) shekl-e voroodi-ye public-facing-ro tarif mikone — shamel 7 `eventType` majaz (`page_view`, `cta_click`, `form_submit`, `search`, `funnel_step`, `newsletter_subscribe`, `download`). Do field-e in schema (`visitorHash`, `userAgent`) amdan "Ignored" hastand dar comment-e code — client mitune inha-ro befereste vali server hargez trust nemikone, ba'jash server khodesh az cookie-header (visitorHash) va request-header (userAgent) resolve mikone. `collectPublicAnalyticsEvent` context-object mibinad (ipHash, userAgent, cookieHeader, siteHost) — comment-e "Back-compat" neshan midahad ghablan faghat ipHash-e string pass mishod, alan object-e kamel-tar pass mishavad ama support-e ghadimi hanooz hast. Dakhel-e in tabe: rate-limit check (`assertAnalyticsRateLimit` az `public-security`), cookie parse, `resolvePersistedVisitorHash` (faghat age consent granted), va `deriveTrafficSource` (bucket-bandi-e attribution). `getWebsiteAnalyticsDashboard` (mostaghel az ERP overview-e admin) yek dashboard-e digar-e site-CMS-specific misaze ba metric-haye funnel/lead/newsletter ke ERP-e admin nadare — do dashboard-e mostaghel baraye do audience-e mokhtalef.

**Tabe va export haye asli:**
`websiteAnalyticsCollectSchema` — Zod schema-ye export-shode baraye validation-e voroodi-ye public collect. `recordWebsiteAnalyticsEvent(input)` — write-e mostaghim-e Prisma (rate-limit ham dakheleshe age ipHash bashad). `collectPublicAnalyticsEvent(raw, context)` — entry-point-e asli baraye public collect endpoint, parse+enrich+write. `countWebsitePageViewsInRange`, `listWebsitePageViewTimesInRange` — helper-haye "thin" baraye Dashboard-e ERP (ADR-042) reuse-e ghair-mostaghim. `getWebsiteAnalyticsDashboard(actor, days)` — dashboard-e CMS-specific ba ACL-e khodesh.

**Kojaha estefade mishe va che asari dare:**
`app/api/website/analytics/collect/route.ts` `collectPublicAnalyticsEvent` ro seda mizane. `app/(app)/admin/website/analytics/page.tsx` `getWebsiteAnalyticsDashboard`-ro seda mizane. ADR-042 (dashboard-e today's activity) az `countWebsitePageViewsInRange`/`listWebsitePageViewTimesInRange` estefade mikone. Agar `websiteAnalyticsCollectSchema` field-e jadid begire, `WebsiteAnalyticsBeacon` (component) ham bayad update beshavad ta an field-ro befereste, va migration-e Prisma ham age zakhire lazem bashe.

**Vabastegi ha:**
`prisma`, `Actor`. `deriveTrafficSource`/`parseCookieHeader`/`resolvePersistedVisitorHash` az `./analytics-consent`. `WebsiteServiceError` az `./errors`. `assertWebsiteCmsAccess` az `./permissions` (ACL-e dashboard, na collect — collect public ast). `assertAnalyticsRateLimit` az `./public-security`.

**Noktee mohem:**
`collectPublicAnalyticsEvent` client-supplied `visitorHash`/`userAgent`-ro `void`-mikone (explicit ignore ba `void _ignoredVisitor`) — in ye security decision-e amdi ast: agar client betunad in field-haro mostaghim set kone, mishavad spoofing-e identity-e bazdidkonande ya UA-e jaali. Server hamishe manba'-e vaghei (cookie header, request header) ro estefade mikone, sarfnazar az chizi ke client dar body ferestade.

---

## `lib/services/website/analytics-consent.ts`

**Kar chie:**
In file kolle mekanizm-e "minimal consent" (ADR-043, bedune CMP-e vaghei) ro pياده mikone — do cookie: `kds_ax_consent` (JS-readable, mizan-e granted/not) va `kds_vid` (HttpOnly, opaque random id, faghat vaghti granted set mishavad). `mintVisitorCookieValue` yek random id (`v_` + 24-byte base64url) tolid mikone — in raw value hargez mostaghim dar DB zakhire nemishavad. `hashVisitorCookieValue` in raw value-ro ba HMAC-SHA256 (`pepper()` = `AUTH_SECRET` ya fallback `"website"`) hash mikone ghabl az zakhire — yani DB hich vaght raw cookie value-ro nemibinad, faghat HMAC-esh-ro, va bedune AUTH_SECRET-e vaghei nemishavad reverse kard. `resolvePersistedVisitorHash` tanha entry-point-e "aya in bazdid bayad visitorHash dashte bashad ya na" ast: check-e consent, ba'd check-e tool-e raw id (8-200 char, jeloye garbage/injection), ba'd hash. `deriveTrafficSource` bucket-e attribution ro az UTM (avaliyat-e avval) ya referrer (age hamun site nabashad → "referral:{host}", age hamun site bashad → "direct") ya "unknown" (referrer-e ghabel-parse nabashad) misaze.

**Tabe va export haye asli:**
`ANALYTICS_CONSENT_COOKIE`, `ANALYTICS_VISITOR_COOKIE`, `ANALYTICS_CONSENT_GRANTED` — constant-haye string-e export-shode (esm-e cookie-ha). `parseCookieHeader(header)` — parser-e sabok-e cookie-header be object. `hasAnalyticsConsent(cookies)` — boolean check. `mintVisitorCookieValue()` — tolid-e id-e jadid. `hashVisitorCookieValue(raw)` — HMAC. `hashOpaqueVisitorToken(token)` — fallback-e sabet (SHA-256 mo'mooli, na HMAC) baraye halat-e "client body token" (comment mige "ignored for persistence when cookie present" — yani in tabe dar amal-e feli estefade-ye فعال nadarad dar masir-e collect). `resolvePersistedVisitorHash({cookies})` — tabe-ye asli-e "vaghean chi zakhire beshe". `buildConsentSetCookieHeaders(granted)` — array-e do `Set-Cookie` header-e string (grant ya revoke). `deriveTrafficSource({referrer, utmSource, siteHost})` — bucket-e attribution.

**Kojaha estefade mishe va che asari dare:**
`analytics.ts` (`collectPublicAnalyticsEvent`) `resolvePersistedVisitorHash` va `deriveTrafficSource` ro seda mizane. `app/api/website/analytics/consent/route.ts` `buildConsentSetCookieHeaders`-ro seda mizane. `scripts/seed-analytics-verify.ts` va `scripts/live-verify-analytics.ts` khodeshun mostaghelan hamun hash-algorithm-ro (copy-paste, na import) baraye tolid-e visitor hash-e test estefade mikonan.

**Vabastegi ha:**
Node `crypto` (`createHash`, `createHmac`, `randomBytes`) — pure Node, hich Prisma. `process.env.AUTH_SECRET`/`NEXTAUTH_SECRET` baraye pepper.

**Noktee mohem:**
ADR-043 sarih mige in "supersedes ADR-035's no-consent-cookies rule **for analytics identity only**" — yani in ye taghir-e amdi-e siasat-e legal-surface ast, na accident. Age `AUTH_SECRET` dar production set nashode bashad, pepper be `"website"` (sabet, hardcoded) fallback mikone — in dar production ye khatar-e amniati ast chon HMAC ba secret-e sabet-e shenakhte-shode digar amniat-e vaghei nemidahad; `AUTH_SECRET` bayad hamishe dar production set beshavad.

---

## `app/api/website/analytics/collect/route.ts`

**Kar chie:**
In file route handler-e omoomi (public, bedune auth) baraye `POST /api/website/analytics/collect` ast — endpoint-e asli-i ke beacon-e client-side har page-view/cta-click/etc-ro be'esh mifereste. Body ba `request.json()` parse mishavad, `ipHash` az `getRequestClientIp` + `hashWebsiteClientIp` mohasebe mishavad (IP raw hargez zakhire nemishavad, faghat hash-esh), `userAgent` az header, va `siteHost` az `new URL(request.url).hostname` (dar `try/catch` chon URL parse mumkene fail kone dar edge-case-ha). Hameye in-ha be `collectPublicAnalyticsEvent` pass mishavand hamrah ba `cookieHeader` (baraye resolve-e visitorHash-e consent-gated). Response movafagh 202 Accepted ast (na 200/201) — semantically "pazirofte shod baraye pardazesh", monaseb baraye ye fire-and-forget analytics beacon.

**Tabe va export haye asli:**
`POST(request: Request)` — tanha export, Next.js Route Handler.

**Kojaha estefade mishe va che asari dare:**
`components/website/website-analytics-beacon.tsx` (`trackWebsiteEvent`) mostaghim be in URL fetch mikone, ba `keepalive: true` (ta request hata age safhe unload beshavad tekmil beshavad) va `credentials: "same-origin"` (ta cookie-e consent/visitor hamrah bere). `scripts/live-verify-analytics.ts` (`check4_consentCollect`) in route-ro mostaghim test mikone (ham bedune consent, ham ba consent).

**Vabastegi ha:**
`websiteErrorResponse` az `lib/api/website` (error-mapping-e mo'mooli-e website domain). `collectPublicAnalyticsEvent` az `lib/services/website/analytics`. `getRequestClientIp`/`hashWebsiteClientIp` az `lib/services/website/public-security`.

**Noktee mohem:**
In route hich auth check nadare (public by design — beacon az browser-e nashenas mifereste) — tanha "ACL"-esh rate-limit-e sath-e ipHash (dakhel-e `collectPublicAnalyticsEvent`) ast. Agar `middleware.ts` in path-ro ghalat block kone (masalan force-login), kolle mekanizm-e capture-e analytics-e site-e omoomi mishkanad bedune hich error-e visible dar UI (chon `trackWebsiteEvent` khodesh error-ro `.catch(() => {})` khamoosh mikone).

---

## `app/api/website/analytics/consent/route.ts`

**Kar chie:**
In file route-e minimal (public) baraye set/clear-e consent ast — `POST /api/website/analytics/consent` ba body `{ granted: boolean }`. Comment-e file sarih mige "Full CMP UI is out of scope" — yani hich banner-e vaghei felan dar codebase nist, in faghat API-e amade baraye vaghti-ke banner sakhte beshavad (Step 3 dar ADR). Rate-limit hamun ipHash-based ast (`assertAnalyticsRateLimit`) ta abuse-e in endpoint (spam-e grant/revoke) mahdood beshavad. `buildConsentSetCookieHeaders(granted)` do `Set-Cookie` header misaze va joda joda ba `headers.append("Set-Cookie", ...)` ezafe mishavand (na yek header-e vahed — HTTP ejaze nemidahad chand Set-Cookie ro ba comma joint kard, bayad joda append she).

**Tabe va export haye asli:**
`POST(request: Request)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
Hich caller-e mojood dar UI-e feli nist (chon banner nadarim) — faghat `scripts/live-verify-analytics.ts` (`check4_consentCollect`) mostaghim in-ro test mikone baraye tayid-e mekanizm ghabl az sakhte-shodan-e banner-e vaghei. Vaghti banner sakhte beshavad, bayad be hamin endpoint POST kone.

**Vabastegi ha:**
`buildConsentSetCookieHeaders` az `./analytics-consent`. `WebsiteServiceError` az `./errors`. `getRequestClientIp`/`hashWebsiteClientIp`/`assertAnalyticsRateLimit` az `./public-security`.

**Noktee mohem:**
In endpoint ba vojood-e "public" boodan, hanooz Zod validation (`bodySchema`) darad — `granted` bayad boolean-e sarih bashad, na truthy/falsy-e azad. Age in schema-ro sokht-tar/sostar konand, error-e `WebsiteServiceError VALIDATION` az tarigh-e `websiteErrorResponse` be status-e monaseb map mishavad.

---

## `components/website/website-analytics-beacon.tsx`

**Kar chie:**
In component "beacon"-e client-side ast ke rooye har taghir-e `pathname` (`usePathname` az Next.js) khodkar ye `page_view` event mifereste — hich UI-e visible nadarad (`return null`), faghat side-effect. `sessionHash` (tabe-ye jodagane, na hook) yek session-id-e ghair-persistent (faghat `sessionStorage`, na cookie) misaze/mikhoone — in field vabaste be consent nist chon dar `sessionStorage` (per-tab, na cross-session) ast, na `visitorHash`-e HttpOnly-cookie-based ke consent mikhad. `trackWebsiteEvent` (export-e mostaghel, ghabel-estefade az component-haye digar baraye event-haye ghair-page_view mesle cta_click) referrer/UTM-ha-ro az `document.referrer`/`window.location.search` mikhoone (bedune consent — inha client-side, non-identifying data hastand), va yek `fetch` ba `keepalive: true` + `credentials: "same-origin"` be collect-route mifereste, ba `.catch(() => {})` khamoosh (agar fail beshavad, hich error-e visible be karbar nemide).

**Tabe va export haye asli:**
`trackWebsiteEvent(input)` — export-e mostaghel, ghabel-e seda-zadan az har jaee (masalan dokme-ye CTA baraye `cta_click`). `WebsiteAnalyticsBeacon()` — default component, mount-only, faghat `page_view` khodkar mifereste rooye taghir-e pathname.

**Kojaha estefade mishe va che asari dare:**
`WebsiteAnalyticsBeacon` az shell-e website (layout-e public marketing site) mount mishavad (cross-link dar TODO sarih mige "Beacon mounted from Website CMS shell"). `trackWebsiteEvent` mostaghim tavassot-e component-haye digar-e website (CTA button-ha, search-box-e public, forms) seda zade mishavad baraye event-haye gheir-page_view — inha kharej az in module hastand (belong be Website CMS).

**Vabastegi ha:**
`usePathname` az `next/navigation`. Hich import-e domain-e digar — component-e sabok, faghat `fetch` mostaghim be API route (na service mostaghim, chon client component ast).

**Noktee mohem:**
In beacon consent-ro khodesh check nemikone — hamishe page_view mifereste sarfnazar az consent, chon server-side (`collectPublicAnalyticsEvent`) khodesh tasmim migire `visitorHash`-ro por kone ya na (bar asas cookie-e mojood). Yani "aya event zakhire beshavad" hamishe true ast, "aya identity-e bazdidkonande zakhire beshavad" faghat ba consent — in taqsim-e mas'oliat beyne client (hamishe fire) va server (gate-e consent) yek design-e amdi ast, na copy-paste-e sahv.
