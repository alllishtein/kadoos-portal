# Payroll — runs API routes, pages, components (sub-group D, ghesmat 2)

In file tamam-e `app/api/admin/payroll/runs/**` route-ha, se page-e App Router-e marboote, va 10 component-e UI-e run/khat ro mipoushune. Hameye route-ha az yek pattern-e sabet peyravi mikonan: `requirePayrollActor()` session-e zende ro migire (401 agar nabashad), ba'd service-e marboote seda mishe, va `payrollErrorResponse` khataye `PayrollServiceError` ro be status code-e HTTP-e monaseb tarjome mikone (`NOT_FOUND` → 404, `FORBIDDEN`/`UNAUTHORIZED` → 403, `CONFLICT` → 409, baghiye → 400, khataye nashenakhte → 500). In do helper dar `lib/api/payroll.ts` (sub-group A) hastan va inja faghat masraf mishan.

## `app/api/admin/payroll/runs/route.ts`

**Kar chie:**
Do endpoint-e list/create-e run-ha. Hardo method aval `requirePayrollActor()` seda mizanand — agar session-e zende/active nabashad, `401` bar migarde ghabl az residan be service. `GET` query-string-e URL (`page`, `pageSize`, `periodId`, `status`) ro mostaghim be `listPayrollRuns` mide (parse-e vagheI dakhele service ba `runListQuerySchema` anjam mishe, route khodesh validate nemikone) — `assertPayrollAccess` (khandan-e omumi-tar) check mishe, agar fail beshe `403` bar migarde. `POST` body-e JSON ro mostaghim be `createPayrollRun` mide — service `assertGeneratePayroll` check mikone, period bayad `OPEN` bashad (`404` agar peida nashe, `409` agar `CLOSED` bashe), va agar movafagh bashe, `201` ba `{ run }` barmigardune; agar hamun period az ghabl run dashte bashe (`periodId` unique), `409` (CONFLICT) ba payam-e "run az ghabl vojood dare" bar migarde.

**Tabe va export haye asli:**
`GET(request)` → `{ items, total, page, pageSize }`.
`POST(request)` → `{ run }` status 201.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/runs/page.tsx` mostaghim service-ha ro import mikone (Server Component, na fetch be in route) — in route baraye client-side re-fetch (masalan bad az filter-change dar SPA-mode-e ayande) va API-consumer-haye khareji dar nazar gerefte shode. `lib/actions/payroll.ts` (`createPayrollRunAction`) hamzaman mostaghim `createPayrollRun` ro seda mizane, na az tarigh-e HTTP fetch — pas in route va server action do masir-e movazi be hamun service hastan.

**Vabastegi ha:**
`requirePayrollActor`, `payrollErrorResponse` az `@/lib/api/payroll`. `createPayrollRun` az `./create` (mostanad dar `04-runs-lifecycle.md`), `listPayrollRuns` az `./queries`.

---

## `app/api/admin/payroll/runs/[id]/route.ts`

**Kar chie:**
Faghat `GET` — detail-e yek run-e vahed ba `payrollRunDetailInclude` (khat-ha, item-ha, event-ha, ledger transaction). `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `getPayrollRun(actor, id)` seda mishe ke `assertPayrollAccess` ra check mikonad (`403` agar nabashad) va agar `id` motabegh-e hich runi nabashad `404` (NOT_FOUND) bar migardad az tarigh-e `payrollErrorResponse`. Hich `PATCH`/`DELETE` inja nist — taghir-e run faghat az tarigh-e endpoint-haye workflow-e khas (generate/approve/lock/…) anjam mishe, na ye generic update, chon har transition-e status niaz be RBAC/guard-e mokhtas-e khodesh dare ke dar yek `PATCH`-e omumi ghabel-piyade-sazi nist.

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{ run }`; NOT_FOUND agar id ghalat bashe.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/runs/[id]/page.tsx` mostaghim `getPayrollRun` ro seda mizane (na in route). In route baraye client-fetch/polling-e vaziat-e run (masalan bad az ye action baraye refresh) dar nazar gerefte shode.

**Vabastegi ha:**
`getPayrollRun` az `./queries`.

---

## `app/api/admin/payroll/runs/[id]/generate/route.ts`

**Kar chie:**
`POST` bedun-e body — aval `requirePayrollActor()` (`401` agar session zende/active nabashad), ba'd `generatePayrollRun(actor, id)` ro seda mizane ke tamam-e khat-haye run ro az ru-ye compensation profile-haye jari misaze. Service dakhele khodesh `assertGeneratePayroll` ro check mikone (`403` agar role ejaze nadashte bashe), va `assertCanGenerate`/optimistic-lock `updateMany({ status: "DRAFT" })` ro anjam mide — run bayad DRAFT bashe (dar gheyr in soorat service `409` CONFLICT mide, in route faghat error ro forward mikone), va agar hich karmand-e vajed-e sharayeti nabashe ya net-e manfi peida beshe, `400` (VALIDATION) bar migarde. Movafaghiyat: status be `GENERATED` avaz mishe, totals por mishavand, va `{ run }` bar migarde.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ run }` (GENERATED status, totals-e por-shode).

**Kojaha estefade mishe va che asari dare:**
Dokme-ye "تولید حقوق" dar `run-header.tsx` (az tarigh-e `generatePayrollRunAction` dar `lib/actions/payroll.ts`, na mostaghim fetch be in route — server action hamun service ro mostaghim seda mizane).

**Vabastegi ha:**
`generatePayrollRun` az `./generate`.

---

## `app/api/admin/payroll/runs/[id]/regenerate/route.ts`

**Kar chie:**
`POST` bedun-e body — aval `requirePayrollActor()` (`401` agar session zende/active nabashad), sepas `regeneratePayrollRun(actor, id)` ro seda mizane, ke `assertGeneratePayroll` (`403` agar role ejaze nadashte bashe) va `assertCanRegenerate` (= faghat DRAFT, `409` CONFLICT dar gheyr in soorat) ro check mikonad. Faghat run-haye DRAFT ejaze daran; hich param-e ezafe nemipazirad — agar run az ghabl GENERATED bashad, caller bayad aval `reset-to-draft` ra seda bezanad. Movafaghiyat: hameye khat-haye ghabli pak va az no sakhte mishavand, va `{ run }` bar migardad.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ run }`.

**Kojaha estefade mishe va che asari dare:**
Dokme-ye "بازتولید" dar `run-header.tsx` (ba confirm-dialog-e client-side ghabl az seda-zadan-e action-e marboote).

**Vabastegi ha:**
`regeneratePayrollRun` az `./regenerate`.

---

## `app/api/admin/payroll/runs/[id]/lines/route.ts`

**Kar chie:**
`GET` — list-e khat-haye ye run ba pagination va search (`q` rooye `employeeNumber`/`employeeName`). `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad). Filter-haye query az URL search params khande mishan va mostaghim be `listPayrollRunLines(actor, runId, raw)` dade mishan (parse-e schema-e `runLineListQuerySchema` dakhele service) — service aval vojood-e run ro check mikone (`404` agar nabashad), mostaghel az `assertPayrollAccess` (`403` agar role ejaze nadashte bashe). Movafaghiyat: `{ items, total, page, pageSize }` bar migarde.

**Tabe va export haye asli:**
`GET(request, ctx)` → `{ items, total, page, pageSize }`.

**Kojaha estefade mishe va che asari dare:**
Fetch-e mostaghim baraye UI-haye khareji az Server Component — `[id]/page.tsx` mostaghim tamam-e khat-ha ro az `getPayrollRun().lines` migire (bedun-e pagination-e jodagane, chon `LineTable` hameye khat-ha ro yekja neshan mide), pas in route bishtar baraye API-consumer ya paginated-view-e ayande karbord dare.

**Vabastegi ha:**
`listPayrollRunLines` az `./queries`.

---

## `app/api/admin/payroll/runs/[id]/lines/[lineId]/route.ts`

**Kar chie:**
`GET` yek khat-e vahed (ba `run.status` baraye tashkhis-e immutable/mutable) va `PATCH` baraye taghir-e `notes`-e khat (tanha field-e ghabel-taghir az in masir). Hardo `requirePayrollActor()` ra aval migozarand (`401` agar session zende/active nabashad). `GET` be `getPayrollRunLine(actor, runId, lineId)` midahad — `404` agar khat/run peida nashe. `PATCH` body-e JSON (`notes`) ra be `updatePayrollLineNotes(actor, runId, lineId, raw)` midahad, ke `assertCanAdjust` (status bayad DRAFT/GENERATED bashad, na immutable) ra check mikonad va agar khat immutable bashad `409` (CONFLICT) bar migardad. Har do action-e mostaghim service ro seda mizanan bedun-e RBAC-e ezafe dar khod-e route (RBAC dakhele service).

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{ line }`.
`PATCH(request, ctx)` → `{ line }` ba'd az `updatePayrollLineNotes`.

**Kojaha estefade mishe va che asari dare:**
`LineDetailPanel` / `LineItemEditor` UI in-ha ro az tarigh-e `lib/actions/payroll.ts` seda mizanan (na mostaghim fetch). Route-e `GET` baraye deep-link/API-consumer dar nazar gerefte shode.

**Vabastegi ha:**
`updatePayrollLineNotes` az `./adjust`, `getPayrollRunLine` az `./queries`.

---

## `app/api/admin/payroll/runs/[id]/lines/[lineId]/items/route.ts`

**Kar chie:**
`POST` — afzudan-e yek item-e dasti (`MANUAL`) ya tadil (`ADJUSTMENT`) be khat. `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas body-e JSON mostaghim be `addPayrollLineItem(actor, runId, lineId, raw)` dade mishe — service `assertAdjustPayrollRun` (`403`), `assertCanAdjust` (khat/run bayad DRAFT/GENERATED bashad, `409` dar gheyr in soorat), va `payrollLineItemCreateSchema` (`400` VALIDATION agar `source`/`kind` mojaz nabashad) ra check mikonad, ba'd `computeLineTotals`/`computeRunTotals` ra recompute mikonad — agar net-e khat manfi beshavad `400` (VALIDATION) midahad. Movafaghiyat status `201` barmigardune (resource-e jadid sakhte shode) ba `{ line }`-e be-roozshode.

**Tabe va export haye asli:**
`POST(request, ctx)` → `{ line }` (khat-e be-roozshode ba item-e jadid) status 201.

**Kojaha estefade mishe va che asari dare:**
Form-e "افزودن جزء دستی / تعدیل" dar `line-item-editor.tsx` (az tarigh-e `addPayrollLineItemAction`).

**Vabastegi ha:**
`addPayrollLineItem` az `./adjust`.

---

## `app/api/admin/payroll/runs/[id]/lines/[lineId]/items/[itemId]/route.ts`

**Kar chie:**
`PATCH` (taghir-e partial-e item-e mojood: label/amount/isTaxable/sortOrder) va `DELETE` (hazf-e item). Hardo aval `requirePayrollActor()` migozarand (`401` agar session zende/active nabashad), sepas `assertAdjustPayrollRun` (`403`) va `assertCanAdjust` (`409` agar khat/run immutable bashad) dar service check mishavand. Hardo faghat rooye item-haye `MANUAL`/`ADJUSTMENT` kar mikonan — item-haye generate-shode az in masir ghabel-taghir nistan (`isEditableItem` service `409` CONFLICT ba payam "Generated items are immutable" mide). Movafaghiyat, `computeLineTotals`/`computeRunTotals` dobare mohasebe mishavand (agar net-e khat manfi beshavad `400` VALIDATION) va `{ line }`-e be-roozshode bar migardad.

**Tabe va export haye asli:**
`PATCH(request, ctx)` → `{ line }` ba'd az `updatePayrollLineItem`.
`DELETE(_request, ctx)` → `{ line }` ba'd az `deletePayrollLineItem`.

**Kojaha estefade mishe va che asari dare:**
`line-item-editor.tsx`: taghir-e inline-e amount (`onBlur` rooye input) → `updatePayrollLineItemAction`; dokme-ye "حذف" → `deletePayrollLineItemAction`.

**Vabastegi ha:**
`updatePayrollLineItem`, `deletePayrollLineItem` az `./adjust`.

---

## `app/api/admin/payroll/runs/[id]/events/route.ts`

**Kar chie:**
`GET` — tarikhche-ye kamel-e event-haye ye run (`PayrollRunEvent` sorted chronological, ba actor). `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `listPayrollRunEvents(actor, runId)` ra seda mizanad ke `assertPayrollAccess` (`403` agar nabashad) ra check mikonad va agar `runId` motabegh-e hich runi nabashad `404` bar migardad. Bedune pagination — tedad-e event-ha dar amal mahdood ast (yek run az ~10-15 event-e lifecycle bishtar nadare) — natije `{ events }` hamishe kamel bar migardad, na paginated.

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{ events }`.

**Kojaha estefade mishe va che asari dare:**
`[id]/page.tsx` mostaghim `run.events` (az `payrollRunDetailInclude`) ro be `RunEvents` mide — in route baraye fetch-e mojaza-ye event-list dar nazar gerefte shode (masalan refresh-e polling bedun-e reload-e kolle run).

**Vabastegi ha:**
`listPayrollRunEvents` az `./queries`.

---

## `app/api/admin/payroll/runs/[id]/submit-for-review/route.ts`

**Kar chie:**
`POST` bedun-e body — aval `requirePayrollActor()` seda mishe (`401` agar session zende/active nabashad), sepas `submitForReview(actor, id)` ro seda mizane (`GENERATED → IN_REVIEW`). Faghat HR_MANAGER/SUPER_ADMIN dar service ejaze daran (route khodesh role-check nemikone) — `canSubmitForReview` role-aware check ra anjam mide (`403` FORBIDDEN agar role/status nadorost) va `assertPayrollRunTransition` safety-net-e generic ra tayid mikone. Optimistic-lock `updateMany({ status: "GENERATED" })` race-e hamzaman ro migire (`409` CONFLICT agar count 0 bashe). Movafaghiyat: `submittedAt` set mishe, `rejectionReason` pak mishe, va `{ run }` bar migardad.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ run }`.

**Kojaha estefade mishe va che asari dare:**
Dokme-ye "ارسال برای بررسی" dar `run-header.tsx`.

**Vabastegi ha:**
`submitForReview` az `./submit-for-review`.

---

## `app/api/admin/payroll/runs/[id]/approve/route.ts`

**Kar chie:**
`POST` bedun-e body — `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `approvePayrollRun(actor, id)` ro seda mizane (`IN_REVIEW → APPROVED`, faghat FINANCE_MANAGER/SUPER_ADMIN). Service hamun do-layer check (`canApprove` role-aware + `assertPayrollRunTransition` generic) ra anjam mide — `403` agar role/status nadorost, `409` agar optimistic-lock-e `updateMany` race-e hamzaman peida kone. Movafaghiyat: `approvedAt`/`approvedById` sabt mishe, khat-ha az in laheh immutable mishavand, va notify-e "approved" dakhele service (bad az commit-e transaction) ejra mishe, na inja — route faghat `{ run }` ra bar migardanad.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ run }`.

**Kojaha estefade mishe va che asari dare:**
Dokme-ye "تأیید" dar `run-header.tsx`.

**Vabastegi ha:**
`approvePayrollRun` az `./approve`.

---

## `app/api/admin/payroll/runs/[id]/reject/route.ts`

**Kar chie:**
`POST` ba body-e JSON hamrah `reason` (majbouri, service validate mikone) — `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `rejectPayrollRun(actor, id, raw)` ro seda mizane (`IN_REVIEW → GENERATED`, na `DRAFT`, chon khat-ha hanooz vojood daran). Service `payrollRunRejectSchema` ra `safeParse` mikonad (agar `reason` khali/nabud bashad, `400` VALIDATION), `canReject`/`assertPayrollRunTransition` (`403`/`409` agar role/status nadorost), va optimistic-lock (`409` agar race). Movafaghiyat: `rejectionReason` rooye run zakhire mishavad va `{ run }`-e status `GENERATED` bar migardad.

**Tabe va export haye asli:**
`POST(request, ctx)` → `{ run }`; body bedun `reason`-e mo'tabar → `VALIDATION` (400).

**Kojaha estefade mishe va che asari dare:**
`ReasonPrompt` modal (`reasonRequired: true`) dar `run-header.tsx` → `rejectPayrollRunAction`.

**Vabastegi ha:**
`rejectPayrollRun` az `./reject`.

---

## `app/api/admin/payroll/runs/[id]/lock/route.ts`

**Kar chie:**
`POST` bedun-e body — `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `lockPayrollRun(actor, id)` ra seda mizane (`APPROVED → LOCKED`, faghat FINANCE_MANAGER/SUPER_ADMIN). Service `assertLockPayroll` (`403` agar role nadorost), `canLock`/`assertPayrollRunTransition` (`409` agar status nadorost), va optimistic-lock-e `updateMany` (`409` agar race-e hamzaman) ra check mikonad. Movafaghiyat: `lockedAt`/`lockedById` sabt mishavand va `{ run }`-e status `LOCKED` bar migardad — hich notify-e ezafei baraye lock ferestade nemishavad.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ run }`.

**Kojaha estefade mishe va che asari dare:**
Dokme-ye "قفل" dar `run-header.tsx` ba confirm-dialog-e client.

**Vabastegi ha:**
`lockPayrollRun` az `./lock`.

---

## `app/api/admin/payroll/runs/[id]/reopen/route.ts`

**Kar chie:**
`POST` bedun-e body — `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `reopenPayrollRun(actor, id)` ra seda mizane (`LOCKED → APPROVED`, faghat SUPER_ADMIN, faghat run-e pardakht-nashode). Service khodesh mostaghim `run.status === "PAID" || "VOIDED"` ra check mikonad va payam-e `409` explicit mide ("Cannot reopen a paid or voided payroll run") ghabl az `canReopen`; agar role gheyr az SUPER_ADMIN bashad `403` (FORBIDDEN) mide. Movafaghiyat: `lockedAt`/`lockedById` pak mishavand (null) va `{ run }`-e status `APPROVED` bar migardad — run bayad az no tey-e masir-e lock beravad.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ run }`; PAID/VOIDED → `CONFLICT` (409).

**Kojaha estefade mishe va che asari dare:**
Dokme-ye "بازگشایی" dar `run-header.tsx`, faghat baraye SUPER_ADMIN visible.

**Vabastegi ha:**
`reopenPayrollRun` az `./reopen`.

---

## `app/api/admin/payroll/runs/[id]/reset-to-draft/route.ts`

**Kar chie:**
`POST` bedun-e body — `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `resetPayrollRunToDraft(actor, id)` ra seda mizane (`GENERATED → DRAFT`, hazf-e khat-ha, sefr-shodan-e totals). Service hamun RBAC-e `assertGeneratePayroll` (`403`) ra estefade mikonad chon reset "generate-adjacent" ast, na ye workflow-e tasvib-e jodagane, va `assertCanResetToDraft` transition ra check mikonad (`409` agar status `IN_REVIEW` ya bishtar bashad). Movafaghiyat: `payrollLine`-haye vabaste hazf mishavand, totals be sefr bar migardand, va `{ run }`-e status `DRAFT` bar migardad.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ run }`.

**Kojaha estefade mishe va che asari dare:**
Dokme-ye "بازگشت به پیش‌نویس" dar `run-header.tsx`, faghat dar status GENERATED, ba confirm-dialog.

**Vabastegi ha:**
`resetPayrollRunToDraft` az `./reset-to-draft`.

---

## `app/api/admin/payroll/runs/[id]/pay/route.ts`

**Kar chie:**
`POST` bedun-e body — `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `payPayrollRun(actor, id)` ra seda mizane (`LOCKED → PAID`, misaze ledger transaction-e aggregate). Service `assertPayPayrollRun` (`403` agar role nadorost), optimistic-lock `updateMany` (`409` agar race), va `createPayrollTransaction` (dakhele hamun transaction, `400` agar `netTotal <= 0` bashad) ra ejra mikonad. Amali-tarin va bargasht-napazir-tarin action-e mali dar in module ast — movafaghiyat, `{ run }` ba `ledgerTransaction` include-shode bar migardad va do notify (`notifyPayrollPaid`, `notifyPayrollPayslipReady`) fire-and-forget ferestade mishavand.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ run }` ba `ledgerTransaction` include-shode.

**Kojaha estefade mishe va che asari dare:**
Dokme-ye "پرداخت حقوق" dar `run-header.tsx` ba confirm-dialog-e explicit.

**Vabastegi ha:**
`payPayrollRun` az `./pay`.

---

## `app/api/admin/payroll/runs/[id]/void/route.ts`

**Kar chie:**
`POST` ba body-e ekhtiyari (`{ reason? }`) — `requirePayrollActor()` aval seda mishe (`401` agar session zende/active nabashad), sepas `request.json().catch(() => ({}))` yani agar client hich body naferestad, `{}` farz mishe (chon reason ekhtiyari ast, bar-khalaf reject). `voidPayrollRun(actor, id, raw)` az `LOCKED` ya `PAID` be `VOIDED` mibarad — service `assertVoidPayroll` (`403`), `assertPayrollRunTransition` (`409` agar status LOCKED/PAID nabashad), va agar `fromStatus === "PAID"` bashad `voidPayrollTransaction` (soft-void-e ledger) ra dar hamun transaction ejra mikonad. Movafaghiyat: `{ run }`-e status `VOIDED` bar migardad va (best-effort) payslip PDF-haye run pak mishavand.

**Tabe va export haye asli:**
`POST(request, ctx)` → `{ run }`.

**Kojaha estefade mishe va che asari dare:**
`ReasonPrompt` (`reasonRequired: false`) dar `run-header.tsx` → `voidPayrollRunAction`.

**Vabastegi ha:**
`voidPayrollRun` az `./void`.

---

## `app/(app)/admin/payroll/runs/page.tsx`

**Kar chie:**
Server Component-e list-e run-ha. `requireAuth` + `hasPayrollAdminAccess` (redirect be `/dashboard` agar dastresi nabashe). Query-string (`page`, `periodId`, `status`) mostaghim be `listPayrollRuns` mide, hamzaman `listPeriods` (baraye pur kardan-e dropdown-e filter) ba `Promise.all` movazi fetch mishe. Pagination-e dasti (link-e "قبلی"/"بعدی") bedun-e client-side JS. Dokme-ye "اجرای جدید" faghat agar `canGeneratePayroll(user.role)` bashad neshan dade mishe.

**Tabe va export haye asli:**
`PayrollRunsPage({ searchParams })` — default export, async Server Component.

**Kojaha estefade mishe va che asari dare:**
Route-e `/admin/payroll/runs`. `RunFilters` va `RunTable` component-ha ro render mikone. Agar `hasPayrollAdminAccess` ghalat she, kolle list-e run-haye mali (hoghugh-e karmandan) leak mishe.

**Vabastegi ha:**
`requireAuth` (Auth module), `hasPayrollAdminAccess`/`canGeneratePayroll` (sub-group A permissions), `listPeriods` (sub-group B), `listPayrollRuns` (`./queries`), `RunFilters`/`RunTable` component-ha.

---

## `app/(app)/admin/payroll/runs/new/page.tsx`

**Kar chie:**
Server Component-e form-e "run-e jadid". Do gate: `hasPayrollAdminAccess` (redirect `/dashboard`) va `canGeneratePayroll` (redirect `/admin/payroll/runs` — HR-view-only nemitoone in page ro bebine). Period-haye `OPEN` ro migire va **period-haee ke az ghabl run daran ro filter mikone** (`usedPeriodIds` az `listPayrollRuns`) ta dropdown faghat period-haye vaghean available ro neshan bede — jelogiri-ye client-side az duplicate-run-error (server hamchenan P2002 check mikone chon race mojood ast).

**Tabe va export haye asli:**
`NewPayrollRunPage()` — default export, async Server Component.

**Kojaha estefade mishe va che asari dare:**
Route-e `/admin/payroll/runs/new`. `NewRunForm` ro ba `available` periods render mikone.

**Vabastegi ha:**
`requireAuth`, `hasPayrollAdminAccess`/`canGeneratePayroll`, `listPeriods`, `listPayrollRuns`, `NewRunForm`.

---

## `app/(app)/admin/payroll/runs/[id]/page.tsx`

**Kar chie:**
Server Component-e detail-e run — sangin-tarin page-e module. `getPayrollRun` kolle run (khat-ha, item-ha, event-ha, ledger) ro migire. `skippedCountFromEvents` az bein-e event-ha az akhar be avval migardad ta akharin event-e `GENERATED` ro peida kone va `skippedCount`-esh ro estekhraj kone (baraye neshan-dadan-e hoshdar-e "N karmand rad shodan"). Comment-e mohem: "Page already gated by payroll.admin — UI mirrors service (collapsed matrix)" — yani `workflow` object (canSubmit/canApprove/…) inja **dobare az sefr** bar asas-e `run.status`/`user.role` sakhte mishe, na az `can*` helper-haye `transitions.ts` import beshavad. In duplicate-logic yani agar transition-rule-ha avaz beshan, in file bayad dasti sync beshe.

**Tabe va export haye asli:**
`PayrollRunDetailPage({ params })` — default export.
`skippedCountFromEvents(events)` (helper-e local, export nashode) — akharin `skippedCount` az event-e GENERATED.

**Kojaha estefade mishe va che asari dare:**
Route-e `/admin/payroll/runs/[id]`. `RunHeader`, `LineDetailPanel`, `RunEvents` ro render mikone.

**Vabastegi ha:**
`requireAuth`, `hasPayrollAdminAccess`, `getPayrollRun` (`./queries`), `isPayrollRunLineImmutable` (`./transitions`), `RunHeader`/`LineDetailPanel`/`RunEvents`.

**Noktee mohem:**
Agar in `workflow` object ba `transitions.ts` out-of-sync beshe, UI mitoone dokme-ye ghalat neshan bede (masalan dokme-ye approve baraye kasi ke role-esh dige tayid nemikone) — server hamchenan `assertApprovePayroll`/`canApprove` ro dobare check mikone, pas security-hole nist, faghat UX-mismatch.

---

## `components/payroll/new-run-form.tsx`

**Kar chie:**
Client form-e sakht-e run-e jadid. `"use client"` — select-e period (default-e avalin period-e `available`, ke az server az ghabl filter-e "period-haye OPEN-e bedun-run" shode) va textarea-ye notes ekhtiyari. `onSubmit` mostaghim (bedune `fetch`-e client-side) `createPayrollRunAction` (server action, sub-group A) ro seda mizane ba `{ periodId, notes }`; agar `!result.ok`, error-e Farsi (az `mapError`-e action) neshan dade mishe dar yek `Alert tone="error"`; agar movafagh bashe, khod-e action `redirect("/admin/payroll/runs/{id}")` mizanad, pas in component hich state-e "success" jodagane lazem nadarad. Agar `periods.length === 0`, ye `Alert` info neshan mide be jaye form (hich period-e OPEN-e bedun-run mojood nist).

**Tabe va export haye asli:**
`NewRunForm({ periods })` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/runs/new/page.tsx`.

**Vabastegi ha:**
`createPayrollRunAction` az `lib/actions/payroll.ts` (sub-group A). `Alert`/`Button`/`FormField`/`Input` az `components/ui`.

---

## `components/payroll/run-table.tsx`

**Kar chie:**
Jadval-e list-e run-ha — shomare (link be detail), dore (label + sal/mah), status (`RunStatusBadge`), tedad-e karmand, khales (formatted `toLocaleString("fa-IR")`), sazande. Component-e Server-agnostic ast — hich fetch/mutation nemikonad, faghat `runs`-e prop-e vorodi (az `listPayrollRuns`, dar Server Component-e page) ra be radif-haye jadval map mikonad. `money()` helper-e local (na az calc module) faghat baraye namayesh ast — bedun-e rounding-e khas, mostaghim `Number(v).toLocaleString` seda mizanad chon `netTotal` az server be surat-e `string` (Prisma-Decimal-serialized-e JSON) miayad. Agar `runs` khali bashad, yek radif-e "moredi yeaft nashod" be jaye jadval-e khali render mishavad.

**Tabe va export haye asli:**
`RunTable({ runs })` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/runs/page.tsx`.

**Vabastegi ha:**
`RunStatusBadge`, type `PayrollRunStatus` az Prisma.

---

## `components/payroll/run-filters.tsx`

**Kar chie:**
Client filter-bar-e run-list — do dropdown (dore, status) ke ba taghir, `router.push` be URL-e jadid-e query-string mikonan (server-driven filtering, na client-state) — pas har filter-change baes-e re-render-e Server Component-e parent (page.tsx) mishe ke `listPayrollRuns`/`listPeriods`-ro dobare ba query-e jadid seda mizane. Gozine-haye status az `PAYROLL_RUN_STATUS_LABELS_FA` (sub-group A constants) miayand va gozine-haye dore az `periods`-e prop-e vorodi. Link-e "پاک کردن فیلتر" faghat vaghti filter-i active bashe neshan dade mishe va `router.push` be masir-e bedun-query mizanad ta hameye run-ha bedun-e filter dobare namayesh dade shavand.

**Tabe va export haye asli:**
`RunFilters({ periodId, status, periods })` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/runs/page.tsx`.

**Vabastegi ha:**
`PAYROLL_RUN_STATUS_LABELS_FA` az `@/lib/constants/payroll`.

---

## `components/payroll/run-header.tsx`

**Kar chie:**
Bozorg-tarin component-e module — namayesh-e header-e run be hamrah **tamam-e dokme-haye workflow** (generate, regenerate, reset, submit, approve, reject, lock, pay, void, reopen). `runAction(key, fn, opts)` yek wrapper-e moshtarak ast: confirm-dialog-e optional (`window.confirm`), loading-state-e per-key (ta faghat dokme-ye khodesh spinner bezanad), error/success-e Farsi, va `router.refresh()` bad az movafaghiyat (Server Component-e page dobare fetch mishe). Reject va void az `ReasonPrompt` modal estefade mikonan (be jaye direct-action) chon niaz be motn-e reason daran. Bakhsh-haye ezafi: `rejectionReason`/`voidReason` alert-ha, alert-e "PAID" ba tarikh/actor, alert-e `skippedCount`, jadval-e amari (`Stat` sub-component: tedad-karmand/nakhales/kosurat/khales), va card-e "سند مالی مرتبط" (link be Finance transaction) agar `ledgerTransaction` mojood bashad. Jadval-e `Stat` chahar adad-e khalaseh-ye mali-ye run — tedad-karmand, nakhales, kosurat, khales — ra be surat-e card-haye koochak namayesh midahad ta karbar bedune scroll-kardan-e list-e khat-ha, "wazn-e kolli"-ye run ra bebinad.

**Tabe va export haye asli:**
`RunHeader({ run, canManage, workflow, skippedCount })` — component asli.
`Stat({ label, value })` (local, export nashode) — card-e koochak-e amari.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/runs/[id]/page.tsx`. Tamam-e server action-haye workflow (`generatePayrollRunAction`, …, `voidPayrollRunAction`) az `lib/actions/payroll.ts` inja seda mishavand.

**Vabastegi ha:**
`ReasonPrompt`, `RunStatusBadge` (local components). `Alert`, `Button` az `components/ui`. Se-dah server action az `@/lib/actions/payroll` (sub-group A).

---

## `components/payroll/run-status-badge.tsx`

**Kar chie:**
Badge-e visual-e vaziat-e run — map-e sabet `STATUS_CLASS` az har `PayrollRunStatus` be Tailwind class-haye rang (DRAFT khakestari, GENERATED khat-abi-e kamrang, IN_REVIEW/APPROVED abi, LOCKED khakestari-tond, PAID abi-tond, VOIDED ghermez-e signal) ta karbar bedune khandan-e text betavanad az ruye rang vaziat ra tashkhis bedahad. Component hich fetch/mutation nemikonad — faghat `status` (enum-e Prisma) va `className`-e ekhtiyari (baraye override-e layout) ra migirad va yek `<Badge>` render mikonad. Label-e Farsi-e namayesh-dade-shode mostaghim az `PAYROLL_RUN_STATUS_LABELS_FA[status]` miad, na hardcoded dar in file — pas taghir-e motn-e Farsi faghat dar constants anjam mishavad, na inja.

**Tabe va export haye asli:**
`RunStatusBadge({ status, className })` — component.

**Kojaha estefade mishe va che asari dare:**
`run-table.tsx`, `run-header.tsx`. Har status-e jadid-e ehtemali dar Prisma enum bayad hamzaman inja va dar `PAYROLL_RUN_STATUS_LABELS_FA` ezafe beshe vagarna TypeScript error mide (Record-e ghair-partial).

**Vabastegi ha:**
`Badge` (UI primitive), `PAYROLL_RUN_STATUS_LABELS_FA` (sub-group A constants), `cn` (class-merge utility).

---

## `components/payroll/run-events.tsx`

**Kar chie:**
Timeline-e event-haye run. `formatMeta` yek parser-e "best-effort" ast rooye `meta: unknown` — bedun-e schema-e sakht, be tartib check mikone: `reason`, `from`/`to`, `action`, `skippedCount`, preview-e `skipped` array (max 5 mored + "…"), `employeeCount`, `lineId` (kutah-shode be 8 karakter), `transactionNumber`, `amount` (formatted fa-IR). Chon `meta` shape-esh bar asas-e `type`-e event motefavet ast (event-type-ha dar `events.ts`/service-hai mokhtalef meta-haye mokhtalef miferestand), in tabe hich-kodam ro majbouri farz nemikone — faghat field-haee ke vojood daran ro namayesh mide.

**Tabe va export haye asli:**
`RunEvents({ events })` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/runs/[id]/page.tsx`. Agar service-e jadid meta-shape-e jadid ezafe kone, in file bayad dasti be-rooz beshe ta field-e jadid namayesh dade beshe — vagarna faghat khamush mimoone (na error).

**Vabastegi ha:**
`PAYROLL_RUN_EVENT_TYPE_LABELS_FA` az `@/lib/constants/payroll`.

---

## `components/payroll/line-table.tsx`

**Kar chie:**
Client, jadval-e sadeh-e khat-haye run baraye entekhab (row-click → `onSelect(lineId)`), na navigation — hich `<Link>`/`router.push` nist, faghat callback-e local ke state-e parent (`LineDetailPanel`) ra avaz mikonad. Row-e entekhab-shode highlight mishe (`bg-line/15`) ta karbar bedanad kodam khat dar panel-e detail namayan ast. Column-ha: shomare-karmand, nam, nakhales, kosurat, mo'aseleh, khales — hameye mabaligh mostaghim az `lines`-e prop-e vorodi (ke az `getPayrollRun` miayad) format mishavand, hich fetch-e ezafei dar in component nist.

**Tabe va export haye asli:**
`LineTable({ lines, selectedLineId, onSelect })` — component.

**Kojaha estefade mishe va che asari dare:**
`line-detail-panel.tsx` (master-detail pattern — jadval bala, jozieat-e entekhab-shode paeen).

**Vabastegi ha:**
Hich import-e khareji, faghat type-e local.

---

## `components/payroll/line-detail-panel.tsx`

**Kar chie:**
Container-e master-detail baraye khat-ha: `LineTable` (list, bala) + `LineItemEditor` (jozieat-e khat-e entekhab-shode, paeen). State-e `selectedLineId` local ast (`useState`), default avalin khat-e list. `useMemo` khat-e entekhab-shode ro az ru-ye `lines`-e prop va `selectedLineId` peida mikone (fallback be avalin agar id nabashad — masalan bad az taghir-e `lines` az `router.refresh()`, agarche khat-ha az in masir hazf nemishan, faghat item-ha az `LineItemEditor` add/update/delete mishavand). `canAdjust` mostaghim be `LineItemEditor` pass mishe ta forms/edit-controls dar status-haye immutable pinhan beshan.

**Tabe va export haye asli:**
`LineDetailPanel({ runId, lines, canAdjust })` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/runs/[id]/page.tsx`. `canAdjust` (= `!isPayrollRunLineImmutable(run.status)`) az page miayad va mostaghim be `LineItemEditor` pass mishe ta forms/edit-controls dar status-haye immutable pinhan beshan.

**Vabastegi ha:**
`LineItemEditor`, `LineTable` (local components).

---

## `components/payroll/line-item-editor.tsx`

**Kar chie:**
Editor-e item-haye yek khat — jadval-e item-ha (kind, source, label, amount, action) + form-e afzudan-e item-e jadid (dasti/tadil). `isEditable(item)` UI-mirror-e hamun rule-e service (`source === "MANUAL" || kind === "ADJUSTMENT"`) — item-haye digar faghat readonly namayesh dade mishan (amount be soorat text, na input). Amount-e item-haye editable ba `<Input type="number">` va `onBlur` (na onChange, jelogiri az call-e API be ezaye har keystroke) taghir mikonan — faghat agar value vaghean avaz shode bashad request ferestade mishe. `onAdd` form-e afzudan ro submit mikone va state-e label/amount ro reset mikone bad az movafaghiyat.

**Tabe va export haye asli:**
`LineItemEditor({ runId, lineId, items, canAdjust })` — component.

**Kojaha estefade mishe va che asari dare:**
`line-detail-panel.tsx`.

**Vabastegi ha:**
`addPayrollLineItemAction`, `deletePayrollLineItemAction`, `updatePayrollLineItemAction` az `lib/actions/payroll.ts` (sub-group A). `PAYROLL_LINE_ITEM_KIND_LABELS_FA`, `PAYROLL_LINE_ITEM_SOURCE_LABELS_FA` az constants. `Alert`, `Button`, `FormField`, `Input`.

**Noktee mohem:**
`isEditable` inja bayad DAGHIGHAN hamun logic-e `isEditableItem` dar `lib/services/payroll/runs/adjust.ts` bashad — agar out-of-sync beshan, UI mitoone input-e edit baraye item-e ghair-ghabel-taghir neshan bede va server 409 CONFLICT bede (harmless ama UX-e bad).

---

## `components/payroll/reason-prompt.tsx`

**Kar chie:**
Modal-e generic-e "confirm ba motn-e ekhtiyari/majburi" — baraye reject (majburi) va void (ekhtiyari) reuse mishe. `reasonRequired` control mikone aya submit bedun-e text ejaze dare (`localError` agar khali va majburi bashad). Comment mige "Remount via `key` when reopening so reason state starts clean" — caller (`run-header.tsx`) ba `key={rejectOpen ? "reject-open" : "reject-closed"}` in remount-e ghasdi ro anjam mide ta textarea bein-e do baz-shodan state-e ghabli ro negah nadare. Focus-e automatic rooye textarea bad az baz shodan (`setTimeout` 0ms).

**Tabe va export haye asli:**
`ReasonPrompt({ open, title, description, reasonRequired, reasonLabel, confirmLabel, confirmVariant, loading, onClose, onConfirm })` — component; `onConfirm(reason: string | null)` — `null` agar reason khali bashe.

**Kojaha estefade mishe va che asari dare:**
`run-header.tsx` do bar estefade mishe (reject, void) ba `key`-e mokhtalef baraye remount-e mostaghel.

**Vabastegi ha:**
`Button`, `Label` az `components/ui`.
