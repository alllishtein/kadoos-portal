# RBAC — services (ghesmat 2)

In file-ha layer-e service-e RBAC hastand — ja-i ke mutation-haye vaghei (create/update/deactivate role, set permissions, assign user) ba validation, audit, va authorization anjam mishavand. Hame-ye in service-ha "actor-first" hastand: avvalin kar-e har tabe check-e `assertCanManageRbac` ast. Label-ha kamelan Finglish-an.

## `lib/services/rbac/errors.ts`

**Kar chie:**
In file ye class-e error-e ekhtesasi-e RBAC tarif mikonad ta service-ha betavanand fail-haye control-shode ra az error-haye system-i (masalan Prisma throw-e ghayr-montazere) tafkik konand. `RbacServiceError` chahar code-e mojaz dared: `FORBIDDEN` (dastresi nist), `NOT_FOUND` (role ya user peida nashod), `VALIDATION` (vorodi ghalat), `CONFLICT` (masalan code-e tekrari ya role-e sistemi). Har jaee ke ye service in error ra throw konad, yani "in ye biznes-rule-e shenakhte-shode ast", na ye bug.

**Tabe va export haye asli:**
`RbacServiceError` — constructor `(message, code)`; extends `Error` ba `name = "RbacServiceError"`. Throw-e in class hamishe ye fail-e "expected" ast — caller (action) an ra `instanceof` check mikonad va be message-e Farsi map mikonad; failure-e digar (Error-e mamuli) be jaye an be `INTERNAL`/500 map mishavad.

**Kojaha estefade mishe va che asari dare:**
Tamam-e file-haye digar-e in pooshe (`permissions.ts`, `queries.ts`, `create-role.ts`, `update-role.ts`, `deactivate-role.ts`, `set-permissions.ts`, `assign-user.ts`) in class ra throw mikonan. `lib/actions/rbac.ts` dar `mapError` mostaghim `instanceof RbacServiceError` check mikonad va bar asas-e `code` payam-e Farsi-ye monaseb (masalan "کد نقش تکراری است" baraye CONFLICT-e khas) barmigardanad. Agar in class hazf shavad ya code-haysh taghir konad, `mapError` digar nemitavanad payam-haye daghigh-e Farsi be user neshan dahad va hame chiz be "خطای سرور" saghat mikonad.

**Vabastegi ha:**
Hich — pure class, hich import-e digar nadared.

---

## `lib/services/rbac/permissions.ts`

**Kar chie:**
In file ye single-purpose helper ast ke authorization-e "aya in actor ejaze dared RBAC ra manage konad" ra estandard mikonad. `assertCanManageRbac(actor)` mostaghim `assertPermission` az `resolve.ts` ra ba key-e `rbac.manage` sedaa mizanad; agar an throw konad (ForbiddenError-e generic), inja ba `try/catch` gerefte shode va be `RbacServiceError("Forbidden", "FORBIDDEN")` tabdil mishavad — in yani service-haye RBAC hich vaght error-e khaam-e `resolve.ts` ra be biroon leak nemidahand, hamishe type-e sabet-e RBAC-e khodeshan ra midahand.

**Tabe va export haye asli:**
`assertCanManageRbac(actor)` — vorodi `Actor & { appRoleId?: string | null }`; success: `void` (bedune throw yani ejaze dared); failure: throw `RbacServiceError` ba code `FORBIDDEN` — hich payam-e digar-i nemidahad, chon jozeiat-e dalil (masalan "site-feature khamush ast" ya "key dar AppRole nist") baraye caller mohem nist.

**Kojaha estefade mishe va che asari dare:**
Har ye entry-point-e mutation-e RBAC (`queries.ts`, `create-role.ts`, `update-role.ts`, `deactivate-role.ts`, `set-permissions.ts`, `assign-user.ts`) avval-in kar-eshan seda-zadan-e in tabe ast — yani hich query ya mutation-e RBAC-e digar bedune in gate ejra nemishavad. Agar site-feature-e marbut be `rbac.manage` (agar dar `FEATURE_PERMISSION_MAP` mahdud shode bashad) khamush shavad, natije in ast ke `assertPermission` false midahad va tamam-e safhat-e RBAC (list, create, edit) baraye hameye actor-ha (be joz SUPER_ADMIN) `FORBIDDEN` migirand.

**Vabastegi ha:**
`assertPermission` az `resolve.ts` baraye ACL-e vaghei. `Actor` type az `lib/services/crm/visibility` (ye type-e moshtarak-e actor dar system, na chizi vizhe-ye CRM). `RbacServiceError` baraye tabdil-e error.

---

## `lib/services/rbac/repository.ts`

**Kar chie:**
In file do Prisma `select` shape-e sabet ra tarif mikonad ta shekl-e DTO-ye AppRole dar hame-ye service-ha yeksan bemanad. `appRoleListSelect` field-haye asasi (id, code, nameFa, description, isSystem, isActive, compatibilityRole, timestamps) be ezafe-ye `_count.permissions`/`_count.users` ra migirad — kafi baraye render-e ye radif-e table bedune load-e kamel-e permission list. `appRoleDetailSelect` hamin field-ha ra be ezafe-ye array-e kamel-e `permissions` (faghat `permissionKey` va `createdAt`, ordered `asc` be ravayat-e `permissionKey`) migirad — baraye safhe-ye jozeiat ke checkbox-list bayad state-e ghabli ra bebinad.

**Tabe va export haye asli:**
`appRoleListSelect` — `Prisma.AppRoleSelect`; estefade dar list query-ha jayi ke jozeiat-e permission-ha lazem nist.
`appRoleDetailSelect` — spread-e `appRoleListSelect` + `permissions`; estefade dar query-haye single-role jayi ke UI editor bayad checkbox-ha ra pre-select konad.

**Kojaha estefade mishe va che asari dare:**
`queries.ts` (`listAppRoles`, `getAppRole`), `create-role.ts`, `update-role.ts`, `deactivate-role.ts`, `set-permissions.ts` hame-shan az in do select estefade mikonan ta shekl-e response-e API/action sabet bemanad. Agar field-i be in select-ha ezafe shavad, automatic dar hame-ye in service-ha zaher mishavad (masalan agar UI niaz be namayesh-e field-e jadid dashte bashad, tanha inja bayad taghir konad). Agar `_count` az `appRoleListSelect` hazf shavad, `AppRoleTable` component digar nemitavanad tedad-e permission/user ra namayesh dahad chon type mismatch mishavad.

**Vabastegi ha:**
`Prisma.AppRoleSelect` type baraye type-safety-e select object — bedune `satisfies`, typo-ye ye field-e select dar compile-time gereftar nemishavad.

---

## `lib/services/rbac/queries.ts`

**Kar chie:**
In file se tabe-ye read-only ra tarif mikonad, har se avval `assertCanManageRbac` seda mizanan va sepas ba ye "hide SUPER_ADMIN from non-SUPER_ADMIN" rule filter mikonan. `listAppRoles` tamam-e AppRole-ha ra ba `appRoleListSelect`, ordered be tartib `isSystem desc, nameFa asc, code asc` migirad; agar actor khodesh SUPER_ADMIN nabashad, natije filter mishavad ta role-i ba `compatibilityRole === "SUPER_ADMIN"` ya `code === "system.super_admin"` dar list nabashad. `getAppRole(actor, id)` ye role-e vahed ra ba `appRoleDetailSelect` migirad; agar peida shod ama actor SUPER_ADMIN nist va role ham-un role-e makhfi bashad, be jaye an, `null` barmigardanad (yani "vojood nadared" az did-e actor) — hamun raftar-e `getAppRole` dar page-e detail ke `null` ra be `notFound()` tabdil mikonad. `listAssignableAppRoles` faghat role-haye `isActive: true` ra migirad (bedune deactivated-ha), ba select-e mahdud-tar (bedune `_count`, bedune `description`), va hamun hide-rule ra apply mikonad.

**Tabe va export haye asli:**
`listAppRoles(actor)` — success: array-e AppRole (filtered agar actor SUPER_ADMIN nabashad); failure: throw `RbacServiceError` az tarigh-e `assertCanManageRbac` agar ejaze nadashte bashad.
`getAppRole(actor, id)` — success: object-e AppRole-e detail ya `null` (agar peida nashod ya makhfi bashad az did-e actor); failure: hamun `assertCanManageRbac` throw.
`listAssignableAppRoles(actor)` — success: array-e role-haye active baraye dropdown-e assign; failure: hamun throw.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/users/roles/page.tsx` mostaghim `listAppRoles` ra baraye table-e asli sedaa mizanad. `app/(app)/admin/users/roles/[id]/page.tsx` `getAppRole` ra sedaa mizanad va agar `null` bashad `notFound()` mikonad. `app/(app)/admin/users/[id]/page.tsx` (User Admin) `listAssignableAppRoles` ra baraye por kardan-e dropdown-e `AssignAppRoleForm` sedaa mizanad. Agar filter-e "hide SUPER_ADMIN" hazf shavad, ye MANAGING_DIRECTOR (ya har actor-e digar-e gheyr-SUPER_ADMIN ba `rbac.manage`) mitavanad role-e system.super_admin ra bebinad va — agar `assign-user.ts` ham hamin check ra nadashte bashad — an ra be ye user assign konad, ye escalation-e jeddi.

**Vabastegi ha:**
`prisma` baraye khandan mostaghim database. `assertCanManageRbac` baraye gate-e authorization. `appRoleListSelect`/`appRoleDetailSelect` az `repository.ts` baraye shekl-e sabet-e DTO.

**Noktee mohem:**
Hide-e SUPER_ADMIN faghat dar in layer (application-level filter) anjam mishavad, na dar sath-e database — yani agar service-e digar-i (masalan ye script) mostaghim `prisma.appRole.findMany` bezanad bedune in filter, row-e SUPER_ADMIN hanooz dar DB hast va bargashtani ast. In "UI-level hiding" ast na "data isolation".

---

## `lib/services/rbac/create-role.ts`

**Kar chie:**
`createAppRole(actor, raw)` ye custom AppRole-e jadid misazad. Aval `assertCanManageRbac` gate mikonad, ba'd `raw` ba `appRoleCreateSchema` (Zod) parse mishavad — agar invalid bashad `RbacServiceError("Invalid input", "VALIDATION")` throw mishavad. Ba'd ye check-e biznes-e sakht: agar `code` ba `"system."` shoru shavad, throw mishavad (chon in prefix mahfooz baraye system role-haye seed-shode ast va ejaze nemidahad ye custom role ba an collide konad). Sepas `permissionKeys`-e vorodi ba `isPermissionKey` filter mishavand (yani agar client key-e nashenakhte befereste, silent hazf mishavad na error). Ye check-e unique-budan-e `code` dar DB anjam mishavad va agar tekrari bashad `RbacServiceError("Role code already exists", "CONFLICT")` throw mishavad. Dar nahayat, dakhel-e ye `$transaction`, AppRole-e jadid (`isSystem: false`, `isActive: true`) be hamrah-e nested `permissions.create` sakhte mishavad, va ye audit event `RBAC_ROLE_CREATED` (module `USER_ADMIN`) sabt mishavad ba metadata-ye code/compatibilityRole/permissionCount.

**Tabe va export haye asli:**
`createAppRole(actor, raw)` — success: object-e AppRole-e detail (ba `appRoleDetailSelect`); failure: `RbacServiceError` ba code `FORBIDDEN` (bi-ejaze), `VALIDATION` (Zod fail ya prefix-e system.), ya `CONFLICT` (code tekrari).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/rbac.ts` (`createAppRoleAction`) mostaghim in ra sedaa mizanad va natijeh ra be `app/(app)/admin/users/roles/new/page.tsx` va `AppRoleCreateForm` component barmigardanad. Ban-e `system.` prefix jelo-ye ye custom role ra migirad ke betavanad natural-tor ba ye system role dar `seedSystemAppRoles` (ke az roo-ye code upsert mikonad) collide konad va anра overwrite konad.

**Vabastegi ha:**
`appRoleCreateSchema` az `lib/validations/rbac` baraye shape-e vorodi. `isPermissionKey` az catalog baraye filter-e amn. `appendGapAuditEvent` baraye sabt-e audit-log (module-e Shared, "gap" tracking). `assertCanManageRbac` baraye gate.

---

## `lib/services/rbac/update-role.ts`

**Kar chie:**
`updateAppRole(actor, id, raw)` meta-data-ye ye AppRole-e movjood (nameFa, description, compatibilityRole) ra taghir midahad. Pas az gate va Zod-parse (`appRoleUpdateSchema`), role-e movjood az DB khande mishavad — agar nabashad `NOT_FOUND`. Ye check-e mohem: agar role `isSystem` bashad va `parsed.data.compatibilityRole !== undefined` (yani client sa'y karde in field ra taghir dahad), `RbacServiceError(..., "VALIDATION")` throw mishavad — system role-ha ejaze-ye taghir-e compatibilityRole nadarand chon in link beyn-e enum-e ghadimi va code-e system ra mishekanad. Ba'd dakhel-e `$transaction`, `update` faghat field-haye `!== undefined` ra apply mikonad (partial update-e vaghei, na overwrite-e kamel), va `compatibilityRole` faghat agar `!existing.isSystem` bashad apply mishavad (double-guard, hamun cheki ke ghablan ham error dad — ye defense-in-depth). Audit `RBAC_ROLE_UPDATED` sabt mishavad ba list-e nam-e field-haye taghir-yafte.

**Tabe va export haye asli:**
`updateAppRole(actor, id, raw)` — success: object-e AppRole-e detail-e be-roz-shode; failure: `RbacServiceError` ba `FORBIDDEN`, `VALIDATION` (Zod fail ya taghir-e compatibilityRole rooye system role), ya `NOT_FOUND` (id peida nashod).

**Kojaha estefade mishe va che asari dare:**
`AppRoleDetailEditor` component (via `updateAppRoleAction`) in ra baraye zakhire-ye taghirat-e form-e "meta" (nam, tozih, compatibility) sedaa mizanad — ham baraye system role (faghat nam/tozih) ham baraye custom role (hamrah ba compatibilityRole). Agar taghir-e `compatibilityRole` bedune re-assign-e user-ha anjam shavad, `User.role` (compatibilityRole-e ghadimi ke ghablan sync shode bud) taghir nemikonad — faghat AppRole taghir mikonad, va user-ha bayad dobare az `assign-user.ts` re-assign shavand ta role-e ghadimi-shan sync shavad. In yani baad az ye update-e compatibilityRole, mitavanad ye halat-e "drift" movaghati beyn AppRole va User.role peida shavad ta assign-e badi.

**Vabastegi ha:**
`appRoleUpdateSchema` baraye validation. `appendGapAuditEvent` baraye audit. `assertCanManageRbac` baraye gate.

**Noktee mohem:**
Update-e permission-ha (matrix-e checkbox) inja anjam nemishavad — an mostaghil dar `set-permissions.ts` ast, chon UI do call-e joda mizanad (aval meta, ba'd permissions) va service-ha ham bayad in tafkik ra hefz konand.

---

## `lib/services/rbac/deactivate-role.ts`

**Kar chie:**
`deactivateAppRole(actor, id)` ye "soft delete" ast — hich row-i pak nemishavad, faghat `isActive` be `false` set mishavad. Pas az gate, role ba `_count.users` khande mishavad. Se ban-e dagigh apply mishavand be tartib: agar role peida nashod → `NOT_FOUND`; agar `isSystem` → `VALIDATION` ("Cannot deactivate system role" — system role-ha hamishe bayad mojood bashand chon `seedSystemAppRoles` mostaghim be code-eshan vabaste ast); agar az ghabl `isActive: false` bud → `CONFLICT` ("already inactive" — jelo-giri az double-deactivate-e bi-mani); agar `_count.users > 0` → `CONFLICT` ("assigned users" — ejaze nemidahad ye role-e dar-hal-estefade deactivate shavad, chon in user-hara "bi-role" mikonad bedune ye masir-e explicit baraye re-assign). Agar hich moshkeli nabashad, dakhel-e `$transaction`, `isActive: false` set mishavad va audit `RBAC_ROLE_DEACTIVATED` sabt mishavad.

**Tabe va export haye asli:**
`deactivateAppRole(actor, id)` — success: object-e AppRole-e detail ba `isActive: false`; failure: `RbacServiceError` ba `FORBIDDEN`, `NOT_FOUND`, ya `VALIDATION`/`CONFLICT` (system role, already-inactive, ya user-haye assign-shode).

**Kojaha estefade mishe va che asari dare:**
`AppRoleDetailEditor` component (via `deactivateAppRoleAction`) dokme-ye "غیرفعال‌سازی" ra faghat baraye role-haye gheyr-system va active neshan midahad, ama service khodesh ham in ban-ha ra enforce mikonad — pas hatta agar UI bug dashte bashad, service ejaze-ye deactivate-e system role ra nemidahad. Admin bayad ghabl az deactivate, tamam-e user-haye assign-shode ra be role-e digar montaghel konad (az tarigh-e `assign-user.ts` baraye har user), va faghat vaghti `_count.users === 0` shavad, deactivate mojaz mishavad.

**Vabastegi ha:**
`assertCanManageRbac` baraye gate. `appendGapAuditEvent` baraye audit. `prisma`-ye mostaghim baraye `_count.users` (query-e joda az repository select-ha, chon inja niaz be `include` ba `_count.select: { users: true }` ast, na tamam-e `appRoleDetailSelect`).

---

## `lib/services/rbac/set-permissions.ts`

**Kar chie:**
`setAppRolePermissions(actor, id, raw)` matrix-e kamel-e permission-e ye custom AppRole ra "replace" mikonad — na merge, na patch. Pas az gate va Zod-parse (`appRolePermissionsSchema`, ke khodesh ham `isPermissionKey` check dared), role-e movjood khande mishavad; agar nabashad `NOT_FOUND`, agar `isSystem` bashad `VALIDATION` ("Cannot edit permissions on system role" — system role-ha faghat az `seedSystemAppRoles` permission migirand). `permissionKeys`-e vorodi ye bar-e digar (defense-in-depth) ba `isPermissionKey` filter mishavand. Dakhel-e `$transaction`: `deleteMany` tamam-e `AppRolePermission` row-haye an role ra pak mikonad, ba'd (agar `keys.length > 0`) `createMany` set-e jadid ra misazad — in yani "delete-then-recreate", na "diff-and-patch". Dar nahayat role-e be-roz-shode ba `findUniqueOrThrow` khande mishavad va audit `RBAC_PERMISSIONS_SET` ba `permissionCount` va `catalogSize` (baraye moghayese-ye kolli) sabt mishavad.

**Tabe va export haye asli:**
`setAppRolePermissions(actor, id, raw)` — success: object-e AppRole-e detail ba array-e `permissions`-e jadid; failure: `RbacServiceError` ba `FORBIDDEN`, `VALIDATION` (Zod fail, key-e nashenakhte, ya system role), ya `NOT_FOUND`.

**Kojaha estefade mishe va che asari dare:**
`AppRoleDetailEditor` checkbox-list, pas az taghir-e state-e local, in ra (via `setAppRolePermissionsAction`) sedaa mizanad — checkbox-ha baraye system role dar UI `disabled` hastand, ama in service ham mostaghelan `isSystem` ra enforce mikonad ta ye request-e dasti (bedune UI) nemitavanad system role ra dastkari konad. Chon "delete-then-recreate" ast, agar do request-e hamzaman (race condition) roo-ye hamun role bezanand, akharin-i ke commit mikonad barande ast — hich merge-e partial vojood nadared.

**Vabastegi ha:**
`isPermissionKey` va `ALL_PERMISSION_KEYS` az catalog (yeki baraye filter, digari faghat baraye `catalogSize` dar metadata-ye audit). `appRolePermissionsSchema` az validations. `appendGapAuditEvent` baraye audit.

---

## `lib/services/rbac/assign-user.ts`

**Kar chie:**
`assignAppRoleToUser(actor, userId, raw)` ye AppRole ra be ye user vasl mikonad — in tabe hasas-tarin service-e RBAC ast chon mostaghim rooye escalation-e dastresi asar migozarad. Pas az gate va Zod-parse (`assignAppRoleSchema`, faghat `appRoleId` be shekl-e cuid), role az DB khande mishavad; agar nabashad ya `isActive: false` bashad, `NOT_FOUND` ("Role not found or inactive"). Ba'd ye check-e amniyati: agar `actor.role !== "SUPER_ADMIN"` va role hadaf `compatibilityRole === "SUPER_ADMIN"` ya `code === "system.super_admin"` bashad, `FORBIDDEN` throw mishavad — ye MANAGING_DIRECTOR (ya har role-e digar) nemitavanad SUPER_ADMIN role assign konad hatta agar be tore ajib `rbac.manage` dashte bashad. User-e hadaf ham khande mishavad; agar nabud `NOT_FOUND`, agar `actor.role !== "SUPER_ADMIN"` va `existing.role === "SUPER_ADMIN"` bashad ham `NOT_FOUND` barmigardanad (na `FORBIDDEN`) ta wojood-e ye SUPER_ADMIN user az did-e non-SUPER_ADMIN "makhfi" bemanad — hamun pattern-e hide dar `queries.ts`. Agar user `isActive: false` bashad, `CONFLICT` ("Cannot assign role to inactive user"). Dar nahayat dakhel-e `$transaction`, `user.update` do field ra hamzaman set mikonad: `appRoleId` (link-e vaghei) va `role: appRole.compatibilityRole` (dual-write baraye code-haye ghadimi ke hanooz `user.role` mikhanand), va audit `USER_APPROLE_ASSIGNED` sabt mishavad ba `fromRole`/`toRole`/`fromAppRoleId` baraye traceability.

**Tabe va export haye asli:**
`assignAppRoleToUser(actor, userId, raw)` — success: object-e User-e detail (ba `userDetailSelect` az `user-admin/repository`); failure: `RbacServiceError` ba `FORBIDDEN` (bi-ejaze ya sa'y-e assign-e SUPER_ADMIN role), `VALIDATION` (Zod), `NOT_FOUND` (role/user peida nashod ya makhfi), ya `CONFLICT` (user inactive).

**Kojaha estefade mishe va che asari dare:**
`AssignAppRoleForm` component (via `assignAppRoleToUserAction`), mount-shode dar `app/(app)/admin/users/[id]/page.tsx` (User Admin module), tanha entry-point-e in service ast. Pas az assign, agar user-e hadaf hamin lahze session-e active dashte bashad, JWT callback dar `auth.ts` (Node) dar bad-in request-e badi `loadActiveSessionUser` ra sedaa mizanad va `appRoleId`/`role`-e jadid ra fori migirad — yani taghir-e role "fori" asar mikonad, na az bad-e 30-rooz-e maxAge.

**Vabastegi ha:**
`userDetailSelect` az `lib/services/user-admin/repository` baraye shekl-e response-e user (moshtarak ba User Admin module ta consistency hefz shavad). `assignAppRoleSchema` baraye validation. `appendGapAuditEvent` baraye audit. `assertCanManageRbac` baraye gate.

**Noktee mohem:**
Dual-write-e `appRoleId` + `role` amdi ast — ta vaghti hame-ye code-haye `actor.role === "X"` dar sarasar-e system be `assertPermission` migreit konand (rooye an `scripts/rbac-role-enum-coverage.ts` gate migozarad), in do field bayad hamzaman sync bemanand ta hich masir-e ghadimi-i az kar nayoftad.
