# Auth — UI login va scripts

## `app/(public)/login/layout.tsx`

**Kar chie:**
In layout visual route group login ast va children-e safhe-ha-ye public Auth ra dar yek frame-e yeksan render mikonad. Background `bg-paper-dim` va padding responsive space-e monaseb baraye mobile/desktop midahand; `SheetFrame` ba `sheetNo="PUB"`, `projectCode="KDS-PORTAL"` va `max-w-3xl` identity-e blueprint design system ra negah midarad. Login page, loading state va har child-e digar faghat dar slot children gharar migirand. In file deliberately hich session lookup, redirect, provider call ya validation nadarad: auth decision dar page/login form va middleware ast. Joda kardan zerf az flow baes mishavad taghir visual be callbackUrl, OTP state ya policy-e password asar nazanad, va component login az route layout coupling peyda nakonad.

**Tabe va export haye asli:**
Default `LoginLayout({ children })` — children ra wrap mikonad. Hich data fetch nist.

**Kojaha estefade mishe va che asari dare:**
Faghat zir-derakht `/login`. Agar SheetFrame ra bardari, login az zaban visual brand kharej mishavad ama function login kar mikonad. Agar layout be `(public)` parent move shavad, cooperate pages ham asar migirand — alan joda ast.

**Vabastegi ha:**
`SheetFrame` az UI shared — baraye look blueprint yeksan ba baghiye sheet-ha.

**Noktee mohem:**
Auth gate inja nist; `login/page.tsx` ba getCurrentUser redirect mikonad.

---

## `app/(public)/login/page.tsx`

**Kar chie:**
Server Component page vorood. Metadata title «ورود». `searchParams` ra await mikonad (Next async params). Aval `getCurrentUser()` — agar user zende/active bashe, `redirect(safeCallbackUrl(callbackUrl))` ta dobare form nabinad. Agar nabashe, `LoginForm` ra dakhel `Suspense` ba fallback Spinner render mikonad. Suspense lazeme chon LoginForm client-e va `useSearchParams` dare ke bayad boundary dashte bashe.

**Tabe va export haye asli:**
`metadata` — SEO/tab title.
Default `LoginPage` — redirect ya form. Success logged-in: navigation. Success guest: HTML form.

**Kojaha estefade mishe va che asari dare:**
Entry `/login` ke middleware guest-haye protected ra inj a mifrestad. Smoke script HTML «شماره موبایل» / «ادامه» ra check mikonad. Agar getCurrentUser ra be getSession edge-like avaz koni, user deactivate shode shayad loop peida konad (hamoon nokte middleware). Agar safeCallbackUrl nabashe, open redirect bad az login.

**Vabastegi ha:**
`LoginForm`, `Spinner`, `getCurrentUser` (Node freshness), `safeCallbackUrl`.

**Noktee mohem:**
Redirect logged-in az Node freshness estefade mikonad, na faghat cookie edge — ba design middleware hamahang.

---

## `components/auth/login-form.tsx`

**Kar chie:**
Client component multi-phase baraye vorood. Phase-ha: `mobile` → (`methods` agar passwordAvailable) → `otp_verify` ya `password`. Aval mobile normalize/validate Iran; POST `/api/auth/login-options`; agar passwordAvailable, methods; dar gheyr mostaghim `requestOtpForMobile`. OTP: POST request, info payam (prod: ersal shod / dev: console), ba'd verify POST ba credentials include, ba'd router.push callbackUrl + refresh. Password: POST `/api/auth/password` ba callbackUrl, ba'd push. Error code-ha az server ba map Farsi (`ERROR_MESSAGES`) namayesh. Reset mobile hame state ra pak mikonad. UI brand logo, SectionHeader, Alert, FormField, Button.

**Tabe va export haye asli:**
`LoginForm` — asosie. Dakhel helpers: `mapError`, `resetToMobile`, `requestOtpForMobile`, `onSubmitMobile`, `onChooseOtp`, `onChoosePassword`, `onVerifyOtp`, `onPasswordLogin`. Success: navigation authenticated. Fail: Alert error bedune crash.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(public)/login/page.tsx`. Har taghir path API ya shape JSON mostaghim in form ra mizane. Agar `credentials: "include"` ra az verify bardari, cookie set nemishavad va push be dashboard baz miravad login.

**Vabastegi ha:**
UI primitives shared, `CompanyLogo`, `cn`, mobile utils, `safeCallbackUrl` az querystring, fetch be Auth APIs.

**Noktee mohem:**
State machine ghasdi OTP-first baraye user bedune password. `NODE_ENV` dar client bundle baraye payam info — dar prod build `production` ast. PasswordAvailable false → methods skip; user button password nemibinad.

---

## `scripts/test-melipayamak-otp.ts`

**Kar chie:**
In script CLI-e dasti baraye test-e controlled-e delivery OTP az provider Melipayamak ast, na route login ya smoke-e session. `main()` `.env` ra be surat local parse mikonad, quote-ha ra strip mikonad va secret-ha ra log nemikonad; mobile bayad az argv bedahad, vagarna usage va exit 1 midahad. Ba dynamic import-e `deliverMelipayamakOtp`, native/provider dependency faghat hengam run script load mishavad. `BODY_ID` optional az env miayad va call ba mobile target anjam mishavad. Dar success, output faghat status va tool-e code (mesle length) ra report mikonad, na code-e OTP kham; dar failure message error va exit 1 baraye ops/CI roshan ast. Script policy cooldown, challenge DB, verify ya Auth.js cookie nemisazad.

**Tabe va export haye asli:**
`loadEnv()`, `main()` — CLI. Side effect: momken ast SMS vaghe'i befrestad.

**Kojaha estefade mishe va che asari dare:**
Dast-e developer/ops: `npx tsx scripts/test-melipayamak-otp.ts 09...`. App runtime import nemikonad. Agar eshtebah rooye prod credentials ejra she, SMS vaghe'i mire va pool/credit masraf mishavad.

**Vabastegi ha:**
`melipayamak-otp` provider, filesystem `.env`, argv.

**Noktee mohem:**
Secret ra log nemikonad ama delivery ra anjam midahad — agahi ghabl az run lazeme. Ba `isOtpDevConsoleMode` dar app fargh dare: in script mostaghim provider ra seda mizanad.

---

## `scripts/smoke-profile-password.ts`

**Kar chie:**
Smoke end-to-end mahalli baraye password login + profile/avatar. PrismaClient: check user count, check 6 column migration ba raw SQL information_schema, find/upsert SUPER_ADMIN, set password hash `SmokeTestPass1!` + enable flag, test `authenticateWithPassword` dorost va ghalat, GET health, GET login HTML mobile-first, login-options true/false, POST password, optional cookie jar baraye GET/PATCH profile va avatar upload/download, unauth profile bayad 302/307 be login. Hich PII ezafe log nemishavad. Agar Set-Cookie visible nabashe WARN midahad va profile checks skip.

**Tabe va export haye asli:**
Helpers `ok`/`fail`/`http`, `main()`. Success: print All smoke checks passed. Fail: exit 1.

**Kojaha estefade mishe va che asari dare:**
Manual/CI local. Side effect: password SUPER_ADMIN local ra avaz mikonad — bad az run, password ghabli invalid. `SMOKE_BASE_URL` va `SEED_SUPER_ADMIN_MOBILE` env.

**Vabastegi ha:**
Prisma, `hashPassword`, `authenticateWithPassword`, fetch be app running, tiny jpeg base64 baraye avatar.

**Noktee mohem:**
In script hich secret prod ra hardcode nemikonad; password smoke sabet dar source hast ama faghat baraye local DB. Raw SQL column check jeloye drift migration ra migirad. Middleware unauth API ra redirect mikonad — smoke 401 expect nemikonad, 302/307 expect mikonad.
