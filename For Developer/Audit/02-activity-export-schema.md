# Audit — activity, range, export, gap, retention, schema

## `lib/services/audit/activity.ts`

**Kar chie:**
In service feed-e "activity-e khodam" ra az ledger `AuditEvent` midahad, na feed-e kole admin. Aval `assertProfileActivityAccess(actor)` check mikonad ke role-haye external portal hich activity audit nabinand. Filter-ha ba Zod parse mishavand va default range 90 rooz ast; `actorId` agar dar raw input bashe va ba actor feli yeki nabashad, FORBIDDEN throw mishavad ta IDOR az tarigh querystring momken nabashad. Query Prisma hamishe `actorId: actor.id` ra ba range va module optional combine mikonad, pas caller nemitavanad scope ra avaz konad. Row-ha be `AuditFeedItem` client-safe ba entity href map mishavand. Source faghat ledger ast va `completeHistory: false` sarih migooyad event-haye domain-e ghadimi/backfill nashode lazoman dar in feed nistan.

**Tabe va export haye asli:**
Types ProfileActivityFilters/Feed. `getProfileActivity(actor, raw)` — success feed; FORBIDDEN/VALIDATION.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/profile/activity/page.tsx`, `app/api/profile/activity/route.ts`. Agar actorId force ra bardari, cross-user history leak.

**Vabastegi ha:**
permissions profile assert, range, dto, prisma AuditEvent.

**Noktee mohem:**
Federated path inja nist — ghabl az ledger por, profile activity khali bashad.

---

## `lib/services/audit/range.ts`

**Kar chie:**
In helper contract-e tarikhi markazi Audit ra negah midarad ta feed, profile activity va export har kodam range ra be yek shekl tafsir konand. Input `YYYY-MM-DD` ba parse-e UTC be shoru va payan-e haman rooz tabdil mishavad, na timezone browser; `formatAuditDay` ham output-e yeksan baraye filters/href midahad. `resolveAuditDateRange` agar from/to nabashand, range-e inclusive az `defaultDays` misazad; agar yeki nabashe ya format ghalat, `from > to` bashad, ya tool range az maxDays bozorgtar shavad, `AuditServiceError("VALIDATION")` throw mikonad. Default max 366 rooz baraye read flows ast, ama export explicit ba `maxDays: 90` seda zade mishe. In helper jaloye fargh-e subtle beyn "end of day" va pagination/filter query-ha ra migirad.

**Tabe va export haye asli:**
`MAX_AUDIT_INTERACTIVE_DAYS`, `parseAuditDay`, `formatAuditDay`, `resolveAuditDateRange`.

**Kojaha estefade mishe va che asari dare:**
feed, activity, export. Taghir max days mostaghim UI filter ra mizanad.

**Vabastegi ha:**
AuditServiceError.

**Noktee mohem:**
UTC — timezone Tehran dar parse nist; dates calendar UTC.

---

## `lib/services/audit/export.ts`

**Kar chie:**
In service CSV ra faghat az ledger `AuditEvent` misazad va baraye jelo-giri az export-e sangin do cap sakhte darad: range max 90 rooz va hadaksar 10000 row. `assertAuditAdmin(actor)` ghabl az parse/query ejra mishavad; ba vojud helper-e `hasAuditExportAccess`, implementation feli permission-e joda ra inja seda nemizanad, pas route va copy product bayad bar asas hamin contract bashe. Ba'd az resolve range va count, agar count az cap bishtar bashad VALIDATION throw mishavad ta stream-e incomplete ya memory-heavy sakhte nashavad. Select metadata raw ra nemigirad, row-ha ba header-haye Farsi va tarikhe format-shode generator CSV mishavand, va output `{ fileName, stream, total, filters }` ast. Stream response ownership-e route ast.

**Tabe va export haye asli:**
Consts MAX days/rows. `exportAuditEventsCsv(actor, raw)` — success stream object; fail FORBIDDEN/VALIDATION.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/audit/export/route.ts`, export-links UI. Agar metadata ezafe koni, PII risk. Noktee: assertAuditAdmin vs assertAuditExportAccess — har kas ba audit.read mitavanad export API ra seda bezanad agar faghat assertAdmin bashe; agar product mikhast faghat audit.export, inja niaz be barrasi bishtar dare (momken bug/policy drift).

**Vabastegi ha:**
csv createCsvStream, persian-date, range, dto labels, prisma.

---

## `lib/services/audit/csv.ts`

**Kar chie:**
In file facade-e Audit baraye utility-haye CSV ast, ama hich policy export ya access control dar khodesh nadarad. `csvCell` value ra escape/quote mikonad, `csvRow` cell-ha ra be yek line tabdil mikonad, va `createCsvStream` generator-e line-ha ra be stream-e response-compatible tabdil mikonad; hame az `lib/utils/csv-stream` re-export mishavand. Hadaf in ast ke service-ha-ye Audit az path-e domain-i import konand va contract CSV dar yek ja peyda bashad, bedune duplicate kardan escape logic. Agar delimiter, BOM, quote semantics ya streaming implementation taghir konad, source asli bayad test/update shavad; in barrel khodash hich transform, validation ya buffer-e file anjam nemidahad.

**Tabe va export haye asli:**
Haman utils. Behavior dar Shared utils.

**Kojaha estefade mishe va che asari dare:**
export.ts. Taghir utils CSV hame export-haye audit (va digar modules ke mostaghim utils) asar.

**Vabastegi ha:**
Shared csv-stream — chera re-export: stable import path audit.

---

## `lib/services/audit/gap.ts`

**Kar chie:**
In helper bridge-e domain-haee ast ke event table-e mokhtas-e khod ra nadarand, baraye mesal USER_ADMIN, CRM_ADMIN, NOTIFICATIONS va WEBSITE. Caller `appendGapAuditEvent` ra pas az mutation business va preferably ba haman Prisma transaction seda mizanad; helper input ra be `appendAuditEvent` tabdil mikonad ta summary az vocabulary markazi sakhte shavad va shape ledger yeksan bemanad. Sensitivity default baraye USER_ADMIN `SENSITIVE` ast ta metadata/detail be surat pishfarz mahfooztar handle shavad; domain-haye digar `INTERNAL` migirand magar caller explicit value bedahad. In operation fail-closed ast: transaction caller bayad fail shavad agar audit write nashavad, pas domain nabayad event ra best-effort ya bad az commit be surat joda run konad.

**Tabe va export haye asli:**
`appendGapAuditEvent(db, input)` — success AuditEvent.

**Kojaha estefade mishe va che asari dare:**
Profile update/avatar/files, user-admin, crm-admin, website, notifications admin. Agar call nashe, gap domain dar ledger nist.

**Vabastegi ha:**
events.appendAuditEvent, dto buildAuditSummary.

**Noktee mohem:**
Name «gap» yani por kardan module-ha-yi ke dual-write domain timeline nadarand.

---

## `lib/services/audit/retention.ts`

**Kar chie:**
In service lifecycle retention ra faghat bar rooye ledger `AuditEvent` ejra mikonad; hich `TicketEvent`, `PayrollRunEvent` ya domain event table-e digari delete nemishavad. Actor bayad az `assertAuditAdmin` oboor konad. `dryRun` pishfarz true ast, pas caller ta vaghti explicit `false` nadahad faghat count-e row-haye ghadimi ra migirad. Tedad mah az option, ba'd `AUDIT_RETENTION_MONTHS`, va dar akhar default 36 miayad; range 1 ta 120 validate mishavad. Cutoff ba UTC hesab mishavad va `occurredAt < cutoff` criterion-e retention ast, na `createdAt`. Faghat dar execute, `deleteMany` ejra va count-e delete report mishavad. In service scheduler nist; script ops ownership-e zamanbandi va confirm-e execute ra darad.

**Tabe va export haye asli:**
`DEFAULT_AUDIT_RETENTION_MONTHS`, `runAuditRetention(actor, options)` — result counts.

**Kojaha estefade mishe va che asari dare:**
`scripts/audit-retention.ts`. Agar dryRun false eshtebah, history ledger pak mishavad.

**Vabastegi ha:**
prisma, permissions assert.

**Noktee mohem:**
Default dry-run safe. Domain timelines surviving.

---

## `prisma/schema.prisma` (AuditEvent + enums)

**Kar chie:**
In ghesmat schema vocabulary persistence-e Audit ra tarif mikonad. Enum `AuditModule` source category-e event-ha ast va `AuditSensitivity` (`PUBLIC`, `INTERNAL`, `SENSITIVE`) mige detail/metadata cheghadr bayad mahfooz bemanad. `AuditEvent` module, eventType, entityType/entityId, actorId optional, actorName denormalized, occurredAt, summary, searchText, metadata JSON va sensitivity default INTERNAL ra negah midarad. `actorId` ba SetNull design shode ta pak shodan user tarikhche ra nakahad, va actorName ham context-e insani ra negah darad. `createdAt` az `occurredAt` jodast ta event-i ke ba delay import mishavad timeline-e vaghei ra az dast nadahad. Index-ha query-haye feed/export/search ra support mikonand; taghir field/index bayad ba service select/filter va migration additive hamahang bemanad.

**Tabe va export haye asli:**
Prisma models/enums.

**Kojaha estefade mishe va che asari dare:**
Kolle audit services + search adapter. Index hazf = query geran.

**Vabastegi ha:**
User relation optional.

**Noktee mohem:**
actorName denormalized ta bad az delete user label bemoonad.
