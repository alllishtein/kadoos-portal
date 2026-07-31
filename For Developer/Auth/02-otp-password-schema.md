# Auth — OTP, password login, schema, types

## `lib/auth/otp.ts`

**Kar chie:**
In file kolle lifecycle OTP login ra peiyade mikone: darkhast code, ersal SMS ya console, verify, sakhtan user agar nabood, va masraf ticket yek-bar-masraf baraye Auth.js. Constant-ha: code 6 raghami, TTL 5 daghighe, max 5 try verify, cooldown 60 sanie beyne request-ha, max 5 request dar saat, panjere ticket session 60 sanie bad az consume. Code kham hichvaght dar DB zakhire nemishavad — `sha256(pepper:mobile:code)` ba `AUTH_SECRET`/`NEXTAUTH_SECRET` be onvan pepper. Flow request: mobile ra ba `assertIranMobile` normalize mikone; count request-haye saat-e akhir va cooldown akharin challenge; dar prod agar Melipayamak service line 5000 bedune template/token va bedune console fallback bashe, ghabl az create challenge error config midahad; ba'd code generate/deliver, challenge create ba expiresAt. Flow verify: akharin challenge-e consume-nashode (codeHash ≠ SESSION_ISSUED) ra peyda mikone; expire / max attempts / hash mismatch (ba increment attempts) handle mishavad; bar success consumeAt set mishavad, User find ya create ba role EXTERNAL_USER, inactive → error, challenge be userId link mishavad, challengeId be onvan ticket barmigarde. Flow redeem: challenge consumed ra ba id+mobile check mikone, panjere 60s, marker SESSION_ISSUED jalogiri az reuse, user active check, ba'd codeHash ra SESSION_ISSUED mikone va user baraye authorize barmigarde.

**Tabe va export haye asli:**
`OtpServiceError` / `OtpServiceErrorCode` — error-haye business ba code string sabet ke API be HTTP status map mikonad.
`isOtpDevConsoleMode()` — agar `NODE_ENV !== "production"` true; yani local/dev hichvaght live SMS nemifrestad va OTP miravad console. Success: boolean. Edge case: staging ke NODE_ENV=production bashe live SMS mire — ghasdi.
`requestOtp(rawMobile)` — success `{ expiresAt }`. Fail: INVALID_MOBILE, RATE_LIMITED, ya SmsProviderError az layer pain. Challenge ba hash zakhire mishavad.
`verifyOtpAndEnsureUser(mobile, code)` — success `{ challengeId, user }`. Fail: OTP_INVALID/EXPIRED/MAX_ATTEMPTS, USER_INACTIVE, INVALID_MOBILE. User jadid EXTERNAL_USER active sakhte mishavad.
`redeemOtpSessionTicket(mobile, challengeId)` — success user shape Auth.js. Fail: SESSION_TICKET_INVALID (reuse, timeout, mismatch), USER_INACTIVE. Side effect: codeHash → SESSION_ISSUED.

**Kojaha estefade mishe va che asari dare:**
`app/api/auth/otp/request/route.ts` va `otp/verify/route.ts` mostaghim seda mizanand. `auth.ts` authorize ba redeem. Login form client in API-ha ra seda mizanad. Website support widget ham OTP path-haye shabih/hamin ecosystem ra baraye identity estefade mikonad. Agar pepper (`AUTH_SECRET`) avaz she, hame challenge-haye baz invalid mishan. Agar TTL/rate limit avaz she, UX login va abuse surface avaz mishavad. Agar SESSION_ISSUED marker ra bardari, ticket replay momken mishavad.

**Vabastegi ha:**
`prisma` baraye OtpChallenge/User. SMS providers (`getSmsProvider`, melipayamak-otp, console) baraye ersal. `assertIranMobile` baraye normalize shomare Iran. `crypto` Node baraye hash va randomInt. Pepper az env — bedune an requestOtp hangam hash throw mikonad.

**Noktee mohem:**
Do-phase verify+redeem amdan joda shode: verify code ra masraf mikone va ticket midahad; authorize faghat ticket ra dar 60s masraf mikonad. In jeloye race va double-signIn ra migirad. Dev console mode ghasdi jeloye ersal SMS vaghe'i ba key-haye `.env` local ra migirad. Marker SESSION_ISSUED be jaye delete row estefade mishe ta audit trail challenge bemoonad.

---

## `lib/auth/password-login.ts`

**Kar chie:**
In file secondary password login (ADR-040) ra peiyade mikonad: mobile + password, ba lockout va anti-enumeration. Aval mobile validate; password khali → INVALID_CREDENTIALS. User az DB ba field-haye password load mishavad. Agar user nabood → INVALID_CREDENTIALS (na "user not found"). Agar inactive → USER_INACTIVE (in yekta afsha-ye vaziat hesab ast). Agar `passwordLockedUntil` dar ayande bashad → RATE_LIMITED. Agar `passwordLoginEnabled` false ya `passwordHash` null → baz INVALID_CREDENTIALS (na PASSWORD_DISABLED dar path asli — type code PASSWORD_DISABLED vojood dare ama in shakhe azash estefade nemikonad). Verify hash; agar ghalat, fail count ++ ; dar 5 fail, lock 15 daghighe set mishavad va RATE_LIMITED; dar gheyr in INVALID_CREDENTIALS. Agar dorost, fail count va lock pak mishavad (agar ghablan somehow set bude) va `{ id, mobile, role, name }` barmigarde.

**Tabe va export haye asli:**
`PasswordAuthError` ba code-haye typed — API status map mikonad (401/403/429).
`authenticateWithPassword(mobileRaw, password)` — success Auth.js-shaped user. Failure: throw PasswordAuthError ba code. Side effect rooye fail: update count/lock. Side effect rooye success: reset count/lock.

**Kojaha estefade mishe va che asari dare:**
`auth.ts` authorize password path. `app/api/auth/password/route.ts` ghabl az signIn yek bar seda mizanad ta error structured bedahad. `scripts/smoke-profile-password.ts` service-level test. Agar anti-enumeration ra be "user not found" avaz koni, attacker mitonad enumerate konad. Agar MAX_FAILED/LOCK_MS ra kheili baland koni, brute-force asantar mishavad; kheili paeen → lockout noise baraye user vaghe'i.

**Vabastegi ha:**
`prisma` baraye User password fields. `assertIranMobile` baraye format. `verifyPassword` az `./password` baraye argon2 — chera joda: in file policy/lockout, an file cryptography.

**Noktee mohem:**
API password route dobare `authenticateWithPassword` ra seda mizanad va ba'd `signIn` ke authorize baz seda mizanad — yani do verify dar yek login movafagh. Hadaf: error code-haye sarih ghabl az Auth.js ke faghat null midahad. `PASSWORD_DISABLED` dar union hast ama shakhe-ye enabled/hash az INVALID_CREDENTIALS estefade mikonad ta enumeration kamtar shavad.

---

## `types/next-auth.d.ts`

**Kar chie:**
In file TypeScript module augmentation baraye NextAuth hast ta `session.user` va JWT field-haye custom project (`id`, `mobile`, `role`, `name`) type-safe bashand. Bedune in, TypeScript fekr mikonad session.user faghat DefaultSession ast va dastresi be `role`/`mobile` error midahad. Se ja declare shode: `next-auth` (User + Session), `next-auth/jwt` (JWT), va `@auth/core/jwt` (JWT) — chon Auth.js v5 ba'dan package path-ha ra joda karde va bazi import-ha az `@auth/core` type mikhanand.

**Tabe va export haye asli:**
Hich runtime export nist — faghat `declare module`. Interface-ha field-ha ra ezafe/override mikonand. `Role` az Prisma import shode ta role enum ba DB yeki bashad.

**Kojaha estefade mishe va che asari dare:**
Har file TypeScript ke `session.user.role` ya `token.id` estefade mikonad (auth.ts callbacks, layout-ha, …). Agar in file hazf ya field kam shavad, `tsc` shekast mikonad ya developer be `any` farar mikonad. Agar Role enum avaz she, inja ham bayad hamahang bemoonad.

**Vabastegi ha:**
`@prisma/client` Role baraye typing. `DefaultSession` az next-auth ta field-haye default ra ba intersection negah darad.

**Noktee mohem:**
Do declare JWT amdan duplicate shode — agar faghat yeki ra benevisi, nime-ye call-site-ha type error midahand. In file behavior runtime avaz nemikonad; faghat compile-time.

---

## `prisma/schema.prisma` (ghesmat Auth: User + OtpChallenge)

**Kar chie:**
Az didgah-e Auth, do model aslie. `User` identity asli system ast: `mobile` unique (login key), `role` legacy enum, `appRoleId` baraye RBAC configurable, `isActive` baraye kill switch session freshness, field-haye avatar (`avatarStorageKey`), va field-haye password secondary (`passwordLoginEnabled`, `passwordHash`, `passwordUpdatedAt`, `passwordFailedCount`, `passwordLockedUntil`). Relation-haye ziyadi be domain-ha dare ama Auth faghat otpChallenges va field-haye bala ra mostaghim care mikonad. `OtpChallenge` har darkhast OTP ra row mikonad: mobile, codeHash, expiresAt, attempts, consumedAt, userId optional, createdAt, index roye `[mobile, createdAt]` baraye rate limit query.

**Tabe va export haye asli:**
Model-ha runtime export nistan — Prisma Client generate mishavad (`prisma.user`, `prisma.otpChallenge`). Constraint: mobile unique. Default role EXTERNAL_USER. passwordLoginEnabled default false.

**Kojaha estefade mishe va che asari dare:**
Tamam Auth services bala + User Admin + Profile. Migration-ha bayad ba in schema sync bashand. Agar `passwordHash` ra be API select-haye omumi ezafe koni, security hole. Agar index mobile+createdAt ra hazf koni, rate limit OTP geran mishavad.

**Vabastegi ha:**
Enum `Role`, model `AppRole` (RBAC). Baghiye relation-ha male domain-haye digar — dar Auth docs deep nemirim.

**Noktee mohem:**
Comment schema mige passwordHash hichvaght be client bargardad. OtpChallenge code kham nadarad. Session table joda nist — freshness az User.isActive + JWT callback.

---

## `prisma/migrations/20260728120000_profile_avatar_password_login/migration.sql`

**Kar chie:**
In migration SQL additive baraye ADR-039/040 ast. Shesh soton be table `User` ezafe mikonad ba `IF NOT EXISTS` ta dar mohit-haye nime-apply khatarnak-tar nabashad. Avatar: `avatarStorageKey` TEXT nullable. Password: `passwordLoginEnabled` boolean default false, `passwordHash` TEXT nullable, `passwordUpdatedAt` timestamp nullable, `passwordFailedCount` int default 0, `passwordLockedUntil` timestamp nullable. Hich data backfill password nemikonad — hame disabled mimonand ta admin enable konad.

**Tabe va export haye asli:**
Faghat DDL `ALTER TABLE`. Success: soton-ha vojood darand. Agar table User nabashe (DB ghalat), migration fail mishavad.

**Kojaha estefade mishe va che asari dare:**
`prisma migrate deploy` / migrate history. Smoke script `scripts/smoke-profile-password.ts` check mikonad 6 column hast. Bedune in migration, Prisma Client field-ha ra expect mikonad va query runtime error midahad.

**Vabastegi ha:**
Table `User` az migration-haye ghabli. Bayad ghabl az deploy code-i ke in field-ha ra estefade mikonad apply shavad.

**Noktee mohem:**
`IF NOT EXISTS` ba Prisma migrate-e mamooli kamtar rasmie ama inja baraye harden lokal/VPS gozashtan shode. Full list migration-ha dar Shared module.

---

## `app/api/auth/[...nextauth]/route.ts`

**Kar chie:**
In route adapter-e rasmi App Router baraye Auth.js ast. `handlers` az `@/auth` miayad, yani config-e Node runtime dar `auth.ts` load mishavad va hamin file faghat do member-e an ra be named export-e HTTP tabdil mikonad: `GET` va `POST`. Request-haye callback, session, CSRF, provider metadata va sign-in ke Auth.js route catch-all expect mikonad, be jaye business code-e project, mostaghim be handler-e library delegate mishavand. In thin budan intentional ast: OTP verify, password policy, user lookup va JWT freshness dar service/`auth.ts` anjam mishavand; route catch-all nabayad dobare anha ra validate ya mutate konad. Path `[...nextauth]` ham lazeme ta segment-haye mokhtalef `/api/auth/*` be hamin contract beresand.

**Tabe va export haye asli:**
`GET`, `POST` — delegate be Auth.js (csrf, session, callback, providers, …). Har request Auth.js az inja migozaire.

**Kojaha estefade mishe va che asari dare:**
Browser, `signIn`, session polling, va client Auth.js be `/api/auth/*` hit mizanand. Agar in route hazf ya rename shavad, kolle login/session shekast mikonad. Agar kasi logic ezafe inja bezanad, ba Auth.js contract conflict mikonad — behtar dar service bemoonad.

**Vabastegi ha:**
`handlers` az `@/auth` — yani Node auth.ts bayad load shavad (Prisma OK).

**Noktee mohem:**
Inja Edge nist; Node route handler ast. Tafkik ba middleware Edge ghasdi hast.
