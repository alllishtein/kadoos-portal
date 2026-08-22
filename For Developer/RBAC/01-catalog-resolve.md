# RBAC — catalog, resolve, schema (ghesmat 1)

In file-ha zir-bana-ye kamel-e RBAC-e configurable hastan (ADR-037): schema-ye Prisma baraye AppRole/AppRolePermission, catalog-e sabet-e permission key-ha, naghshe-ye legacy Role → permission baraye seed va fallback, va tabe-ye async-e resolve ke actual ACL decision ro migire. Label-ha kamelan Finglish-an.

## `prisma/schema.prisma` (AppRole + AppRolePermission)

**Kar chie:**
Do model-e jadid inja ezafe shodan ta RBAC digar hardcode-e enum Role nabashe: `AppRole` va `AppRolePermission`. `AppRole` ye "role pack" ast ke admin misaze — code unique (masalan `custom.limited_inspector` ya system code-haye `system.*`), nameFa baraye namayesh, description ekhtiari, `isSystem` (true baraye role-haye seed-shode az legacy Role enum, dast nemikhorad az UI), `isActive` (soft-deactivate), va sotoon-e kelidi `compatibilityRole` ke ye enum Role ghadimi ast — in "bridge" hast ta har code-i ke hanooz mostaghim `actor.role === "X"` check mikonad, dorost kar konad hatta baraye custom role-ha. `User.appRoleId` (nullable, `onDelete: SetNull`) ye foreign key be AppRole ast; agar role delete she, appRoleId user null mishavad na inke user crash konad ya delete beshavad. `AppRolePermission` ye join-table-e sade ast ba composite primary key `(appRoleId, permissionKey)` va `onDelete: Cascade` rooye AppRole — yani delete-e role automatic hame permission row-ha ra pak mikonad. Meghdar-e `permissionKey` inja faghat ye string-e azad ast; Prisma schema khodesh validate nemikonad ke in string vaghean ye key-e mojaz ast ya na — in mas'ooliat be `lib/auth/permissions/catalog.ts` mohavvel shode (code-owned catalog), na be database.

**Tabe va export haye asli:**
Inja tabe nist, faghat Prisma model-ha va generated types (`AppRole`, `AppRolePermission`, `Prisma.AppRoleSelect`, …) hastand ke har ja Prisma Client import beshe dar dastres-and. Nokte-ye mohem: `@@index([isSystem, isActive])` va `@@index([compatibilityRole])` rooye AppRole, va `@@index([permissionKey])` rooye AppRolePermission — in index-ha baraye query-haye moarref dar `resolve.ts` (load permission key-ha az roo-ye appRoleId) va query-haye list/filter dar UI service-ha lazem-and; bedune-shan filter-e large table kond mishavad.

**Kojaha estefade mishe va che asari dare:**
Tamam-e RBAC service-ha (`lib/services/rbac/*`) mostaghim ba in do model kar mikonan: create/update/deactivate/set-permissions rooye `AppRole`, va `assign-user.ts` rooye `User.appRoleId`. `resolvePermissionSet` dar `resolve.ts` mostaghim `prisma.appRolePermission.findMany` mizanad. `seedSystemAppRoles` upsert mikonad rooye in schema baraye har Role enum. Agar `compatibilityRole` az schema hazf beshe, tamam-e code-haye ghadimi ke hanooz `actor.role` check mikonan (masalan `lib/auth/rbac.ts`, ya control-haye moghayese-i dar service-haye digar) baraye user-haye custom-role bi-asar mishavand — chon in field tanha rah-e sync kardan Role enum ba custom AppRole ast. Agar index-e `[permissionKey]` hazf beshe, resolve dar production ba data-ye ziad kond mishavad.

**Vabastegi ha:**
Enum `Role` (ghadimi, hamin schema jaye digar tarif shode) baraye `compatibilityRole` va bara-ye field-e `User.role` — chon dual-write dar `assign-user.ts` bayad har do ro sync negah dare. `User.appRoleId` khodesh be in model vabaste ast.

**Noktee mohem:**
`permissionKey` dar DB azad ast (string, na enum ya foreign key be jadval-e catalog) — in ye tradeoff-e amdi ast: UI va service-ha faghat az `PERMISSION_KEYS` dar code assign mikonan, pas invalid key hich vaght az masir-e normal vared nemishavad; ama agar kasi mostaghim SQL bezanad, ye key-e gharibe mitavanad dar DB benshinad — `isPermissionKey` filter dar resolve.ts hamin key-haye gharibe ro nadide migirad ta silent-crash nashavad.

---

## `prisma/migrations/20260722200000_configurable_rbac_approle/migration.sql`

**Kar chie:**
In migration DDL-e kham ast ke jadval-haye `AppRole` va `AppRolePermission` ra misazad, sotoon-e `appRoleId` ra be `User` ezafe mikonad, va tamam-e index/foreign-key-haye lazem ra apply mikonad: unique rooye `AppRole.code`, composite index rooye `(isSystem, isActive)`, index rooye `compatibilityRole`, index rooye `AppRolePermission.permissionKey`, index rooye `User.appRoleId`, va do foreign key — yeki `User.appRoleId → AppRole.id` ba `ON DELETE SET NULL`, digari `AppRolePermission.appRoleId → AppRole.id` ba `ON DELETE CASCADE`. Chon in ye additive migration ast (sotoon-e jadid nullable, jadval-haye jadid), rooye database-haye movjood bedune data-loss apply mishavad — dorost mesle siasat-e migration-e in project (additive-only).

**Tabe va export haye asli:**
Faghat DDL ast; via `prisma migrate deploy` ya `prisma migrate dev` apply mishavad, tabe-ye TS nadarad.

**Kojaha estefade mishe va che asari dare:**
Bedune in migration, Prisma Client aslan model-haye `AppRole`/`AppRolePermission` ra nemishenasad va tamam-e code-haye `lib/auth/permissions/*` va `lib/services/rbac/*` compile-time error midahand (chon type-ha vojood nadaran). Baraye tafsil-e kamel-e list-e migration-ha va contract-e additive-only, sanad-e Shared modul ra bebin — inja faghat reference-e bootstrap-e Auth/RBAC ast.

**Vabastegi ha:**
Vabaste be vojood-e jadval-e `User` (chon `ALTER TABLE "User" ADD COLUMN`) va enum `Role` (chon `compatibilityRole "Role" NOT NULL`) az migration-haye ghabli.

**Noktee mohem:**
Nadarad — DDL-e sade ast, entejam-e biznes dar service-ha ast na inja.

---

## `lib/auth/permissions/catalog.ts`

**Kar chie:**
In file source-of-truth-e tamam-e permission key-haye mojaz dar system ast — hich admin ya UI nemitavanad ye key-e jadid "ekhtera" konad; faghat mitavanad az in list yeki ra be ye AppRole assign konad. `PERMISSION_KEYS` ye array-e const (as const) az string literal-haye grouped-e comment-dar ast (Identity/RBAC, Tickets, Recruitment, Organizations, Finance, Payroll, Operations, Notifications, Messenger, Audit/search/website/dashboard). Az roo-ye in array, type `PermissionKey` (union az tamam-e string-ha) va `PERMISSION_KEY_SET` (ye `Set` baraye O(1) lookup) sakhte mishavand. Tabe `isPermissionKey` faghat check mikonad ke ye string-e vorodi (masalan az DB ya az form) vaghean dar in set hast ya na — in filter dar hame ja ke DB-driven permission key-ha khande mishavand (resolve, set-permissions, create-role, validations) estefade mishavad ta key-haye khoraki ya corrupt silent hazf shavand na crash konand. `PERMISSION_CATALOG` ye array-e meta-data-e digar ast: har item key + group id + labelFa dared, mokhtas baraye render-e checkbox-haye grouped dar UI editor. `PERMISSION_GROUP_LABELS_FA` label-e Farsi-ye har group ra midahad. `ALL_PERMISSION_KEYS` faghat ye copy-e mutable az `PERMISSION_KEYS` ast ke SUPER_ADMIN va legacy-map barayash estefade mikonan ta "full access" ra explicit tarif konand.

**Tabe va export haye asli:**
`PERMISSION_KEYS` — array-e sabet-e tamam-e key-ha; taghir dadan-esh (ezafe/hazf key) mostaghim rooye tamam-e system asar migozarad chon type `PermissionKey` va validation-ha hame az inja mian.
`PermissionKey` (type) — union-e literal-ha; TypeScript compile-time jelo-ye typo dar key-ha ra migirad.
`isPermissionKey(value)` — success: `true` agar value dar catalog bashad (type guard); failure: `false` baraye har string-e digar, bedune throw — caller-ha az in baraye "filter kardan" estefade mikonan na "reject kardan ba error".
`PERMISSION_CATALOG` — meta-data baraye UI (group + labelFa); agar item-e jadid be `PERMISSION_KEYS` ezafe shavad ama be inja ezafe nashavad, UI editor an key ra namayesh nemidahad ama resolve/DB hanooz mitavanad an ra bepazirad — yani do list bayad sync bemanand.
`PERMISSION_GROUP_LABELS_FA` — label-e Farsi-ye har group baraye header-e checkbox-list.
`ALL_PERMISSION_KEYS` — copy-e mutable-e tamam-e key-ha; SUPER_ADMIN dar `resolve.ts` va `LEGACY_ROLE_PERMISSIONS.SUPER_ADMIN` dar `legacy-map.ts` mostaghim az in estefade mikonan.

**Kojaha estefade mishe va che asari dare:**
`resolve.ts` az `isPermissionKey` baraye filter kardan permission key-haye khande-shode az DB estefade mikonad va az `ALL_PERMISSION_KEYS` baraye SUPER_ADMIN. `seed-system-roles.ts` va `legacy-map.ts` az `ALL_PERMISSION_KEYS` baraye pack-e SUPER_ADMIN estefade mikonan. `lib/services/rbac/set-permissions.ts` va `create-role.ts` az `isPermissionKey` baraye filter kardan vorodi-ye form ghabl az zakhire estefade mikonan. `lib/validations/rbac.ts` az `isPermissionKey` dar `superRefine` estefade mikonad ta permission key-haye nashenakhte ra reject konad (`UNKNOWN_PERMISSION:...`). Component-haye `app-role-create-form.tsx` va `app-role-detail-editor.tsx` mostaghim `PERMISSION_CATALOG` va `PERMISSION_GROUP_LABELS_FA` ra baraye render-e checkbox-list import mikonan. `lib/services/site-features/index.ts` ba `FEATURE_PERMISSION_MAP` (type `PermissionKey`) naghshe mikeshad ke kodam key ba kodam site-feature flag control mishavad (masalan `platform.features` gate-e admin-e site-features, `analytics.read` zir-e feature website ast). Agar ye key-e jadid be `PERMISSION_KEYS` ezafe shavad ama dar `FEATURE_PERMISSION_MAP` map nashavad, hich site-feature-i an key ra "allow" nemikonad va `intersectPermissions` dar resolve.ts an ra hazf mikonad — yani dastresi hargez granted nemishavad hatta agar dar AppRole set shode bashad.

**Vabastegi ha:**
Hich vabastegi-ye runtime (DB, Prisma, etc.) nadarad — pure TypeScript const/type-ha hastand ta betavan bedune side-effect dar zamun compile ham import shavand (masalan Edge middleware ya client component).

**Noktee mohem:**
`platform.features` key-e vizhe ast — dastresi be safhe-ye admin-e khod-e site-features (roshan/khamush kardan feature-ha) ra control mikonad, na ye feature-e khas. `analytics.read` zir-e naghshe-ye website feature ast, yani agar feature "website" khamush bashad, hatta role-i ke `analytics.read` dashte bashad an ra az dast midahad — in ye tale-ye interaction bein permission catalog va site-features ast ke faghat inja document shode.

---

## `lib/auth/permissions/legacy-map.ts`

**Kar chie:**
In file "pack"-haye permission ra baraye har Role-e ghadimi-ye enum tarif mikonad — do hadaf dared: (1) seed kardan-e system AppRole-ha vaghti `seedSystemAppRoles` run mishavad, va (2) fallback-e dual-read dar `resolvePermissionSet` vaghti `actor.appRoleId` null ast (yani user hanooz be system-e configurable migrate nashode). Chand pack-e mianbor tarif shode ta takrar kam beshavad: `PORTAL_BASE` (tickets/recruitment/notifications/payroll-e khodesh baraye kaarbar-e khareji), `COLLABORATOR` (PORTAL_BASE + dashboard.tickets + messenger), `MANAGING_DIRECTOR_PACK` (tamam-e catalog be joz `platform.features`; module-ha ba SiteFeatureFlag intersect mishan), `MESSENGER_STAFF`/`MESSENGER_MANAGE_ROOMS`/`MESSENGER_DEPT_LEADER` (layer-haye messenger). `LEGACY_ROLE_PERMISSIONS` ye `Record<Role, PermissionKey[]>` ast ke har 11 Role-e enum ra be array-e key-ha map mikonad — SUPER_ADMIN mostaghim `ALL_PERMISSION_KEYS` migirad. `SYSTEM_APP_ROLE_CODES` ham har Role ra be ye code-e string sabet (masalan `system.managing_director`) map mikonad ta system AppRole-ha dar DB code-e sabet dashte bashand va upsert idempotent bashad.

**Tabe va export haye asli:**
`LEGACY_ROLE_PERMISSIONS` — const object; taghir dar in object rooye do ja asar migozarad: (1) dafe-ye badi ke `seedSystemAppRoles` run beshe, permission-haye system role ra overwrite mikonad (deleteMany+createMany), (2) fori rooye har actor-i ke `appRoleId` null dared (fallback-e resolve).
`SYSTEM_APP_ROLE_CODES` — const object; in code-ha bayad sabet bemanand chon `seedSystemAppRoles` az `upsert({ where: { code } })` estefade mikonad — agar code taghir konad, ye AppRole-e jadid sakhte mishavad na update-e ghadimi, va user-haye ghabli be an vasl nemimanand.

**Kojaha estefade mishe va che asari dare:**
`seed-system-roles.ts` mostaghim har do export ra baraye upsert-e system AppRole-ha estefade mikonad. `resolve.ts` az `LEGACY_ROLE_PERMISSIONS` baraye fallback vaghti `appRoleId` null ast estefade mikonad. Agar ye pack (masalan `MANAGING_DIRECTOR_PACK`) taghir konad va script-e seed dobare run beshe, tamam-e system role-haye movjood dar production permission-hayeshan overwrite mishavad — pas taghir dar in file hamishe niaz be re-run-e seed dared ta production sync beshavad, va agar faramush shavad, dar mohit-e local va production drift ijad mishavad.

**Vabastegi ha:**
`ALL_PERMISSION_KEYS` az catalog baraye pack-e SUPER_ADMIN. Type `Role` az Prisma client baraye key-haye `Record`.

**Noktee mohem:**
In masir "deprecated" hesab mishavad — hadaf-e ADR-037 in ast ke har user ba yek `AppRole` mostaghim assign beshavad va digar be in fallback niaz nabashad. `resolve.ts` vaghti be in fallback miresad, ye `console.warn` chap mikonad (be joz dar test) ta operator-ha befahmand chand user hanooz migrate nashodand.

---

## `lib/auth/permissions/resolve.ts`

**Kar chie:**
In file ghalb-e ACL-e async-e RBAC ast — har ja system bekhahad bepors "in actor ejaze-ye X ro dared ya na", niha-atan az inja migzarad. `resolvePermissionSet(actor)` aval check mikonad: agar `actor.role === "SUPER_ADMIN"`, mostaghim tamam-e `ALL_PERMISSION_KEYS` ra barmigardanad — bedune intersect ba feature-ha, chon SUPER_ADMIN sahebe platform ast va hich feature-flag nabayad an ra mahdud konad. Baraye baghiye, ye "base set" sakhte mishavad: agar `actor.appRoleId` set bashad, `loadAppRolePermissionKeys` az DB `AppRolePermission` rows ra migirad va ba `isPermissionKey` filter mikonad (ta key-haye khoraki/corrupt dar DB nadide gerefte shavand); agar `appRoleId` null bashad, `LEGACY_ROLE_PERMISSIONS[actor.role]` fallback mishavad va ye warning log mishavad (joz test). Dar nahayat (be joz SUPER_ADMIN), base set ba `getPermissionKeysAllowedByFeatures()` (az `lib/services/site-features`) intersect mishavad — yani agar ye site-feature khamush bashad, permission-haye marbut be an feature hatta agar dar AppRole hastand, hazf mishavand. `search.global` hamishe dar in allowed-set ast (site-features service explicit ezafe-esh mikonad) mostaghil az feature-ha. Tabe-haye komaki `hasPermission` va `hasAnyPermission` faghat set ra resolve karde va `.has()` sedaa mizanan; `assertPermission` agar `hasPermission` false bashad, ye `Error` ba `name = "ForbiddenError"` throw mikonad.

**Tabe va export haye asli:**
`PermissionActor` (type) — shape-e minimal-e lazem baraye resolve: `id`, `role`, `appRoleId` (ekhtiari). Hame-ye actor-haye ke be service-haye RBAC pass mishavand bayad in shape ra dashte bashand.
`resolvePermissionSet(actor)` — success: `ReadonlySet<PermissionKey>` shamel-e tamam-e key-haye mojaz baraye an actor pas az dual-read va feature-intersect; hich failure-i throw nemikonad (agar appRoleId invalid bashad ya row nadashte bashad, faghat set-e khali barmigardad).
`hasPermission(actor, key)` — success: `boolean`; simple wrapper rooye resolve.
`assertPermission(actor, key)` — success: `void` (silent); failure: throw `Error` ba `name = "ForbiddenError"` — caller-ha bayad in throw ra handle konand, chon message generic ast (`"FORBIDDEN"`) va service-haye RBAC an ra be `RbacServiceError` map mikonan.
`hasAnyPermission(actor, keys)` — success: `boolean` (true agar hata yeki az key-ha dar set bashad); baraye gate-haye "OR" (masalan `users.read` YA `users.manage`) estefade mishavad.

**Kojaha estefade mishe va che asari dare:**
Taghriban tamam-e domain permission-check-ha dar system (`lib/services/user-admin/permissions.ts`, `lib/services/audit/permissions.ts`, `lib/services/dashboard/permissions.ts`, `lib/services/crm/visibility.ts`, `lib/services/analytics/permissions.ts`, `lib/services/notifications/permissions.ts`, `lib/services/search/permissions.ts`, `lib/services/financial/permissions.ts`, `lib/services/recruitment/review/permissions.ts`, `lib/services/crm-admin/permissions.ts`, `lib/services/website/permissions.ts`, `lib/services/messenger/permissions.ts`, `lib/services/operations/permissions.ts`, `lib/services/payroll/permissions.ts`, `lib/services/rbac/permissions.ts`) mostaghim az `hasPermission`/`assertPermission`/`hasAnyPermission` estefade mikonan. `lib/constants/app-nav.ts` az `resolvePermissionSet` (ya set-e mostaghim) baraye tasmim-giri roo-ye visibility-e nav-item-ha estefade mikonad. Safhat-e admin-e RBAC (`app/(app)/admin/users/roles/page.tsx` va zir-shakhe-hayash) mostaghim `hasPermission` ra baraye gate-e `rbac.manage` sedaa mizanan. Agar `intersectPermissions` hazf shavad, khamush kardan-e ye site-feature digar hich asari rooye permission-ha nadarad — yani feature-flag-ha "cosmetic" mishavand na "enforced". Agar SUPER_ADMIN-e exception-e avval hazf shavad, SUPER_ADMIN ham ba feature khamush band mishavad — ye halat-e khatarnak chon SUPER_ADMIN bayad hamishe betavanad feature-ha ra dobare roshan konad.

**Vabastegi ha:**
`catalog` (`ALL_PERMISSION_KEYS`, `isPermissionKey`) baraye base-set-e SUPER_ADMIN va filter kardan DB rows. `legacy-map` (`LEGACY_ROLE_PERMISSIONS`) baraye fallback. `lib/services/site-features` (`getPermissionKeysAllowedByFeatures`) baraye intersect-e feature-aware. `prisma` baraye khandan `AppRolePermission` rows.

**Noktee mohem:**
`assertPermission` ye `Error` generic ba `name = "ForbiddenError"` throw mikonad, na ye class-e ekhtesasi-e export-shode — service-haye RBAC (`lib/services/rbac/permissions.ts`) in ra catch karde va be `RbacServiceError("Forbidden", "FORBIDDEN")` tabdil mikonan ta caller-e balatar (action) betavanad be tor-e sabet type-check konad. Har seda-zadan-e `resolvePermissionSet` (mostaghim ya via hasPermission) hadaghal yek query-ye DB (`AppRolePermission.findMany`) va yek seda-ye `getEnabledSiteFeatures` mizanad — agar in tabe dar ye loop-e sangin (masalan render-e ye list-e boland) sedaa zade shavad bedune caching, mitavanad N+1 query ijad konad.

---

## `lib/auth/permissions/seed-system-roles.ts`

**Kar chie:**
In file ye seed-e idempotent ast ke system AppRole-ha ra az roo-ye enum-e ghadimi-ye `Role` misazad ya update mikonad. Baraye har Role dar `SYSTEM_APP_ROLE_CODES` (ke faghat keys-e `Role` hastand), aval `db.appRole.upsert` ba `where: { code }` ejra mishavad — agar wojood dashte bashad, `nameFa`/`isSystem: true`/`isActive: true`/`compatibilityRole` update mishavad; agar wojood nadashte bashad, hamin field-ha be ezafe-ye ye `description` default create mishavad. Ba'd, sarf-e nazar az create ya update budan, `db.appRolePermission.deleteMany({ where: { appRoleId } })` tamam-e permission-haye ghabli-ye an role ra pak mikonad, va agar pack-e `LEGACY_ROLE_PERMISSIONS[role]` khali nabashad, `createMany` (ba `skipDuplicates: true`) dobare az sefr misazad-eshan. In yani har bar in tabe run beshe, permission-e system role-ha az roo-ye code (na az roo-ye "user edit-e dasti") "reset" mishavad — behtarin raah baraye pishgiri az drift bein code va DB. Loop-e dovom rooye tamam-e Role-ha migardad va `db.user.updateMany` mizanad ta har user-i ke `role` barabar-e an Role ast ama `appRoleId`-esh null ya mismatched ast, be `appRole.id`-e dorost sync shavad — in backfill-e tadriji-ye ADR-037 M1 ast.

**Tabe va export haye asli:**
`seedSystemAppRoles(db)` — vorodi ye `PrismaClient` (ya transaction client); success: void (bedune return value-e mo'tabar), side-effect-e kamel rooye AppRole/AppRolePermission/User. Failure: agar query-i Prisma throw konad (masalan constraint violation), tabe khodesh catch nemikonad — caller (script ya seed) bayad handle konad.

**Kojaha estefade mishe va che asari dare:**
`prisma/seed.ts` (seed-e asli-ye database) va `scripts/seed-system-approles.ts` (CLI-e mostaghel baraye run-e migrate-follow-up) har do mostaghim in tabe ra sedaa mizanan. Har script-e verify (`verify-rbac-m2/m3/m4.ts`) ham ghabl az test, in tabe ra run mikonan ta motmaen shavand system role-ha up-to-date hastand. Agar in tabe dobare run beshe va admin-i dasti permission-haye ye system role ra az UI taghir dade bashad (albate UI in kar ra block mikonad chon `isSystem` gate mikonad), an taghir-e dasti pak mishavad — ama in raftar-e amdi ast: system role-ha faghat az code control mishavand, na az UI. Custom AppRole-ha (`isSystem: false`) hich vaght dast nemikhorand chon loop faghat rooye `SYSTEM_APP_ROLE_CODES` migardad.

**Vabastegi ha:**
`ROLE_LABELS_FA` az `lib/constants/roles` baraye `nameFa`. `LEGACY_ROLE_PERMISSIONS` va `SYSTEM_APP_ROLE_CODES` az `legacy-map` baraye code va pack-e permission. `PrismaClient` type baraye vorodi-ye db (ejaze midahad ham `prisma` mostaghim ham ye `tx` dakhel-e transaction pass shavad).

**Noktee mohem:**
`isSystem: true` dar in tabe hamishe force mishavad — hatta agar row-e movjood be har dalili `isSystem: false` bude bashad (dar amal in nabayad etefagh biofte chon code-haye `system.*` faghat az inja create mishavan), upsert an ra dobare `true` mikonad. In tamin mikonad ke UI editor (`AppRoleDetailEditor`) hamishe in role-ha ra "locked" bebinad.

---

## `lib/auth/rbac.ts`

**Kar chie:**
In file ye layer-e ghadimi-tar va sadeh-tar-e role-gate ast ke mostaghim rooye enum `Role` (na permission key-ha) kar mikonad — az doran-e ghabl az ADR-037 baghi mande. `requireRoles(allowed)` aval `getCurrentUser()` ra migirad; agar user null bashad (login nakarde), `UnauthorizedError` throw mikonad; agar user hast ama `role`-esh dar array-e `allowed` nist, `ForbiddenError` (class-e mahali-ye hamin file) throw mikonad; agar OK bashad, khod-e user-e ActiveSessionUser ra barmigardanad. `hasRole` ye check-e sync-e sadeh ast: agar user null bashad `false`, dar gheyr in soorat `allowed.includes(user.role)`. Comment-e dakhel-e file sarih mige in file tavassot-e middleware estefade nemishavad — middleware faghat authentication (login/no-login) ra check mikonad, na authorization-e role-based.

**Tabe va export haye asli:**
`ForbiddenError` — class-e Error ba `name = "ForbiddenError"` va message-e default `"FORBIDDEN"`; caller-ha mitavanand `instanceof ForbiddenError` check konand.
`requireRoles(allowed)` — success: `ActiveSessionUser` (user-e fresh az DB); failure: throw `UnauthorizedError` (login nist) ya `ForbiddenError` (role mojaz nist) — caller bayad har do ra handle konad, na faghat yeki.
`hasRole(user, allowed)` — success/failure: faghat `boolean` barmigardanad, hich vaght throw nemikonad; baraye check-haye "soft" dar UI/render estefade mishavad na baraye gate-e ghat'i.

**Kojaha estefade mishe va che asari dare:**
Dar zaman-e barresi, hich file-e digar dar codebase (be joz khod-e `lib/auth/rbac.ts`) mostaghim `hasRole` ya `requireRoles` ra import nemikonad — in yani in do export dar amal "dead ya near-dead code" hastand va bishtar-e ACL-e vaghei az `hasPermission`/`assertPermission` (permission-based) migzarad, na az in file. Agar in file dar ayande hazf shavad, hich import-e shekaste-i dar codebase-e feli peida nemishavad — ama chon export shode, ehtemal-e estefade dar taghirat-e ayande vojood dared, pas hazf-esh niaz be barrasi dared.

**Vabastegi ha:**
`getCurrentUser` va `UnauthorizedError` az `lib/auth/session` baraye khandan session va type-e error-e mostaghel.

**Noktee mohem:**
In file "matrix-e AppRole" ra aslan nemibinad — faghat `user.role` (yani `compatibilityRole`-e sync-shode ba assign) ra check mikonad, na `permissionKeys`-e vaghei-e AppRole. Yani agar ye custom AppRole ba `compatibilityRole: DEPARTMENT_LEADER` be user assign shavad ama permission-haysh kamelan mota-fovat az pack-e DEPARTMENT_LEADER bashad, `requireRoles([Role.DEPARTMENT_LEADER])` hanooz true midahad — in dalil-e digar-i ast ke migration be `assertPermission` tarjih dade mishavad.
