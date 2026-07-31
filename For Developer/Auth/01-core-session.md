# Auth — core (ghesmat 1)

In file-ha ghalb-e login va session hastan. Label-ha kamelan Finglish-an.

## `auth.config.ts`

**Kar chie:**
In file config-e Edge-compatible baraye Auth.js / NextAuth hastesh. Chon middleware rooye Edge runtime ejra mishe, inja nabayad hichi az Prisma ya Node-only package import beshe — agar import koni, build ya middleware crash mikone. Pas providers inja khali mimonan, va Credentials-e vaghei ba'dan dar `auth.ts` (Node) ezafe mishe. Session ba strategy `jwt` set shode, yani session dar cookie JWT negahdari mishe na database session table. `maxAge` barabar 30 rooz ast, yani token ta 30 rooz etebar dare ta vaghti refresh/invalidate beshe. `pages.signIn` barabar `/login` ast ta Auth.js vaghti niaz be login dare user ro be hamin path bebariad. `trustHost: true` baraye reverse-proxy / VPS lazeme ta host header ghalat, callback-ha ro nashkane.

**Tabe va export haye asli:**
`authConfig` yek object-e `NextAuthConfig` hast. Dakhelesh `callbacks.jwt` agar `user` bashad (yani login-e jadid), field-haye `id`, `mobile`, `role`, `name` ro az user be token copy mikone; dar gheyr in soorat token ghabli ro bedune reload DB barmigardune — chon Edge nabayad DB bezane. `callbacks.session` hamina field-ha ro az token be `session.user` mirize. Agar user jadid nabashe, jwt callback hichi az DB nemikhoone; freshness-e vaghei faghat dar Node (`auth.ts`) anjam mishe.

**Kojaha estefade mishe va che asari dare:**
`middleware.ts` ba `NextAuth(authConfig)` ye instance-e Edge misaze — agar `pages.signIn` ya `session.maxAge` inja avaz she, redirect-e nashi az middleware va omr-e cookie asar migire. `auth.ts` ba `...authConfig` hamin config ro mirize zir-e Node setup va providers/callbacks-e ghavi-tar ezafe mikone. Agar kasi Prisma ro be in file ezafe kone, middleware Edge fail mishe va site login gate-esh mimore.

**Vabastegi ha:**
Faghat type `NextAuthConfig` az `next-auth` — chon bayad Edge-safe bemoone va hich Node module-i nakeshe.

**Noktee mohem:**
Do-layer budan (`auth.config.ts` Edge + `auth.ts` Node) ghasdi hast. Edge faghat check mikone "JWT hast ya na"; Node ba DB mige "hanooz active hast ya na". Agar in tafkik ra behem bezani, ya Edge break mishe ya freshness az beyn miravad.

---

## `auth.ts`

**Kar chie:**
In file setup-e Node-runtime Auth.js hast — ja-yi ke Credentials provider va freshness-e session az database anjam mishe. Config-e Edge (`authConfig`) ro spread mikone, ba'd ye Credentials provider ba id `credentials` ezafe mikone ke do ravesh-e vorood ghabul mikone: (1) mobile + password, (2) mobile + `otpChallengeId` (ticket-e yek-bar-masraf bad az verify OTP). Dar `authorize`, aval password check mishe — agar password string gheyr-khali bashe, `authenticateWithPassword` seda zade mishe; agar movafagh bashe object user barmigarde, agar `PasswordAuthError` bashe `null` midahad (yani Auth.js login fail), va agar error-e digar bashe rethrow mikone ta 500 beshe. Agar password nabood, bayad ham mobile va ham otpChallengeId bashad; dar gheyr in soorat `null`. Ba'd `redeemOtpSessionTicket` seda mishe; `OtpServiceError` → `null`, baghiye rethrow. Callback `jwt` do halat dare: agar `user` (login jadid) bashad, token az user por mishe va zood barmigarde; dar gheyr in soorat ba `token.id` az DB ba `loadActiveSessionUser` reload mikone — agar user nabood ya inactive, `null` midahad ke session bemire. Callback `session` field-ha ro az token be session mirize.

**Tabe va export haye asli:**
`handlers` — object-e GET/POST baraye route `app/api/auth/[...nextauth]/route.ts`. Bedune in, Auth.js endpoint-ha (csrf, session, callback) kar nemikonan.
`auth` — function-e server-side baraye khoondan session/JWT dar RSC, route, action. Har seda zadan-e jwt callback (dar Node) freshness DB ra ejra mikone.
`signIn` — baraye sakhte session ba provider credentials; dar `otp/verify` va `password` route ba `redirect: false` seda zade mishe ta JSON barmigarde na redirect.
`signOut` — kharej shodan; `logoutAction` azash estefade mikone ba `redirectTo: "/login"`.
`authorize` (dakhel Credentials) — logic-e bala; success → `{ id, mobile, role, name }`; fail-e business → `null`; fail-e system → throw.

**Kojaha estefade mishe va che asari dare:**
`app/api/auth/[...nextauth]/route.ts` handlers ro re-export mikone. `lib/auth/session.ts` az `auth` estefade mikone. `app/api/auth/otp/verify/route.ts` va `app/api/auth/password/route.ts` `signIn` seda mizanand. `lib/actions/auth.ts` `signOut` seda mizanad. Agar jwt callback digar `loadActiveSessionUser` nakhone, taghir role/deactivate ta expire cookie asar nemikone. Agar `PasswordAuthError` / `OtpServiceError` digar be `null` map nashan, login form be jaye fail-e clean, 500 migire.

**Vabastegi ha:**
`auth.config.ts` baraye base Edge-safe config. `loadActiveSessionUser` baraye freshness DB dar jwt. `redeemOtpSessionTicket` baraye masraf ticket OTP. `authenticateWithPassword` baraye secondary password login. Inha chera joda hastan: authorize bayad thin bemone va business logic dar service bashad.

**Noktee mohem:**
Password path ghabl az OTP check mishe — agar client ham password va ham otpChallengeId befrestad, password win mikone. Baraye OTP, ticket bayad dar panjere-ye kootah bad az verify masraf she; authorize khodesh verify code nemikone, faghat ticket redeem mikone. Return type jwt mitone `null` bashe — in yani session invalidate, na error throw.

---

## `middleware.ts`

**Kar chie:**
In file middleware-e Next.js rooye Edge hast ke har request-e matching ra mibine. Aval instance Auth.js Edge az `authConfig` misaze (bedune Prisma). Barrasi be tartib: (1) path-haye `/api/auth` — next, ta login API gir nayoftad; (2) `/api/health` — next, baraye load balancer bedune session; (3) `/api/cron/` — next, chon cron ba `CRON_SECRET` khodesh authenticate mikone; (4) `lookupWebsiteRedirect` — agar rule bashad va from≠to, redirect ba statusCode rule, va search string pak mishe; (5) agar user login nist (`!req.auth`) va path public website nist (`!isWebsitePublicPath`), redirect be `/login`. Dar gheyr in soorat next. Comment sarih mige ke `/login` ra bar asase edge JWT bounce nakon — chon Node freshness decide mikone; bounce inja mitone user-e deactivate shode ra dar loop login↔dashboard ghir bendazad. Matcher static assets, `_next`, favicon, uploads, va extension-haye image ra skip mikone.

**Tabe va export haye asli:**
Default export — handler `auth(async (req) => …)`. Har request matching az inja migozaire. Success path: `NextResponse.next()` ya `redirect`.
`config.matcher` — regex negative lookahead baraye static/image; agar matcher ghalat bashe, ya middleware bishtar az had seda mishe ya page-haye protected skip mishan.

**Kojaha estefade mishe va che asari dare:**
Kolle App Router (be joz asset-ha) az in gate migozaire. Website marketing paths via `isWebsitePublicPath` baz mimonan. Redirect CMS via `lookupWebsiteRedirect` — agar in call shekast bokhore ya rule ghalat bashe, SEO URL-ha shekast mikhoran. Agar `/api/cron` digar bypass nashavad, cron job-ha bedune cookie miran login page. Agar health bypass nashavad, LB unhealthy midune.

**Vabastegi ha:**
`auth.config.ts` chon Edge nabayad Prisma dashte bashe. `lookupWebsiteRedirect` baraye apply kardan redirect-haye website CMS dar edge. `isWebsitePublicPath` baraye tashkhis path-haye omumi marketing/login/cooperate bedune force login.

**Noktee mohem:**
`isLoggedIn = !!req.auth` faghat vojood JWT edge ra mige, na active budan dar DB. Pas user deactivate shode shayad hanooz `req.auth` dashte bashe ta Node jwt callback null konad — in design ghasdi ast ta loop pish nayayad. Cron security inja nist; dar khod-e cron route ba bearer secret check mishavad.

---

## `lib/auth/active-user.ts`

**Kar chie:**
In file yek tabe-ye cached midahad ke identity-e "zende" user ra az database mikhoonad. Hadaf: session freshness bedune inke schema session table ezafe konim (zero-migration). `findUnique` ba select mahdood: id, mobile, role, name, isActive, appRoleId, avatarStorageKey, passwordLoginEnabled. Agar user nabood ya `isActive` false bood, `null` barmigarde — yani "digar authenticated hesab nashe". Agar OK bood, DTO `ActiveSessionUser` misaze; `hasAvatar` Boolean az vojood `avatarStorageKey` ast (khodesh key ra be client nemidahad). React `cache` baes mishe dar yek request server, seda-haye tekrari ba haman userId yek bar Prisma bezanand (jwt + getCurrentUser + layout).

**Tabe va export haye asli:**
Type `ActiveSessionUser` — shape-e user ke UI/service bayad bebinand baraye session: role legacy + appRoleId + flag-haye avatar/password.
`loadActiveSessionUser(userId)` — success → DTO; missing/inactive → `null`. Exception Prisma (masalan DB down) throw mishavad va bala dast handle mishavad — inja catch nemishavad.

**Kojaha estefade mishe va che asari dare:**
`auth.ts` dar jwt callback har bar (bad az login) in ra seda mizanad; agar null, token invalidate mishavad. `lib/auth/session.ts` `getCurrentUser` hamina ra seda mizanad. Chand `lib/api/*.ts` (mesle tickets, organizations) mostaghim import mikonan. Agar select, `appRoleId` ra hazf koni, RBAC resolve dar request-ha ke az ActiveSessionUser estefade mikonan incomplete mishavad. Agar inactive ra null nakoni, user-e baste hanooz dastresi midashte bashad.

**Vabastegi ha:**
`prisma` baraye khoondan User. React `cache` baraye dedupe dar yek request. Type `Role` az Prisma baraye typing role legacy.

**Noktee mohem:**
"Belt and suspenders": jwt callback ghablan DB mibine, `getCurrentUser` dobare mibine — ama cache jeloye do query tekrari ra migirad. `passwordLoginEnabled` inja hast ta UI bedone user mitone password dashte bashe, bedune inke hash ra expose konad.

---

## `lib/auth/session.ts`

**Kar chie:**
In file API-e amali baraye App Router ast ta page/action/route betavanad bege "ki hastam?" bedune mostaghim ba Auth.js va Prisma bazikonad. `getSession` faghat wrapper `auth()` ast. `getCurrentUser` session ra migirad; agar `session.user.id` nabashe null; dar gheyr in soorat `loadActiveSessionUser` — pas inactive user null mishavad hatman. `requireAuth` rooye `getCurrentUser` banast: agar null, `UnauthorizedError` throw mikone; agar OK, user barmigardune. In pattern baes mishavad ACL dar service/page sarih bashe: ya user dari, ya exception.

**Tabe va export haye asli:**
`UnauthorizedError` — Error ba name sabet va message default `UNAUTHORIZED`. Caller-ha (actions) mitonan `instanceof` check konan va be 401/redirect map konand.
`getSession()` — raw Auth.js session (shayad stale-tar az ActiveSessionUser az nazar-e field-ha; baraye bishtar karha `getCurrentUser` behtar ast).
`getCurrentUser()` — cached; null yani nashi az login ya inactive. Success → ActiveSessionUser ba appRoleId va flags.
`requireAuth()` — success → ActiveSessionUser; failure → throw UnauthorizedError (na return null).

**Kojaha estefade mishe va che asari dare:**
Almost hame admin page-ha (`app/(app)/admin/...`) va `app/(app)/dashboard`, payroll self-service, notifications, profile API-ha, financial/recruitment/organizations actions, `components/website/website-shell.tsx` baraye widget user. Agar `requireAuth` digar throw nakone va null bedahad, caller-ha ke farz mikonan throw, crash ya security hole peida mikonan. Agar cache ra bardari, har layout+page do bar DB mizanad.

**Vabastegi ha:**
`auth` az `@/auth` baraye khoondan JWT/session Node. `loadActiveSessionUser` baraye tasdiq zende budan dar DB. React `cache` baraye yekbar-per-request.

**Noktee mohem:**
In file "permission theater" nist — faghat authentication + active check. Authorization (aya in role mitone X?) bayad dar service domain ba RBAC anjam she. Comment file ham mige jwt ghablan reload karde; inja dobare check baraye etminan ast.

---

## `lib/auth/password.ts`

**Kar chie:**
In file faghat hash va verify password ba algorithm argon2id (`@node-rs/argon2`) anjam midahad. Options sabet-an: `memoryCost` 19456, `timeCost` 2, `parallelism` 1 — in adad-ha bayad dar kole system yeksan bemoonan ta hash-haye ghabli verify shavand. `hashPassword` plain text ra migirad va string hash barmigardune baraye zakhire dar `User.passwordHash`. `verifyPassword` hash zakhire shode va plain ra moghayese mikone; har exception (format ghalat, hash corrupt, …) ra catch mikone va `false` midahad ta timing/type error be attacker leak nashe va caller faghat "wrong password" bebinad.

**Tabe va export haye asli:**
`hashPassword(plain)` — success → string argon2. Failure (memory/native) → throw; caller bayad handle konad.
`verifyPassword(hashValue, plain)` — match → `true`; mismatch ya error → `false` (hichvaght throw baraye bad hash).

**Kojaha estefade mishe va che asari dare:**
`lib/auth/password-login.ts` baraye login. Profile password change API/service. User Admin baraye set password. Script `scripts/smoke-profile-password.ts`. Agar ARGON2_OPTIONS avaz she bedune rehash, hame password-haye ghabli invalid mishan va user-ha nemitunan login konan. Agar verify digar catch nakone, hash corrupt mitone 500 bedahad be jaye INVALID_CREDENTIALS.

**Vabastegi ha:**
`@node-rs/argon2` — native binding; bayad dar Docker/Node runtime available bashe. Inja hich Prisma ya Auth.js nist ta hashing pure bemoonad.

**Noktee mohem:**
In file entitlement (`passwordLoginEnabled`) ra check nemikone — faghat cryptography. Policy dar `password-login.ts` va admin services ast. Plain password hichvaght log nemishavad.
