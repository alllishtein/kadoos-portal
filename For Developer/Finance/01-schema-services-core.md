# Finance — schema va service-haye core (ghesmat 1)

In file schema-e Prisma-e Finance va service-haye core-e ledger (transactions, queries, repository, permissions, events, notes, files, notify, errors) ra tozih midahad. Label-ha kamelan Finglish-an.

**Cross-links (na file-e TODO-e mostaghim-e in module):** Do masir-e birun-e Finance be in ledger vasl mishavand, faghat be onvan-e ettela'at-e zamineh zekr mishavand na be onvan-e `##`-e mostaghil, chon khodeshun file-e checkbox-e in module nistand. (1) Payroll pay-posting (`lib/services/payroll/runs/posting.ts` va `void.ts`) mostaghim az `lib/services/financial/repository.ts` va `events.ts` estefade mikonad ta radif-haye khodkar-e `source: PAYROLL` besazad va void konad — mostanad-e komel-e in do file dar `For Developer/Payroll/` ast. (2) Global Search adapter (`lib/services/search/adapters/finance.ts`) mostaghim `prisma.transaction.findMany` mizanad baraye jostoju-ye sarasari-e system — mostanad-e komel dar `For Developer/Global Search/` ast.

## `prisma/schema.prisma` — model-ha va enum-haye Finance

**Kar chie:**
Bakhsh-e `Financial` dar schema chahar model dare: `Transaction` (satr-e asli-e ledger), `TransactionFile` (payment-ha zamime shode), `TransactionNote` (yaddasht-haye internal), va `TransactionEvent` (audit trail-e domain-specific). `Transaction` har radif ra ba `transactionNumber` unique (format `TRX-000001`, dar `repository.ts` sakhte mishe) shenasaee mikone. `type` ya `INCOME` ya `EXPENSE` ast, va bar asas-e in, `incomeCategory` ya `expenseCategory` (har do optional, exclusive) por mishe. `source` default `MANUAL` ast vali `PAYROLL` ham darad — in yani in radif tavassot-e payroll pay-posting sakhte shode, na dast-e ensani dar UI-e Finance. `payrollRunId` unique ast: yani be-ezaye har payroll run, hadeaksar yek radif ledger vojood dare — comment-e schema sarih mige in field ra faghat payroll pay-posting (P4) por mikone. `paymentMethod` ya `CHECK` ya `CASH` ast; agar `CHECK` bashad, `checkDueDate` bayad set beshe (in rule dar service, na schema, enforce mishavad). `voidedAt`/`voidedById` soft-void hastand — hich radif hargez hard-delete nemishavad, faghat void flag mikhorad. `companyId`/`companyLabel` do rah baraye label kardan-e tarafeyn-e transaction hastand: agar `Company` vaghei vojood dashte bashad `companyId` set mishe, dar gheyr in soorat `companyLabel` free-text ast (masalan baraye tarafeyn-e khareji az sistem CRM). `TransactionFile`/`TransactionNote`/`TransactionEvent` hame `onDelete: Cascade` az `Transaction` daran — yani agar radif asli hard-delete beshe (dar amal nemishavad chon soft-void ast), zamayem va yaddasht-ha va event-ha ham pak mishavand. `TransactionEvent.actor` ba `onDelete: SetNull` ast chon user mitune pak beshe vali tarikhche-e event bayad bemune. Enum-haye `IncomeCategory`/`ExpenseCategory` mahdud va sabet hastand (masalan `OWNER_PAYMENT`, `STAFF_SALARY`) — ezafe kardan category jadid niaz be migration darad.

**Tabe va export haye asli:**
`Transaction` — model asli, unique-e `transactionNumber` va `payrollRunId`; index-hayash rooye `type+createdAt`, `checkDueDate`, `companyId`, `createdById`, `projectId`, `source`, `voidedAt` baraye query-haye list/report/counters hastand.
`TransactionFile` — path-e storage, `mimeType`, `sizeBytes`, `uploadedById`; `onDelete: Cascade` az transaction.
`TransactionNote` — `body` free-text, `authorId`; index rooye `transactionId+createdAt` baraye order kardan-e timeline.
`TransactionEvent` — `type` az enum `TransactionEventType` (`CREATED`, `UPDATED`, `NOTE_ADDED`, `NOTE_UPDATED`, `FILE_ADDED`, `FILE_REMOVED`, `VOIDED`) va `meta` Json azad baraye jozyiat.
Enum `TransactionType`, `PaymentMethod`, `IncomeCategory`, `ExpenseCategory`, `TransactionSource` — hame dar `@prisma/client` generate mishavand va dar Zod schema-ha (`lib/validations/finance.ts`) va service-ha reference mishavand.

**Kojaha estefade mishe va che asari dare:**
`lib/services/financial/*` hame CRUD-e in model-ha ra anjam midahand. `lib/services/payroll/runs/posting.ts` mostaghim `Transaction` misazad ba `source: PAYROLL` va `payrollRunId` — agar in unique constraint bardashte beshe, momkene chandin ledger row baraye yek run sakhte beshe (double-posting). `lib/services/search/adapters/finance.ts` mostaghim `prisma.transaction.findMany` mizanad baraye Global Search. `lib/services/dashboard/*` az `Transaction` baraye counters va chart-e trend estefade mikonad. Agar `voidedAt` index pak beshe, filter-haye "ghair voided" dar list/counters kond mishavand.

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — in bakhsh-e mahz-e Prisma schema ast. Vabastegi-e ma'kus: taghrian-e tamam-e service-haye `lib/services/financial/*`, `lib/services/payroll/runs/posting.ts` va `void.ts`, `lib/services/search/adapters/finance.ts`, va `lib/services/dashboard/*` be in model-ha vabaste hastand.

**Noktee mohem:**
`amount` az no' `Decimal(18, 0)` ast — yani hich raghm-e a'shari zakhire nemishavad (Toman-e sahih, na fractional). Har jaye ke amount ba `Number()` cast mishavad (masalan dar `queries.ts` counters), deghat konid ke baraye adad-haye kheyli bozorg momken ast precision-e JS float az dast beravad — dar amal baraye Toman-e mo'amelat-e in system masaleh nist, vali baraye export/report bayad in ra dar zehn dasht.

---

## `lib/services/financial/errors.ts`

**Kar chie:**
Tak-class `FinancialServiceError` ke Error-e ma'muli ra extend mikonad va yek `code`-e sabet az union (`FORBIDDEN`, `NOT_FOUND`, `VALIDATION`, `VOIDED`, `UNAUTHORIZED`) ezafe mikonad. Hadaf in ast ke layer-e API betavanad ba `instanceof` check va `error.code` be HTTP status-e monaseb map konad, bedune parse kardan-e message-e string. Message-e ersali be constructor (masalan `"Forbidden"`, `"Not found"`) mostaghim be user namayesh dade nemishavad — layer-haye bala-tar (`lib/actions/financial.ts` va `lib/api/financial.ts`) mostaghim be `error.code` negah mikonand va khodeshun tasmim migirand che HTTP status ya che matn-e Farsi namayesh dade beshavad, pas hamun `code` ast ke ma'na-ye vaghei ra hamal mikonad, na `message`-e English-e dakheli. In tarahi baes mishavad taghir-e text-e namayeshi (masalan tarjome ya ta'ghir-e lahn-e payam) hich vaght niaz be taghir-e in class nadashte bashad — faghat consumer-e error bayad be-roz beshavad.

**Tabe va export haye asli:**
`FinancialServiceError` — class-e error. `new FinancialServiceError(message, code)`. Success/failure na'i darad chon khodesh yek exception ast, na yek function-e amali; har jaye "throw" mishavad yani "in operation shekast khord".

**Kojaha estefade mishe va che asari dare:**
Tamam-e `lib/services/financial/*.ts` (transactions, queries, notes, files) in error ra throw mikonand. `app/api/admin/financial/**/route.ts` in error-ha ra catch mikonand va bar asas-e `code` be status-e HTTP (401/403/404/409/422) map mikonand — agar in mapping ezafe/hazf beshe, client-e UI response-e ghalat migirad (masalan 500 be jaye 422).

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — mahz `Error` native-e JS.

**Noktee mohem:**
`code` az type union sabet ast, na string-e azad — agar code-e jadid lazem beshe (masalan `CONFLICT` baraye payroll-linked void), bayad avval union ra gostaresh dad va sepas API mapping ra check kard.

---

## `lib/services/financial/permissions.ts`

**Kar chie:**
Layer-e authorization-e Finance ke ravesh-e sync-e ghadimi ra ba ravesh-e async-e jadid (RBAC-based) hamzaman negah midarad. Tavabe-e `@deprecated` (`canAccessFinance`, `canAccessFinancialReports`, `canExportFinance`) mostaghim `role` legacy ra check mikonand (`SUPER_ADMIN`, `ACCOUNTANT`, `FINANCE_MANAGER`) va baraye call-site-haye sync (masalan dashboard widgets) hanuz be kar miravand ta refactor-e komel be RBAC anjam nashode. Tavabe-e jadid (`hasFinanceAccess`, `hasFinanceReportsAccess`, `hasFinanceExportAccess`) az `hasAnyPermission`/`hasPermission` (RBAC resolve) estefade mikonand va permission key-haye `finance.read`, `finance.write`, `finance.export` ra check mikonand — in yani dastresi digar faghat vabaste be role-e sabet nist, balke az jadval-e RBAC (App Role → Permission) miayad. `assertFinanceAccess`/`assertReportsAccess`/`assertFinanceExportAccess` wrapper-haye throw-e mostaghim hastand ke agar check fail beshe, `FinancialServiceError("Forbidden", "FORBIDDEN")` mizanand.

**Tabe va export haye asli:**
`canAccessFinance(role)` (deprecated, sync) — `true`/`false` faghat bar asas-e role legacy.
`canAccessFinancialReports(role)` (deprecated) — faghat `SUPER_ADMIN`/`FINANCE_MANAGER`.
`canExportFinance(role)` (deprecated) — alias-e `canAccessFinance`.
`hasFinanceAccess(actor)` — Promise<boolean>; `true` agar actor `finance.read` ya `finance.write` dashte bashad.
`hasFinanceReportsAccess(actor)` — `true` agar `finance.export` ya `finance.read` dashte bashad.
`hasFinanceExportAccess(actor)` — `true` faghat agar `finance.export` dashte bashad.
`assertFinanceAccess(actor)` — success: bedune return khas (void); failure: throw `FinancialServiceError("Forbidden", "FORBIDDEN")`.
`assertReportsAccess(actor)` / `assertFinanceExportAccess(actor)` — hamin pattern baraye report va export.

**Kojaha estefade mishe va che asari dare:**
`lib/services/financial/transactions.ts`, `queries.ts`, `notes.ts`, `files.ts` hame dar avval-e har operation `assertFinanceAccess` seda mizanand — agar in hazf beshe, har user-e login-shode betune ledger ra bekhoone/benevisad. `lib/services/financial/reports/*` az `assertReportsAccess`/`assertFinanceExportAccess` estefade mikonand. `lib/services/dashboard/permissions.ts` va `charts.ts` az nesghe-ye deprecated va jadid ham estefade mikonand — `canViewFinanceWidget` (deprecated) hanuz dar jaee call mishavad, dar hali ke `hasFinanceWidgetAccess` (jadid, permission key `dashboard.finance`) tarjih dade mishavad.

**Vabastegi ha:**
`hasAnyPermission`/`hasPermission` az `@/lib/auth/permissions/resolve` — moteghayer-e asli-e RBAC ke jadval-e App Role → Permission ra resolve mikonad. `Actor` type az `@/lib/services/crm/visibility` — shape-e minimal-e user (id, role) ke service-ha ehtiyaj darand. `FinancialServiceError` baraye throw-e yeksan.

**Noktee mohem:**
Do system-e hamzaman (role-based deprecated + RBAC permission-based) dar in file vojood dare — [niaz be barrasi bishtar] ke aya migration-e komel be RBAC baraye tamam-e call site-ha barnameh-rizi shode, chon tavabe-e deprecated hanuz active hastand va agar RBAC permission-e "finance.read" az yek role hazf beshe vali role hanuz dar `canAccessFinance` hardcode bashad, do masir natije-ye mokhtalef midahand.

---

## `lib/services/financial/repository.ts`

**Kar chie:**
Layer-e paeen-tarin-e dastresi be database baraye `Transaction` — hich business rule (validation, permission) inja nist, faghat Prisma query-haye khales. `transactionDetailInclude` yek `satisfies Prisma.TransactionInclude` object ast ke shape-e komel-e "detail view" ra ta'rif mikonad: company, project (select mahdud), createdBy/voidedBy (select mahdud baraye jelogiri az leak-e field-haye ezafe mesle password), va relation-haye files/notes/events har kodam ordered va ba include-e author/uploader/actor. `nextTransactionNumber` akharin `transactionNumber` ra peida mikonad, regex `^TRX-(\d+)$` ra rooyash run mikonad, va adad ra +1 karde ba `padStart(6, "0")` format mikonad — agar hich radif nabashad, az `TRX-000001` shoru mishavad.

**Tabe va export haye asli:**
`transactionDetailInclude` — Prisma include object, reuse mishavad dar hameye jaeei ke "full detail" lazem ast (get, create, update, void, notes, files).
`findTransactionById(db, id)` — success: radif ba include-e komel (ya `null` agar nabashad). Failure: throw nemikonad, mostaghim `null` barmigardand agar peida nashe — caller (masalan `queries.ts`) bayad khodesh check kone va `FinancialServiceError("Not found")` bezanad.
`nextTransactionNumber(db)` — string-e formatted-e badi (`TRX-000007`). Race condition momken ast agar do request hamzaman seda bezanand — `posting.ts` in ra ba retry-on-P2002 handle mikonad (bebin below).
`TransactionCreateData` — type-e vorodi baraye `createTransactionRecord`.
`createTransactionRecord(db, data)` — success: radif-e Transaction-e taze sakhte shode (bedune include). Failure: Prisma error (masalan unique constraint) mostaghim throw mishavad, caller bayad handle konad.
`updateTransactionRecord(db, id, data)` — success: radif update-shode. Failure: Prisma error agar `id` vojood nadashte bashad (`P2025`) ya constraint-e digar.

**Kojaha estefade mishe va che asari dare:**
`lib/services/financial/transactions.ts`, `notes.ts`, `files.ts` hame `findTransactionById` ra baraye "reload after mutation" seda mizanand — pattern-e commit in ast ke har mutation dar akhar-e `$transaction` dobare radif-e komel ra bar migardanad ta UI/response hamishe fresh bashad. `lib/services/payroll/runs/posting.ts` mostaghim `createTransactionRecord` va `nextTransactionNumber` ra seda mizanad baraye sakht-e ledger row-e payroll — in yani do masir-e mostaghil (Finance manual + Payroll auto) az hamin repository-e moshtarek obur mikonand ta transactionNumber sequence yeksan bemanad. Agar `transactionDetailInclude` taghir konad (masalan field-e jadid ezafe/hazf beshe), tamam-e in call site-ha (create/update/void/notes/files) shape-e response-eshan avaz mishavad.

**Vabastegi ha:**
`DbClient` type az `@/lib/services/recruitment/repository` — in yek type-e moshtarek ast ke ya `PrismaClient` ya `Prisma.TransactionClient` mipazirad, ta tavabe hamishe kar konand chah dakhel-e transaction chah biroon.

**Noktee mohem:**
`nextTransactionNumber` khodesh atomic nist — agar do request hamzaman seda bezanand, mitavanand adad-e yeksan bebinand. Baraye Finance manual (`transactions.ts`), in dar dakhel-e `prisma.$transaction` seda zade mishavad vali hanuz race-e nadir mojood ast [niaz be barrasi bishtar]; baraye Payroll posting, `posting.ts` explicit retry-on-unique-violation darad chon payrollRunId unique ast va collision-e transactionNumber momken ast dar bar-e nadir P2002 bedahad.

---

## `lib/services/financial/events.ts`

**Kar chie:**
Domain event log-e Finance ra minevisad va hamzaman be audit trail-e system-wide vasl mikonad. `writeTransactionEvent` (private) yek `TransactionEvent` misazad va bala-fasele ba `appendAuditEvent` (az `lib/services/audit/events`) yek copy-e khalase be audit log-e general-e system ezafe mikonad ba `module: "FINANCE"` va `sensitivity: "INTERNAL"`. `appendTransactionEvent` (public) yek logic-e mohem darad: agar `db` hamun `prisma` client-e sarasari bashad (na yek transaction client), khodesh yek `$transaction` jadid misazad dor-e nevesht-e event — chon `writeTransactionEvent` az `Prisma.TransactionClient` estefade mikonad. Agar `db` az ghabl yek transaction client bashad (masalan caller dakhel-e `prisma.$transaction` hast), mostaghim ba hamun transaction event ra minevisad ta atomicity-e "mutation + event" hefz beshe.

**Tabe va export haye asli:**
`appendTransactionEvent(db, input)` — success: `TransactionEvent` sakhte shode barmigarde. Failure: agar `transactionId` vojood nadashte bashad, Prisma foreign key error throw mishavad (caller bayad az ghabl vojood-e transaction ra check karde bashad — hame call site-ha in kar ro mikonand).
`listTransactionEvents(db, transactionId)` — success: array-e event-ha, ordered be `createdAt` sepas `id` (baraye stable ordering vaghti do event ham-zaman sabet mishavand), ba include-e actor. Failure na'i nadarad — agar transactionId vojood nadashte bashad, array-e khali barmigardad.

**Kojaha estefade mishe va che asari dare:**
Har tabe-e mutating dar `transactions.ts`, `notes.ts`, `files.ts`, va `payroll/runs/posting.ts`/`void.ts` badaz har taghir (create/update/void/note/file) in ra seda mizanand ta timeline-e transaction complete bemanad. Agar in seda zade nashavad, UI-e "Transaction timeline" (`components/financial/transaction-panels.tsx`) khali mimanad va audit log-e general ham az in row bi-khabar mimanad — yani ham UX ham compliance/audit trail asar mibinand.

**Vabastegi ha:**
`appendAuditEvent` az `@/lib/services/audit/events` — pol-e ertebat be audit log-e sarasari-e system (ghair az domain event-e mahali). `DbClient` type baraye pazirofte-ye ham Prisma ham transaction client. `prisma` mostaghim baraye tashkhis-e "aya dakhel-e transaction hastim ya na".

**Noktee mohem:**
In double-write (domain event + audit event) ghasdi ast: `TransactionEvent` baraye UI-e timeline-e in transaction-e khas ast, `appendAuditEvent` baraye audit/compliance-e sarasari-e system ast ke momken ast query/retention-e mokhtalef dashte bashad. Agar yeki az in do bedune digari ezafe beshe, do system az ham desync mishavand.

---

## `lib/services/financial/notes.ts`

**Kar chie:**
Do amaliyat-e CRUD-e mahdud rooye `TransactionNote`: ezafe kardan va virayesh (hich delete-e note vojood nadarad — soft ya hard). Har do tabe avval `assertFinanceAccess` mizanand, sepas Zod schema (`transactionNoteSchema`) ra safeParse mikonand, sepas dakhel-e yek `prisma.$transaction` transaction-e mored-nazar ra peida karde va check mikonand ke `voidedAt` na bashad (agar voided bashe, digar nemishavad note ezafe/edit kard). Baraye update, avval bayad khod-e note (ba `transactionId` motabegh) peida beshe, dar gheyr in soorat 404. Har do amaliyat dar akhar yek `TransactionEvent` (`NOTE_ADDED` ya `NOTE_UPDATED`) minevisand va sepas radif-e komel-e transaction (ba include) ra bar migardanand — na khod-e note.

**Tabe va export haye asli:**
`addTransactionNote(actor, transactionId, raw)` — success: object-e `Transaction` (ba hame relation-ha, shamel-e note-e taze). Failure: `FinancialServiceError` ba code `VALIDATION` (schema fail), `NOT_FOUND` (transaction vojood nadarad), ya `VOIDED` (transaction void shode).
`updateTransactionNote(actor, transactionId, noteId, raw)` — hamun failure-haye bala be-ezafe `NOT_FOUND` agar `noteId` motabegh-e `transactionId` nabashad (jelogiri az cross-transaction note edit).

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/financial/[id]/notes/route.ts` (`POST`) `addTransactionNote` ra seda mizanad. `app/api/admin/financial/[id]/notes/[noteId]/route.ts` (`PATCH`) `updateTransactionNote` ra seda mizanad. `components/financial/transaction-panels.tsx` in route-ha ra az UI seda mizanad baraye add/edit note dar tab-e detail-e transaction. Agar `voidedAt` check hazf beshe, momken ast rooye transaction-haye voided note ezafe beshe — in tanaghoz ba hadaf-e "voided = frozen record" darad.

**Vabastegi ha:**
`transactionNoteSchema` az `@/lib/validations/finance` baraye validation-e `body`. `appendTransactionEvent` baraye audit trail. `findTransactionById` az `repository.ts` baraye khoondan/reload.

**Noktee mohem:**
Hich delete-e note vojood nadarad — faghat create va update. Agar user ghalat note nevesht, bayad edit kone na pak, chon history-e edit dar sath-e event (`NOTE_UPDATED`) sabt mishavad vali khod-e note-e ghadimi jaygozin mishavad (overwrite-e `body`, na versioning).

---

## `lib/services/financial/files.ts`

**Kar chie:**
Modiriat-e zamime-haye file rooye transaction (upload, delete, download) ba estefade az `getStorageProvider()` (abstraction-e storage — local ya S3-like, kharej az in module). `uploadTransactionFile` avval permission va vojood-e transaction (ghair-voided) ra check mikonad, sepas size (`FINANCE_FILE_MAX_BYTES`) va extension/mime (`FINANCE_ALLOWED_EXTENSIONS`/`FINANCE_ALLOWED_MIMES`) ra tayid mikonad. Path-e zakhire ba pattern `finance/{transactionId}/file-{random-token}.{ext}` sakhte mishavad (token-e random baraye jelogiri az collision-e nam). Nokte-ye mohem: khod-e file avval be storage save mishavad, ba'd radif-e database sakhte mishavad — agar sakht-e radif database fail beshe (`catch` block), file az storage pak mishavad ta orphan file namanad (rollback-e dasti chon storage part-e transaction-e Prisma nist). `deleteTransactionFile` bar-aks amal mikonad: avval database (dakhel-e `$transaction`) update mishavad, ba'd storage delete mishavad — agar hazf-e storage fail beshe, database ghablan commit shode (orphan file dar storage mimanad, na dar database) [niaz be barrasi bishtar baraye consistency-e in do masir-e motefavet-e rollback]. `getDownloadableFinanceFile` faghat khandan ast: permission check, vojood-e radif, vojood-e physical file dar storage (`storage.exists`), va path-e motlagh baraye serve kardan barmigardanad.

**Tabe va export haye asli:**
`uploadTransactionFile(actor, transactionId, {fileName, mimeType, buffer})` — success: `Transaction` full detail (shamel-e file-e taze). Failure: `NOT_FOUND` (transaction), `VOIDED`, `VALIDATION` (size ya type-e file ghalat). Agar database-write fail beshe ba'd az storage-save, storage cleanup mishavad va error-e asli rethrow mishavad.
`deleteTransactionFile(actor, transactionId, fileId)` — success: `Transaction` full detail bedune file-e hazf-shode. Failure: `NOT_FOUND` (transaction ya file), `VOIDED`.
`getDownloadableFinanceFile(actor, fileId)` — success: object shamel `relativePath`, `absolutePath`, `fileName`, `mimeType` (default `application/octet-stream` agar na-mojood), `sizeBytes`. Failure: `NOT_FOUND` agar radif-e database nabashad ya physical file dar storage vojood nadashte bashad (masalan pak shode dastan az disk).
`unusedHash(buffer)` — export shode vali dar hich ja seda zade nemishavad [niaz be barrasi bishtar: dead code, shayad baghimande-ye yek feature-e nesfe-kare mesle deduplication-e file; bayad hazf ya estefade beshavad].

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/financial/[id]/files/route.ts` (`POST`) `uploadTransactionFile` seda mizanad. `app/api/admin/financial/[id]/files/[fileId]/route.ts` (`DELETE`) `deleteTransactionFile`. `app/api/admin/financial/files/[fileId]/route.ts` (`GET`) `getDownloadableFinanceFile` baraye serve/download-e file. `components/financial/transaction-panels.tsx` UI-e upload/list/delete-e file ra render mikonad va in route-ha ra seda mizanad. Agar `getStorageProvider` avaz beshe (masalan az local disk be S3), hich taghiri dar in service lazem nist chon abstraction hast — vali agar path-format (`finance/{id}/...`) taghir konad, file-haye ghadimi digar peida nemishavand.

**Vabastegi ha:**
`getStorageProvider` az `@/lib/providers/storage` — abstraction-e storage. `FINANCE_ALLOWED_EXTENSIONS`/`FINANCE_ALLOWED_MIMES`/`FINANCE_FILE_MAX_BYTES` az `@/lib/validations/finance` — policy-e security/size dar yek ja motmarkez shode ta API va service hamsu bemanand. `appendTransactionEvent` baraye audit.

**Noktee mohem:**
Consistency-e upload (storage-first, rollback on DB fail) va delete (DB-first, best-effort storage cleanup) motefavet hastand — dar delete agar storage.delete fail beshe, hich retry/queue vojood nadarad, faghat exception az function biroon mizanad va DB tagheir ghablan commit shode (chon dakhel-e `$transaction` faghat DB-part ast, storage delete birun az transaction ast).

---

## `lib/services/financial/notify.ts`

**Kar chie:**
Notification-e fire-and-forget baraye void-shodan-e transaction. `notifyTransactionVoided` khodesh async nist (function-e sync ke dakhelesh yek IIFE-e async ra "void" mikonad) — yani caller (`voidTransaction` dar `transactions.ts`, ya `void.ts` dar payroll) natije-ye in ra await nemikonad va execution-e asli block nemishavad. Dakhel-e IIFE: list-e hameye `SUPER_ADMIN`-haye active peida mishavad, sepas recipient-ha (admin-ha + creator-e asli-e transaction) ba `recipientIds` (ke actor-e khodesh ra az list hazf mikonad, ta user az amal-e khodesh notify nashavad) sakhte mishavand, va `safeEmitNotification` seda zade mishavad ba event key `TRANSACTION_VOIDED`.

**Tabe va export haye asli:**
`notifyTransactionVoided(transaction, actor)` — hich return-e ma'nadar nadarad (void). "Failure" ma'ni nadarad az did-e caller chon hargez throw nemikonad be birun — agar khataei dakhel-e IIFE bioftad, faghat `console.error("[financial.notify.voided]", err)` log mishavad, notification az dast miravad vali amaliyat-e void khodesh movafagh mimanad.

**Kojaha estefade mishe va che asari dare:**
`voidTransaction` dar `transactions.ts` va `voidPayrollRun` (az tarigh-e `void.ts` dar payroll) badaz commit-e movafagh-e void, in ra seda mizanand. Agar in function throw mikard (be jaye catch-e dakheli), yek notification failure mitavanest baes beshe operation-e void-e vaghei (ke ghablan commit shode) be nazar user fail biad — pas ghasdan decoupled shode.

**Vabastegi ha:**
`safeEmitNotification`/`recipientIds` az `@/lib/services/notifications/safe-emit` — layer-e "safe" ke khodesh error-ha ra ghort midahad ta notification hich vaght crash-e asli nasazad. `prisma` faghat baraye peida kardan-e list-e SUPER_ADMIN.

**Noktee mohem:**
Agar in file bishtar az yek event type push konad, alagoo-ye "IIFE + catch-log" bayad tekrar beshe — refactor be yek helper-e moshtarek "fire-and-forget notify" mitavanad dobare-nevisi ra kam konad [niaz be barrasi bishtar baraye consolidation ba `payroll/notify.ts` ke alagoo-ye moshabehi darad].

---

## `lib/services/financial/transactions.ts`

**Kar chie:**
Ghalb-e business-logic-e CRUD-e `Transaction`: create, get, update, void. Se tabe-ye private-e validation vojood darand ke dar chandin ja estefade mishavand: `assertPaymentRules` (agar `CHECK` bashad `checkDueDate` alzami ast; agar `CASH` bashad `checkDueDate` mamnu' ast), `assertCategoryRules` (INCOME bayad `incomeCategory` dashte bashad va `expenseCategory` nadashte bashad, va bar-aks baraye EXPENSE — mutual exclusivity), va `assertNotPayrollSourced` (radif-haee ke `source: PAYROLL` daran faghat az tarigh-e payroll service-ha ghabel-e taghir hastand, na az in API-e Finance-e omumi — in yek business rule-e critical ast baraye jelogiri az "manual edit" rooye ledger-e khodkar-e payroll). `createTransaction` hamishe `source: MANUAL` set mikonad (mostaghal az chizi ke client beferestad) — pas API-e omumi hargez natavanad radif-e PAYROLL besazad. `updateTransaction` yek `changes` object misazad ke faghat field-haye vaghean taghir-karde ra dar meta-ye event sabt mikonad (baraye audit-e diff-aware, na dump-e komel-e state). `voidTransaction` transaction ra void mikonad va (biroon az `$transaction`-e database) `notifyTransactionVoided` ra seda mizanad — in tarahi ghasdi ast: notify bayad ba'd az commit-e vaghei-e DB anjam beshavad, na dakhel-e transaction (chon agar transaction rollback beshavad, nabayad notification-e ghalat berravad).

**Tabe va export haye asli:**
`createTransaction(actor, raw)` — success: `Transaction` full-detail-e taze. Failure: `FinancialServiceError` ba `FORBIDDEN` (permission), `VALIDATION` (Zod fail, date na-motabar, payment/category rule naghz shode).
`getTransaction(actor, id)` — success: `Transaction` full-detail. Failure: `FORBIDDEN`, ya `NOT_FOUND` agar `id` vojood nadashte bashad.
`updateTransaction(actor, id, raw)` — success: `Transaction` full-detail-e update-shode (partial update — faghat field-haye ersal-shode taghir mikonand). Failure: `FORBIDDEN`, `VALIDATION`, `NOT_FOUND`, `VOIDED` (nemishavad transaction-e void-shode ra edit kard), ya implicit `FORBIDDEN` az `assertNotPayrollSourced` agar bekhahand radif-e PAYROLL ra az in masir edit konand.
`voidTransaction(actor, id)` — success: `Transaction` full-detail ba `voidedAt`/`voidedById` por-shode; janbe-ye janbi: notification-e fire-and-forget be admin-ha va creator ersal mishavad. Failure: hamun set-e bala, be-ghayr az `VALIDATION`.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/financial.ts` (Server Actions baraye form-e UI) va `app/api/admin/financial/route.ts`/`[id]/route.ts`/`[id]/void/route.ts` mostaghim in tavabe ra seda mizanand. `components/financial/transaction-form.tsx` (via action) create/update ra trigger mikonad. Agar `assertNotPayrollSourced` hazf beshe, ye admin az UI-e Finance mitavanad amount/category-e radif-e khodkar-e payroll ra dast-kari konad, ke ba tarahi-e ADR-e payroll (single source of truth) dar tazad ast.

**Vabastegi ha:**
`createTransactionSchema`/`updateTransactionSchema` az `@/lib/validations/finance` baraye Zod validation. `appendTransactionEvent` baraye audit har mutation. `assertFinanceAccess` baraye RBAC gate. `createTransactionRecord`/`findTransactionById`/`nextTransactionNumber`/`updateTransactionRecord` az `repository.ts` baraye khod-e DB write. `notifyTransactionVoided` baraye ettela'-resani.

**Noktee mohem:**
Tamam-e mutation-ha (`create`/`update`/`void`) dakhel-e `prisma.$transaction` anjam mishavand ta "database write + event write" atomic bemanad — agar event-write fail beshe, kol-e mutation rollback mishavad. In ba'zi vaght yani agar `appendAuditEvent` (dar `events.ts`) khataei bedahad (masalan module invalid), tamam-e create-e transaction fail mikonad, na inke faghat audit-e an gom beshe.

---

## `lib/services/financial/queries.ts`

**Kar chie:**
Do dasteh amaliyat-e read-only: list-e filtered-e transactions va counters-e dashboard/summary. `buildTransactionWhere` yek Prisma `where` clause az `FinancialFilters` (Zod-parsed) misazad — be tore default `voidedAt: null` (yani voided-ha hide hastand) magar inke `includeVoided` explicit true bashad. Filter-haye tarikh (`createdFrom/To`, `checkDueFrom/To`) az `parseDayBound` estefade mikonand ta boundary-e ravz (start-of-day / end-of-day) dorost hesab beshavad. Search-e azad (`q`) rooye se field (`description`, `companyLabel`, `transactionNumber`) case-insensitive OR mikonad. `listTransactions` in where ra ba pagination (`skip`/`take`, default `take: 50`) ejra mikonad va `total` count-e mojaza ham migirad (do query-e movazi ba `Promise.all`). `getFinanceCounters` chahar aggregate-e movazi mizanad: majmoo'-e income-e in mah, majmoo'-e expense-e in mah, chek-haye pending (checkDueDate >= emrooz), va chek-haye "dueSoon" (dar 7 rooz-e ayande) — hame faghat rooye radif-haye ghair-voided.

**Tabe va export haye asli:**
`buildTransactionWhere(filters)` — hamishe ye `Prisma.TransactionWhereInput` barmigardanad, hich exception nemizanad (pure function).
`listTransactions(actor, rawFilters)` — success: `{items, total, skip, take}`. Failure: `FORBIDDEN` (permission), `VALIDATION` (Zod fail rooye filters).
`FinanceCounters` type — shape-e `{monthlyIncome, monthlyExpense, monthlyNet, pendingChecksCount, pendingChecksAmount, dueSoonChecksCount}`.
`getFinanceCounters(actor)` — success: `FinanceCounters` (hame Number, az Decimal cast shode). Failure: `FORBIDDEN`.
`parseDayBound` — re-export az `@/lib/utils/parse-day-bound` baraye rahati-e import dar caller-haye digar.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/financial/route.ts` (`GET`) `listTransactions` ra seda mizanad baraye jadval-e asli. `app/api/admin/financial/counters/route.ts` `getFinanceCounters` ra seda mizanad — `components/financial/counters.tsx` in ra render mikonad dar bala-ye safheh. `lib/services/dashboard/overview.ts` mostaghim `getFinanceCounters` ra seda mizanad baraye widget-e dashboard-e asli (ghair az safhe-ye Finance khodesh) — yani in tabe do consumer-e mostaghel darad. Agar `buildTransactionWhere` default-e `voidedAt: null` ra bardarad, tamam-e list/report/counters shoru be nemayesh-e radif-haye voided mikonand ke UX-ra be ham mirizad.

**Vabastegi ha:**
`financialFilterSchema`/`FinancialFilters` az `@/lib/validations/finance`. `parseDayBound` az `@/lib/utils/parse-day-bound` — utility-e moshtarek-e sarasari (na makhsus-e Finance) baraye tabdil-e tarikh-e vorodi be start/end-of-day. `assertFinanceAccess` baraye gate.

**Noktee mohem:**
`getFinanceCounters` fresh (bedune cache) har bar mostaghim database mizanad — bar-khalaf-e ba'zi az service-haye digar-e dashboard ke `unstable_cache` daran. Agar dashboard-e overview report-e sangin bashad, in mitavanad noghte-ye N+1-esque performance bashad agar chandin widget hamzaman counters bekhahand [niaz be barrasi bishtar baraye cache-kardan].
