# Auth — API routes va validations

## `app/api/auth/login-options/route.ts`

**Kar chie:**
In endpoint-e public (bedune session) be client mige baraye in mobile aya password login available hast ya na. Body JSON ra parse mikonad; JSON invalid → 400 INVALID_JSON. Mobile ra ba `assertIranMobile` normalize mikonad; fail → 400 INVALID_MOBILE. Ba'd User ra ba select mahdood (`isActive`, `passwordLoginEnabled`, `passwordHash`) peyda mikonad. `passwordAvailable` faghat vaghti true ast ke user vojood dashte bashe VA active bashe VA passwordLoginEnabled VA passwordHash gheyr-null. Agar user nabood, inactive bood, ya password off/hash nadashte bashad, hame `passwordAvailable=false` — yani attacker nemitavanad az pasokh befahmad user hast ya na. OTP hichvaght az in API disable nemishavad; UI hamishe mitavanad OTP offer konad. Pasokh `{ ok, mobile, passwordAvailable }` ba mobile normalize-shode.

**Tabe va export haye asli:**
`POST(request)` — success 200 ba flag. Fail validation 400. Exception Prisma → unhandled 500 (framework). Hich Set-Cookie nemisazad.

**Kojaha estefade mishe va che asari dare:**
`components/auth/login-form.tsx` bad az submit mobile in ra seda mizanad: agar passwordAvailable, phase `methods`; agar na, mostaghim OTP request. `scripts/smoke-profile-password.ts` do senario (admin ba password va mobile nashenas) ra check mikonad. Agar anti-enumeration ra shekandi (mesle error "user not found"), amniyat login options mire. Agar hash ra dar response bargarduni, catastrophe.

**Vabastegi ha:**
`prisma` baraye khoondan flag-ha. `assertIranMobile` baraye yeksan-sazi format ba baghiye Auth. NextResponse baraye JSON API.

**Noktee mohem:**
Comment file sarih mige unknown/inactive/no-password hame false. In ba `password-login.ts` hamahang ast ke entitlement off ra ham INVALID_CREDENTIALS midahad.

---

## `app/api/auth/otp/request/route.ts`

**Kar chie:**
HTTP wrapper baraye `requestOtp`. JSON parse; fail → INVALID_JSON 400. Body ba `otpRequestSchema` (zod) validate mishavad; fail → VALIDATION_ERROR 400 (in ja Iran-mobile deep check nist — length bound; service ba'dan assertIranMobile). Ba'd `requestOtp(mobile)`: success → `{ ok, expiresAt ISO }`. `OtpServiceError`: RATE_LIMITED → 429, INVALID_MOBILE va baghiye → 400 ba code. `SmsProviderError`: log server, agar code CONFIG → client `SMS_NOT_CONFIGURED` ba 502, dar gheyr `SMS_DELIVERY_FAILED` ba 503 agar transient else 502. Error nashenas → 500 INTERNAL_ERROR ba log.

**Tabe va export haye asli:**
`POST` — contract bala. Hich session nemisazad; faghat SMS/challenge side effect dar service.

**Kojaha estefade mishe va che asari dare:**
Login form `requestOtpForMobile`. Agar status map avaz she, matn error Farsi form (mapError) digar match nemikonad. Agar SmsProviderError ra 500 koni, UI payam SMS_NOT_CONFIGURED ra nemibinad va ops debug sakht-tar mishavad.

**Vabastegi ha:**
`requestOtp` / `OtpServiceError` — business. `otpRequestSchema` — input gate. `SmsProviderError` — tafkik fail ersal az fail logic.

**Noktee mohem:**
In route khodesh rate limit nemikone — service mikonad. Zod min/max mobile ba assertIranMobile kamelan yeki nist; momken ast Zod pass konad va service INVALID_MOBILE bedahad.

---

## `app/api/auth/otp/verify/route.ts`

**Kar chie:**
Do-step HTTP: (1) `verifyOtpAndEnsureUser` code ra tasdiq va user/challengeId midahad; (2) `signIn("credentials", { mobile, otpChallengeId, redirect: false })` ta Auth.js cookie session set konad. JSON/zod validation mesle request. OtpServiceError map: USER_INACTIVE→403, OTP_EXPIRED/MAX_ATTEMPTS/INVALID→401, baghiye→400. AuthError az signIn → AUTH_FAILED 401. Success JSON `{ ok, user: { id, mobile, role, name } }` — client ba'dan `router.push(callbackUrl)`.

**Tabe va export haye asli:**
`POST` — success session cookie + user JSON. Fail: codes bala. Side effect: challenge consume + ticket redeem dar authorize + session cookie.

**Kojaha estefade mishe va che asari dare:**
`components/auth/login-form.tsx` `onVerifyOtp` ba `credentials: "include"`. Agar signIn redirect:false ra bardari, response digar JSON nist va form shekast mikonad. Agar verify bedune signIn, user authenticated nist ama challenge masraf shode.

**Vabastegi ha:**
`signIn` az `@/auth`, `verifyOtpAndEnsureUser`, `otpVerifySchema`, `AuthError` az next-auth baraye tafkik fail Auth.js.

**Noktee mohem:**
Beyne verify va redeem dar authorize bayad zood bashad (60s). Network kond shayad SESSION_TICKET_INVALID bedahad — UI bayad dobare OTP bekhad.

---

## `app/api/auth/password/route.ts`

**Kar chie:**
Endpoint password login. Body ra dasti parse mikonad (zod nist): mobile, password, callbackUrl optional. `callbackUrl` az `safeCallbackUrl` migozaire ta open-redirect nashe; default `/dashboard`. Aval `authenticateWithPassword` bara structured errors: RATE_LIMITED 429, USER_INACTIVE 403, baghiye PasswordAuthError 401. Ba'd `signIn("credentials", { mobile, password, redirect: false })` — authorize dobare authenticate mikonad. AuthError → AUTH_FAILED 401. Success `{ ok, callbackUrl }`.

**Tabe va export haye asli:**
`POST` — success session + callbackUrl. Fail codes. Double-verify intentional.

**Kojaha estefade mishe va che asari dare:**
Login form password phase; smoke script. Agar safeCallbackUrl ra bardari, attacker mitavanad callbackUrl=https://evil.com befrestad. Agar authenticate ghabl az signIn ra hazf koni, form faghat AUTH_FAILED generic migirad bedune RATE_LIMITED sarih.

**Vabastegi ha:**
`authenticateWithPassword`, `signIn`, `safeCallbackUrl` — chera safeCallbackUrl: security open redirect.

**Noktee mohem:**
Response shape ba otp verify kamelan yeki nist (otp user object midahad, password callbackUrl). Form har do ra handle mikonad.

---

## `lib/actions/auth.ts`

**Kar chie:**
In Server Action point-e markazi logout UI ast. Directive-e `"use server"` garanty mikonad call az form ya component client be server beravad, jayi ke Auth.js mitavanad cookie-ha-ye session ra dorost clear konad. `logoutAction` hich actor ya permission domain-i nemigirad, chon logout amal-i ast ke har session darad bayad betavanad baraye khodash anjam dahad; authorization-e resource inja mani nadarad. Action `signOut({ redirectTo: "/login" })` ra await mikonad, pas Auth.js response/redirect ra ownership mikonad va browser bad az pak shodan session be safhe vorood miravad. In file presence messenger, audit event, token blacklist ya cleanup domain-i anjam nemidahad; agar an side-effect-ha lazem shavand bayad explicit dar service-e marbut ezafe shavand, na pahan dar action.

**Tabe va export haye asli:**
`logoutAction()` — success: redirect side effect Auth.js. Failure: throw az signOut.

**Kojaha estefade mishe va che asari dare:**
`components/layout/user-menu.tsx` (ya har ja logout button). Agar redirectTo avaz she, bad az kharej shodan URL avaz mishavad. Agar signOut bedune redirect, UI bayad khodesh navigate konad.

**Vabastegi ha:**
`signOut` az `@/auth` — Node Auth.js.

**Noktee mohem:**
Faghat authentication logout; business cleanup digar (mesle presence messenger) inja nist.

---

## `lib/validations/auth.ts`

**Kar chie:**
In file gate-e syntax-i-e request-haye OTP ra ba Zod tarif mikonad, ta do route request va verify input-e JSON-e ghabele pishbini begirand. `otpRequestSchema` object-i ba `mobile` string 10 ta 16 character ast; `otpVerifySchema` hamin mobile ra ba `code` string 4 ta 8 character combine mikonad. In bounds amdan ba code-e 6-raghami va space/padding UI sazgar hastand, ama validation-e kamel-e mobile Iran nistan. Route safeParse ra baraye reject-e shape-e ghalat estefade mikonad, va service `assertIranMobile` normalize/semantic check-e nahayi ra anjam midahad; pas do layer role-haye mokhtalef darand. Type-haye `OtpRequestInput` va `OtpVerifyInput` az hamin schema infer mishavand ta contract-e route va service az ham joda nashavad.

**Tabe va export haye asli:**
`otpRequestSchema`, `otpVerifySchema` — safeParse dar routes. Types `OtpRequestInput`, `OtpVerifyInput`.

**Kojaha estefade mishe va che asari dare:**
`otp/request` va `otp/verify` routes. Agar max code ra 3 koni, OTP 6 raghami VALIDATION_ERROR migirad. Password login az in file estefade nemikonad.

**Vabastegi ha:**
`zod` baraye parse/validate declarative.

**Noktee mohem:**
Client form khodesh ham regex code `^\d{4,8}$` dare — double validation UI+server.
