# User Admin — schema va services (ghesmat 1)

In file schema-e `User` (faghat field-haye marbut be admin lifecycle) va tamam-e `lib/services/user-admin/*` ra poshesh mide. Label-ha kamelan Finglish-an.

## `prisma/schema.prisma` — model `User`

**Kar chie:**
`User` model-e markazi-e kol-e system hast; hameye module-ha (Ticket, Payroll, RBAC, CRM, …) be in ID relation darand. Baraye User Admin, subset-e moshakhasi az field-ha mohem ast: `role` yek enum-e legacy-e sabet ast ke default-esh `EXTERNAL_USER` hast — yani har user-e jadid ta vaghti explicit staff nashode, "kaarbar-e biruni" hesab mishe. `appRoleId`/`appRole` layer-e jadid-e RBAC (ADR-037) hast ke be tadrij jaygozin-e `role` mishe; comment-e schema sarih mige in field dar M1 az rooye `role` backfill shode, yani do system-e authorization mowazi (`role` legacy + `appRoleId` configurable) hamzaman vojood darand. `accountKind` faghat baraye user-haye biruni (ENGINEER / OWNER_BUILDER) por mishe. `isActive` field-e asli-e "gate" hast: agar false bashe, `loadActiveSessionUser` (Auth) null barmigardune va session mimire — pas deactivate dar User Admin mostaghiman rooye login-e user asar migozare bedune inke session table-i dashte bashim. `avatarStorageKey` (ADR-039) faghat key-e private storage ast, hich vaght mostaghim expose nemishe. Panj field-e password (`passwordLoginEnabled`, `passwordHash`, `passwordUpdatedAt`, `passwordFailedCount`, `passwordLockedUntil`) baraye entitlement va lockout-e ravesh-e vorood-e do'om (password) hastan; comment-e schema mige `passwordLoginEnabled` faghat baraye SUPER_ADMIN dar nazar gerefte shode (ADR-040), agarche field-e Boolean ast va enforcement-esh dar service anjam mishe na dar schema.

**Tabe va export haye asli:**
In yek model-e Prisma ast, na function — export-e vaghei client-e generate-shode Prisma ast (`prisma.user.*`). Migration additive-only ast: har field-e jadid bayad nullable ya ba default bashe ta data-haye ghabli invalid nashan.

**Kojaha estefade mishe va che asari dare:**
`lib/services/user-admin/repository.ts` do `select` object (`userListSelect`, `userDetailSelect`) mostaghim az rooye in field-ha misaze — agar field-i inja rename ya hazf beshe, in select-ha compile-error midan. `lib/auth/active-user.ts` az `isActive`, `role`, `appRoleId`, `avatarStorageKey`, `passwordLoginEnabled` baraye `ActiveSessionUser` estefade mikone — taghir dar in field-ha rooye tamam-e session-ha asar migozare. `lib/auth/password.ts` va `lib/services/user-admin/password.ts` mostaghiman `passwordHash`/`passwordFailedCount`/`passwordLockedUntil` ra bekar mibarand. Agar `role` enum-e Prisma taghir kone (masalan role-e jadid ezafe beshe), bayad hamzaman `lib/constants/roles.ts` (`STAFF_ROLES`, `PLATFORM_ROLES`, `EXTERNAL_PORTAL_ROLES`) ham update beshe, vagarna user-e ba role-e jadid dar hich category-i (staff/platform/external) nemioftad va logic-haye `isStaffRole`/`isExternalPortalRole` ghalat javab midan.

**Vabastegi ha:**
Hich; in khode schema ast. Hameye service-haye User Admin be in model vabastan.

**Noktee mohem:**
`role` (legacy enum) va `appRoleId` (RBAC configurable) hamzaman zende hastan — User Admin service-ha faghat `role` ra taghir midan (`change-role.ts`, `promote-external.ts`); taghir-e `appRoleId` mas'uliyat-e RBAC module ast (`lib/services/rbac/assign-user.ts`), na User Admin. In tafkik ghasdi ast: User Admin "che noe kaarmandi hasti" ra tayin mikone, RBAC "daghighan chi mitoni bebini/bekoni" ra.

---

## `lib/services/user-admin/errors.ts`

**Kar chie:**
Yek class-e error-e sabet-shode baraye tamam-e domain-e User Admin ast ke jaygozin-e throw-e `Error`-e khaam mishe dar sarasar-e in package. Har jaye digar dar in module (queries, create-user, update-user, activate/deactivate, change-role, promote-external, password) ke bekhad error-e business-logic bendazad (na error-e system-e ghyr-montazere-ye Prisma/DB), be jaye `new Error(...)` az hamin class estefade mikone ta caller-ha (Server Action dar `lib/actions/users.ts` ya API route dar `lib/api/users.ts`) betunan ba yek `instanceof` check-e vahed hameye error-haye in domain ra tashkhis bedan va be HTTP status ya payam-e Farsi map konan. Bedune in pattern-e moshtarak, har caller majbur bud message-e string-e English ra substring-match kone (mesle chizi ke `conflictFa` dar `lib/actions/users.ts` baraye ye zir-majmue-e khas-e CONFLICT anjam mide) ke shekananda va vabaste-be-matn ast. Tarahi-e class amdan minimal ast: hich sub-class ya hierarchy-e error nadare, faghat yek `code`-e union-e mahdud-e panj-tayi ra force mikone ta consumer-ha majbur nabashan hameye string-haye momken-e message ra pishbini konan.

**Tabe va export haye asli:**
`UserAdminServiceError` — extends `Error`; constructor `message` (baraye log/debug-e developer, hich vaght mostaghim be end-user neshan dade nemishe) va `code` migire ke faghat yeki az panj meghdar-e sabet ast: `FORBIDDEN`, `NOT_FOUND`, `VALIDATION`, `CONFLICT`, `UNAUTHORIZED`. `name` hamishe `"UserAdminServiceError"` ast (na `"Error"`-e default-e JavaScript) ta `instanceof` check dar caller-ha reliable bashe, hatta agar error dar layer-haye mokhtalef pass beshe.

**Kojaha estefade mishe va che asari dare:**
Tamam-e file-haye `lib/services/user-admin/*` (queries, create-user, update-user, activate-user, deactivate-user, change-role, promote-external, password) in class ra throw mikonan. `lib/actions/users.ts` (`mapError`) va `lib/api/users.ts` (`usersErrorResponse`) `instanceof UserAdminServiceError` check mikonan ta code ra be payam-e Farsi ya HTTP status map konan. Agar code-e jadid-i be union ezafe she bedune inke in do consumer update beshan, fallback be `FA.INTERNAL` / status 400 mioftad — yani UX-e error ghalat mishe, na crash.

**Vabastegi ha:**
Hich vabastegi-e khareji nadare — faghat `Error`-e native-e JavaScript ra extend mikone. In ghasdi ast: class-e error bayad dar paayin-tarin layer-e mumkene bemune ta hameye service-ha (ke khodeshun vabastegi-haye mokhtalef daran, mesle Prisma ya zod) betunan bedune risk-e import-e circular in ra estefade konan. Agar rooze-i niaz be error-code-e jadid bashe, faghat union-e `code` bayad ezafe beshe — hich taghir-e sakhtari-e digar lazem nist.

---

## `lib/services/user-admin/permissions.ts`

**Kar chie:**
Gate-e dastresi baraye kol-e User Admin domain ast. Do ravesh-e movazi vojood dare: `canAccessUserAdmin` (sync, legacy, faghat check mikone role barabar `SUPER_ADMIN` hast ya na) va `hasUserAdminAccess`/`assertUserAdminAccess` (async, RBAC-based, ba permission-haye `users.read`/`users.manage`). In do-gaanegi natije-ye migration-e tadriji az role-base be RBAC-configurable ast — comment-e `@deprecated` roo-ye tabe-e sync sarih in ra mige.

**Tabe va export haye asli:**
`canAccessUserAdmin(role)` — `@deprecated`; success → Boolean sync bedune DB call. Faghat baraye ja-haee ke hanooz Actor-e kamel dar dastres nist ya nemikhan async beshan.
`hasUserAdminAccess(actor)` — async; `hasAnyPermission(actor, ["users.read", "users.manage"])` ra call mikone; agar actor hich kodum az in do permission ra nadashte bashe `false`. UI (page-ha) az in baraye "redirect ya nemayesh" estefade mikone — faghat khandan ejaze mide, na taghir.
`assertUserAdminAccess(actor)` — agar `hasPermission(actor, "users.manage")` false bashe, `UserAdminServiceError("Forbidden", "FORBIDDEN")` throw mikone; dar gheyr in soorat sakhat barmigarde (return nadare). Tamam-e mutation-ha (`create-user`, `update-user`, `activate-user`, `deactivate-user`, `change-role`, `promote-external`) va hamchenin query-ha (`listUsers`, `getUser`) avval in ra seda mizanan — pas `users.read` faghat baraye khandan kafi nist ta mutation anjam beshe, hatman `users.manage` lazem ast; behtare begim faal dar in codebase practically hameye action-haye User Admin niaz be `users.manage` darand, na `users.read` tanha.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/users/page.tsx` va `[id]/page.tsx` `hasUserAdminAccess` ra baraye gate-e UI seda mizanan — agar false, `redirect("/dashboard")`. `lib/api/users.ts` (`requireUsersActor`) hamin ra baraye API route-ha seda mizane. Tamam-e 10 file-e service-e digar-e in package `assertUserAdminAccess` ra dar khat-e avval seda mizanan. `lib/services/search/permissions.ts` (`canSearchUsers`) mostaghiman `canAccessUserAdmin` (legacy) ra call mikone baraye tasmim "aya in role mitune dar Global Search donbal-e user begarde" — agar in tabe-e legacy hazf beshe bedune update-e search, build fail mishe. Agar `assertUserAdminAccess` digar throw nakone, har mutation-e User Admin bedune check-e ghabli anjam mishe — security hole-e jeddi.

**Vabastegi ha:**
`hasAnyPermission`/`hasPermission` az `@/lib/auth/permissions/resolve` (RBAC engine-e markazi) baraye tasmim-e vaghei. `UserAdminServiceError` baraye throw-e yeksan.

**Noktee mohem:**
`hasUserAdminAccess` va `assertUserAdminAccess` do permission-e mokhtalef check mikonan (`read`/`manage` vs faghat `manage`) — yani theory-an mishe "read-only user admin" dasht, ama felan hich UI/API-i in halat ro exercise nemikone; hame-ye mutation service-ha hamun `users.manage` ra mikhan.

---

## `lib/services/user-admin/repository.ts`

**Kar chie:**
Layer-e khandan-e khalis (no side effect, no permission check) rooye Prisma ast. Do `select` object sabet tarif mikone: `userListSelect` (baraye jadval — field-haye sabok) va `userDetailSelect` (spread-e `userListSelect` be ezafe-ye `passwordLoginEnabled`, `passwordUpdatedAt`, va relation-haye `employeeProfile`, `departmentOps`, `projectAssigns` ba `_count`). Type `Db = PrismaClient | Prisma.TransactionClient` baes mishe function-ha ham dakhel-e transaction (`tx`) va ham bedune transaction (`prisma` mostaghim) kar konan — in flexibility baraye service-hayi ke gahi niaz be khandan-e taze dakhel-e transaction darand (masalan `deactivate-user.ts`, `change-role.ts` baraye jelogiri az race condition) zaruri ast.

**Tabe va export haye asli:**
`userListSelect`/`userDetailSelect` — shape-e sabet baraye jadval va safhe-ye joz'iat; agar field-i az inja hazf beshe, UI-i ke behesh vabaste ast (masalan `UserHeader` be `_count.departmentOps`) `undefined` migire va crash mikone.
`findUserById(db, id)` — success → object ba `userDetailSelect` shape ya `null` agar peida nashe (throw nemikone; caller-ha bayad `null` ra khodeshun handle konan).
`findUserByMobile(db, mobile)` — mosha be bala ba `userListSelect` (sabok-tar) — chon faghat baraye uniqueness-check dar create ast, niaz be relation-haye sangin nist.
`countActiveSuperAdmins(db)` — count-e SUPER_ADMIN-haye active; baraye jelogiri az "akharin SUPER_ADMIN" scenario dar deactivate/change-role.
`isUniqueViolation(error)` — check mikone error Prisma code `P2002` (unique constraint) dare ya na; type-safe bedune `any` cast mostaghim, ba `"code" in error` narrow mishe.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 8 service-e digar-e in package (`queries`, `create-user`, `update-user`, `activate-user`, `deactivate-user`, `change-role`, `promote-external`, `password`) `findUserById` va `userDetailSelect` ra import mikonan. `lib/services/rbac/assign-user.ts` mostaghiman `userDetailSelect` ra import mikone ta bad az taghir-e `appRoleId` return-e yeksan-i ba User Admin dashte bashe — agar shape-e `userDetailSelect` avaz beshe, RBAC assign-user response ham bi-khabar taghir mikone. Agar `isUniqueViolation` P2002 ra dorost tashkhis nadahad, `createStaffUser` dar mobile-e tekrari 500 mide be jaye "CONFLICT"-e tamiz.

**Vabastegi ha:**
`Prisma`/`PrismaClient` type-ha az `@prisma/client` — faghat baraye type-safety-e select va Db union, hich runtime logic-e ejraee nadare.

**Noktee mohem:**
`userDetailSelect` amdan password field-haye hassas (`passwordHash`, `passwordFailedCount`, `passwordLockedUntil`) ra select nemikone — faghat `passwordLoginEnabled`/`passwordUpdatedAt`. `getUser` (dar queries.ts) jodagane ye query-e digar mizane baraye `hasPassword` (Boolean az `passwordHash`) bedune inke khode hash ra select kone.

---

## `lib/services/user-admin/queries.ts`

**Kar chie:**
Do read-path-e asli-e User Admin ra faraham mikone: list ba filter/pagination, va detail-e yek user. `listUsers` avval `assertUserAdminAccess` mikone, ba'd `userListQuerySchema` ra safeParse mikone — agar invalid, `VALIDATION` error. Ba'd yek `hidePlatform` flag misaze: agar actor SUPER_ADMIN nabashad, platform role-ha (`SUPER_ADMIN`) bayad makhfi bemanand. Agar caller sarih donbal-e `role: SUPER_ADMIN` gashte vali khodesh SUPER_ADMIN nabashad, natije-ye khali (`{ items: [], total: 0, ... }`) barmigardune — na error, chon in "filter-e bi-natije" ast na "dastresi nadari". `where` clause-e Prisma dynamic sakhte mishe: role filter (ba hidePlatform override), isActive filter, va OR-e search rooye name/mobile/email. `prisma.$transaction` do query (`findMany` + `count`) ra atomiC mizane ta total va list az yek snapshot bashan. `getUser` avval `assertUserAdminAccess`, ba'd `findUserById`; agar peida nashod `NOT_FOUND`. Agar actor SUPER_ADMIN nist va user-e peida-shode role-esh SUPER_ADMIN ast, hamun `NOT_FOUND` barmigarde (na `FORBIDDEN`) — in ghasdi ast ta wojud-e SUPER_ADMIN-e digar be actor-haye ghyr-SUPER_ADMIN leak nashe. Dar akhar yek query-e jodagane baraye `passwordHash` mizane ta `hasPassword` Boolean besazad bedune inke hash ra dar select-e asli bezare.

**Tabe va export haye asli:**
`listUsers(actor, raw)` — success → `{ items, total, page, pageSize }`. Failure: query-e invalid → `VALIDATION`; dastresi nadashtan → `FORBIDDEN` (az `assertUserAdminAccess`).
`getUser(actor, id)` — success → user-e detail-shape be ezafe-ye `hasPassword`. Failure: user nabudan ya SUPER_ADMIN-e makhfi → `NOT_FOUND`; dastresi nadashtan → `FORBIDDEN`.
`userDetailSelect`/`userListSelect` — re-export az `repository.ts` baraye rahati-e import dar UI-ha (masalan type-e `UserRow` dar `user-table.tsx` mostaghim be in shape-ha vabaste ast agarche mostaghim import nemikone).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/users/page.tsx` mostaghiman `listUsers` ra seda mizane baraye render-e jadval-e Server Component (RSC — no API round-trip). `app/api/admin/users/route.ts` (`GET`) hamin ra baraye API estefade mikone (mobile app / external tool sanario). `app/(app)/admin/users/[id]/page.tsx` va `app/api/admin/users/[id]/route.ts` (`GET`) `getUser` ra seda mizanan. Agar `hidePlatform` logic hazf beshe, ye ADMIN-e ma'muli mitune list-e SUPER_ADMIN-ha ra bebine — leak-e ettela'at-e hassas. Agar `getUser` digar SUPER_ADMIN-e makhfi ra `NOT_FOUND` nadahad balke `FORBIDDEN` bedahad, actor-e ghyr-SUPER_ADMIN mifahmad ke "user-i vojood dare vali dastresi nadari" — hamun information leak.

**Vabastegi ha:**
`userListQuerySchema` az `lib/validations/users.ts` baraye validation-e query params. `Actor` type az `lib/services/crm/visibility` — shared authorization identity dar sarasar-e app (na faghat CRM). `assertUserAdminAccess`/`findUserById`/select-ha az hamun package.

**Noktee mohem:**
`prisma.$transaction([...])` (array form, na callback form) faghat do read anjam mide — Serializable isolation lazem nist chon hich write-i nist; in ba mutation-ha (deactivate/change-role) ke az `Prisma.TransactionIsolationLevel.Serializable` estefade mikonan farghe amdi dare.

---

## `lib/services/user-admin/create-user.ts`

**Kar chie:**
Sakhtan-e yek user-e dakheli (staff) jadid ba mobile+role. Avval `assertUserAdminAccess`, ba'd `userCreateSchema.safeParse`. Agar `role` darkhasti `SUPER_ADMIN` bashad va actor khodesh SUPER_ADMIN nabashad, `FORBIDDEN` — yani faghat SUPER_ADMIN mitune SUPER_ADMIN-e jadid besazad. Ba'd `findUserByMobile` check mikone mobile tekrari nabashe (pre-check qabl az transaction, baraye error-e sari'-tar dar hall-e aksar case-ha). Dakhel-e `$transaction`: `tx.user.create` ba `isActive: true` (user-e jadid hamishe active shoru mishe), va bala-dast `appendGapAuditEvent` yek row-e audit ba `eventType: "USER_CREATED"` sabt mikone. Agar dar transaction ham (race condition — do request-e hamzaman ba yek mobile) unique violation bokhorad, `catch` block `isUniqueViolation` ra check mikone va `CONFLICT` tamiz barmigardune be jaye 500-e khaam-e Prisma.

**Tabe va export haye asli:**
`createStaffUser(actor, raw)` — success → user-e kamel (`userDetailSelect` shape). Failure: input-e invalid → `VALIDATION`; actor bekhad SUPER_ADMIN besazad bedune inke khodesh SUPER_ADMIN bashe → `FORBIDDEN`; mobile tekrari (pre-check ya race dar transaction) → `CONFLICT`; har error-e digar-e Prisma → rethrow (500 dar bala-dast).

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/users/route.ts` (`POST`) va `lib/actions/users.ts` (`createUserAction`) — action bad az success `redirect(/admin/users/${id})` mikone, pas agar `createStaffUser` shape-e return-esh (`id`) ra avaz kone, redirect-e post-create mishkane. `components/users/user-form.tsx` (halat `create`) formi ast ke in action ro seda mizane. Agar audit event dige neveshte nashe, tarikhche-ye "ki che useri ro sakht" gom mishe — GAP audit trail baraye compliance mohem ast.

**Vabastegi ha:**
`appendGapAuditEvent` baraye sabt-e ghair-qabel-hazf-e ravidad (audit trail). `userCreateSchema` az validations baraye shekl-dahi-e vorodi (mobile normalize, role enum, …). `findUserByMobile`/`isUniqueViolation`/`userDetailSelect` az repository baraye khandan/error-detection.

**Noktee mohem:**
Password baraye user-e jadid inja set nemishe — `passwordHash` khali mimune ta vaghti admin jodagane az `adminSetUserPassword` (dar `password.ts`) estefade kone. Login-e avvaliye hamishe az tarigh-e OTP (mobile) anjam mishe, na password.

---

## `lib/services/user-admin/update-user.ts`

**Kar chie:**
Virayesh-e field-haye ghyr-hassas-e profile (`name`, `email`, `accountKind`) baraye yek user-e mojud. Avval `assertUserAdminAccess`, ba'd `userUpdateSchema.safeParse`. `findUserById` check mikone user vojood dare (aya SUPER_ADMIN-hidden check inja nist — bar khalaf `getUser`, in file check nemikone actor aya ejaze-ye didan-e in user ra dare ya na; faghat existence). Dakhel-e transaction faghat field-hayi ke `!== undefined` hastan spread mishan (partial update-e vaghei — agar field nayamade dast nakhorde mimune, agar `null` ferestade beshe pak mishe). Audit event `USER_UPDATED` ba `metadata.fields` (list-e nam-e field-haye taghir-karde, na meghdar-e vaghei-shun — baraye jelogiri az log-e ettela'at-e ehtemalan hassas mesle email) sabt mishe.

**Tabe va export haye asli:**
`updateUserProfile(actor, id, raw)` — success → user-e update-shode (`userDetailSelect`). Failure: input-e invalid ya hich field-i nayamade (`EMPTY_UPDATE` az refine) → `VALIDATION`; user peida nashod → `NOT_FOUND`; dastresi nadashtan → `FORBIDDEN`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/users/[id]/route.ts` (`PATCH`) va `lib/actions/users.ts` (`updateUserAction`) — action pas az success `revalidatePath` mizane ta UI taze beshe. `components/users/user-form.tsx` (halat `edit`, dar safhe-ye `[id]/page.tsx`) in action ro seda mizane. Agar in file check-e SUPER_ADMIN-hidden ra ezafe nakone vali `getUser` ezafe kone, incongruity peish miayad: actor-e ghyr-SUPER_ADMIN mitune SUPER_ADMIN-e vojood dashte ra "update" kone bedune inke betune "bebine" — felan hamin halat barghrar ast, chon `role` inja qabl-e taghir nist, ama agar rooze-i `role` be in schema ezafe beshe bayad in gap barrasi she.

**Vabastegi ha:**
`userUpdateSchema` baraye partial validation. `findUserById`/`userDetailSelect` az repository. `appendGapAuditEvent` baraye audit.

**Noktee mohem:**
`role` va `mobile` inja qabl-e taghir nistan — mobile hich vaght baad az create avaz nemishe (identity-e login), va role faghat az tariq-e `change-role.ts`/`promote-external.ts` (ba check-haye ekhtiyari-e sakht-gir-tar) taghir mikone.

---

## `lib/services/user-admin/activate-user.ts`

**Kar chie:**
Bar-gardundan-e dastresi-e yek user-e ghyr-fa'al. Avval `assertUserAdminAccess`, ba'd `findUserById` — agar peida nashod `NOT_FOUND`, agar hamin al'aan `isActive: true` bashad `CONFLICT` ("already active") baraye jelogiri az no-op-e bi-ma'ni va audit-e ezafi. Dar `$transaction` sade (na Serializable — chon activate race condition-e "akharin admin" nadare), `isActive: true` set mishe va audit `USER_ACTIVATED` sabt mishe.

**Tabe va export haye asli:**
`activateUser(actor, id)` — success → user-e update-shode. Failure: user nabud → `NOT_FOUND`; qablan active bud → `CONFLICT`; dastresi nadashtan → `FORBIDDEN`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/users/[id]/activate/route.ts` (`POST`) va `lib/actions/users.ts` (`activateUserAction`). `components/users/user-header.tsx` (`onActivate`) dar UI safhe-ye joz'iat-e user in action ro seda mizane bedune confirm dialog (bar khalaf deactivate) — chon activate amal-e "kam-khatar"-tari hesab shode. Bad az activate, `loadActiveSessionUser` (Auth) dobare in user ra "zende" tashkhis mide — agar user hamzaman session-e ghadimi (qabl az deactivate) dashte bashad, jwt callback dar Node dobare DB ra mikhone va session-esh khod-be-khod fa'al mishe bedune niaz be login-e mojaddad (agar cookie hanooz expire nashode bashad).

**Vabastegi ha:**
`findUserById`/`userDetailSelect` az repository. `appendGapAuditEvent` baraye audit.

**Noktee mohem:**
Hich check-e "khodet ro activate nakon" nadare chon in scenario mantiqan payesh nemishe — agar user active bashad nemitune khodesh ro deactivate kone (`deactivate-user.ts` jelo-gir dare), pas hargez be halat-e "khodam ro activate mikonam" nemirese.

---

## `lib/services/user-admin/deactivate-user.ts`

**Kar chie:**
Ghyr-fa'al kardan-e yek user — hassas-tarin mutation-e in domain az nazar-e concurrency. Avval `assertUserAdminAccess`, ba'd check-e sari' `actor.id === id` → `CONFLICT` ("Cannot deactivate your own account", bedune hatta niaz be DB round-trip). Ba'd yek loop-e retry (ta 3 talash) dor-e yek `$transaction` ba `isolationLevel: Serializable` mizane: dakhel-e transaction, `findUserById(tx, id)` (na `prisma` — mostaghiman az `tx` mikhone ta consistent-e ba write bashe), agar nabud `NOT_FOUND`, agar qablan inactive bud `CONFLICT`. Agar `existing.role === "SUPER_ADMIN"`, `countActiveSuperAdmins(tx)` ra mikhone — agar `<= 1` bashad (yani hamin user tanha SUPER_ADMIN-e active ast), `CONFLICT` ("last active SUPER_ADMIN") baraye jelogiri az lockout-e kol-e system. Agar hameye in-ha OK bud, `isActive: false` set mishe va audit `USER_DEACTIVATED` sabt mishe. Agar Prisma `P2034` (transaction/serialization conflict — do request-e hamzaman) bar gardunad, loop dobare talash mikone (ta 2 bar-e digar); agar baz ham fail she, error-e `CONFLICT` "deactivation conflict" throw mishe.

**Tabe va export haye asli:**
`deactivateUser(actor, id)` — success → user-e update-shode. Failure: khod-deactivate → `CONFLICT`; user nabud → `NOT_FOUND`; qablan inactive → `CONFLICT`; akharin SUPER_ADMIN → `CONFLICT`; race condition-e sakht (baad az 3 talash) → `CONFLICT`; dastresi nadashtan → `FORBIDDEN`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/users/[id]/deactivate/route.ts` va `lib/actions/users.ts` (`deactivateUserAction`). `components/users/user-header.tsx` (`onDeactivate`) — UI khodesh ham `isSelf` ra check mikone va dokme ro disable mikone, vali service ham dobare check mikone (defense-in-depth; agar UI bug dashte bashad ya API mostaghim seda beshe). Agar `Serializable` isolation ya retry-loop hazf beshavad, do request-e hamzaman-e "deactivate akharin SUPER_ADMIN" mitunan hardo movafagh she (race) va system bedune hich admin-e active bemune — lockout-e kamel.

**Vabastegi ha:**
`countActiveSuperAdmins`/`findUserById`/`userDetailSelect` az repository. `Prisma.TransactionIsolationLevel` az `@prisma/client` baraye Serializable. `appendGapAuditEvent` baraye audit-e sensitivity-bala.

**Noktee mohem:**
`isTransactionConflict` faghat `P2034` ra check mikone (Prisma-specific serialization failure code), na `P2002` (unique) — in do error-code-e mokhtalef-e Prisma hastan va nabayad ba ham eshtebah beshan. Chera Serializable: bedune-esh, do request-e hamzaman mitunan hardo `countActiveSuperAdmins` ra "2" bebinand (qabl az inke ye kodum commit kone), va hardo ejaze bedan — dar hali ke vaghean faghat 1 admin bayad bemune agar hardo movafagh besh.

---

## `lib/services/user-admin/change-role.ts`

**Kar chie:**
Taghir-e `role` (legacy enum) baraye user-e staff-e mojud. Ba'd az `assertUserAdminAccess` va `userChangeRoleSchema.safeParse`, agar `nextRole` jozo `PLATFORM_ROLES` bashad (`SUPER_ADMIN`) va actor khodesh SUPER_ADMIN nabashad, `FORBIDDEN`. Dar transaction-e Serializable-e retry-dar (hamun pattern-e `deactivate-user.ts`): `findUserById(tx, id)`; agar nabud `NOT_FOUND`; agar actor ghyr-SUPER_ADMIN va user-e mojud platform-role ast, `NOT_FOUND` (na FORBIDDEN — hamun ravesh-e makhfi-sazi-e `getUser`); agar inactive `CONFLICT` ("Cannot change role of an inactive user"); agar user-e mojud external-portal-role ast (`EXTERNAL_USER`/`COLLABORATING_ENGINEER`), `VALIDATION` mige "az promote estefade kon" — chon masir-e user-e biruni be dakheli farq dare va bayad az `promote-external.ts` bere; agar `nextRole` barabar role-e ghabli bashad `CONFLICT` ("Role unchanged"). Do check-e ekhtiyari-e SUPER_ADMIN: (1) agar actor khodesh hamin user bashe va mikhad az SUPER_ADMIN pain biad → `CONFLICT` ("Cannot demote your own"); (2) agar user-e mojud SUPER_ADMIN ast va nextRole SUPER_ADMIN nist, `countActiveSuperAdmins` check mishe — agar `<= 1`, `CONFLICT` ("last active SUPER_ADMIN"). Dar akhar update + audit `USER_ROLE_CHANGED` ba `fromRole`/`toRole` dar metadata.

**Tabe va export haye asli:**
`changeUserRole(actor, id, raw)` — success → user-e update-shode. Failure-ha: hamun list-e bala, hameshun `UserAdminServiceError` ba code-haye moteqabel (`FORBIDDEN`/`NOT_FOUND`/`VALIDATION`/`CONFLICT`); race-e sakht baad az 3 talash → `CONFLICT` ("role update conflict").

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/users/[id]/change-role/route.ts` va `lib/actions/users.ts` (`changeUserRoleAction`). `components/users/role-change-dialog.tsx` in action ro seda mizane bad az `window.confirm`. Agar check-e "external-portal → use promote" hazf beshe, mishe mostaghim ba in endpoint ye `EXTERNAL_USER` ra be staff role tabdil kard bedune audit-e `USER_PROMOTED`-e mojud dar `promote-external.ts` — yani tarikhche-ye "ki promote shod" gom mishe agarche natije-ye nahayi yeksan be nazar biad.

**Vabastegi ha:**
`isExternalPortalRole`/`isPlatformRole` az `lib/constants/roles.ts` baraye tashkhis-e category-e role. Baghiye mesle `deactivate-user.ts`.

**Noktee mohem:**
In file va `promote-external.ts` be nazar shabih miayan (hardo role ra taghir midan) vali domain-e mokhtalef daran: `change-role` faghat beyn-e staff-role-ha jabejaee mikone; `promote-external` masir-e yektarafeh-e external→staff ast. Nabayad in do dakhel-e ham gharar begiran chon check-haye ekhtiyari-shun (masalan "already staff" vs "already external") mota'ares mishe.

---

## `lib/services/user-admin/promote-external.ts`

**Kar chie:**
Yek user-e portal-e biruni (`EXTERNAL_USER` ya `COLLABORATING_ENGINEER`) ra be yek role-e staff-e dakheli tabdil mikone — masir-e yektarafeh-e "recruitment complete → hire". Ba'd az `assertUserAdminAccess` va `userPromoteSchema.safeParse`, hamun check-e platform-role (agar nextRole SUPER_ADMIN bashad va actor nabashad → `FORBIDDEN`) bala-ye transaction anjam mishe (na dakhel — bar khalaf `change-role`, in file transaction-e Serializable/retry nadare chon "akharin SUPER_ADMIN" scenario-i inja vojood nadare: ma az external be staff mirim, hich vaght az SUPER_ADMIN dor nemishim). `findUserById` (mostaghim az `prisma`, na `tx`) check mikone user vojood dare; agar role-e mojud external-portal nabashad `CONFLICT` ("Only external portal users can be promoted"); agar inactive `CONFLICT`. Dar akhar transaction-e sade: update-e `role` + audit `USER_PROMOTED` ba `fromRole`/`toRole`.

**Tabe va export haye asli:**
`promoteExternalUser(actor, id, raw)` — success → user-e update-shode ba role-e jadid-e staff. Failure: input invalid → `VALIDATION`; actor bekhad SUPER_ADMIN besazad bedune SUPER_ADMIN budan → `FORBIDDEN`; user nabud → `NOT_FOUND`; user az avval staff/external nabud (masalan hamin al'aan staff ast) → `CONFLICT`; inactive → `CONFLICT`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/users/[id]/promote/route.ts` va `lib/actions/users.ts` (`promoteExternalUserAction`). `components/users/promote-dialog.tsx` (az `user-header.tsx` bara-ye role-haye `EXTERNAL_USER`/`COLLABORATING_ENGINEER` neshan dade mishe) in action ro seda mizane. In masir be Recruitment module vasl mishe: vaghti candidate-e recruitment approve mishe, guess-e mantiqi in ast ke in tabe (ya moshabeh) seda zade beshe ta user az portal-e biruni be staff tabdil beshe — agar in file taghir kone bedune barrasi-e Recruitment flow, ehtemal-e nashkastan-e hire-flow hast.

**Vabastegi ha:**
`isExternalPortalRole`/`isPlatformRole` az constants/roles. `userPromoteSchema` az validations. `findUserById`/`userDetailSelect` az repository. `appendGapAuditEvent` baraye audit.

**Noktee mohem:**
Bar-gasht (staff → external) hich masir-i nadare — na in file na `change-role.ts` ejaze midan role ro be `EXTERNAL_USER`/`COLLABORATING_ENGINEER` bar-gardanand (`staffRoleSchema` dar `change-role` faghat staff-role-ha ra qabul mikone). Agar niaz be "demote be external" bashad, bayad service-e jadid neveshte beshe — felan chunin path-i dar codebase vojood nadarad.

---

## `lib/services/user-admin/password.ts`

**Kar chie:**
Se amaliyat-e password-related ra dar bar migire — do-ta admin-driven (faghat SUPER_ADMIN) va yeki self-service. `assertSuperAdmin` (helper-e mahalli, joda az `assertUserAdminAccess`) faghat `actor.role === "SUPER_ADMIN"` ra check mikone — sakht-gir-tar az `users.manage` permission chon password-management hassas-tarin amaliyat-e in domain ast. `setUserPasswordLoginEnabled` flag-e `passwordLoginEnabled` ra roshan/khamush mikone; agar bekhahand roshan konand vali user hich `passwordHash`-i nadashte bashad, `VALIDATION` mide ("Set a password before enabling") — jelogiri az halat-e "login-e password fa'al vali hich password-i nist". `adminSetUserPassword` yek password-e jadid baraye user-e digar set mikone: `hashPassword` (Auth) seda mishe, va agar user-e hadaf SUPER_ADMIN bashad, `passwordLoginEnabled` khod-be-khod `true` mishe (`enableByDefault`) — behtar begim baraye SUPER_ADMIN-ha in flag defaultan enable mishe vaghti password set mishe, dar hali ke baraye baghie-ye staff bayad jodagane az `setUserPasswordLoginEnabled` estefade she. Do field-e lockout (`passwordFailedCount: 0`, `passwordLockedUntil: null`) hamzaman reset mishan — set-e mojaddad-e password bayad lockout-e ghabli ra pak kone. `changeOwnPassword` (self-service, actor az no'e `ActiveSessionUser` na `Actor` — chon niaz be RBAC/role nadare, faghat "khodam") avval check mikone `passwordLoginEnabled && passwordHash` mojood bashe, vagarna `ProfileServiceError("Password login not enabled", "FORBIDDEN")` (tavajjoh: error-e in tabe az domain-e Profile ast, na UserAdmin — chon in amaliyat self-service ast). Ba'd `verifyPassword` password-e feli ra check mikone; agar ghalat, `VALIDATION` ("Current password incorrect"). Dar akhar hash-e jadid set mishe, lockout reset mishe, va return-e nahayi az tariq-e `toProfilePublic` (Profile DTO, na User Admin DTO) mide.

**Tabe va export haye asli:**
`setUserPasswordLoginEnabled(actor, userId, raw)` — success → user + `hasPassword`. Failure: actor SUPER_ADMIN nist → `FORBIDDEN`; input invalid → `VALIDATION`; user nabud → `NOT_FOUND`; enable bedune password → `VALIDATION`.
`adminSetUserPassword(actor, userId, raw)` — success → user + `hasPassword: true`. Failure: actor SUPER_ADMIN nist → `FORBIDDEN`; input invalid (masalan password/confirm mismatch dar schema) → `VALIDATION`; user nabud → `NOT_FOUND`.
`changeOwnPassword(actor, raw)` — success → `ProfilePublic` DTO. Failure: input invalid → `ProfileServiceError VALIDATION`; password login enable nist ya hash nadare → `ProfileServiceError FORBIDDEN`; current password ghalat → `ProfileServiceError VALIDATION`.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/users.ts` (`setUserPasswordAction`, `setPasswordLoginEnabledAction`) do tabe-ye avval ra seda mizanan; `components/users/user-password-admin-panel.tsx` (dar `[id]/page.tsx`, faghat vaghti `actorUser.role === "SUPER_ADMIN"` render mishe) in action-ha ro seda mizane. `app/api/profile/password/route.ts` (`POST`) `changeOwnPassword` ra seda mizane — in yani gharche in tabe dar package-e `user-admin` zendegi mikone, mostaghiman az Profile domain seda zade mishe; taghir dar imza-ye in tabe hamzaman Profile va User Admin ra migire. Agar `enableByDefault` baraye SUPER_ADMIN hazf beshe, admin bayad manually dobare flag ro fa'al kone vagarna ba vojude password-e taze, hanoz nemitune ba password login kone.

**Vabastegi ha:**
`hashPassword`/`verifyPassword` az `lib/auth/password.ts` (Auth) baraye cryptography-e vaghei — in file mostaghim hash nemizane. `passwordChangeSchema`/`passwordLoginEnabledSchema`/`passwordSetSchema` az `lib/validations/profile.ts` (na `users.ts` — chon shape-e in vorodi-ha profile-mahvar hastand). `profilePublicSelect`/`toProfilePublic` az Profile DTO baraye return-e self-service. `ActiveSessionUser` type az Auth baraye actor-e self-service.

**Noktee mohem:**
In file amdan dar package-e User Admin ast na Profile, chon do-ta az se tabe (`setUserPasswordLoginEnabled`, `adminSetUserPassword`) amaliyat-e admin-driven-e User Admin hastand; `changeOwnPassword` faghat be khater-e hamjavari-e domain-e "password" inja gozashte shode, agarche error/DTO-e barrgashti-esh az Profile miyad — in yek namune-ye cross-domain coupling ast ke bayad hangam-e refactor motevajeh-esh bud.
