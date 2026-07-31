# RBAC — actions, validations, constants, UI (ghesmat 3)

In file-ha layer-e "server actions" (pol-e beyn UI-e client va service-haye RBAC), Zod validation-ha, sabet-haye Role-e ghadimi, va tamam-e safhat/component-haye admin baraye modiriat-e AppRole ra dar bar migirand. Label-ha kamelan Finglish-an.

## `lib/actions/rbac.ts`

**Kar chie:**
In file (`"use server"`) panj server action ra baraye tamam-e mutation-haye RBAC expose mikonad, va yek layer-e "translation" beyn service-error-ha va message-haye Farsi-ye UI-friendly misazad. Har action ye pattern-e sabet dared: `actor()` (helper-e dakheli ke `requireAuth` mizanad va shape-e `{id, role, appRoleId}` misazad) → seda-zadan-e service-e marbuta → `revalidateRbac` (invalidate kardan cache-e Next baraye safhat-e marbuta) → return-e `{ok: true, data}`. Agar dar in masir har error-i bioftad, `catch` block anra be `mapError` midahad. `mapError` avval `UnauthorizedError` ra check mikonad (session nabud) va be payam-e "لطفاً دوباره وارد شوید" map mikonad; ba'd `RbacServiceError` ra check mikonad — agar code `CONFLICT` bashad, `conflictFa(message)` sedaa mishavad ke ba `.includes()` rooye matn-e English-e error, ye payam-e Farsi-ye deghigh-tar entekhab mikonad (masalan "کد نقش تکراری است" baraye "Role code already exists")؛ baraye code-haye digar (`FORBIDDEN`, `NOT_FOUND`, `VALIDATION`), mostaghim az object-e sabet-e `FA` payam migirad. Har error-e nashenakhte-ye digar (masalan crash-e Prisma) `console.error` mishavad va be `{ok: false, code: "INTERNAL", message: "خطای سرور"}` tabdil mishavad — hich vaght stack-trace ya message-e khaam be client leak nemishavad.

**Tabe va export haye asli:**
`createAppRoleAction(raw)` — success: `{ok: true, data}` ba AppRole-e jadid, va revalidate-e `/admin/users/roles/{id}`; failure: `{ok: false, code, message}`.
`updateAppRoleAction(id, raw)` — hamun pattern baraye update-e meta.
`setAppRolePermissionsAction(id, raw)` — hamun pattern baraye set-e matrix.
`deactivateAppRoleAction(id)` — hamun pattern baraye deactivate.
`assignAppRoleToUserAction(userId, raw)` — hamun pattern, ama revalidate mikonad `/admin/users/{userId}` be jaye `/admin/users/roles/{id}`.
`RbacActionResult` (type) — union-e discriminated `{ok: true, data?}` ya `{ok: false, code, message}`; tamam-e panj action hamin type ra barmigardanand ta component-haye client betavanand ba yek pattern-e vahed (`if (!result.ok) ...`) handle konand.

**Kojaha estefade mishe va che asari dare:**
Chahar component-e client (`app-role-create-form.tsx`, `app-role-detail-editor.tsx`, `assign-app-role-form.tsx`) mostaghim in action-ha ra sedaa mizanand — hich component mostaghim service-ha ra import nemikonad, chon service-ha Node-only (Prisma) hastand va bayad az masir-e server action ejra shavand. `revalidateRbac` char masir ra hamishe invalidate mikonad (`/admin/users/roles`, `/admin/users`, be ezafe-ye conditional `roleId`/`userId`) — agar in tabe payment-e ye masir ra faramush konad, UI baad az mutation data-ye kohne (stale) neshan midahad ta refresh-e dasti-ye browser.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az `lib/auth/session` baraye gereftan actor va type-e error-e session. Tamam-e panj service-e mutation-e RBAC (`assign-user`, `create-role`, `deactivate-role`, `set-permissions`, `update-role`). `RbacServiceError` baraye tashkhis-e error-e biznes. `revalidatePath` az `next/cache` baraye taze kardan-e RSC cache.

**Noktee mohem:**
`conflictFa` ba `.includes()` rooye matn-e English-e message kar mikonad, na rooye ye code-e ekhtesasi-e digar — agar message-e ye `RbacServiceError` dar service taghir konad (masalan "Role code already exists" be chizi digar avaz shavad), `conflictFa` digar match nemikonad va be jaye payam-e daghigh, payam-e generic-e "تعارض داده" neshan dade mishavad. Har taghir-e message dar service-ha bayad hamzaman inja ham check shavad.

---

## `lib/validations/rbac.ts`

**Kar chie:**
In file tamam-e Zod schema-haye vorodi-ye RBAC ra tarif mikonad — layer-e avval-e defense ghabl az inke service-ha be DB beresand. `appRoleCreateSchema` panj field dared: `code` (trim + lowercase + regex `^[a-z][a-z0-9_.-]{1,62}$`, error-code `"INVALID_CODE"` agar match nakonad — bayad ba harf shoru shavad va faghat lowercase/digit/underscore/dot/dash dashte bashad), `nameFa` (1 ta 120 karakter), `description` (ekhtiari, ba helper-e `optional()` ke string-e khali ya `undefined` ra be `undefined` tabdil mikonad ta Zod optional() sahih kar konad), `compatibilityRole` (bayad az enum `Role` bashad), `permissionKeys` (array-e string, default khali — filter-e `isPermissionKey` inja anjam nemishavad, dar service anjam mishavad). `appRoleUpdateSchema` mashabeh ast ama tamam-e field-ha optional hastand va ye `.refine()` ezafe dared ke agar hich-kodam-e se field (`nameFa`/`description`/`compatibilityRole`) set nashode bashad, error `"EMPTY_UPDATE"` midahad — jelo-giri az ye request-e bi-mani ke hich chizi taghir nemidahad. `appRolePermissionsSchema` ye array-e max 200 permission key migirad va ba `.superRefine()` har key ra ba `isPermissionKey` check mikonad — agar ye key nashenakhte bashad, ye issue-e custom ba message `"UNKNOWN_PERMISSION:{key}"` ezafe mishavad (yani ismm-e khode key dar payam-e error hast baraye debug). `assignAppRoleSchema` faghat yek field dared: `appRoleId` (bayad ye cuid-e mo'tabar bashad).

**Tabe va export haye asli:**
`appRoleCreateSchema`, `appRoleUpdateSchema`, `appRolePermissionsSchema`, `assignAppRoleSchema` — Zod schema-ha; `.safeParse()` roo-yeshan dar service-ha sedaa mishavad, na `.parse()`, chon service-ha mikhahand error ra be `RbacServiceError` control-shode tabdil konand, na bezarand Zod throw konad.
`AppRoleCreateInput`, `AppRoleUpdateInput` (types) — az `z.infer` gerefte shodand, dar service-ha baraye type-e `parsed.data` estefade mishavand.

**Kojaha estefade mishe va che asari dare:**
Har panj service-e mutation dar `lib/services/rbac/*` (be joz `deactivate-role.ts` ke schema nadared chon vorodi nadared) mostaghim yeki az in schema-ha ra `.safeParse(raw)` mikonand. Agar schema fail shavad, service `RbacServiceError(..., "VALIDATION")` throw mikonad ke be `mapError` dar action miresad va payam-e "اطلاعات نامعتبر است" neshan dade mishavad — code-haye daghigh-e error (`INVALID_CODE`, `EMPTY_UPDATE`, `UNKNOWN_PERMISSION:...`) faghat dar server-log mimanand, be UI aks nemishavand chon `mapError` faghat rooye `code` (VALIDATION/CONFLICT/...) tasmim migirad na rooye jozeiat-e Zod issue.

**Vabastegi ha:**
`zod` baraye schema-sazi. `Role` enum az `@prisma/client` baraye `compatibilityRole`. `isPermissionKey` az catalog baraye superRefine.

---

## `lib/constants/roles.ts`

**Kar chie:**
In file sabet-ha va helper-haye marbut be enum-e ghadimi-ye `Role` ra tarif mikonad — mostaghel az system-e configurable-e AppRole, ama hanooz dar hameye UI-ha (labels, filters) estefade mishavad. `ROLE_LABELS_FA` naghshe-ye kamel-e har 11 Role be label-e Farsi ast. `PLATFORM_ROLES` faghat `["SUPER_ADMIN"]` ast — role-e "sahebe platform" ke bayad az mostari-ha makhfi bemanad. `STAFF_ROLES` list-e 9-taee-ye role-haye internal (hame be joz `EXTERNAL_USER` va `COLLABORATING_ENGINEER`) ast ke User Admin baraye create/promote estefade mikonad. `isStaffRole`/`isPlatformRole` type-guard-haye sadeh hastand. `staffRolesVisibleTo(actorRole)` agar actor SUPER_ADMIN bashad tamam-e `STAFF_ROLES` ra midahad, dar gheyr in soorat platform role-ha ra filter mikonad. `rolesVisibleInFilters(actorRole)` mashabeh ast ama rooye tamam-e keys-e `ROLE_LABELS_FA` (yani hame-ye 11 role, shamel-e EXTERNAL_USER va COLLABORATING_ENGINEER) kar mikonad — baraye dropdown-haye filter dar list-e user-ha. `EXTERNAL_PORTAL_ROLES` (`EXTERNAL_USER`, `COLLABORATING_ENGINEER`) do identity-e non-staff hastand: avali kaarbar-e ghabl az tayid-e recruitment (OTP-only), dovomi mohandes-e hamkar-e tayid-shode. `isExternalPortalRole`/`isCollaboratingEngineer` type-guard-ha hastand.

**Tabe va export haye asli:**
`ROLE_LABELS_FA` — const object; taghir dar label faghat namayesh ra avaz mikonad, hich mantegh-e ACL taghir nemikonad.
`PLATFORM_ROLES`, `STAFF_ROLES`, `EXTERNAL_PORTAL_ROLES` — array-haye sabet-e Role.
`isStaffRole`, `isPlatformRole`, `isExternalPortalRole`, `isCollaboratingEngineer` — type-guard-haye boolean, hich vaght throw nemikonand.
`staffRolesVisibleTo(actorRole)` — success: array-e Role-e visible baraye actor (hamishe barmigardanad, hich failure-e async nadared).
`rolesVisibleInFilters(actorRole)` — mashabeh, baraye dropdown-e filter-e list.

**Kojaha estefade mishe va che asari dare:**
`seedSystemAppRoles` az `ROLE_LABELS_FA` baraye `nameFa`-ye system role-ha estefade mikonad. `AppRoleTable`, `AppRoleCreateForm`, `AppRoleDetailEditor` (component-haye RBAC) az `ROLE_LABELS_FA` va `STAFF_ROLES` baraye render-e dropdown-e "نقش سازگاری" estefade mikonand. `app/(app)/admin/users/[id]/page.tsx` az `staffRolesVisibleTo` baraye dropdown-e "تغییر نقش" (masir-e ghadimi-e Role enum, mostaghel az AppRole) estefade mikonad. Agar ye label dar `ROLE_LABELS_FA` taghir konad, faghat matn-e UI avaz mishavad va seed-e AppRole dar dafe-ye badi ke `seedSystemAppRoles` run shavad, `nameFa`-ye system role-e marbuta ra be-roz mikonad.

**Vabastegi ha:**
`Role` enum az `@prisma/client` baraye typing-e tamam-e const-ha.

---

## `lib/constants/role-access.ts`

**Kar chie:**
In file ye "matrix-e ensani-khan" ast — matn-e Farsi baraye tozih dadan-e summary va capabilities-e har Role-e sabet-e enum, mostaghel az system-e configurable-e AppRole. `ROLE_ACCESS_MATRIX` ye array az `RoleAccessRow` ast: har radif shamel-e `role`, `label` (az `ROLE_LABELS_FA`), `summary` (ye jomle-ye Farsi-ye tozihi), va `capabilities` (array-e string-haye Farsi-ye kootah, masalan "امکانات سایت (feature flags)" baraye SUPER_ADMIN ya "تیکت‌های دپارتمان خود / ارجاع‌شده" baraye DEPARTMENT_LEADER). In matrix dasti neveshte shode — hich connection-e mostaghim be `LEGACY_ROLE_PERMISSIONS` ya `PERMISSION_KEYS` nadared, pas agar pack-e permission-e vaghei taghir konad, in matn-e tozihi khodkar update nemishavad.

**Tabe va export haye asli:**
`RoleAccessRow` (type) — shape-e ye radif-e matrix.
`ROLE_ACCESS_MATRIX` — const array-e 11 radif (be tartib-e SUPER_ADMIN, MANAGING_DIRECTOR, HR_MANAGER, FINANCE_MANAGER, ACCOUNTANT, CRM_SUPPORT_AGENT, DEPARTMENT_LEADER, OPERATIONS_MANAGER, FIELD_INSPECTOR, COLLABORATING_ENGINEER, EXTERNAL_USER).

**Kojaha estefade mishe va che asari dare:**
Dar zaman-e barresi, hich file-e digar dar codebase in export ra import nemikonad — ehtemalan baraye ye help-page ya documentation-e ayande dar nazar gerefte shode ast, ama feature-e vaghei az inja estefade nemikonad. Chon in matrix "source-of-truth" nist (pack-haye vaghei dar `legacy-map.ts` hastand), agar kasi in matrix ra baraye ta'in-e ACL-e vaghei estefade konad, ba drift-e ehtemali beyn matn va code ravabru mishavad.

**Vabastegi ha:**
`ROLE_LABELS_FA` baraye label.

**Noktee mohem:**
Comment-e dakhel-e file sarih mige "fixed Role enum matrix — custom RBAC joda" — yani in file amdan faghat baraye 11 Role-e sabet ast, na baraye AppRole-haye custom ke admin misazad; an-ha hich namayande-i dar in matrix nadarand va tanha az tarigh-e checkbox-list-e `PERMISSION_CATALOG` ghabel-e barresi hastand.

---

## `app/(app)/admin/users/roles/page.tsx`

**Kar chie:**
In safhe list-e tamam-e AppRole-ha ra namayesh midahad — nokte-ye asli, gate-e in safhe permission-based ast na role-based. `requireAuth()` session ra migirad (agar nabashad, throw → redirect-e automatic az masir-e error boundary/middleware); ba'd `hasPermission(actor, "rbac.manage")` check mishavad va agar `false` bashad, `redirect("/dashboard")` (na error-e 403, mostaghim baze-gardani-e narm). Agar ejaze dashte bashad, `listAppRoles(actor)` khande mishavad (ke khodesh dobare in permission ra check mikonad — double-check-e amdi) va natijeh be `AppRoleTable` pass mishavad. Safhe hamchenin ye `Alert` info dared ke tozih midahad "کلیدهای دسترسی در کد تعریف شده‌اند" — ye pish-payam-e mohem baraye admin-ha ke natavanand key-e delkhah ekhtera konand.

**Tabe va export haye asli:**
`RolesAccessPage` (default export, async Server Component) — success: render-e table + link-haye "کاربران" va "نقش سفارشی جدید"؛ failure/edge: agar bi-ejaze bashad `redirect("/dashboard")` (throw-e Next.js-e khas ke response-e redirect misazad, na exception-e vaghei).

**Kojaha estefade mishe va che asari dare:**
Nav-item-e "نقش‌ها و دسترسی‌ها" (dar `app-nav.ts`) be masir-e `/admin/users/roles` link mikonad ke be in page miresad. In safhe entry-point-e kolli-e UI-e RBAC ast — agar gate-e `hasPermission` hazf shavad, har user-e login-karde (mostaghel az permission) mitavanad list-e tamam-e role-ha ra bebinad.

**Vabastegi ha:**
`AppRoleTable` (component-e namayesh), `hasPermission` az resolve baraye gate, `listAppRoles` az queries baraye data.

---

## `app/(app)/admin/users/roles/new/page.tsx`

**Kar chie:**
In Server Component route-e sakht-e AppRole-e custom ast. Aval `requireAuth()` actor-e zende ra migirad; bad `hasPermission(actor, "rbac.manage")` check mishavad va actor-e bi-ejaze be `/dashboard` redirect mishavad, pas form hichvaght dar HTML-e un-authorized render nemishavad. In gate permission-based ast, na check-e hardcoded role, va ba service action ke dobare ACL ra enforce mikonad defense-in-depth misazad. Pas az gate, safhe faghat `AppRoleCreateForm` ra dar section-e blueprint render mikonad; permission catalog data-ye joda fetch nemikonad chon form constants-e client-safe ra import mikonad va state-e local darad. Submit mostaghim be `createAppRoleAction` miravad, ke validation, reserved `system.` prefix, transaction va audit event ra dar backend ownership mikonad.

**Tabe va export haye asli:**
`NewAppRolePage` (default export) — success: render-e form; failure: `redirect("/dashboard")` agar bi-ejaze.

**Kojaha estefade mishe va che asari dare:**
Link-e "نقش سفارشی جدید" dar `app/(app)/admin/users/roles/page.tsx` be inja miravad. Agar gate hazf shavad, har user-e login-karde mitavanad be safhe-ye sakht-e role beresad (harche khod-e action-e `createAppRoleAction` ham `assertCanManageRbac` ra dobare check mikonad — pas dar amal ye deep-defense hast, ama UX-e bad-i ijad mishavad chon form ra load karde va ba'd 403 migirad).

**Vabastegi ha:**
`AppRoleCreateForm` (component), `requireAuth`/`hasPermission` baraye gate.

---

## `app/(app)/admin/users/roles/[id]/page.tsx`

**Kar chie:**
Safhe-ye jozeiat-e ye AppRole — pas az gate-e ma'mul, `params` (Promise dar Next-e in naskhe, bayad `await` shavad) ra baz mikonad ta `id` ra begirad, `getAppRole(actor, id)` ra sedaa mizanad; agar `null` bashad (chon peida nashod YA chon makhfi az did-e actor-e gheyr-SUPER_ADMIN ast — har do halat hamun natije-ye `null` midahand), `notFound()` sedaa mishavad ke Next.js-e 404 page ra render mikonad. Agar role peida shod, `AppRoleDetailEditor` ba data-ye role render mishavad, hamrah ba ye `Badge` baraye vaziyat-e فعال/غیرفعال.

**Tabe va export haye asli:**
`AppRoleDetailPage` (default export, async, `{params: Promise<{id: string}>}`) — success: render-e editor; edge: `notFound()` (404) agar role nabud ya makhfi bashad; failure: `redirect("/dashboard")` agar bi-ejaze.

**Kojaha estefade mishe va che asari dare:**
Tamam-e amaliat-e edit/deactivate/set-permissions az hamin safhe shoru mishavand chon `AppRoleDetailEditor` inja mount mishavad. Nokte-ye amniyati: chon `getAppRole` hide-e SUPER_ADMIN ra ba `null` neshan midahad na ba ye error-e khas, in safhe baraye role-e makhfi hamun 404-i ra neshan midahad ke baraye "id-e vaghean vojood nadared" neshan midahad — attacker nemitavanad az tafavot-e response befahmad ke aya role vojood dared ama makhfi ast ya aslan vojood nadared.

**Vabastegi ha:**
`getAppRole` az queries, `AppRoleDetailEditor` component, `hasPermission` baraye gate.

---

## `components/rbac/app-role-table.tsx`

**Kar chie:**
Ye component-e client-e sadeh (bedune state, bedune fetch) ke array-e role-ha ra be shekl-e ye table render mikonad — har radif: nam-e role (link be safhe-ye jozeiat, be hamrah-e ye label-e kootah-e "سیستمی" agar `isSystem` bashad), code (font-mono, `data-latin-nums` baraye namayesh-e sahih-e ashkal-e adad dar RTL), label-e Farsi-ye `compatibilityRole` (az `ROLE_LABELS_FA`), tedad-e permission-ha, tedad-e user-ha, va `Badge` baraye vaziyat-e فعال/غیرفعال.

**Tabe va export haye asli:**
`AppRoleTable({ roles })` — vorodi array-e `RoleRow` (type-e mahali, ye subset-e field-haye AppRole + `_count`); hich failure/edge-case-e khas nadared chon faghat render-e data-e already-fetched ast — agar `roles` khali bashad, table-e khali (bedune radif) render mishavad, hich empty-state-e explicit neshan dade nemishavad.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/admin/users/roles/page.tsx` in ra mount mikonad. Agar shape-e `RoleRow` ba khoroji-ye `appRoleListSelect` ham-khan nabashad (masalan field-i az select hazf shavad ama component be an vabaste bashad), TypeScript compile-error midahad — in ye safety-net-e khoob ast chon type-e `RoleRow` mostaghel az select tarif shode.

**Vabastegi ha:**
`Badge` (UI primitive) baraye vaziyat. `ROLE_LABELS_FA` baraye label-e compatibility.

---

## `components/rbac/app-role-create-form.tsx`

**Kar chie:**
Ye client form baraye sakht-e custom AppRole. State-e local baraye har field (`nameFa`, `code`, `description`, `compatibilityRole`, `selected` — ye `Set<PermissionKey>`), be ezafe-ye `error`/`loading`. `toggle(key)` ye permission ra ezafe/hazf mikonad az `selected` (immutable update ba `new Set`). Dar `onSubmit`, `preventDefault`, `loading=true`, ba'd `createAppRoleAction` sedaa mishavad ba object-e kamel (`description` trim-shode va agar khali bashad `undefined`, `permissionKeys` az `[...selected]`). Agar `result.ok` false bashad, `error` set mishavad va `loading` khamush mishavad — form dar jash mimanad ta user error ra bebinad va dobare talash konad. Agar movafagh bashad, `router.push` be safhe-ye jozeiat-e role-e jadid (`result.data.id`) va `router.refresh()` baraye taze kardan-e RSC cache. UI-e checkbox-list-e permission ba `GROUPS` (keys-e `PERMISSION_GROUP_LABELS_FA`) group-bandi shode — har group ye header-e Farsi dared va zirash checkbox-haye an group (filter-shode az `PERMISSION_CATALOG`).

**Tabe va export haye asli:**
`AppRoleCreateForm` — component-e client-e bedune props; success: navigation be safhe-ye jozeiat pas az submit-e movaffagh; failure: namayesh-e `Alert` ba `result.message` (Farsi, az `mapError` dar action) bedune navigation.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/admin/users/roles/new/page.tsx` in ra mount mikonad. Checkbox-ha mostaghim az `PERMISSION_CATALOG` migirand — yani agar ye key-e jadid be catalog ezafe shavad, khodkar dar in form zaher mishavad (be sharti ke `group` va `labelFa`-esh ham dar catalog set shode bashad).

**Vabastegi ha:**
`createAppRoleAction` az `lib/actions/rbac`. `PERMISSION_CATALOG`/`PERMISSION_GROUP_LABELS_FA` az catalog baraye checkbox-list. `ROLE_LABELS_FA`/`STAFF_ROLES` az `lib/constants/roles` baraye dropdown-e compatibilityRole (be ezafe-ye `COLLABORATING_ENGINEER` va `EXTERNAL_USER` ke jozve STAFF_ROLES nistand ama bayad dar in dropdown ham entekhab-pazir bashand).

---

## `components/rbac/app-role-detail-editor.tsx`

**Kar chie:**
Client editor-e kamel-e ye AppRole-e movjood — sakht-tarin component-e in module chon do masir-e mota-favot dared bar asas-e `role.isSystem`. State-e avvaliye az `role` (props) por mishavad, shamel-e `selected` ke az `role.permissions` sakhte mishavad ama faghat key-haee ra migirad ke dar `PERMISSION_CATALOG` hanooz vojood darand (`filter` ba `PERMISSION_CATALOG.some`) — yani agar ye key-e ghadimi az catalog hazf shode bashad, dar UI checkbox-esh neshan dade nemishavad hatta agar dar DB hanooz row dashte bashad. `toggle(key)` agar `role.isSystem` bashad hich kari nemikonad (early return) — layer-e dovom-e defense baad az `disabled` dar khod-e checkbox. `onSaveMeta` do masir dared: agar `role.isSystem`, faghat `nameFa`/`description` ra via `updateAppRoleAction` mifereste (bedune `compatibilityRole`, bedune seda-zadan-e `setAppRolePermissionsAction`); agar system nabashad, aval `updateAppRoleAction` ba har se field (shamel `compatibilityRole`) sedaa mishavad, va agar movafagh bud, dovom `setAppRolePermissionsAction` ba `selected` sedaa mishavad — do request-e motavali, na yek transaction-e vahed az did-e client (agar avali movafagh va dovomi fail shavad, meta zakhire shode ama permission-ha na — ye halat-e partial-update ke user bayad dobare "ذخیره" bezanad). `onDeactivate` ye `window.confirm` migirad, ba'd `deactivateAppRoleAction` ra sedaa mizanad va agar movafagh bud be list-e role-ha bar migardad.

**Tabe va export haye asli:**
`AppRoleDetailEditor({ role })` — vorodi shamel-e id/code/nameFa/description/isSystem/isActive/compatibilityRole/permissions; success: zakhire-ye meta va/ya permission-ha ba `Alert` info-ye "ذخیره شد" va `router.refresh()`; failure: `Alert` error ba message-e Farsi; special-case: dar halat-e system role, ye `Alert` sabet-e info neshan midahad ke tozih midahad matrix ghofl ast.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/admin/users/roles/[id]/page.tsx` in ra mount mikonad. In tanha ja-i ast ke ye admin mitavanad matrix-e permission-e ye custom role ra taghir dahad — agar in component bug dashte bashad (masalan `toggle` ghalat kar konad), tanha rah-e digar-e taghir-e permission, seda-zadan-e mostaghim-e `setAppRolePermissionsAction` az ye masir-e digar (script ya API) ast.

**Vabastegi ha:**
`updateAppRoleAction`, `setAppRolePermissionsAction`, `deactivateAppRoleAction` az `lib/actions/rbac`. `PERMISSION_CATALOG`/`PERMISSION_GROUP_LABELS_FA` az catalog. `ROLE_LABELS_FA`/`STAFF_ROLES` az constants.

**Noktee mohem:**
Button-e "ذخیره" (submit) `disabled={loading || !role.isActive}` ast — yani role-e deactivate-shode digar az in UI ghabel-e edit nist (na meta, na permission), hatta agar `isSystem` false bashad; tanha rah-e "ehya" kardan-esh dasti dar DB ast chon hich action-e "reactivate" dar system tarif nashode.

---

## `components/rbac/assign-app-role-form.tsx`

**Kar chie:**
Ye form-e kootah baraye entesab-e ye AppRole be ye user-e khas — mostaghel az safhat-e RBAC, dar safhe-ye User Admin mount mishavad. State faghat `appRoleId` (default `currentAppRoleId ?? ""`), `error`, `success`, `loading` dared. `onSubmit` agar `appRoleId` khali bashad hich kari nemikonad (`return` zud-hangam); dar gheyr in soorat `assignAppRoleToUserAction(userId, { appRoleId })` sedaa mishavad. Agar movafagh bud, `success` set mishavad va `router.refresh()` (safhe-ye User Admin dobare data-ye taze migirad — role-e jadid, `compatibilityRole` sync-shode). Dropdown-e select tamam-e `roles` (prop, az `listAssignableAppRoles`) ra list mikonad, ba label-e nam + (سیستمی) agar isSystem + code.

**Tabe va export haye asli:**
`AssignAppRoleForm({ userId, currentAppRoleId, roles })` — success: `Alert` info-ye "نقش دسترسی اعمال شد" + `router.refresh()`; failure: `Alert` error ba message-e Farsi az `mapError`.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/admin/users/[id]/page.tsx` (User Admin module) in ra mount mikonad, ba `roles={assignableAppRoles}` (natijeh-ye `listAssignableAppRoles`) va `currentAppRoleId={user.appRoleId}`. Agar `listAssignableAppRoles` role-e hide-shode-ye SUPER_ADMIN ra faramush konad filter konad (bug-e farzi), in dropdown mitavanad an ra be ye actor-e gheyr-SUPER_ADMIN neshan dahad — ama az anja ke service-e `assignAppRoleToUser` khodesh mostaghelan in check ra dared, submit nahayatan `FORBIDDEN` migirad, faghat UX-e bad neshan midahad.

**Vabastegi ha:**
`assignAppRoleToUserAction` az `lib/actions/rbac`. Props-e `roles` az caller (safhe-ye User Admin) miayad, in component khodesh hich query-i nemizanad.
