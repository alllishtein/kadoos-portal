# User Admin — actions, API, validations (ghesmat 2)

In file layer-e "server actions" (baraye UI-e Server Component), API route-ha (baraye seda-zadan-e mostaghim/khareji), va zod schema-haye validation ra poshesh mide. Label-ha kamelan Finglish-an.

## `lib/validations/users.ts`

**Kar chie:**
Tamam-e zod schema-haye vorodi-e domain-e User Admin inja jam' hastand. Do helper-e mahalli sakhte shode: `optional` (preprocess mikone ke string-e khali ya `null`/`undefined` ro be `undefined` tabdil kone, ba'd `.optional()` mizane — baraye field-hayi ke agar nayan bayad dast-nakhorde bemunand) va `optionalNullableString` (preprocess mikone khali/null ro be `null` tabdil kone — baraye field-hayi ke bayad betunan explicit "pak" beshan, mesle `name`). `iranMobileSchema` yek zod transform ast: input ro migire, tu-ye `try/catch` `assertIranMobile` seda mizane (ke normalize + validate mikone), agar throw kard `ctx.addIssue` ba code `"custom"` va message `"INVALID_MOBILE"` mizare va `z.NEVER` bar migardune (zod-e pattern-e estandard baraye "in ja mimune invalid"), agar OK bud natije-ye normalize-shode (mesle `09xxxxxxxxx`) ro bar migardune. Ba'd yek `.refine(isValidIranMobile, ...)` do-baare check mikone — in redundant be nazar miad chon transform khodesh error mizare, vali baraye etminan-e extra az format-e nahayi hast. `staffRoleSchema` yek `z.nativeEnum(Role)` ast ke `.refine(isStaffRole)` mizane — yani faghat role-hayi ke `STAFF_ROLES` hastand (na `EXTERNAL_USER`/`COLLABORATING_ENGINEER`) qabul mishan; in baraye create/change-role/promote-target hameshun hamin schema ro estefade mikonan chon hameshun target-e nahayi-shun bayad staff-role bashe.

**Tabe va export haye asli:**
`userListQuerySchema` — `page`/`pageSize` ba `z.coerce.number()` (chon az query string miyan, string hastand) va default-haye 1/20, `pageSize` max 100 (jelogiri az DoS-e pagination-e bozorg). `q`/`role`/`isActive` optional.
`userCreateSchema` — `mobile` (iranMobileSchema, required), `name` (optionalNullableString), `email` (optional, format email), `role` (staffRoleSchema, required), `accountKind` (optional enum).
`userUpdateSchema` — hameye field-ha optional (`name`, `email`, `accountKind`), ba `.refine` ke hadaqal yeki-shun bayad present bashe vagarna error `"EMPTY_UPDATE"` — jelogiri az PATCH-e bi-ma'ni ke hich chizi taghir nemide.
`userChangeRoleSchema` / `userPromoteSchema` — hardo faghat `{ role: staffRoleSchema }` daran; sakhtar-e yeksan daran chon hardo "role-e hadaf bayad staff bashe" ra check mikonan, vali semantic-e mokhtalef darand dar service-haye moqabel-eshun.
`UserCreateInput` / `UserUpdateInput` — type-haye TypeScript-e inferred baraye estefade dar UI (masalan `user-form.tsx` mitune shape ro type-check kone bedune duplicate-e manual).

**Kojaha estefade mishe va che asari dare:**
`lib/services/user-admin/queries.ts` (`userListQuerySchema`), `create-user.ts` (`userCreateSchema`), `update-user.ts` (`userUpdateSchema`), `change-role.ts` (`userChangeRoleSchema`), `promote-external.ts` (`userPromoteSchema`) — hameshun mostaghiman in file ra import mikonan. Agar `staffRoleSchema` digar `PLATFORM_ROLES` ro exclude nakone (ya`isStaffRole` taghir kone), mishe az tariq-e create/change-role/promote role-haye ghyr-mojaz ra set kard bedune inke check-haye jodagane-ye service (masalan check-e SUPER_ADMIN dar `create-user.ts`) betunan jelo-gireshun bashan — chon in check-ha mokammel-e ham hastand, na jaygozin.

**Vabastegi ha:**
`isStaffRole` az `lib/constants/roles.ts` baraye tarif-e "che role-i staff hesab mishe". `assertIranMobile`/`isValidIranMobile` az `lib/utils/mobile.ts` baraye normalize/validate-e shomare-ye mobile-e Iran (format `09xxxxxxxxx`, ba pashtibani az vorodi-haye `+98`/`98`/`9`). `AccountKind`/`Role` az `@prisma/client` baraye enum-haye database.

**Noktee mohem:**
`iranMobileSchema` faghat dar `userCreateSchema` estefade mishe, na dar `userUpdateSchema` — chon mobile baad az create ghabl-e taghir nist (identity-e login-e sabet). Agar rooze-i niaz-e "taghir-e mobile" peida beshe, bayad service-e jodagane (ba re-verify-e OTP) neveshte beshe, na sadeh ezafe-kardan be `userUpdateSchema`.

---

## `lib/api/users.ts`

**Kar chie:**
Gate-e moshtarak baraye tamam-e API route-haye `app/api/admin/users/*` ast — helper-e authentication+authorization ra az khode route-ha joda mikone ta har route majbur nabashe in mantiq ra takrar kone. `requireUsersActor` avval `auth()` (Auth.js session) ra mikhone; agar `session.user.id` nabashad, 401 `UNAUTHORIZED`. Ba'd (bar khalaf server actions ke faghat `requireAuth()` seda mizanan) mostaghiman `loadActiveSessionUser` ra seda mizane baraye ye "double-check"-e freshness dar level-e API — agar user digar active nabashad, 401 dobare. Ba'd yek `Actor` (shape-e sabok: `id`/`role`/`appRoleId`) misaze va `hasUserAdminAccess` (read+manage) ro check mikone; agar false, 403 `FORBIDDEN`. Return-e union type (`{ ok: true, actor }` ya `{ ok: false, response }`) baes mishe har route bedune try/catch-e ezafi betune zud "agar gate fail shod hamun response ro bede" benevisad.

**Tabe va export haye asli:**
`requireUsersActor()` — success → `{ ok: true, actor: Actor }`. Failure: login nabudan → `{ ok: false, response: 401 }`; user inactive shode → `{ ok: false, response: 401 }`; permission nadashtan → `{ ok: false, response: 403 }`.
`usersErrorResponse(error)` — `UserAdminServiceError` ro be `NextResponse` map mikone: `NOT_FOUND` → 404, `FORBIDDEN`/`UNAUTHORIZED` → 403, `CONFLICT` → 409, baghiye (masalan `VALIDATION`) → 400. Error-haye nashenakhte → log mishan (`console.error`) va 500 `INTERNAL` bar migardan.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 6 route-e `app/api/admin/users/*` (`route.ts` asli, `[id]/route.ts`, `activate`, `deactivate`, `change-role`, `promote`) in do tabe ro import mikonan — hich route-i mostaghim `auth()` seda nemizane. Agar `requireUsersActor` digar `loadActiveSessionUser` seda nakone (faghat be JWT-e edge ektefa kone), user-e taze-deactivate-shode mitune ta 30 rooz (`maxAge`-e session) hamchenan az in API-ha estefade kone — hamin API-ha bar khalaf UI-e Server Component (ke az `requireAuth` estefade mikone) in double-check ro sarih anjam midan chon API-ha mostaqim as khareji seda zade mishan va cache-e React `cache()`-e session mumkene dar context-e API motafavet raftar kone.

**Vabastegi ha:**
`auth` az `@/auth` (Node-runtime Auth.js). `loadActiveSessionUser` az Auth baraye freshness. `hasUserAdminAccess` az `user-admin/permissions` baraye tasmim-e nahayi. `UserAdminServiceError` baraye error mapping.

**Noktee mohem:**
In file payam-haye Farsi ro dobare tarif mikone (`FA` object) — deqiqan hamun map-e mojood dar `lib/actions/users.ts`. Agar ye payam dar yeki avaz beshe va dar digari na, UI (Server Action) va API (REST) payam-haye mokhtalefi baraye hamun error neshan midan. In duplication ghasdi nist balke natije-ye do masir-e mostaqel-e tose'e bude.

---

## `lib/actions/users.ts`

**Kar chie:**
Layer-e "use server" ast ke UI-e Client Component (form-ha, dialog-ha) mostaghim seda mizanan — jaygozin-e fetch-e API baraye amaliyat-e dakhel-e app. Faayl `FA` (map-e code→Farsi) va `conflictFa` (tabe-i ke message-e English-e `UserAdminServiceError` ro substring-match mikone ta payam-e Farsi-e daghigh-tar az generic-e "CONFLICT" bede — masalan `"Mobile already registered"` → «این شماره موبایل از قبل ثبت شده است.») tarif mikone. `mapError` markazi-e handling-e error ast: `UnauthorizedError` (az `lib/auth/session`) → code `UNAUTHORIZED`; `UserAdminServiceError` → code-e khodesh ba message-e Farsi (agar CONFLICT bashad az `conflictFa`, vagarna az `FA` map); har chiz-e digar → log + `INTERNAL`. `actor()` helper-e mahalli ast ke `requireAuth()` (throw-base, na null-base) ro seda mizane va `Actor`-e sabok besaze. `revalidateUsers(userId?)` bad az har mutation `revalidatePath` rooye list va (agar userId dashte bashim) detail-page mizane, be ezafe-ye `revalidateDashboardCache()` — chon dashboard mitune amar-e user-ha (masalan tedad-e active) neshan bede.

**Tabe va export haye asli:**
`createUserAction(raw)` — success → `redirect(/admin/users/${id})` (throw-e Next.js-e khas, na return-e normal). Failure → `UsersActionResult` ba `ok: false`.
`updateUserAction(id, raw)` — success → `{ ok: true, data }`. Failure → mapped error.
`activateUserAction(id)` / `deactivateUserAction(id)` — hamun pattern.
`changeUserRoleAction(id, raw)` / `promoteExternalUserAction(id, raw)` — hamun pattern.
`setUserPasswordAction(id, raw)` / `setPasswordLoginEnabledAction(id, enabled)` — hamun pattern; dovomi `enabled: boolean` ro mostaghim migire (na raw object) chon UI (toggle button) mostaghim boolean dare.

**Kojaha estefade mishe va che asari dare:**
`components/users/user-form.tsx` (`createUserAction`, `updateUserAction`), `user-header.tsx` (`activateUserAction`, `deactivateUserAction`), `role-change-dialog.tsx` (`changeUserRoleAction`), `promote-dialog.tsx` (`promoteExternalUserAction`), `user-password-admin-panel.tsx` (`setUserPasswordAction`, `setPasswordLoginEnabledAction`) — har component-e client daghighan yeki az in action-ha ro seda mizane. Agar `revalidateUsers` faramoosh beshe ya hazf beshe, UI baad az mutation (masalan deactivate) tazegi nemigire — user hamchenan "active" neshan dade mishe ta refresh-e dasti. Agar `createUserAction` digar `redirect` nakone, UI-e form entezar dare `result.ok` ro bebine vali code-e felan faghat `redirect` mizane dar success-path — behem-khordan-e in contract mishkanad `user-form.tsx` chon un faghat `result.ok === false` ro handle mikone.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az Auth session baraye actor-e amn. `revalidatePath`/`redirect` az Next.js baraye cache invalidation va navigation-e server-side. `revalidateDashboardCache` az dashboard service — coupling-e cross-domain amdi (dashboard KPI-ha az user count vabastan). Hameye 8 service-e `user-admin/*` (create, update, activate, deactivate, change-role, promote, adminSetUserPassword, setUserPasswordLoginEnabled).

**Noktee mohem:**
`createUserAction` agar `id` set nashode bashad (masalan error-e nashenakhte-e edge case ke be `mapError` naraside) fallback-e akhar-e tabe `{ ok: false, code: "INTERNAL", ... }` bar migardune — vali in khat dar practice ghabl-e vosool nemishe chon ya `catch` migire ya `id` set mishe; in defensive-coding ast baraye TypeScript (control-flow) na ye scenario-ye vaghei.

---

## `app/api/admin/users/route.ts`

**Kar chie:**
Entry-point-e REST baraye list-e user-ha va sakhtan-e user-e jadid. `GET` gate mizane, query-string ro be object-e sadeh (`Object.fromEntries`) tabdil mikone, va `listUsers` ro seda mizane. `POST` gate mizane, body-e JSON ro parse mikone, va `createStaffUser` ro seda mizane, dar success 201 barmigardune (bar khalaf `PATCH`/`POST`-e digar route-ha ke 200 midan — chon in "resource-e jadid sakhte shod" ast).

**Tabe va export haye asli:**
`GET(request)` — success → `NextResponse.json({ items, total, page, pageSize })`. Failure → az `usersErrorResponse` (401/403/400/...).
`POST(request)` — success → `NextResponse.json({ user }, { status: 201 })`. Failure → hamun.

**Kojaha estefade mishe va che asari dare:**
Consumer-e external (masalan mobile app ya integration-e khareji, agar vojood dashte bashad) ya har jaee dar codebase ke bekhad az tariq-e HTTP (na Server Action) be in data beresad. Agar `requireUsersActor` az inja hazf beshe, in endpoint bedune authentication dar dastres-e omum gharar migire — risk-e amniyati-e bala baraye leak-e list-e kol-e user-ha.

**Vabastegi ha:**
`requireUsersActor`/`usersErrorResponse` az `lib/api/users.ts`. `listUsers`/`createStaffUser` az service-haye motevali.

**Noktee mohem:**
Hich rate-limiting-e mostaghim inja nist — agar niaz-e jodagane-i baraye jelogiri az brute-force-e `q`/`role` filter peida beshe, bayad dar middleware ya layer-e balatar ezafe beshe.

---

## `app/api/admin/users/[id]/route.ts`

**Kar chie:**
Detail va update-e yek user-e moshakhas az tariq-e REST. `GET` `getUser` seda mizane. `PATCH` body-e JSON ro migire va `updateUserProfile` seda mizane. `Ctx` type (`{ params: Promise<{ id: string }> }`) neshan dahande-ye convention-e Next.js-e jadid ast ke `params` khodesh Promise ast (bayad `await` beshe) — agar in convention na-rasat estefade beshe (masalan `ctx.params.id` bedune await), TypeScript error mide chon Next.js-e in noskhe API-ye sync-e ghadimi ro nadare.

**Tabe va export haye asli:**
`GET(_request, ctx)` — success → `{ user }`. Failure → `usersErrorResponse` (404 agar peida nashe).
`PATCH(request, ctx)` — success → `{ user }` (update-shode). Failure → hamun, be ezafe-ye 400 baraye `EMPTY_UPDATE`/validation-e digar.

**Kojaha estefade mishe va che asari dare:**
Mesle route-e list, baraye consumer-e external. Agar in route hazf ya taghir kone, hich UI-e dakheli-e in codebase (safhat-e app) mostaghim behesh vabaste nist — chon page-ha (`[id]/page.tsx`) mostaghiman service-ha (`getUser`, na fetch) ro seda mizanan. Pas taghir dar in file kam-khatar-tar az taghir dar service-e zir-e ast, chon consumer-esh faghat khareji ast.

**Vabastegi ha:**
`requireUsersActor`/`usersErrorResponse`. `getUser`/`updateUserProfile`.

**Noktee mohem:**
Hich `DELETE` inja nist — User Admin hich vaght user ra "hard delete" nemikone, faghat `deactivate` (soft) — in ba tamam-e ADR-haye ghabli (audit trail, referential integrity ba Ticket/Payroll/…) sazgar ast.

---

## `app/api/admin/users/[id]/activate/route.ts`

**Kar chie:**
Yek `POST`-e RPC-style ast ke tanha amaliyat-e "activate" ro az tariq-e REST expose mikone; hich body-e vorudi nemikhad (`_request` bi-estefade ast) chon URL khodesh (`/activate`) amal ro tarif mikone, na method+body. Avval `requireUsersActor` (az `lib/api/users.ts`) seda mishe — in gate be tartib se marhale ra check mikone: session-e Auth.js mojood ast (401 agar na), user hanooz dar DB `isActive` ast (`loadActiveSessionUser`, 401 agar deactivate shode), va actor `hasUserAdminAccess` dare (403 agar na). Agar har kodum fail beshan, route hamun response-e amade-ye gate ro bar migardune bedune inke `activateUser` seda beshe. Agar gate OK bud, `id` az `ctx.params` (Promise-e Next.js, bayad `await` beshe) khonde mishe va `activateUser` (service) ba hamun `id` seda mishe; natije ya error-e service dar `try/catch` gerefte mishe va az tariq-e `usersErrorResponse` be JSON-e HTTP tabdil mishe.

**Tabe va export haye asli:**
`POST(_request, ctx)` — success → `{ user }` (200, shape-e `userDetailSelect`). Failure: gate-e authentication/freshness → 401; gate-e authorization → 403; `NOT_FOUND` (user peida nashod) → 404 (az `usersErrorResponse`); `CONFLICT` ("already active") → 409.

**Kojaha estefade mishe va che asari dare:**
Consumer-e external (masalan integration ya mobile app-i ke bekhad bedune Server Action-e Next.js amal-e activate ra anjam bede) moshabeh-e baghiye-ye route-haye action-e in package. Hich UI-e in codebase mostaghim in route ro seda nemizane — `user-header.tsx` az `activateUserAction` (Server Action, masir-e joda) estefade mikone, na `fetch`. Agar in file hazf beshe, faghat masir-e HTTP-e khareji az kar mioftad; masir-e dakheli-e UI dast-nakhorde mimune.

**Vabastegi ha:**
`requireUsersActor`/`usersErrorResponse` az `lib/api/users.ts` baraye gate-e amn va error-mapping-e yeksan. `activateUser` az service baraye khode amaliyat.

**Noktee mohem:**
In char route-e "action" (`activate`, `deactivate`, `change-role`, `promote`) hameshun be jaye `PATCH` az `POST` estefade mikonan — chon idempotent nistan az nazar-e semantic-e REST-e sakht-gir (activate-e dovom error mide, na no-op), pas `POST` (ke inherently non-idempotent tasavvor mishe) sazgar-tar entekhab shode.

---

## `app/api/admin/users/[id]/deactivate/route.ts`

**Kar chie:**
Hamun pattern-e RPC-style-e route-e `activate` ro donbal mikone, vali baraye ghyr-fa'al kardan-e user. `requireUsersActor` avval authentication (session-e Auth.js), ba'd freshness (`loadActiveSessionUser` — agar actor-e feli beyn-e do request digar active nabashe, 401 mide), va dar akhar authorization (`hasUserAdminAccess`) ra be tartib check mikone; agar yeki fail beshe, route bedune seda-zadan-e `deactivateUser` hamun response-e amade (401 ya 403) ra bar migardune. Agar gate OK bashad, `id` az `ctx.params` (Promise) gerefte mishe va `deactivateUser` seda mishe — hich body-i khonde nemishe chon in amaliyat hich vorudi-e ezafe nemikhad. Tamam-e mantiq-e sakht-e concurrency (retry-e Serializable, jelogiri az deactivate-e khod ya deactivate-e akharin SUPER_ADMIN) dakhel-e service ast; in route faghat natije ya error-e service ra migire va az tariq-e `usersErrorResponse` be status-code map mikone.

**Tabe va export haye asli:**
`POST(_request, ctx)` — success → `{ user }` (200). Failure: gate-e authentication/freshness → 401; gate-e authorization → 403; `NOT_FOUND` → 404; `CONFLICT` (khod-deactivate, "already inactive", ya "last active SUPER_ADMIN") → 409; race-e sakht-e serialization baad az 3 talash → 409.

**Kojaha estefade mishe va che asari dare:**
Consumer-e external, mesle baghiye-ye route-haye action. UI-e dakheli az Server Action (`deactivateUserAction`) estefade mikone, ke az `user-header.tsx` (`onDeactivate`) seda zade mishe. Agar in route hazf beshe, hich UI-e in codebase nemishkane — faghat consumer-e HTTP-e mostaghel az kar mioftad.

**Vabastegi ha:**
`requireUsersActor`/`usersErrorResponse` az `lib/api/users.ts` baraye gate va error-mapping. `deactivateUser` az service baraye khode amaliyat (shamel-e hameye check-haye ekhtiyari-e concurrency).

**Noktee mohem:**
Agar in route mostaghim (bedune Server Action) az browser seda zade beshe, CSRF-protection-e Next.js-e Server Action (ke khodkar ast) inja vojood nadare — API route-ha bayad khodeshun mokhaseb-e CORS/CSRF bashan agar public-facing beshan; felan chon faghat baraye authenticated session (cookie-based) hastand va hich cross-origin form-e makhfi-i sadegi in ro exploit nemikone (SameSite cookie default-e Next.js), risk kam ast vali worth-e-note.

---

## `app/api/admin/users/[id]/change-role/route.ts`

**Kar chie:**
`POST`-e in route body-e JSON-e `{ role }` ro az client migire va pas az obur az gate-e se-marhale-i-e `requireUsersActor` (session-e Auth.js, freshness-e DB, va `hasUserAdminAccess`), `changeUserRole` ra seda mizane. Chon `requireUsersActor` mostaghim az session-e Auth.js va `loadActiveSessionUser` estefade mikone (na az yek cookie-e sabet), agar actor-e feli beyn-e request-ha deactivate shode bashad, freshness-check-e dakhel-e gate hamun-ja 401 bar migardune ghabl az inke hatta be `changeUserRole` beresim. Har error-e ekhtiyari-e service (masalan actor-e ghyr-SUPER_ADMIN ke mikhad platform-role bede, ya user-e external-portal ke bayad az `promote` bere, ya akharin SUPER_ADMIN-e active) az tariq-e `usersErrorResponse` be status-code-e daghigh tarjome mishe; body-e JSON-e ghalat (masalan role-e nashenakhte ya khali) khodesh dar `userChangeRoleSchema` (safeParse, dar service) `VALIDATION` mide ke inja 400 mishe.

**Tabe va export haye asli:**
`POST(request, ctx)` — success → `{ user }` (200). Failure: input invalid ya "Role unchanged" → 400; actor bekhad platform-role bede bedune SUPER_ADMIN budan → 403; user nabud (ya SUPER_ADMIN-e makhfi baraye actor-e ghyr-SUPER_ADMIN) → 404; conflict-ha (inactive, external-portal-guard, self-demote, last-SUPER_ADMIN) → 409.

**Kojaha estefade mishe va che asari dare:**
Consumer-e external, hamun tarz-e baghiye-ye route-haye action. UI-e dakheli az `changeUserRoleAction` (Server Action) estefade mikone, ke az `role-change-dialog.tsx` (bad az `window.confirm`) seda zade mishe. Agar in route mostaghim (bedune Server Action) taghir kone, hich UI-e dakheli-e app mostaqim asar nemibinad, chon masir-e UI joda ast.

**Vabastegi ha:**
`requireUsersActor`/`usersErrorResponse` az `lib/api/users.ts` baraye gate-e amn va error-mapping. `changeUserRole` az service baraye khode amaliyat va hameye check-haye ekhtiyari-esh.

**Noktee mohem:**
Agar consumer-e external role-i befereste ke `isExternalPortalRole` bashad, `changeUserRole` khodesh error `VALIDATION` mide ("Use promote") — in route hich guard-e ezafe-i baraye in halat nadare, kamelan be service vagozar shode.

---

## `app/api/admin/users/[id]/promote/route.ts`

**Kar chie:**
`POST`-e sade-i ke body-e `{ role }` ro migire va `promoteExternalUser` ro seda mizane, hamun tor ke baghiye-ye route-haye action anjam midan — avval `requireUsersActor` (se marhale: session-e Auth.js, freshness-e DB az `loadActiveSessionUser`, va `hasUserAdminAccess`), va faghat agar hameye in-ha OK bashan, `id` az `ctx.params` va body az `request.json()` khonde mishe. In route hich mantiq-e ekhtiyari-e khodesh nadare — masir-e external-portal-role be staff-role kamelan dar service anjam mishe; route faghat vorudi ra pass mide va error ra map mikone. Agar `requireUsersActor` fail beshe (masalan session nabashe ya user deactivate shode bashe), 401/403 bedune seda-zadan-e `promoteExternalUser` bar migarde — yani hich query-ye ezafe be jadval-e `User` baraye check-e role-e mojud zade nemishe ta vaghti gate-e amn OK nashode.

**Tabe va export haye asli:**
`POST(request, ctx)` — success → `{ user }` (200, role-e jadid-e staff). Failure: input invalid ya actor bekhad SUPER_ADMIN besazad bedune SUPER_ADMIN budan → 400/403; user nabud → 404; user az avval external-portal nabud ya inactive bud → 409.

**Kojaha estefade mishe va che asari dare:**
Consumer-e external, mesle baghiye-ye route-haye action. UI-e dakheli az `promoteExternalUserAction` (`promote-dialog.tsx`, seda zade az `user-header.tsx` baraye role-haye `EXTERNAL_USER`/`COLLABORATING_ENGINEER`) estefade mikone, na fetch-e mostaghim be in route.

**Vabastegi ha:**
`requireUsersActor`/`usersErrorResponse` az `lib/api/users.ts` baraye gate-e amn va error-mapping. `promoteExternalUser` az service baraye khode amaliyat.

**Noktee mohem:**
In endpoint mostaghiman be Recruitment-flow vasl nist (hich import-e mostaghim be Recruitment inja nist) — agar Recruitment bekhad az in API estefade kone (masalan webhook ya cron), bayad az hamin masir-e authenticated (session-e admin-e vaghei) obur kone, chon hich "service-to-service" bypass-i inja tarif nashode.
