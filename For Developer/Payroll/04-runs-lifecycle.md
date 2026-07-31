# Payroll — runs lifecycle services (sub-group D, ghesmat 1)

In file-ha ghalb-e state machine-e `PayrollRun` hastan: create → generate/regenerate → adjust → submit-for-review → approve/reject → lock/reopen → pay/void, be hamrah posting-e ledger va notify. Label-ha kamelan Finglish-an.

## `lib/services/payroll/runs/repository.ts`

**Kar chie:**
In file shared query-shape ha va helper-haye adadi baraye tamam-e run services ast — hich business logic-e transition inja nist. `payrollRunListInclude` include-e sabok baraye list (period + createdBy) va `payrollRunDetailInclude` include-e sangin baraye detail ast: paidBy, ledgerTransaction (amount/voidedAt baraye badge), lines (ba items va employee sorted `employeeNumber asc`), va events (sorted `createdAt asc, id asc` ba actor). `nextRunNumber` akharin `runNumber` ro peida mikone, regex `^PAY-(\d+)$` ro parse mikone, va badi ro `PAY-000123` format mikone — agar parse fail she (format ghadimi ya null), az 1 shoru mishe. `toDecimal` wrapper-e `Prisma.Decimal` baraye consistency dar hameye write-ha. `clearedRunTotalsData` yek object az totals-e sefr-shode (az `emptyRunTotals` dar calc/totals) misaze ke moghe reset-to-draft rooye run set mishe ta totals-e ghadimi bemoonan.

**Tabe va export haye asli:**
`payrollRunListInclude`, `payrollRunDetailInclude` — Prisma include object-ha, `satisfies Prisma.PayrollRunInclude` baraye type-safety bedune widen kardan literal-ha.
`nextRunNumber(db)` — async, barmigardune string monotonic (bar asas akharin run, na counter jodagane — race dar generate ba unique constraint-e period handle mishe, na inja).
`toDecimal(n)` — `number` → `Prisma.Decimal`.
`clearedRunTotalsData()` — object baraye `data` dar `payrollRun.update` moghe pak kardan totals.

**Kojaha estefade mishe va che asari dare:**
Hameye run services (`queries.ts`, `create.ts`, `generate.ts`, `adjust.ts`, `submit-for-review.ts`, …) in include-ha ro import mikonan ta shape-e response yeksan bemoone. Agar `payrollRunDetailInclude` avaz she (masalan `lines` order taghir kone), UI-haye run detail (`run-header`, `line-detail-panel`) ke be tartib-e `employeeNumber asc` mottaki hastan mitoonan display ghalat bedan. Agar `nextRunNumber` regex avaz she bedune migration-e run-haye ghadimi, momkene number-ha collision konan.

**Vabastegi ha:**
`Prisma` types baraye Decimal va Include. `DbClient` (az recruitment/repository, ye type-e moshtarak baraye `PrismaClient | Prisma.TransactionClient`). `emptyRunTotals` az `../calc/totals` (sub-group C) baraye shape-e sefr.

---

## `lib/services/payroll/runs/status.ts`

**Kar chie:**
In file guard-haye "aya in amal too in status mojaz ast" ro jam mikone, mostaghel az role — role-check jodagane dar `transitions.ts` ast. `assertCanGenerate` faghat `DRAFT` ro ghabul mikone; comment sarih mige nabayad az `assertPayrollRunTransition(status, "GENERATED")` estefade she chon `IN_REVIEW → GENERATED` masir-e reject ast va nabayad generate ro dobare baz kone — in do masir bayad joda bemoonan vagarna reject mitoone accidentally regenerate ro trigger kone. `assertCanResetToDraft` mostaghim ru `assertPayrollRunTransition(status, "DRAFT")` az transitions.ts tekye mikone (faghat GENERATED → DRAFT dar jadval mojaz ast). `assertCanAdjust` check mikone khat/item immutable nabashan (`isPayrollRunLineImmutable`) — yani DRAFT ya GENERATED. `assertCanRegenerate` mostaghim be `assertCanGenerate` alias mishe chon regenerate ham faghat az DRAFT mojaz ast.

**Tabe va export haye asli:**
`assertCanGenerate(status)` — throw `PayrollServiceError("CONFLICT")` agar status DRAFT nabashe.
`assertCanResetToDraft(status)` — delegate be transition table.
`assertCanAdjust(status)` — throw `CONFLICT` agar khat-ha immutable bashan.
`assertCanRegenerate(status)` — alias-e `assertCanGenerate`.

**Kojaha estefade mishe va che asari dare:**
`generate.ts` dar `generatePayrollRunInTransaction` seda mizane, `reset-to-draft.ts`, `adjust.ts` (har 3 mutation: notes/add-item/update-item/delete-item), `regenerate.ts`. Agar in guard-ha bardashte beshan, generate/adjust rooye run-haye IN_REVIEW+ mitoone state ro corrupt kone — chon lines dar in status-ha bayad frozen bemoonan baraye audit trail-e approval.

**Vabastegi ha:**
`PayrollServiceError` baraye khataha. `assertPayrollRunTransition` va `isPayrollRunLineImmutable` az `./transitions` — in file wrapper-e domain-specific rooye transition table-e generic ast.

---

## `lib/services/payroll/runs/transitions.ts`

**Kar chie:**
In file single source of truth baraye state machine-e `PayrollRunStatus` va role-based action guard-ha ast. `PAYROLL_RUN_STATUS_TRANSITIONS` yek map az har status be array-e status-haye mojaz-e badi ast: `DRAFT → GENERATED`, `GENERATED → DRAFT | IN_REVIEW`, `IN_REVIEW → APPROVED | GENERATED` (approve ya reject), `APPROVED → LOCKED`, `LOCKED → PAID | VOIDED | APPROVED` (pay, void, ya reopen), `PAID → VOIDED` (void-e post-payment), `VOIDED → []` (terminal). In comment-e bala-ye object kolle lifecycle-diagram ro tozih midahad: reopen faghat az LOCKED mojaz ast na az PAID, chon paid run yek ledger-e vaghei dare va bazgashtan behash bayad az masir-e void anjam beshe na reopen. `IMMUTABLE_LINE_STATUSES` yek Set az status-haee ast ke PayrollLine/item-hashun nabayad taghir kone (`IN_REVIEW`, `APPROVED`, `LOCKED`, `PAID`, `VOIDED`) — yani faghat DRAFT/GENERATED khat-ha adjustable hastan. Ba'd role-aware guard-ha miyan: `isHrPath` (SUPER_ADMIN | HR_MANAGER) baraye submit, `isFinancePath` (SUPER_ADMIN | FINANCE_MANAGER) baraye approve/reject/lock/pay/void, `isAdmin` (faghat SUPER_ADMIN) baraye reopen.

**Tabe va export haye asli:**
`PAYROLL_RUN_STATUS_TRANSITIONS` — record-e generic transition table.
`nextPayrollRunStatuses(status)` — array-e status-haye badi-e mojaz.
`isPayrollRunTerminal(status)` — true faghat baraye VOIDED.
`isPayrollRunLineImmutable(status)` — true az IN_REVIEW be bad.
`assertPayrollRunTransition(from, to)` — throw `VALIDATION` agar `from === to`, throw `CONFLICT` agar dar table nabashad; movafagh → hichi barnemigardune (void).
`canSubmitForReview`, `canApprove`, `canReject`, `canLock`, `canPay`, `canVoid`, `canReopen` — har kodam `(role, status) => boolean`, tarkib-e role-path va status-e dorost.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 8 workflow service (submit/approve/reject/lock/reopen/reset-to-draft/void/pay) ham `assertPayrollRunTransition` ham `can*` marboote ro seda mizanan — do-layer check: aval role+status ba `can*` (throw FORBIDDEN agar role/status nadorost), ba'd `assertPayrollRunTransition` (throw CONFLICT/VALIDATION agar transition-e generic ghalat). `run-header.tsx` va `[id]/page.tsx` in `can*` toabe ro import nemikonan — UI khodesh yek `workflow` object-e mosharabeh az roo-ye `run.status` va `user.role` misaze (comment dar page mige "collapsed matrix"), pas agar in file taghir kone, UI bayad be tarafe hamgam update beshe vagarna dokme-haye workflow ba server out-of-sync mishan. Agar `isPayrollRunLineImmutable` ghalat beshe, adjust API mitoone rooye khat-haye approved/locked taghir bede — in yek audit integrity risk-e jeddi ast.

**Vabastegi ha:**
`PayrollRunStatus`, `Role` az `@prisma/client`. `PayrollServiceError` az `../errors` (sub-group A).

**Noktee mohem:**
Reopen faghat `LOCKED → APPROVED` ast va PAID/VOIDED hardo forbidden hastan (`reopen.ts` khodesh ham dobare in ro explicit check mikone ghabl az `canReopen`, redundant-e ghasdi baraye payam-e khataye vazeh-tar "cannot reopen a paid or voided run"). Reject bar-nagardune be DRAFT, bargardune be GENERATED — chon lines-e generate-shode hanooz eteba darand va HR faghat bayad tasmim-e submit ro avaz kone, na kar-e generate ro dobare.

---

## `lib/services/payroll/runs/events.ts`

**Kar chie:**
In file dual-write-e domain event + audit event ro dar yek transaction anjam midahad ta tarikhche-ye kamel-e har run (barresi/audit) hamzaman sabt beshe. `writePayrollRunEvent` (internal) yek `PayrollRunEvent` row misaze va bafasele `appendAuditEvent` ro ba `module: "PAYROLL"`, `entityType: "PayrollRun"`, `sensitivity: "INTERNAL"` seda mizane — `metadata.domainEventId` link-e do-tarafe beyne audit-e generic va domain event-e khas-e payroll ast. `appendPayrollRunEvent` (export-e asli) tasmim migire aya khodesh transaction bezane ya na: agar `db === prisma` (yani caller transaction nadashte), yek `$transaction` jadid misaze; agar `db` az ghabl yek `Prisma.TransactionClient` bashe (dakhele transaction-e caller), mostaghim seda mizane bedune nested transaction — in pattern ejaze midahad hamin tabe ham dar mostaghim (rare) ham dakhele transaction-haye bozorg-tar (aksar mavared) reuse beshe bedune duplicate-transaction error.

**Tabe va export haye asli:**
`appendPayrollRunEvent(db, input)` — `input: { runId, actorId, type, meta? }`; barmigardune `Promise<PayrollRunEvent>`. Type-e `PayrollRunEventType` mostaghim az Prisma enum miad, pas typo dar `type` compile-time catch mishe.

**Kojaha estefade mishe va che asari dare:**
Hameye run-mutation service-ha (`create`, `generate`, `adjust` × 3, `submit-for-review`, `approve`, `reject`, `lock`, `reopen`, `reset-to-draft`, `void`, `pay`) in tabe ro dar entehaye transaction-e khodeshun seda mizanan — pas har taghir-e state-e run hamzaman ham `PayrollRunEvent` (baraye `run-events.tsx` UI) ham `AuditEvent` (baraye audit module-e markazi) misaze. Agar in file digar `appendAuditEvent` seda nazane, audit trail-e markazi (`Audit` module) payroll-events ro az dast mide — chon hich ja-ye digari cross-write anjam nemishe.

**Vabastegi ha:**
`appendAuditEvent` az `@/lib/services/audit/events` (Audit module). `DbClient` az recruitment/repository. `prisma` singleton baraye tashkhis-e "transaction jadid lazem ast ya na".

---

## `lib/services/payroll/runs/create.ts`

**Kar chie:**
In file `PayrollRun` jadid-i dar status `DRAFT` misaze baraye yek period-e moshakhas. Aval `assertGeneratePayroll(actor)` RBAC-e generate ro check mikone, ba'd input ro ba `payrollRunCreateSchema` validate mikone. Period bayad vojood dashte bashe va `status === "OPEN"` bashe (period baste ya closed nemitoone run bepazirad). Dakhele yek `$transaction`, `nextRunNumber` bara-ye run-number-e monotonic seda mishe va `payrollRun.create` hamzaman ye `PayrollRunEvent` az no `CREATED` misaze (nested `create` dar khod-e query, na az tarigh-e `appendPayrollRunEvent` — chon in avalin event ast va audit-dual-write inja anjam nemishe; comment nist ke chera, ama chon hanooz run-i vojood nadashte ke audit rooesh append she ghabl az ijad). Agar `P2002` (unique constraint) bokhore — yani hamin period az ghabl ye run dare (`periodId` unique dar schema) — payam-e user-friendly-e "run az ghabl vojood dare" barmigarde be jaye raw Prisma error.

**Tabe va export haye asli:**
`createPayrollRun(actor, raw)` — success → `PayrollRun` kamel ba `payrollRunDetailInclude`; validation fail → `VALIDATION`; period nabood → `NOT_FOUND`; period closed → `CONFLICT`; duplicate → `CONFLICT` ba payam-e khas.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/route.ts` (POST) mostaghim seda mizane. `lib/actions/payroll.ts` (`createPayrollRunAction`, sub-group A) wrapper-e server action baraye `new-run-form.tsx`. Agar `period.status !== "OPEN"` check hazf beshe, momkene rooye period-e closed/archived run-e jadid bezanand va totals-e mali gheyre-mojaz beshan.

**Vabastegi ha:**
`payrollRunCreateSchema` az `@/lib/validations/payroll` (sub-group A). `assertGeneratePayroll` az `../permissions` (sub-group A). `nextRunNumber`, `payrollRunDetailInclude` az `./repository`.

---

## `lib/services/payroll/runs/generate.ts`

**Kar chie:**
Ghalb-e engine-e payroll — az ru-ye compensation profile-ha, mo'aseleh-ha, va extension hook-ha, khat-haye vaghei-e har karmand ro misaze. `loadEligibleEmployees` karmandan-e `isPayrollActive` ke `hireDate` ghabl az payan-e period va `terminationDate` (agar bashad) ba'd az shoru-e period hastan ro migire, hamrah compensation profiles (sorted `effectiveFrom desc`) va advances-e `DISBURSED` ba `balance > 0`. `buildEmployeeLine` baraye har karmand: `pickCompensationProfile` behtarin profile-e hamposhan ba period ro entekhab mikone (agar hich profile hamposhan nabashad → skip ba `NO_COMPENSATION_OVERLAP`), ba'd `buildCompensationItems` (base salary + component-ha), `buildAdvanceRecoveryItems` (kasr-e mo'aseleh), va `applyExtensionHooks` (extension point-e M2+, sub-group C) ro tarkib mikone. Agar net-e khat manfi beshe, natije `NEGATIVE_NET` ast — dar in halat, `generatePayrollRunInTransaction` **kolle generate ro fail mikone** (throw VALIDATION), bar-khalaf `NO_COMPENSATION_OVERLAP` ke faghat skip mishe — chon net-e manfi neshan-dahande khataye setup ast (masalan mo'aseleh bishtar az hoghugh) ke bayad ghabl az edame-ye kar hal beshe. Tabe-ye asli `generatePayrollRunInTransaction` avval ba `updateMany({ where: { id, status: "DRAFT" } })` yek optimistic lock migire (`count !== 1` → CONFLICT, jelogiri az do generate-e hamzaman), ba'd hameye `payrollLine` haye ghabli ro pak mikone, khat-haye jadid ro misaze, currency-consistency ro check mikone (`Mixed currencies` error agar karmandan currency motefavet dashte bashan), totals-e run ro az `computeRunTotals` migire, status ro be `GENERATED` set mikone, va yek event `GENERATED` (ba `skipped` list dar meta) append mikone. Tabe-ye biroon `generatePayrollRun` in ro dar transaction-e khodesh wrap mikone va ba'd az commit, `notifyPayrollGenerated` ro (fire-and-forget) seda mizane.

**Tabe va export haye asli:**
`generatePayrollRunInTransaction(tx, runId, actorId)` — internal-e reusable (ham az `generate.ts` ham `regenerate.ts` seda mishe); barmigardune `{ skipped: SkippedEmployee[] }`; throw agar run DRAFT nabashad, period OPEN nabashad, ya negative-net.
`generatePayrollRun(actor, runId)` — public API: RBAC-check, transaction-run, notify, barmigardune run-e kamel.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/generate/route.ts` mostaghim `generatePayrollRun` ro seda mizane. `regenerate.ts` `generatePayrollRunInTransaction` ro reuse mikone (na `generatePayrollRun` ro, chon nemikhad do bar RBAC/notify anjam beshe). Agar `loadEligibleEmployees` filter-e `isPayrollActive`/hireDate/terminationDate ghalat she, karmandane akhraj-shode mitoonan tasadofan hoghugh begiran ya karmandane fa'al jaftade beshan. `run-header.tsx` dokme-ye "تولید حقوق" faghat vaghti `run.status === "DRAFT"` nemayesh dade mishe, hamgam ba in guard.

**Vabastegi ha:**
`buildAdvanceRecoveryItems` (calc/advances), `applyExtensionHooks` (calc/extensions), `buildCompensationItems`/`pickCompensationProfile` (calc/snapshot), `computeLineTotals`/`computeRunTotals` (calc/totals) — hameh sub-group C. `notifyPayrollGenerated` az `../notify`. `assertGeneratePayroll` az `../permissions`. `assertCanGenerate` az `./status`, `appendPayrollRunEvent` az `./events`.

**Noktee mohem:**
Optimistic lock-e `updateMany({ where: { status: "DRAFT" } })` mohem-tarin defense-e in file dar barabar-e race condition ast — do click-e hamzaman rooye "تولید حقوق" faghat yeki movafagh mishe, doomi CONFLICT migire chon dovomin updateMany count 0 barmigardune.

---

## `lib/services/payroll/runs/regenerate.ts`

**Kar chie:**
In file yek wrapper-e koochak rooye `generatePayrollRunInTransaction` ast baraye "az no sakhtan" khat-haye ye run — masalan bad az taghir-e compensation-e karmand pas az generate-e avval. RBAC-check migire, run ro peida mikone, `assertCanRegenerate` (= `assertCanGenerate`, yani faghat DRAFT) ro check mikone, transaction ro ejra mikone, va notify-e "generated" (haman event-e generate) ro dobare mifereste. Comment-e file sarih mige "Rebuild lines from DRAFT only (call resetToDraft first if GENERATED)" — yani agar run az ghabl GENERATED bashe, karbar bayad aval `resetPayrollRunToDraft` ro seda bezane ta be DRAFT bargarde, ba'd regenerate. In tasmim-e product ast: regenerate khodesh GENERATED → DRAFT ro anjam nemide, faghat DRAFT → GENERATED (mesle generate-e avval).

**Tabe va export haye asli:**
`regeneratePayrollRun(actor, runId)` — success → run-e kamel ba khat-haye jadid; run DRAFT nabashe → `CONFLICT` (az `assertCanRegenerate`).

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/regenerate/route.ts`. `run-header.tsx` dokme-ye "بازتولید" faghat dar `status === "DRAFT"` neshan dade mishe, hamrah confirm-dialog-e explicit ("بازتولید همه ردیف‌ها را جایگزین می‌کند و تعدیل‌های دستی از بین می‌رود") chon tamam-e manual adjustment-ha dar generate pak mishan.

**Vabastegi ha:**
`generatePayrollRunInTransaction` az `./generate`. `notifyPayrollGenerated` az `../notify`. `assertGeneratePayroll` az `../permissions`. `assertCanRegenerate` az `./status`.

---

## `lib/services/payroll/runs/adjust.ts`

**Kar chie:**
In file manual editing-e khat-ha va item-ha ro moghe DRAFT/GENERATED (ghabl az immutable shodan) faragham mikone — 5 amaliyat: update notes, add item, update item, delete item. `isEditableItem` faghat item-haye `source === "MANUAL"` ya `kind === "ADJUSTMENT"` ro editable midoone — item-haye generate-shode (BASE_SALARY, COMPENSATION_COMPONENT, ADVANCE) hichvaght az in masir taghir nemikonan, faghat az tarigh-e regenerate. `loadAdjustableLine` khat ro peida mikone, run-e valadesh ro migire, va `assertCanAdjust` ro check mikone. `recomputeLineAndRun` har bar bad az taghir-e item, totals-e khat (az `computeLineTotals`) va totals-e run (az `computeRunTotals`, ru-ye hameye khat-ha) ro dobare mohasebe mikone — agar net-e khat manfi beshe, throw VALIDATION mikone (jelogiri az inke adjustment-e dasti khat ro be manfi bebare). `addPayrollLineItem` extra-check dare: item-e jadid faghat mitoone `source: "MANUAL"` ya `kind: "ADJUSTMENT"` bashad (na chizi mesle jaali kardan ye COMPENSATION_COMPONENT). `updatePayrollLineItem` va `deletePayrollLineItem` ghabl az amal `isEditableItem` ro dobare check mikonan — agar item generate-shode bashad, `CONFLICT` ba payam "Generated items are immutable; use regenerate".

**Tabe va export haye asli:**
`updatePayrollLineNotes(actor, runId, lineId, raw)` — taghir-e text-e yaddasht-e khat.
`addPayrollLineItem(actor, runId, lineId, raw)` — item-e jadid + recompute; barmigardune khat-e be-roozshode ba items.
`updatePayrollLineItem(actor, runId, lineId, itemId, raw)` — taghir-e partial (label/amount/isTaxable/sortOrder) rooye item-e mojood.
`deletePayrollLineItem(actor, runId, lineId, itemId)` — hazf-e item + recompute.
Hameshun 4-ta `PayrollServiceError` mitoonan bedan: `VALIDATION` (parse/negative-net), `NOT_FOUND` (line/item), `CONFLICT` (immutable status ya immutable item).

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/lines/[lineId]/route.ts` (PATCH notes), `.../items/route.ts` (POST add), `.../items/[itemId]/route.ts` (PATCH/DELETE). `line-item-editor.tsx` in server actions ro (az tarigh-e `lib/actions/payroll.ts`) seda mizane va faghat vaghti `canAdjust` (= `!isPayrollRunLineImmutable`) true bashad input-haye edit ro neshan mide. Agar `isEditableItem` ghalat check she, karbar mitoone amount-e ye component-e generate-shode ro dastkari kone bedune inke audit trail-e "manual override" sabt beshe.

**Vabastegi ha:**
`payrollLineItemCreateSchema`, `payrollLineItemUpdateSchema`, `payrollLineNotesSchema` az `@/lib/validations/payroll` (sub-group A). `computeLineTotals`/`computeRunTotals` az `../calc/totals` (sub-group C). `assertAdjustPayrollRun` az `../permissions`. `assertCanAdjust` az `./status`. `appendPayrollRunEvent` az `./events` (event `NOTES_UPDATED` ya `LINE_ADJUSTED` ba `meta.action`).

---

## `lib/services/payroll/runs/queries.ts`

**Kar chie:**
In file read-only queries-e run/khat/event ast, hameshun faghat `assertPayrollAccess` (RBAC-e omumi-tar az `assertGeneratePayroll`) migirand chon read baraye tamam-e naghsh-haye payroll-admin baz ast. `listPayrollRuns` filter-e `periodId`/`status` ro migire, pagination mikone, va `$transaction([findMany, count])` baraye consistency-e total dar sathe-ye hamzaman. `getPayrollRun` yek run-e kamel ba `payrollRunDetailInclude` barmigardune. `listPayrollRunLines` avval vojood-e run ro check mikone (independent az `assertPayrollAccess`), ba'd search-e case-insensitive rooye `employeeNumber`/`employeeName` ba `q` ro pagination mikone. `getPayrollRunLine` yek khat-e vahed hamrah `run: { id, status, runNumber }` barmigardune ta UI betoone bedune fetch-e jodagane bedoone aya khat immutable ast. `listPayrollRunEvents` tarikhche-ye kamel-e event-ha ro sorted `createdAt asc, id asc` (tartib-e vaghei-e ro-dad, na akharin-avval) barmigardune.

**Tabe va export haye asli:**
`listPayrollRuns(actor, raw)` → `{ items, total, page, pageSize }`.
`getPayrollRun(actor, id)` → run-e kamel; NOT_FOUND agar nabashad.
`listPayrollRunLines(actor, runId, raw)` → `{ items, total, page, pageSize }` ba search.
`getPayrollRunLine(actor, runId, lineId)` → khat-e vahed ba `run.status`.
`listPayrollRunEvents(actor, runId)` → array-e event sorted chronological.

**Kojaha estefade mishe va che asari dare:**
Tamam-e GET route-haye `runs/**` (list, detail, lines, line detail, events) mostaghim in tabe-ha ro seda mizanan. `app/(app)/admin/payroll/runs/page.tsx` va `[id]/page.tsx` (Server Component) mostaghim import mikonan bedune API round-trip. Agar `listPayrollRunEvents` order avaz beshe be `desc`, `run-events.tsx` numbering-e "1, 2, 3…" ma'kus mishe va tartib-e narrative-e audit gheyre-ghabel-fahm mishe.

**Vabastegi ha:**
`runLineListQuerySchema`, `runListQuerySchema` az `@/lib/validations/payroll`. `assertPayrollAccess` az `../permissions`. `payrollRunDetailInclude`/`payrollRunListInclude` az `./repository`.

---

## `lib/services/payroll/runs/submit-for-review.ts`

**Kar chie:**
Avalin gam-e workflow-e tasvib: `GENERATED → IN_REVIEW`, faghat HR_MANAGER + SUPER_ADMIN. `assertSubmitPayrollForReview(actor)` RBAC-e sathe-e amal ro check mikone (mostaghel az role-check-e paeen-tar). Dakhele transaction, aval run ro migire, `canSubmitForReview(actor.role, run.status)` ro check mikone (`FORBIDDEN` agar role/status nadorost), ba'd `assertPayrollRunTransition` generic-e transition ro tayid mikone (in do check-e mokarrar ast — avali payam-e role-aware midahad, dovomi safety-net-e generic). `updateMany({ where: { status: "GENERATED" } })` optimistic lock ast; agar `count !== 1`, CONFLICT (concurrent submit ya status taghir karde). Movafaghiyat: `submittedAt` set mishe va `rejectionReason` pak mishe (agar ghablan rejected bode, taze submit pak mikone).

**Tabe va export haye asli:**
`submitForReview(actor, runId)` — success → run-e IN_REVIEW; role/status nadorost → `FORBIDDEN`; run nabood → `NOT_FOUND`; race → `CONFLICT`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/submit-for-review/route.ts`. `run-header.tsx` dokme-ye "ارسال برای بررسی" faghat vaghti `workflow.canSubmit` (= `run.status === "GENERATED"`, computed dar page.tsx) true bashe neshan dade mishe. Agar `rejectionReason` pak nashe, UI momkene payam-e ghadimi-ye rad-shode ro rooye run-e taze-submitted neshan bede.

**Vabastegi ha:**
`assertSubmitPayrollForReview` az `../permissions`. `appendPayrollRunEvent` az `./events` (`SUBMITTED_FOR_REVIEW`). `assertPayrollRunTransition`/`canSubmitForReview` az `./transitions`.

---

## `lib/services/payroll/runs/approve.ts`

**Kar chie:**
`IN_REVIEW → APPROVED`, faghat FINANCE_MANAGER + SUPER_ADMIN. Hamun pattern-e do-layer check (`canApprove` role-aware + `assertPayrollRunTransition` generic) va optimistic-lock `updateMany` ke `submit-for-review.ts` dare. Movafaghiyat: `approvedAt` va `approvedById` sabt mishe. Ba'd az commit-e transaction, `notifyPayrollApproved` (fire-and-forget) seda mishe ta HR_MANAGER-ha va sazande-ye run motale' beshan.

**Tabe va export haye asli:**
`approvePayrollRun(actor, runId)` — success → run-e APPROVED + notify; role/status nadorost → `FORBIDDEN`; race → `CONFLICT`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/approve/route.ts`. `run-header.tsx` dokme-ye "تأیید" faghat dar `IN_REVIEW`. Bad az approve, khat-ha immutable mishan (`isPayrollRunLineImmutable("APPROVED") === true`) — pas in mo'aghati ke ejaze-ye edit migirad hamishegi ast ta LOCKED/PAID/VOIDED.

**Vabastegi ha:**
`notifyPayrollApproved` az `../notify`. `assertApprovePayroll` az `../permissions`. `appendPayrollRunEvent`, `assertPayrollRunTransition`/`canApprove`.

---

## `lib/services/payroll/runs/reject.ts`

**Kar chie:**
`IN_REVIEW → GENERATED` (bar-gasht baraye eslah, na void), faghat FINANCE_MANAGER + SUPER_ADMIN, ba `reason` **majbouri** (schema `payrollRunRejectSchema` validate mikone). Hamun do-layer transition check. Movafaghiyat: `rejectionReason` roo run zakhire mishe (ta HR bebine chera rad shode) va status be `GENERATED` bar migarde — na `DRAFT`, chon khat-ha hanooz vojood darand va HR mitoone mostaghim eslah/regenerate kone bedune az no generate.

**Tabe va export haye asli:**
`rejectPayrollRun(actor, runId, raw)` — success → run-e GENERATED ba `rejectionReason`; reason khali/nabood → `VALIDATION`; role/status nadorost → `FORBIDDEN`; race → `CONFLICT`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/reject/route.ts` — body-e request ro parse mikone (`reason`). `run-header.tsx` dokme-ye "رد" ye `ReasonPrompt` modal baz mikone ba `reasonRequired: true` — form nemitoone bedune text-e reason submit beshe (client-side + server-side hardo enforce mikonan).

**Vabastegi ha:**
`payrollRunRejectSchema` az `@/lib/validations/payroll`. `assertRejectPayroll` az `../permissions`. `appendPayrollRunEvent`, `assertPayrollRunTransition`/`canReject`.

---

## `lib/services/payroll/runs/lock.ts`

**Kar chie:**
`APPROVED → LOCKED`, faghat FINANCE_MANAGER + SUPER_ADMIN. `assertLockPayroll(actor)` aval RBAC-e sathe-e amal ro check mikone, ba'd dakhele transaction hamun do-layer pattern-e baghiye workflow-service-ha ejra mishe: `canLock(actor.role, run.status)` (throw `FORBIDDEN` agar role/status nadorost) va `assertPayrollRunTransition(run.status, "LOCKED")` (safety-net-e generic-e transition table). `updateMany({ where: { id, status: "APPROVED" } })` optimistic lock migire — agar `count !== 1` (masalan do click-e hamzaman ya status ghablan avaz shode), `CONFLICT` bar migarde. Movafaghiyat: `lockedAt` va `lockedById` sabt mishe, va `appendPayrollRunEvent` yek event `LOCKED` misaze. Locking mani-e "point of no easy return" dare — az LOCKED faghat mitoone be PAID, VOIDED, ya (SUPER_ADMIN faghat) APPROVED (reopen) bere; hich payam-e notify jadagane baraye lock nist (bar-khalaf generate/approve/pay), chon lock khodesh yek marhale-ye tayid-e dakheli ast, na ye event-e biroon-sazmani ke niaz be ettela-resani dashte bashad.

**Tabe va export haye asli:**
`lockPayrollRun(actor, runId)` — success → run-e LOCKED; role/status nadorost → `FORBIDDEN`; race → `CONFLICT`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/lock/route.ts`. `run-header.tsx` dokme-ye "قفل" ba confirm-dialog explicit ("قفل کردن اجرا ردیف‌ها را برای همیشه در این وضعیت ثابت می‌کند") chon lock ghabl az pay anjam mishe va akharin forsat-e review-e adadi ast (harche khat-ha az IN_REVIEW be bad hamishe immutable-an, lock faghat marhale-ye tayid-e ejraei ast).

**Vabastegi ha:**
`assertLockPayroll` az `../permissions` (RBAC-e sathe-e amal, sub-group A). `appendPayrollRunEvent` az `./events` (event `LOCKED`). `assertPayrollRunTransition`/`canLock` az `./transitions` (do-layer transition check).

---

## `lib/services/payroll/runs/reopen.ts`

**Kar chie:**
`LOCKED → APPROVED`, faghat SUPER_ADMIN, va faghat run-e **pardakht-nashode**. Ghabl az `canReopen` check, khodesh mostaghim `run.status === "PAID" || "VOIDED"` ro check mikone va payam-e `CONFLICT` explicit-tar mide ("Cannot reopen a paid or voided payroll run") — in guard-e mokarrar (chon `canReopen` khodesh ham faghat LOCKED ro true midahad) ghasdan baraye UX behtar ast, na security. Movafaghiyat: `lockedAt` va `lockedById` pak mishan (null) — yani run az no bayad tey-e masir-e lock beravad.

**Tabe va export haye asli:**
`reopenPayrollRun(actor, runId)` — success → run-e APPROVED; PAID/VOIDED → `CONFLICT` (payam-e khas); role/status-e digar nadorost → `FORBIDDEN`; race → `CONFLICT`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/reopen/route.ts`. `run-header.tsx` va `[id]/page.tsx` dokme-ye "بازگشایی" faghat vaghti `user.role === "SUPER_ADMIN" && run.status === "LOCKED"` (hamin condition dar page.tsx dobare implement shode, na import az `canReopen`) neshan dade mishe.

**Vabastegi ha:**
`assertReopenPayroll` az `../permissions`. `appendPayrollRunEvent`, `assertPayrollRunTransition`/`canReopen`.

---

## `lib/services/payroll/runs/reset-to-draft.ts`

**Kar chie:**
`GENERATED → DRAFT`, hamun RBAC-e generate (`assertGeneratePayroll`, na yek assert-e jodagane) chon reset amaliyat-e "generate-adjacent" ast, na yek workflow-e tasvib-e jodagane. `assertCanResetToDraft` (az `status.ts`) transition ro check mikone. Movafaghiyat: totals-e run be `clearedRunTotalsData()` (sefr) bar migarde va **tamam-e `payrollLine` haye vabaste hazf mishan** — in destructive ast ama bakhshi az flow-e "generate ghalat bood, bargard be draft va dobare tanzim kon". Event `REGENERATED` sabt mishe ba `meta.action: "RESET_TO_DRAFT"` (az hamun event type-e regenerate estefade mikone, na ye type-e jodagane — kami gomrah-konande baraye khanande-ye audit log).

**Tabe va export haye asli:**
`resetPayrollRunToDraft(actor, runId)` — success → run-e DRAFT ba totals-e sefr va bedun-e khat; status ≥ IN_REVIEW → `CONFLICT`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/reset-to-draft/route.ts`. `run-header.tsx` dokme-ye "بازگشت به پیش‌نویس" faghat dar `GENERATED`, ba confirm-dialog ("بازگشت به پیش‌نویس همه ردیف‌ها را حذف می‌کند"). Baraye edit-e period ya recompute-e kolli, in tarigh-e tanha barnamerizi-shode ast (na direct DB edit).

**Vabastegi ha:**
`clearedRunTotalsData`, `payrollRunDetailInclude` az `./repository`. `assertCanResetToDraft` az `./status`. `assertGeneratePayroll` az `../permissions`. `appendPayrollRunEvent`.

**Noktee mohem:**
Event type-e `REGENERATED` baraye reset-to-draft reuse shode — agar future-e query rooye event-type filter kone ("hame regenerate-ha ro nashoon bede"), reset-to-draft-ha ham accidentally miyan chon `meta.action` bayad jodagane check beshe.

---

## `lib/services/payroll/runs/void.ts`

**Kar chie:**
Pichide-tarin transition — `LOCKED → VOIDED` (pardakht-nashode) ya `PAID → VOIDED` (pas az pardakht, soft-void-e ledger). FINANCE_MANAGER + SUPER_ADMIN, reason ekhtiyari (`payrollRunVoidSchema`). Agar `fromStatus === "PAID"`, ghabl az taghir-e status-e run, `voidPayrollTransaction` (az `./posting`) seda mishe ta transaction-e ledger-e marboote soft-void beshe — **tartib mohem ast**: ledger void mishe, ba'd run void mishe, hardo dar hamun transaction-e Prisma ta atomicity hefz beshe. Bad az commit, agar ledger void shode bood, `notifyTransactionVoided` (financial notify) mostaghim seda mishe. Bad az an, be-soorat best-effort (fire-and-forget, hich khataee run-e void ro fail nemikonad) `cleanupRunPayslipArtifacts` seda mishe ta payslip PDF-haye zakhire-shode baraye in run pak beshan — chon dade-haye khat-haye pardakht-shode-ye void-shode digar bayad qabel-dastresi az self-service nabashan.

**Tabe va export haye asli:**
`voidPayrollRun(actor, runId, raw?)` — success → run-e VOIDED (+ ledger void agar PAID); run status LOCKED/PAID nabashe → `CONFLICT` (az `assertPayrollRunTransition`); role/status nadorost → `FORBIDDEN`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/void/route.ts` (body ro `.catch(() => ({}))` mikone chon reason ekhtiyari ast va client momkene body naferestad). `run-header.tsx` dokme-ye "ابطال" ye `ReasonPrompt` (reason ekhtiyari) baz mikone; description-e modal farq mikone bar asas-e `run.status === "PAID"` (hoshdar-e "sanad-e mali niz abtal khahad shod"). Agar `cleanupRunPayslipArtifacts` seda nashavad, PDF-haye ye run-e void-shode hamchenan az self-service ghabel-dastresi mimoonan — security/consistency gap.

**Vabastegi ha:**
`findTransactionById`, `notifyTransactionVoided` az Finance module. `payrollRunVoidSchema` az `@/lib/validations/payroll`. `cleanupRunPayslipArtifacts` az `../pdf/cleanup` (sub-group F). `assertVoidPayroll` az `../permissions`. `voidPayrollTransaction` az `./posting`. `appendPayrollRunEvent`, `assertPayrollRunTransition`/`canVoid`.

**Noktee mohem:**
Cleanup-e PDF-ha "best-effort" ast — agar fail beshe faghat `console.warn` mishe, void hamchenan movafagh gozaresh mishe. In tasmim-e ghasdi ast ta storage-provider down budan process-e critical-e void ro block nakone.

---

## `lib/services/payroll/runs/pay.ts`

**Kar chie:**
`LOCKED → PAID`, akharin gam-e workflow-e mali. Hamun optimistic-lock update, ba'd `createPayrollTransaction` (az `./posting`) dakhele-e HAMAN transaction-e Prisma seda mishe ta yek radif-e vahed-e Transaction (EXPENSE / STAFF_SALARY / source PAYROLL) baraye kolle netTotal-e run sakhte beshe — comment mige "idempotent fail on retry" chon `payrollRunId` unique ast rooye Transaction, pas agar pay dobare (masalan bad az crash) seda beshe, ya `updateMany` count 0 midahad (run digar LOCKED nist) ya `createPayrollTransaction` P2002 mizanad. Bad az commit, ham `notifyPayrollPaid` (agahi-e pardakht) ham `notifyPayrollPayslipReady` (agahi-e amadegi-ye fish-e hoghugh baraye self-service) fire-and-forget seda mishan.

**Tabe va export haye asli:**
`payPayrollRun(actor, runId)` — success → run-e PAID ba `ledgerTransaction` include-shode + do notify; run LOCKED nabashe → `CONFLICT`; role nadorost → `FORBIDDEN`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/runs/[id]/pay/route.ts`. `run-header.tsx` dokme-ye "پرداخت حقوق" ba confirm-dialog ("آیا از ثبت پرداخت حقوق این دوره اطمینان دارید؟") — in amal-e bargasht-napazir (faghat az tarigh-e void, na direct undo) ast va Finance ledger-e vaghei misaze. `app/(app)/payroll/**` (self-service, sub-group F) be `notifyPayrollPayslipReady` va vojood-e run-e PAID mottaki hastan ta payslip PDF-ha generate/download beshan.

**Vabastegi ha:**
`notifyPayrollPaid` az `../notify`. `notifyPayrollPayslipReady` az `../notify-payslip` (sub-group F). `assertPayPayrollRun` az `../permissions`. `createPayrollTransaction` az `./posting`. `appendPayrollRunEvent`, `assertPayrollRunTransition`/`canPay`.

---

## `lib/services/payroll/runs/posting.ts`

**Kar chie:**
In file pol-e Payroll ↔ Finance ledger ast (ADR-017 dar comment-e `voidPayrollTransaction` eshare shode). `createPayrollTransaction` yek radif-e `Transaction` az no `EXPENSE` / `source: PAYROLL` / `expenseCategory: STAFF_SALARY` misaze ba `amount = netTotal` (agar `amount <= 0` ya `NaN`, throw VALIDATION — payroll-e bedune payment-e mosbat mojaz nist). `description` be Farsi format mishe: `پرداخت حقوق ${year}/${month}`. Numbering-e transaction az `nextTransactionNumber` (Finance repository) miad; agar `P2002` bokhore, do halat: agar `payrollRunId` target-e conflict bashe (yani in run az ghabl transaction dashte), `CONFLICT` explicit mide; dar gheyr-in-soorat (race rooye numbering) ye bar-e digar shomare-ye taze migire va retry mikone — **faghat yek bar retry**, agar dobare P2002 bokhore throw mishavad khali. `voidPayrollTransaction` transaction-e link-shode be run ro peida mikone, tayid mikone `source === PAYROLL` (jelogiri az void-e ghalati-e ye transaction-e gheyre-payroll az in masir), va agar az ghabl voided bashad, idempotent-e sakht (mostaghim entity-e mojood ro bar migardune bedune error) — agar voided nabashad, `updateMany({ where: { voidedAt: null } })` optimistic lock mikone.

**Tabe va export haye asli:**
`createPayrollTransaction(db, run, actorId)` — success → `Transaction` row; amount na-mosbat → `VALIDATION`; duplicate run → `CONFLICT`.
`voidPayrollTransaction(db, { payrollRunId, actorId })` — success → transaction-e voided (ya hamun agar az ghabl voided bood); transaction nabood → `NOT_FOUND`; source ghalat → `CONFLICT`; race → `CONFLICT`.

**Kojaha estefade mishe va che asari dare:**
`pay.ts` `createPayrollTransaction` ro dakhele transaction-e pay seda mizane. `void.ts` `voidPayrollTransaction` ro faghat vaghti `fromStatus === "PAID"` seda mizane. Har do tabe faghat az masir-e payroll seda mishan — comment-e `voidPayrollTransaction` sarih mige "not the public finance void API", yani Finance module khodesh yek void-flow-e jodagane dare baraye transaction-haye gheyre-payroll, va in do nabayad ghati beshan.

**Vabastegi ha:**
`appendTransactionEvent`, `createTransactionRecord`, `nextTransactionNumber` az `@/lib/services/financial/*` (Finance module). `PayrollServiceError` az `../errors`.

---

## `lib/services/payroll/notify.ts`

**Kar chie:**
In file se notification-e workflow-level ro tarif mikone: generated, approved, paid (rejection/void/lock in-ha khodeshun notify nadaran — faghat run-events va UI in-ha ro nemayesh midahand). Hameye tabe-ha "Option A" hastan — comment sarih mige faghat bad az commit-e transaction seda beshan, chon agar transaction rollback beshe, notify-e ghalat nabayad ferestade beshe. `listPayrollNotifyRecipientIds` naghsh-haye SUPER_ADMIN/HR_MANAGER/FINANCE_MANAGER-e fa'al ro migire (baraye generated va paid). `listPayrollApprovedRecipientIds` motefavet ast — SUPER_ADMIN/HR_MANAGER **be ezafe-ye khode sazande-ye run** (`createdById`), chon HR ke run ro sakhte bayad az tasvib-e Finance khabar dar beyavarad hata agar naghsh-e digari dashte bashe. `recipientIds(roleIds, actor.id)` (az `safe-emit`) actor-e khodesh ro az list hazf mikone ta khodesh-be-khodesh notify nagirad. Har se tabe body-e async-eshun ro dar `void (async () => {...})().catch(...)` mipichan — yani fire-and-forget: khataye notification hichvaght caller (workflow-e asli) ro fail nemikonad, faghat `console.error` mishe.

**Tabe va export haye asli:**
`notifyPayrollGenerated(run, actor)` — event `PAYROLL_GENERATED`, href be `runs/[id]`.
`notifyPayrollApproved(run, actor)` — event `PAYROLL_APPROVED`, niaz be `run.createdById` dar shape-e vorodi.
`notifyPayrollPaid(run, actor)` — event `PAYROLL_PAID`.
Hameshun `void` barmigardanand (fire-and-forget, na Promise-e awaitable).

**Kojaha estefade mishe va che asari dare:**
`generate.ts` va `regenerate.ts` → `notifyPayrollGenerated`. `approve.ts` → `notifyPayrollApproved`. `pay.ts` → `notifyPayrollPaid` (hamrah `notifyPayrollPayslipReady` az file-e jodagane `notify-payslip.ts`, sub-group F). Agar `recipientIds` actor ro hazf nakone, karbari ke khodesh amali ro anjam dade agahi-ye dobare-ye "shoma in kar ro kardid" migirad.

**Vabastegi ha:**
`recipientIds`, `safeEmitNotification` az `@/lib/services/notifications/safe-emit` (Notifications module). `prisma` baraye query-e recipient-ha. `Actor` az `@/lib/services/crm/visibility`.
