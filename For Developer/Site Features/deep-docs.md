# Site Features — mostanadat kamel (omgh jadid)

## `prisma/schema.prisma` (model `SiteFeatureFlag`)

**Kar chie:**
In ghesmat az schema yek jadval koochak baraye flag-haye sathe-site tarif mikonad. Har satr yek modul/product area ra ba `key` string be onvan primary key negah midarad (mesle `tickets`, `payroll`). Field `enabled` mige aya in modul baraye customer/deployment faal ast ya na; default schema `false` ast ama seed/ensure dar service ba list default-haye product gahi true create mikonad. `updatedAt` automatic, `updatedById` optional id-e SUPER_ADMIN ke akharin taghir ra dade (FK sarih be User dar in model nist — faghat string). In model permission-haye RBAC ra jabeja nemikonad; balke ba intersection, permission set-e gheyr-SUPER_ADMIN ra filter mikonad.

**Tabe va export haye asli:**
Model `SiteFeatureFlag` — Prisma Client: `prisma.siteFeatureFlag`. Amaliat-ha: findMany, createMany, upsert. Success: row-ha. Edge: key gheyr-known dar DB momken ast bemoonad ama service faghat `SITE_FEATURE_KEYS` ra peiyade mikonad.

**Kojaha estefade mishe va che asari dare:**
`lib/services/site-features/index.ts` kolle CRUD/read. Agar soton `enabled` ra rename koni bedune migrate, runtime break. Agar `key` digar @id nabashe, upsert `where: { key }` shekast mikonad.

**Vabastegi ha:**
Prisma schema root. Migration `20260728010000_managing_director_site_features` (dar Shared list) table ra misazad.

**Noktee mohem:**
`updatedById` relation Prisma be User nadarad — intentional soft reference. Default DB false ba DEFAULT_ENABLED dar code tavali shodan-esh ra `ensureSiteFeatureDefaults` hall mikonad.

---

## `lib/constants/site-features.ts`

**Kar chie:**
In file source-of-truth client-safe baraye list feature key-ha, label Farsi admin UI, default ON baraye deployment jadid, va map az har feature be permission key-haye catalog RBAC. Comment mige SUPER_ADMIN inha ra toggle mikonad va permission set-e gheyr-SA ba enabled features intersect mishavad. `SITE_FEATURE_KEYS` 14 key sabet (includes `team_tasks`). `DEFAULT_ENABLED_SITE_FEATURES` 9 key (tickets, notifications, recruitment, organizations, users, rbac, forms, messenger, team_tasks) — finance/payroll/operations/audit/website default OFF. `FEATURE_PERMISSION_MAP` har key ra be array PermissionKey map mikonad (mesle tickets → tickets.read_* + create + manage + dashboard.tickets). `isSiteFeatureKey` type guard string.

**Tabe va export haye asli:**
`SITE_FEATURE_KEYS`, type `SiteFeatureKey`, `SITE_FEATURE_LABELS_FA`, `DEFAULT_ENABLED_SITE_FEATURES`, `FEATURE_PERMISSION_MAP`, `isSiteFeatureKey(value)`. Success type guard: true/false. Map incomplete yani permission-ha hichvaght ba feature ONham allow nemishan — bug product.

**Kojaha estefade mishe va che asari dare:**
`lib/services/site-features/index.ts` va `admin.ts`, UI admin, actions. RBAC resolve ehtemalan `getPermissionKeysAllowedByFeatures` ra seda mizanad ke az in map use mikonad. Agar ye permission jadid be catalog ezafe koni ama be map nazani, ba feature ON ham block mishavad. Agar labelFa avaz she, faqat UI admin.

**Vabastegi ha:**
Type `PermissionKey` az catalog RBAC — bayad string-ha ba catalog yeki bashand; dar gheyr TypeScript error.

**Noktee mohem:**
In file dar client bundle ham mitavanad biayad (constants); secret nadarad. Taghir DEFAULT_ENABLED faghat rooye row-haye *jadid* ke ensure create mikonad asar dare, na row-haye mowjood.

---

## `lib/services/site-features/index.ts`

**Kar chie:**
Service asli runtime. Cache in-memory process-local ba TTL 5 sanie baraye set-e enabled keys — ta har request permission resolve DB ra spam nakonad. `invalidateSiteFeatureCache` cache ra null mikonad bad az write. `ensureSiteFeatureDefaults`: key-haye missing az SITE_FEATURE_KEYS ra createMany mikonad ba enabled=default list; skipDuplicates; invalidate. `getEnabledSiteFeatures`: agar cache fresh, hamoon; else ensure + findMany enabled=true + filter be known keys + cache. `listSiteFeatures`: ensure + hame row-ha ordered; baraye har SITE_FEATURE_KEYS yek DTO (enabled az row ya default, updatedAt/By). `setSiteFeatureEnabled`: upsert ba actorId + invalidate. `getPermissionKeysAllowedByFeatures`: az enabled features, permission-ha ra jam mikonad; **hamishe** `search.global` ra ezafe mikonad (hatta agar hich feature ON nabashe). `isSiteFeatureEnabled(key)` helper boolean.

**Tabe va export haye asli:**
`invalidateSiteFeatureCache()` — side effect cache clear; return void.
`ensureSiteFeatureDefaults()` — idempotent seed rows.
`getEnabledSiteFeatures()` — ReadonlySet keys; cache hit/miss.
`listSiteFeatures()` — array DTO baraye admin.
`setSiteFeatureEnabled(key, enabled, actorId)` — upsert; fail Prisma throw.
`getPermissionKeysAllowedByFeatures()` — ReadonlySet PermissionKey; always includes `search.global` and `tasks.self` (personal Tasks M1 — not feature-flag gated).
`isSiteFeatureEnabled(key)` — boolean.

**Kojaha estefade mishe va che asari dare:**
`admin.ts` list/set. `lib/auth/permissions/resolve.ts` mostaghim `getPermissionKeysAllowedByFeatures` ra seda mizanad ta permission set-e gheyr-SUPER_ADMIN ra ba feature-haye faal intersect konad — agar in intersection ra bardari, disable kardan feature digar API/service dastresi ra nemibandad. `app/(app)/layout.tsx` `getEnabledSiteFeatures` ra seda mizanad ta nav/sidebar module-ha ra neshan dahad ya penhan konad. Cache 5 sanie yani bad az toggle ta chand sanie shayad permission ya nav kohne bemoonad — tradeoff load.

**Vabastegi ha:**
prisma, constants site-features, PermissionKey type. Cache module-level — dar multi-instance serverless har instance cache joda dare (eventual consistency).

**Noktee mohem:**
`search.global` hard always-allow: product decision ta search kamelan ba feature flag namire. SUPER_ADMIN path dar resolve ehtemalan full set midahad bedune intersection — in file intersection raw material ra midahad.

---

## `lib/services/site-features/admin.ts`

**Kar chie:**
Layer ACL baraye admin UI: faghat `actor.role === "SUPER_ADMIN"` (legacy role enum, na faghat permission rbac.manage). `listSiteFeaturesForAdmin` assert + list + labelFa. `updateSiteFeatureForAdmin` assert + validate key ba isSiteFeatureKey + setSiteFeatureEnabled + `resolvePermissionSet(actor)` seda mizanad ta path resolver warm/consistency baraye SA, ba'd list tazee barmigardune. Error class ba code FORBIDDEN ya VALIDATION.

**Tabe va export haye asli:**
`SiteFeatureServiceError` — message + code.
`listSiteFeaturesForAdmin(actor)` — success rows ba label; fail FORBIDDEN throw.
`updateSiteFeatureForAdmin(actor, key, enabled)` — success list tazee; VALIDATION agar key bad; FORBIDDEN agar na-SA.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/site-features.ts`, `app/(app)/admin/site-features/page.tsx`. Agar assert ra be permission-based avaz koni bedune SA role, shayad MD ba rbac.manage toggle konad — alan mamnoo. Agar resolvePermissionSet ba'd az update seda nazani, SA cache permission shayad inconsistent bemoonad (comment file ham in ra miguyad).

**Vabastegi ha:**
`resolvePermissionSet` az RBAC — chera: touch resolver bad az cache bust. `list/set` az index service. constants baraye label va type guard.

**Noktee mohem:**
Gate ba `role !== "SUPER_ADMIN"` sakhte shode — AppRole permission tanha kafi nist. In ba page redirect hamahang ast.

---

## `lib/actions/site-features.ts`

**Kar chie:**
Server Actions baraye client UI. `listSiteFeaturesAction`: getCurrentUser; nabood → `{ ok:false, message Unauthorized }`; else listSiteFeaturesForAdmin; SiteFeatureServiceError → ok false ba message/code; error digar rethrow. `setSiteFeatureAction(key, enabled)`: hamin pattern + bad az success `revalidatePath("/admin/site-features")` va `revalidatePath("/", "layout")` ta nav/layout permission-dependent refresh she.

**Tabe va export haye asli:**
`listSiteFeaturesAction()`, `setSiteFeatureAction(key, enabled)` — result discriminated union ok true/false.

**Kojaha estefade mishe va che asari dare:**
`components/site-features/site-features-admin.tsx` toggle. Agar revalidate layout ra bardari, sidebar shayad ta navigation ba'd feature disable ra neshan dahad. Agar Unauthorized ra throw koni be jaye return, client error handling avaz mishavad.

**Vabastegi ha:**
session getCurrentUser, admin service, next/cache revalidatePath.

**Noktee mohem:**
Action khodesh SUPER_ADMIN check nemikonad — service mikonad. Double gate ba page.

---

## `app/(app)/admin/site-features/page.tsx`

**Kar chie:**
In Server Component route-e `/admin/site-features` control panel flag-haye product ra render mikonad. `getCurrentUser()` identity-e active ra migirad; agar user nabood ya legacy `role`-ash `SUPER_ADMIN` nabashad, mostaghim be `/dashboard` redirect mishavad va safhe 403 ya data list render nemikonad. Ba actor-e mojaz, `listSiteFeaturesForAdmin` seda zade mishe ta service ham role gate-e khod ra dobare enforce konad va row-ha ra ba label-e UI barmigardanad. `SectionHeader` context-e Farsi/administrator ra neshan midahad va `SiteFeaturesAdmin` initialFeatures-e server-ra masraf mikonad. In page client fetch ya mutation nadarad; toggle-ha dar Server Action anjam mishavand. Role check sakhte intentional ast: `rbac.manage` ya custom AppRole be tanhayi ejaze toggle-e product-level nemidahad.

**Tabe va export haye asli:**
Default page component. Success: HTML admin. Fail auth: redirect.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/site-features` az nav (agar link bashad). Agar redirect ra bardari, UI baste load mishavad ama action FORBIDDEN midahad. Agar list ra client-only koni, flash empty.

**Vabastegi ha:**
SiteFeaturesAdmin, SectionHeader, session, admin list service.

**Noktee mohem:**
Ham role check page, ham service — defense in depth.

---

## `components/site-features/site-features-admin.tsx`

**Kar chie:**
In Client Component list-e interactive flag-ha ra az `initialFeatures` dar state negah midarad. Har checkbox controlled ast: `checked` az state miayad va `onChange` dar `startTransition` `setSiteFeatureAction(key, checked)` ra seda mizanad. Ta javab server, pending hame checkbox-ha ra disable mikonad; component optimistic state set nemikonad, pas UI flag-e jadid ra faghat bad az success bebinad. Result `ok: false` message-e service/action ra dar Alert neshan midahad va list-e ghabli hifz mishavad; result `ok: true` kole array-e barghashte ra replace mikonad ta updated flag-ha ba source server sync bashand. Har row label Farsi, key-e monospace va status text darad. Component hich ACL ya cache invalidation anjam nemidahad; an responsibility action/service ast.

**Tabe va export haye asli:**
`SiteFeaturesAdmin({ initialFeatures })`. Success toggle: list sync ba server. Fail: error string, list ghabli (optimistic nist — ta javab server checked avaz nemishavad az onChange... wait, onChange checked={feature.enabled} az state; ta result, state kohne — ama browser checkbox momken ephemeral neshan dahad; ba'd re-render az state. Dar asl controlled: checked az state, pas ta server ok, UI avaz nemishavad unless... onChange seda mishe ama setState faghat bad az ok — pas checkbox controlled barmigarde be ghabli. Khob.

**Kojaha estefade mishe va che asari dare:**
Faghat site-features page. Agar action shape avaz she, map result.data shekast. Optimistic UI nist — double click pending disable shode.

**Vabastegi ha:**
Alert UI, setSiteFeatureAction, type SiteFeatureKey.

**Noktee mohem:**
updatedAt/updatedBy dar UI neshan dade nemishavad — faghat enable flag.

---

## `lib/constants/site-feature-routes.ts` + `lib/auth/site-feature-gate.ts`

**Kar chie:**
Nav hide kafi nist. In do file path-haye authenticated (page + admin API) ra be `SiteFeatureKey` map mikonan (`resolveSiteFeatureForPath`, longest prefix). `app/(app)/layout.tsx` az header `x-pathname` (middleware set mikone) feature-e lazeme path ra migirad va agar flag OFF bashad va actor SUPER_ADMIN nabashad, be `/dashboard` redirect mikonad — URL mostaghim ham baste ast. `lib/api/session-actor.ts` (`requireSessionActor`) hamin gate ra baraye API 403 (`FEATURE_DISABLED`) apply mikonad. Public `/api/website/*` rooye map nist. Membership-e Website CMS digar feature `website` OFF ra bypass nemikonad (`canAccessWebsiteCmsAsync` / `resolveWebsiteCapabilities`).

**Verify:** `npx tsx scripts/verify-site-feature-routes.ts` (bedune DB). Path-e module-e jadid bayad be `SITE_FEATURE_PATH_PREFIXES` ezafe shavad.
