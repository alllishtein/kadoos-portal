# Audit — services asasi (ghesmat 1)

## `lib/services/audit/events.ts`

**Kar chie:**
In file nevisande-ye satr dar ledger jahani `AuditEvent` hastesh. Callers domain (tickets, finance, …) ba'd az success business, `appendAuditEvent` seda mizanand. Agar caller ghablan transaction Prisma dashte bashe, bayad haman `tx` ra pass konad ta domain+audit atomic bemoonand (ADR-028); agar `prisma` root pass shavad, in file khodesh `$transaction` baz mikonad. Dakhel `writeAuditEvent`: actorName az input ya lookup User.name ya fallback `auditActorName`; summary az input ya `buildAuditSummary`; searchText lowercase fa-IR az module/event/entity/id/actor/summary. Default sensitivity INTERNAL. create row ba metadata JSON optional.

**Tabe va export haye asli:**
Type `AuditDbClient`, `AppendAuditEventInput`.
`appendAuditEvent(db, input)` — success AuditEvent row. Fail: Prisma throw (transaction rollback agar dakhel tx). Edge: actorId null → actorName system-like az helper.

**Kojaha estefade mishe va che asari dare:**
Domain dual-write-ha (tickets events wrapper, finance, payroll, user-admin, rbac, crm, …) va `gap.ts`. Agar caller tx pass nakonad va ba'd domain fail konad, audit orphan momken (agar ghabl create shode) — pas pattern dorost pass kardan tx hast. Agar searchText empty bemoonad, search admin zaif mishavad.

**Vabastegi ha:**
prisma, dto helpers (`auditActorName`, `buildAuditSummary`). Chera dto: label/summary yeksan ba feed.

**Noktee mohem:**
Ledger jahani ba domain timeline joda and — in file faghat global. Domain TicketEvent hanooz vojood dare; queries federated azanha mikhoonad.

---

## `lib/services/audit/permissions.ts`

**Kar chie:**
In file boundary-e ACL Audit ra markazi mikonad ta route, page va service code-haye mokhtalef permission rule-e joda nasazand. `AuditServiceError` code-haye `FORBIDDEN`, `UNAUTHORIZED` va `VALIDATION` ra baraye map kardan be HTTP/UI negah midarad. `canAccessAuditAdmin(role)` legacy va deprecated ast, chon faghat `SUPER_ADMIN` enum ra mibinad; path-e jadid `hasAuditAdminAccess(actor)` va `hasAuditExportAccess(actor)` set-e permission ra async resolve mikonad va `audit.read` / `audit.export` ra check mikonad. `assertAuditAdmin` va `assertAuditExportAccess` same rule ra ba throw-e controlled enforce mikonand. Activity-e profile rule-e joda dare: external portal role-ha hich self/admin audit nemibinand; `canAccessProfileActivity` va assert-e an hamin product decision ADR-028 ra enforce mikonand.

**Tabe va export haye asli:**
Error class + assert/can helpers bala. Success assert: void. Fail: throw.

**Kojaha estefade mishe va che asari dare:**
feed/detail/export/activity, admin pages, profile activity page. Agar assert ra bardari, API audit open mishavad. Site feature `audit` ba RBAC intersect — permission bedune feature OFF asar nadarad.

**Vabastegi ha:**
hasPermission/hasAnyPermission resolve, isExternalPortalRole, Actor type az crm visibility.

**Noktee mohem:**
Deprecated sync canAccessAuditAdmin digar source-of-truth nist — AppRole permissions.

---

## `lib/services/audit/dto.ts`

**Kar chie:**
In file vocabulary va DTO-haye presentation-e Audit ra markazi mikonad. `AUDIT_MODULES` va label-haye FA source-e select, badge va format-e feed hastand; `AuditEntityType` type-haye entity-i ra mahdood mikonad ke mitavanand link ya summary dashte bashand. `AuditFeedItem` shape-e client-safe-e moshtarak baraye ledger va source-haye federated ast. Mapping-haye event per domain (tickets, finance, operations, payroll, recruitment, user-admin, crm, notifications, website va system) eventType-e technical ra be label/summary-e ensan-khan tabdil mikonand. `auditActorName` fallback-e actor, `buildAuditSummary` text-e default, va `buildAuditHref` URL-e entity ra az type/id/metadata misazand. Pas logic domain nabayad label Farsi ya URL hardcode konad; taghir-e entity type bayad in mapping ra ham update konad.

**Tabe va export haye asli:**
Const/types/helpers bala. `buildAuditHref` — string path admin/app. Unknown entity → fallback path ya empty (bayad dar code check — niaz be barrasi bishtar agar entity jadid).

**Kojaha estefade mishe va che asari dare:**
feed, detail, queries, UI filters/table/badge, profile activity filters. Event type jadid bedune label → summary raw englisi neshan dade mishavad.

**Vabastegi ha:**
Constants label az tickets/finance/operations/payroll/recruitment-review.

**Noktee mohem:**
Deferred modules momken zero row dashte bashand ta dual-write complete.

---

## `lib/services/audit/queries.ts`

**Kar chie:**
Adapter federated M1: haft manba domain event (TicketEvent, RecruitmentEvent, TransactionEvent, MissionEvent, SiteVisitEvent, PayrollRunEvent, PayrollAccessEvent) ra be AuditFeedItem map mikonad. Har query: filter createdAt range + optional actorId, order desc, take, count parallel. `queryAuditSources` bar asase module filter task-ha ra select mikonad (OPERATIONS=mission+visit, PAYROLL=run+access). In digar source of truth nist vaghti ledger por shavad — feed.ts decide mikonad.

**Tabe va export haye asli:**
`queryAuditSources(filters, takePerSource)` — array AuditSourceResult. Har source total + items.

**Kojaha estefade mishe va che asari dare:**
`feed.ts` federated path. Agar domain event jadid ezafe shavad ama inja na, federated feed incomplete. takePerSource = page*pageSize ta merge sort kafi bashe — geran rooye page bala.

**Vabastegi ha:**
prisma domain tables, dto summary/actorName.

**Noktee mohem:**
USER_ADMIN/CRM/WEBSITE/NOTIFICATIONS/SYSTEM dar federated nistand — faghat ledger.

---

## `lib/services/audit/feed.ts`

**Kar chie:**
In service feed-e asli admin Audit ast va source strategy ra pahan az route/page negah midarad. Aval `assertAuditAdmin(actor)` access ra enforce mikonad, ba'd Zod filter-haye module, actorId, from/to, page va pageSize (max 50) ra parse mikonad; `resolveAuditDateRange` default 30 rooz ra be UTC range tabdil mikonad. Agar `AUDIT_FEED_FEDERATED=1` bashad ya ledger `AuditEvent` khali bashad, service manabe domain-i federated ra query, merge, sort va slice mikonad; dar gheyre in halat ledger ba `skip/take` source ast. `completeHistory` hamishe false ast chon backfill guarantee nashode, va `transitional` faghat dar federated path true mishavad ta UI/ops limitation ra bebinad. Output filters ra ba `formatAuditDay` normalize mikonad ta pagination va form URL-haye reproduce-pazir dashte bashand.

**Tabe va export haye asli:**
Types AuditFeed/Filters/Source. `getAuditFeed(actor, raw)` — success feed; VALIDATION/FORBIDDEN.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/audit/route.ts`, admin audit page. Flag federated emergency — agar faramoosh ON bemoonad, hame admin federated geran mikhoonand. Ledger empty bad az migrate → federated automatic.

**Vabastegi ha:**
permissions assert, queries, range, dto, prisma, zod, env flag.

**Noktee mohem:**
Comment: pre-M2 history backfill nemishavad. completeHistory false intentional.

---

## `lib/services/audit/detail.ts`

**Kar chie:**
In service detail faghat yek row-e `AuditEvent` ledger ra baraye admin-e mojaz amade mikonad; item-haye federated history detail-e ledger nadarand. Aval `assertAuditAdmin(actor)` boundary ACL ra enforce mikonad, ba'd `findUnique` row ra migirad va missing row ra be `AuditServiceError("VALIDATION")` tabdil mikonad ta page betavanad 404 bedahad. Output label-e module/sensitivity, actorName fallback, summary, eventType va `entityHref` sakhte-shode ba `buildAuditHref` ra darad. Metadata raw hichvaght bedune filter pass nemishavad: agar sensitivity `SENSITIVE` bashad preview `null` va `metadataHidden: true` ast; dar gheyre in halat faghat ta 12 key stringify mishavad. In ceiling ham privacy va ham hajm render ra control mikonad.

**Tabe va export haye asli:**
Type AuditEventDetail. `getAuditEventDetail(actor, id)` — success detail; FORBIDDEN/VALIDATION.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/audit/[id]/page.tsx`, audit-detail-view. Federated-only events (bedune ledger id) detail nadarand — UI bayad ledger id dashte bashe.

**Vabastegi ha:**
prisma AuditEvent, permissions, dto labels/href.

**Noktee mohem:**
SENSITIVE metadata hichvaght be UI admin nemiyayad — design privacy.
