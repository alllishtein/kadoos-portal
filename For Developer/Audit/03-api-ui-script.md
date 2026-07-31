# Audit — API, UI, script

## `app/api/admin/audit/route.ts`

**Kar chie:**
In route GET-e JSON feed-e admin Audit ra midahad. Aval `getCurrentUser()` identity-e zende ra migirad; agar session nadashte bashad, pasokh 401 ba `Cache-Control: private, no-store` barmigardad. Az user yek actor ba `id`, `role` va `appRoleId` sakhte mishe va `hasAuditAdminAccess(actor)` ghabl az query check mishavad; actor-e bi-ejaze 403 migirad. Faghat ba'd az in gate, query parameter-ha ba `Object.fromEntries` be `getAuditFeed` dade mishavand. Service khodesh ham `assertAuditAdmin` darad, pas route access ra zoodtar reject mikonad va service boundary ham hifz mishavad. Error-e validation/FORBIDDEN ba message-e Farsi va status 400/403, error-e nashenakhte ba log server va 500 map mishavad.

**Tabe va export haye asli:**
`GET`. Success feed JSON.

**Kojaha estefade mishe va che asari dare:**
Client fetch optional; page bishtar server getAuditFeed. Taghir filter schema → 400.

**Vabastegi ha:**
session, feed, permissions hasAuditAdminAccess.

---

## `app/api/admin/audit/export/route.ts`

**Kar chie:**
In route GET export-e CSV ledger Audit ra be surat download midahad, na JSON feed. Flow authentication va authorization an ham-ta-ye route feed ast: `getCurrentUser` session-e inactive ya nashenakhte ra 401 mikonad, actor-e kamel sakhte mishavad, va `hasAuditAdminAccess` pish az har query 403 midahad. Filter-ha az URL gerefte mishavand va `exportAuditEventsCsv(actor, filters)` range, row cap va ACL service-ra validate mikonad. Dar success, `file.stream` mostaghim dar `Response` gharar migirad ba `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment` va filename-e service; hame pasokh-ha no-store hastand ta file ya error-e hessasi cache nashavad. Validation-e row cap 10000 va range 90-rooze be payam-e raahnama-ye Farsi tabdil mishavad.

**Tabe va export haye asli:**
`GET`. Success binary CSV stream.

**Kojaha estefade mishe va che asari dare:**
AuditExportLinks href. Agar hasAuditExportAccess joda check nashe, har audit.read mitavanad export konad (ba UI copy SUPER_ADMIN — drift).

**Vabastegi ha:**
export service, session, permissions.

**Noktee mohem:**
niaz be barrasi bishtar: UI mige faghat SUPER_ADMIN; code permission audit.read/export set.

---

## `app/(app)/admin/audit/page.tsx`

**Kar chie:**
In Server Component safhe-ye `/admin/audit` ast ke feed-e admin ra ba HTML render mikonad. `requireAuth()` actor ra migirad, ba'd `hasAuditAdminAccess` ba hamun actor check mishavad; agar false bashad `redirect("/dashboard")` anjam mishavad ta safhe-ye admin ya data-ash render nashavad. SearchParams-e async await mishavand va mostaghim be `getAuditFeed` miravand, pas filter-e URL source-of-truth-e render ast. Natije baraye `AuditFilters`, `AuditExportLinks`, `AuditTable` va `AuditPagination` taghsim mishavad. Eyebrow bar asas `feed.source` ledger ya federated ra neshan midahad; agar `transitional` true bashad Alert wazeh migooyad history kamel nist. In safhe data-fetch client-side ya cache-e local nadarad.

**Tabe va export haye asli:**
Default AuditPage.

**Kojaha estefade mishe va che asari dare:**
Nav admin audit. Federated eyebrow ops ra warn mikonad.

**Vabastegi ha:**
UI audit components, feed, permissions.

---

## `app/(app)/admin/audit/[id]/page.tsx`

**Kar chie:**
In Server Component detail-e yek event ledger ra dar `/admin/audit/[id]` render mikonad. Param-e `id` dar in version Next Promise ast va bayad await shavad. Safhe aval `requireAuth` va `hasAuditAdminAccess` ra check mikonad; bar khalaf list page, actor-e bi-ejaze `notFound()` migirad na redirect, ta existence-e route ya event az URL leak nashavad. Ba actor-e mojaz `getAuditEventDetail(actor, id)` seda zade mishe; `AuditServiceError` (event-e nabood ya error-e service-controlled) ham be 404 map mishavad. Dar success, link-e bargasht be list va `AuditDetailView` render mishavad. Pas item-haye federated ke id-ashan row-e `AuditEvent` nist, agar link shavand, amdan detail ledger nadarand va 404 mishavand.

**Tabe va export haye asli:**
Default AuditDetailPage.

**Kojaha estefade mishe va che asari dare:**
Link az AuditTable admin mode. Federated item id shayad ledger nabashe → notFound.

**Vabastegi ha:**
detail service, AuditDetailView.

---

## `components/audit/audit-table.tsx`

**Kar chie:**
In component presentational array-e `AuditFeedItem` ra ya be table tabdil mikonad ya agar khali bashad Alert-e empty neshan midahad. Har radif zaman ra ba locale `fa-IR` va timezone Tehran format mikonad, module ra ba `AuditEventBadge` label/rang migirad, va summary, actor va entity ra neshan midahad. `linkMode` contract-e privacy-e component ast: dar mode `admin`, event id link-e `/admin/audit/{id}` migirad va entity href-e service ham agar mojood bashad clickable ast; dar mode `plain`, deep-link-e admin sakhte nemishavad ta feed-e profile staff ra be surface-e admin nabarad. Pas hamin component dar do context reuse mishavad bedune inke caller be surat tasadofi detail audit ra expose konad.

**Tabe va export haye asli:**
`AuditTable({ items, linkMode })`.

**Kojaha estefade mishe va che asari dare:**
admin audit page + profile activity. Agar plain admin link bedahad, staff be admin URL miravad.

**Vabastegi ha:**
AuditEventBadge, Alert, AuditFeedItem.

---

## `components/audit/audit-filters.tsx`

**Kar chie:**
In component form-e GET baraye filter-e safhe audit admin ast; hich fetch ya state client-side nadarad. `values` ke service parse va normalize karde, defaultValue-e module, actorId, from, to va pageSize mishavad, pas submit-e ba'di URL-e reproducible misazad. Module select az `AUDIT_MODULES` va label-haye markazi `AUDIT_MODULE_LABELS_FA` por mishavad; date-ha ba `DatePickerInput` vared mishavand. Field name-ha (`module`, `actorId`, `from`, `to`, `pageSize`) bayad ba schema `getAuditFeed` yeki bemanand, chon service ghalat budan range/page size ra 400 mikonad. Reset link query ra pak mikonad va be `/admin/audit` barmigardad; pagination field nadarad ta filter-e jadid az page-e ghadimi edame nadehad.

**Tabe va export haye asli:**
`AuditFilters({ values })`.

**Kojaha estefade mishe va che asari dare:**
admin audit page. Field names ba zod feed yeki.

**Vabastegi ha:**
DatePicker, dto modules/labels, AuditFeedFilters.

---

## `components/audit/audit-detail-view.tsx`

**Kar chie:**
In component faghat presentation-e `AuditEventDetail` ast va hich permission check ya query nadarad; page caller bayad detail-e authorize-shode ra pass konad. Summary va eventType dar sar-safhe, module dar `AuditEventBadge`, va field-haye actor, zaman, entity type/id va sensitivity dar definition list neshan dade mishavand. Agar `entityHref` az `buildAuditHref` mojood bashad, entity clickable mishavad; dar gheyr in soorat text mamooli mimanad. `metadataPreview` faghat preview-e sanitize/mahdood-e service ast, na metadata raw DB. Vaqti `metadataHidden` true ast (sensitivity `SENSITIVE`), component be jaye metadata Alert neshan midahad. In tafkik mohem ast: UI nabayad ba fallback JSON.stringify data-ye makhfi ra dobare ashkar konad.

**Tabe va export haye asli:**
`AuditDetailView({ detail })`.

**Kojaha estefade mishe va che asari dare:**
detail page. Taghir AuditEventDetail shape UI break.

**Vabastegi ha:**
Badge, Alert, detail type.

---

## `components/audit/audit-event-badge.tsx`

**Kar chie:**
In component yek wrapper koochak baraye namayesh-e module Audit ast ta table va detail rang va label-e yeksan dashte bashand. Voroodi `module` az union DTO miayad; component label-e Farsi ra az mapping markazi migirad va class/style-e har module ra bar asas mapping UI entekhab mikonad. Pas caller-ha niaz nadarand har dafe switch-case ya text-e module benvisand, va event-e TICKETS ya PAYROLL dar hame safhat ba haman semantics dida mishavad. Component hich access-control ya conversion-e eventType anjam nemidahad; validation-e module pish az sakht-e DTO dar service/schema ast. Agar module-e jadid be `AUDIT_MODULES` ezafe shavad, label/style mapping ham bayad update shavad ta badge fallback-e mobham ya TypeScript error ijad nakonad.

**Tabe va export haye asli:**
`AuditEventBadge({ module })`.

**Kojaha estefade mishe va che asari dare:**
table + detail view.

**Vabastegi ha:**
UI Badge, dto labels.

---

## `components/audit/audit-pagination.tsx`

**Kar chie:**
In component pagination-e server-rendered audit list ast. Az `total` va filter-haye normalize-shode tedad page-ha ra hesab mikonad; agar total dar page-e aval be andaze pageSize ya kamtar bashad, `null` barmigardad ta control-e bi-fayede render nashavad. Link-haye previous/next query-e kamel ra dobare misazand: `module`, `actorId`, `from`, `to`, `pageSize` va `page`. In kar mohem ast chon navigation nabayad filter-ha ra gom konad ya be default range bargardad. Component ba page-e current-e service kar mikonad, pas validation-e pageSize/number ra anjam nemidahad. Agar feed filter contract avaz konad, helper href ham bayad hamzaman update shavad ta link-ha data-e ghalat neshan nadahand.

**Tabe va export haye asli:**
`AuditPagination({ total, values })`.

**Kojaha estefade mishe va che asari dare:**
admin audit page.

**Vabastegi ha:**
next/link, AuditFeedFilters.

---

## `components/audit/export-links.tsx`

**Kar chie:**
In component link-e download CSV ra az filter-haye hamin feed misazad. Helper `exportHref` faghat `module` va `actorId` ra agar vojood dashte bashand, va `from`/`to` ra hamishe be `URLSearchParams` ezafe mikonad; `page` va `pageSize` amdan enteqal nemiyaband chon export kole range-e filter-shode ra migirad, na faghat safhe feli. `prefetch={false}` jaloye prefetch-e Next baraye endpoint-e attachment ra migirad. Matn UI cap-e 90 rooz va 10000 row ra be user yadavar mishavad. Label-e dastresi bayad ba implementation hamahang bashad: route alan `hasAuditAdminAccess` ra check mikonad, na `hasAuditExportAccess` ya sakhtegi-ye `SUPER_ADMIN`; pas copy nabayad claim-e motefavet besazad.

**Tabe va export haye asli:**
`AuditExportLinks({ values })`.

**Kojaha estefade mishe va che asari dare:**
admin audit page. prefetch false ta CSV cache nashe.

**Vabastegi ha:**
next/link, filters type.

**Noktee mohem:**
Copy SUPER_ADMIN vs hasAuditAdminAccess — niaz be barrasi bishtar baraye sync product copy.

---

## `scripts/audit-retention.ts`

**Kar chie:**
In CLI ops retention-e ledger `AuditEvent` ra be surat control-shode run mikonad va hich cron route ya request handler nist. `dotenv/config` env ra load mikonad; `--months=N` range-e negahdari ra tayin mikonad va `--execute` tanha switch-i ast ke dry-run default ra be delete-e vaghei tabdil mikonad. Script `AUDIT_RETENTION_ACTOR_ID` ra lazim midanad, User ra ba `id`, `role`, `appRoleId` va `isActive` load mikonad, va agar active nabashad error midahad. Ba actor va option-ha `runAuditRetention` seda mishavad; service permission audit admin, valid budan 1..120 month, cutoff UTC, count va dar execute `deleteMany` ra anjam midahad. Output faghat natije/delete count ast; script domain event table-ha ra pak nemikonad.

**Tabe va export haye asli:**
`main()` CLI.

**Kojaha estefade mishe va che asari dare:**
Ops dasti. `--execute` bedune dry-run data ledger ghadimi ra mikoshad.

**Vabastegi ha:**
prisma, runAuditRetention, env DATABASE_URL + actor id.

**Noktee mohem:**
Script role SUPER_ADMIN ra enforce nemikonad beyond isActive — assertAuditAdmin permission-based; agar actor bedune audit.read bashe FORBIDDEN.
