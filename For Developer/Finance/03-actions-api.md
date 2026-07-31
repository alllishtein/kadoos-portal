# Finance — actions, validations, constants, API (ghesmat 3)

In file layer-e Server Actions, validation (Zod), constants (label-e Farsi), helper-haye API-e mostaghil, va tamam-e route-haye `app/api/admin/financial/**` ra tozih midahad. Label-ha kamelan Finglish-an.

## `lib/validations/finance.ts`

**Kar chie:**
Tamam-e Zod schema-haye Finance dar in yek file motamarkez shodand — hadaf in ast ke rule-haye validation dar service (`transactions.ts`, `queries.ts`) va dar client (form-e React) az yek manba-e vahed biayand. `createTransactionSchema` shape-e komel-e sakht-e transaction ra ta'rif mikonad; `.superRefine` do helper-e moshtarek (`refineCategories`, `refinePayment`) ra seda mizanad ke ham dar create ham (be-surat-e partial) dar update tekrar mishavand: category-e mutual-exclusive (INCOME ↔ incomeCategory, EXPENSE ↔ expenseCategory) va payment-method ↔ checkDueDate (CHECK niaz be tarikh darad, CASH nabayad tarikh dashte bashad). `updateTransactionSchema` hame field-ha ra optional mikonad (partial update) — comment-e dakheli-ye code sarih e'teraf mikonad ke "Full XOR checked in service against merged row" yani check-e kamel-e category faghat dar `transactions.ts` (ba row-e merge-shode) anjam mishavad, na inja, chon Zod tanha payload-e ersali ra mibinad na state-e mojood dar database. `financialFilterSchema` baraye query-e list-e ma'muli ast (pagination-e `skip`/`take` ba `z.coerce.number()` chon query-string hamishe string ast). `financeReportFilterSchema` pichideh-tar ast: aliases-e mote'add (`from`/`to` vs `createdFrom`/`createdTo`, `category` vs `incomeCategory`/`expenseCategory`, `status` vs `includeVoided`) ra ba `.transform()` be yek shape-e vahed-e normalize-shode tabdil mikonad — in baraye backward-compatibility-e URL-haee ast ke shayad az query-string-haye ghadimi-tar sakhte shode bashand. `financeExportFilterSchema` faghat alias-e deprecated-e hamun schema ast (M1, comment mige "same schema").

**Tabe va export haye asli:**
`createTransactionSchema` — `.safeParse(raw)` success: `CreateTransactionInput`. Failure: `ZodError` (list-e issue-ha ba message-haye sabet mesle `CHECK_DUE_REQUIRED`, `INCOME_CATEGORY_REQUIRED`).
`updateTransactionSchema` — mashabeh, hame optional.
`transactionNoteSchema` — `{body: string}`, min 1 max 10000 karakter.
`financialFilterSchema` — filter-e list, hame optional, `includeVoided` az string `"true"/"false"` be boolean transform mishavad.
`financeReportFilterSchema` — output-e transform-shode shamel `type`, `incomeCategory`, `expenseCategory`, `paymentMethod`, `companyId`, `projectId`, `createdFrom`, `createdTo`, `checkDueFrom`, `checkDueTo`, `includeVoided` (mohasebe-shode az `status`), `q`, `source`, `status` (`ACTIVE`/`VOIDED`/`ALL`, default `ACTIVE`).
`FINANCE_ALLOWED_EXTENSIONS` (`pdf`, `doc`, `docx`, `jpg`, `jpeg`, `png`), `FINANCE_ALLOWED_MIMES` (Set-e mime motabegh), `FINANCE_FILE_MAX_BYTES` (10 MB) — policy-e security-e file upload.
Type-haye export-shode (`CreateTransactionInput`, `UpdateTransactionInput`, `FinancialFilters`, `FinanceReportFilters`, `FinanceExportFilters`) — hame `z.infer` baraye estefade dar service va component.

**Kojaha estefade mishe va che asari dare:**
`lib/services/financial/transactions.ts` `createTransactionSchema`/`updateTransactionSchema` ra safeParse mikonad. `lib/services/financial/queries.ts` `financialFilterSchema`. `lib/services/financial/reports/filters.ts` `financeReportFilterSchema`. `lib/services/financial/notes.ts` `transactionNoteSchema`. `lib/services/financial/files.ts` se sabet-e `FINANCE_ALLOWED_*`. `components/financial/transaction-form.tsx` mostaghim in schema-ha ra baraye client-side validation reuse mikonad (react-hook-form + zodResolver-e ehtemali) ta message-haye khata ba server yeksan bashand. Agar rule-e `refinePayment`/`refineCategories` taghir konad, ham client-side ham server-side hamzaman avaz mishavand — in consistency ghasdi ast.

**Vabastegi ha:**
`zod` baraye schema-sazi. Enum-haye Prisma (`PaymentMethod`, `TransactionType`, va gheyre) baraye `z.nativeEnum` — in yani agar enum dar schema.prisma taghir konad, in file khodkar type-check-e Zod ra be-roz mikonad (vali message-haye Farsi dar `constants/finance.ts` bayad dasti be-roz beshavand).

**Noktee mohem:**
Message-haye khata (`CHECK_DUE_REQUIRED`, va gheyre) code-e sabet hastand, na text-e Farsi mostaghim — tarjome be Farsi dar sath-e UI/component anjam mishavad (jostoju baraye in code-ha dar component-haye form). `financeExportFilterSchema` faghat alias ast va bayad hazf/consolidate beshavad dar refactor-e ba'di [niaz be barrasi bishtar baraye pak-sazi-e deprecated alias].

---

## `lib/constants/finance.ts`

**Kar chie:**
Naghshe-e (mapping) sabet az enum-haye Prisma be label-e khanadani-e Farsi, baraye estefade dar UI va CSV export — hadaf jelogiri az pakhsh-shodan-e string-haye Farsi-e hardcoded dar sarasar-e codebase ast. Har `Record<Enum, string>` ta'min mikonad ke agar enum-e jadid ezafe beshavad, TypeScript compile-error midahad ta developer majbur beshe label-esh ra ham ezafe konad (chon `Record` exhaustive ast).

**Tabe va export haye asli:**
`TRANSACTION_TYPE_LABELS_FA`, `PAYMENT_METHOD_LABELS_FA`, `INCOME_CATEGORY_LABELS_FA`, `EXPENSE_CATEGORY_LABELS_FA`, `TRANSACTION_SOURCE_LABELS_FA`, `TRANSACTION_EVENT_LABELS_FA` — hame `Record`-haye sabet, hich function-e ejraee nistand, faghat data. Failure ma'ni nadarad chon in constant-ha hastand na tabe.

**Kojaha estefade mishe va che asari dare:**
`lib/services/financial/reports/export.ts` az `TRANSACTION_TYPE_LABELS_FA`, `TRANSACTION_SOURCE_LABELS_FA`, `PAYMENT_METHOD_LABELS_FA`, `INCOME_CATEGORY_LABELS_FA`, `EXPENSE_CATEGORY_LABELS_FA` baraye CSV estefade mikonad. Component-haye `components/financial/*` (jadval, form, panel) az in label-ha baraye namayesh-e UI (dropdown-e category, badge-e no', va gheyre) estefade mikonand. `TRANSACTION_EVENT_LABELS_FA` dar `transaction-panels.tsx` baraye namayesh-e timeline-e event estefade mishavad. Agar category-e jadid dar schema.prisma ezafe beshavad bedune ezafe-kardan-e label, TypeScript compile fail mikonad — in yek safety-net-e khoob ast.

**Vabastegi ha:**
Type-haye enum az `@prisma/client` — mostaghim vabaste be schema, pas har taghir-e enum inja bazandegi darad.

**Noktee mohem:**
In file donbale-ye `MISSION_AGENCY_LABELS_FA` va `VISIT_DISCIPLINE_LABELS_FA` ra ham darad ke marbut be module-e Operations/Site-Visits hastand, na Finance — [niaz be barrasi bishtar: in do constant dar file-e ghalat ja gozashte shodand, behtar bud dar `lib/constants/operations.ts` ya moshabeh bashand; jaee-gozari-e ghalat dalil-e organizational ast, na bug-e ejraee].

---

## `lib/actions/financial.ts`

**Kar chie:**
Layer-e Server Actions (`"use server"`) baraye component-haye client-e React ke mostaghim (bedune fetch/API) mitavanand service-haye Finance ra seda bezanand — Next.js in ra be POST request-e khodkar tabdil mikonad. Har action se kar-e moshtarek anjam midahad: (1) `actor()` — `requireAuth()` seda mizanad va Actor-e minimal (`id`, `role`, `appRoleId`) misazad; agar user login nabashad, `UnauthorizedError` throw mishavad ke `mapError` an ra be code `UNAUTHORIZED` map mikonad; (2) service-e vaghei ra seda mizanad dakhel-e `try/catch`; (3) agar movafagh bashad, `revalidateFinance(id)` ra seda mizanad ke se path (`/admin/financial`, `/admin/financial-reports`, va agar id dashte bashad `/admin/financial/{id}`) ra Next.js cache-invalidate mikonad, va hamzaman `revalidateDashboardCache()` ra ham seda mizanad chon counters-e Finance dar dashboard ham namayesh dade mishavand. `mapError` markazi ast: `UnauthorizedError` → code `UNAUTHORIZED`; `FinancialServiceError` → hamun `error.code`-e khodesh; har chiz-e digar → log-e console va code `INTERNAL` (be jaye leak-e stack trace be client). `createTransactionAction` khas ast: agar movafagh bashad, `redirect()` (Next.js navigation, throw-e khas) seda mizanad be jaye return-e ma'muli — pas in action "never returns" dar masir-e success.

**Tabe va export haye asli:**
`FinanceActionResult` type — union-e `{ok: true, data?}` ya `{ok: false, code, message}` — pattern-e "result object" baraye UI ta natavanad exception-e unhandled bebinad.
`createTransactionAction(raw)` — success: `redirect()` be safhe-ye detail (throw-e khas-e Next.js, UI in ra be onavan-e navigation mibinad). Failure: `FinanceActionResult` ba `ok: false`.
`updateTransactionAction(id, raw)` — success: `{ok: true, data: Transaction}`. Failure: `{ok: false, code, message}` (`NOT_FOUND`, `VALIDATION`, `VOIDED`, `FORBIDDEN`).
`voidTransactionAction(id)` — hamun pattern.
`addFinanceNoteAction(id, body)` / `updateFinanceNoteAction(id, noteId, body)` — hamun pattern.
`uploadFinanceFileAction(id, formData)` — success: `{ok: true, data}`. Failure: age `file` dar FormData na-mojood ya `File` na-bashad, mostaghim (bedune tamas ba service) `{ok: false, code: "VALIDATION"}` barmigardad — jelogiri az seda-zadan-e service ba vorodi-ye kamelan ghalat.
`deleteFinanceFileAction(id, fileId)` — hamun pattern.
`getFinanceCountersAction()` — success: `{ok: true, data: FinanceCounters}`.
`getFinanceReportsAction(rawFilters?)` — success: `{ok: true, data: FinanceReportBundle}`.

**Kojaha estefade mishe va che asari dare:**
`components/financial/transaction-form.tsx` `createTransactionAction`/`updateTransactionAction` ra baraye submit-e form seda mizanad. `components/financial/transaction-panels.tsx` `voidTransactionAction`, `addFinanceNoteAction`, `updateFinanceNoteAction`, `uploadFinanceFileAction`, `deleteFinanceFileAction` ra baraye amaliyat-e panel-e detail (void, note, file) seda mizanad. Agar `revalidateFinance` faramoosh beshavad dar action-e jadid, UI-e list/detail/dashboard tazeh nemishavad va user tagheir-e khodesh ra bad az submit nemibinad ta refresh-e dasti.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az `@/lib/auth/session` — authentication-e pointer-e mostaghim (na az `lib/api/financial.ts` ke jodagane baraye API route hast). `revalidateDashboardCache` az `@/lib/services/dashboard/cache` — cross-module coupling ghasdi chon dashboard counters vabaste be Finance data hastand. Tamam-e service-haye `lib/services/financial/*` mostaghim import mishavand.

**Noktee mohem:**
In file **do masir-e mostaghil-e authentication** darad nesbat be `app/api/admin/financial/**`: Server Actions az `requireAuth()` (session-based, throw-e `UnauthorizedError`) estefade mikonand, dar hali ke API route-ha az `requireFinanceActor()` (dar `lib/api/financial.ts`, ke khodesh mostaghim `auth()` + `loadActiveSessionUser()` ra seda mizanad) estefade mikonand — do implementation-e mokhtalef baraye "che kesi login ast", agarche natije-ye nahaee (Actor) moshabeh ast [niaz be barrasi bishtar baraye yeksan-sazi-e do masir-e auth dar Finance].

---

## `lib/api/financial.ts`

**Kar chie:**
Helper-haye moshtarek baraye tamam-e route-haye `app/api/admin/financial/**` — hadaf DRY kardan-e do kar-e tekrari: authentication-e request (chon route-ha, bar-khalaf-e Server Actions, be `requireAuth()`-e session-based dastresi nadarand ya tarjih midahand mostaghim kar konand) va tarjome-ye `FinancialServiceError` be `NextResponse` ba status-e HTTP-e monaseb. `requireFinanceActor` mostaghim `auth()` (Auth.js) ra seda mizanad, sepas `loadActiveSessionUser(session.user.id)` ra baraye tayid-e "hanuz active ast" (freshness-e database, na faghat JWT) — agar har kodam fail beshavad, `401` bar migardanad ba message-e Farsi. `financeErrorResponse` bar-hasab-e `error.code` status-e HTTP entekhab mikonad: `NOT_FOUND` → 404, `FORBIDDEN`/`UNAUTHORIZED` → 403, `VOIDED` → 409 (conflict — chon state-e mojood ejaze-ye amal nemidahad), har chiz-e digar (`VALIDATION`) → 400. Agar error az no' `FinancialServiceError` nabashad, log-e console va 500 barmigardad.

**Tabe va export haye asli:**
`requireFinanceActor()` — success: `{ok: true, actor: Actor}`. Failure: `{ok: false, response: NextResponse}` (status 401) — caller (route) faghat `if (!authResult.ok) return authResult.response` minevisad, pattern-e "early return" saf va tekrari dar hameye route-ha.
`financeErrorResponse(error)` — hamishe `NextResponse` barmigardanad (hich vaght throw nemikonad) — mapping-e `code` → status: 404/403/409/400/500.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 12 route-e zir-e `app/api/admin/financial/**` (list zir) in do tabe ra estefade mikonand — agar `requireFinanceActor` avaz beshavad (masalan RBAC permission-e jadid ezafe beshavad), tamam-e in route-ha hamzaman asar mibinand bedune niaz be taghir-e tak-tak-e route.

**Vabastegi ha:**
`auth` az `@/auth` — Auth.js session (Node runtime). `loadActiveSessionUser` az `@/lib/auth/active-user` — freshness-check-e database (hamun cached helper-e Auth module). `FinancialServiceError` baraye tashkhis-e no'-e khata.

**Noktee mohem:**
`requireFinanceActor` khodesh `hasFinanceAccess`/RBAC permission ra check **nemikonad** — faghat "aya login va active hasti" ra tayid mikonad. Check-e vaghei-e "aya ejaze-ye Finance dari" dar dakhel-e khod-e service (`assertFinanceAccess` dar `permissions.ts`) anjam mishavad, na dar in layer-e API. Pas agar route-e jadidi ezafe konid ke mostaghim be Prisma dastresi darad bedune seda-zadan-e service-e Finance, momken ast RBAC gate ra faramoosh konid.

---

## Route-haye `app/api/admin/financial/**`

Hameye route-haye zir az `requireFinanceActor`/`financeErrorResponse` (`lib/api/financial.ts`) estefade mikonand va faghat naghsh-e "thin controller" daran — parse-e param/query/body, seda-zadan-e service-e monaseb, va format-e response-e JSON ya stream. Hich business logic mostaghim dar in route-ha nist; tamam-e rule-ha (validation, permission, state-machine-e voided/PAYROLL) dar service-haye `lib/services/financial/*` (ghesmat 1 va 2) hastand. Har path zir-e onvan-e mostaghil-e khodesh (`## \`path\``) mostanad shode, motabegh-e checkbox-haye `TODO.md`.

## `app/api/admin/financial/route.ts`

**Kar chie:**
In route do amaliyat-e HTTP-e paye-ye ledger ra pushesh midahad. `GET` avval `requireFinanceActor()` ra check mikonad, sepas tamam-e `searchParams`-e URL ra ba `Object.fromEntries` be yek object-e sadeh tabdil mikonad va mostaghim be `listTransactions` midahad — khod-e service Zod-parse (`financialFilterSchema`) va default-haye pagination ra handle mikonad, route hich validation-e ezafe anjam nemidahad. `POST` body-e JSON-e kham ra ba `request.json()` mikhonad va mostaghim be `createTransaction` midahad. Har do method natije-e service ra dar `try/catch` migirand va agar `FinancialServiceError` throw beshavad, `financeErrorResponse` an ra be status-e HTTP-e monaseb tabdil mikonad — route khodesh hich mapping-e status-e dasti nadarad.

**Tabe va export haye asli:**
`GET(request)` — success: `200` ba body-e `{items, total, skip, take}` (hamun shape-e `listTransactions`). Failure: response az `financeErrorResponse` (401 agar login/active nabashad, 403 agar `finance.read`/`finance.write` nadashte bashad, 400 agar filter-e query-string na-motabar bashad).
`POST(request)` — success: `201` ba body-e `{transaction}` (full-detail, hamun shape-e `createTransaction`). Failure: 401/403 (auth/permission), 400 (VALIDATION — masalan category/payment rule naghz shode).

**Kojaha estefade mishe va che asari dare:**
`components/financial/transaction-table.tsx` va `transaction-filters.tsx` (dar safheh-ye `/admin/financial`) mafhoom-e mashabeh ra az tarigh-e Server Component-e safheh migirand, na az fetch-e mostaghim be in `GET` — safheh-e list mostaghim `listTransactions` ra seda mizanad. Sakht-e transaction dar UI dar amal az tarigh-e Server Action (`createTransactionAction`) anjam mishavad, na in `POST` — [niaz be barrasi bishtar: aya in `POST` hanuz consumer-e vaghei darad ya faghat baraye API-e external/mostaghel negah dashte shode].

**Vabastegi ha:**
`requireFinanceActor`/`financeErrorResponse` az `lib/api/financial.ts` baraye auth va error-mapping. `listTransactions` az `financial/queries.ts` va `createTransaction` az `financial/transactions.ts` (ghesmat 1) baraye tamam-e mantegh-e vaghei.

**Noktee mohem:**
Do masir-e mostaghil baraye "sakht-e transaction" vojood darad (in `POST` va `createTransactionAction`) — agar rule-e jadid faghat be yeki ezafe beshavad, do masir az ham desync mishavand [niaz be barrasi bishtar baraye consolidation].

---

## `app/api/admin/financial/counters/route.ts`

**Kar chie:**
In route sade-tarin route-e in module ast — faghat yek `GET` darad ke hich param ya query-string nemikhahad. Bad az `requireFinanceActor()`, mostaghim `getFinanceCounters(actor)` ra seda mizanad ke chahar aggregate-e movazi (daramad-e mah, hazine-e mah, chek-e pending, chek-e 7-rooz-e ayande) az database mikeshad va natije ra dar body-e JSON zir-e kelid `counters` bar migardanad. Hich caching-e sath-e route (masalan `revalidate`/`cache`) ezafe nashode — har request mostaghim database ra mizanad, hamun tor ke `getFinanceCounters` khodesh ham cache nadarad.

**Tabe va export haye asli:**
`GET()` — success: `200` ba body-e `{counters}` (shape-e `FinanceCounters`: monthlyIncome, monthlyExpense, monthlyNet, pendingChecksCount, pendingChecksAmount, dueSoonChecksCount). Failure: 401 (login nabashad ya active nabashad), 403 (permission-e `finance.read`/`finance.write` nadashte bashad).

**Kojaha estefade mishe va che asari dare:**
`components/financial/counters.tsx` (`FinanceCountersStrip`) in ra fetch mikonad baraye namayesh-e card-haye bala-ye safheh-ye list. Agar in route kond beshavad (masalan aggregate-haye Prisma sangin beshavand), bala-ye har bar-load-e safheh-ye `/admin/financial` kondi hess mishavad chon hich cache-e beyn-request vojood nadarad.

**Vabastegi ha:**
`getFinanceCounters` az `financial/queries.ts` (ghesmat 1) — tamam-e mantegh-e aggregate dar service ast, route faghat wrapper-e HTTP ast.

**Noktee mohem:**
Hich noktee-ye khas — sadeh-tarin route-e in module, bedune param, bedune query-string, bedune body.

---

## `app/api/admin/financial/[id]/route.ts`

**Kar chie:**
In route yek transaction-e vahed ra bar-hasab-e `id`-e path param modiriat mikonad. `GET` `id` ra az `context.params` (Promise-e Next.js) migirad va mostaghim be `getTransaction(actor, id)` midahad — natije `Transaction` full-detail ast (ba company/project/createdBy/voidedBy/files/notes/events). `PATCH` hamun `id` ra migirad, body-e JSON ra mikhonad, va be `updateTransaction(actor, id, body)` midahad — khod-e service check mikonad ke transaction voided nabashad va PAYROLL-sourced nabashad ghabl az ejaze-ye edit. Har do method dar `try/catch` hastand va har `FinancialServiceError` (masalan NOT_FOUND agar id vojood nadashte bashad) tavassot-e `financeErrorResponse` be status-e HTTP-e monaseb tabdil mishavad.

**Tabe va export haye asli:**
`GET(_, context)` — success: `200` ba `{transaction}`. Failure: 404 (NOT_FOUND agar id vojood nadashte bashad), 401/403 (auth/permission).
`PATCH(request, context)` — success: `200` ba `{transaction}` update-shode (partial — faghat field-haye ersal-shode taghir mikonand). Failure: 404, 400 (VALIDATION), 409 (VOIDED — nemishavad transaction-e void-shode ra edit kard).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/financial/[id]/page.tsx` mostaghim (na az tarigh-e fetch) `getTransaction` ra dar Server Component seda mizanad baraye render-e safheh-e detail, pas in `GET` bishtar baraye consumer-e client-side/external negah dashte shode. `PATCH` az tarigh-e Server Action (`updateTransactionAction`) seda zade mishavad vaghti user form-e edit ra submit mikonad, na mostaghim fetch az client-e in route.

**Vabastegi ha:**
`getTransaction`, `updateTransaction` az `financial/transactions.ts` (ghesmat 1) — tamam-e business rule (voided/PAYROLL check, category/payment validation) anja hastand.

**Noktee mohem:**
Hamun tanaghoz-e do-masir mesle route-e asli baraye `PATCH`/`updateTransactionAction` — do rah-e mostaghil be hamun natije miresand, agar yeki avaz beshavad bedune digari, ehtemal-e desync hast.

---

## `app/api/admin/financial/[id]/void/route.ts`

**Kar chie:**
In route yek `POST`-e sade darad ke hich body nemikhahad — faghat `id` az path param kafi ast. Bad az `requireFinanceActor()`, mostaghim `voidTransaction(actor, id)` ra seda mizanad ke transaction ra soft-void mikonad (`voidedAt`/`voidedById` set mishavad) va yek `TransactionEvent` az no' `VOIDED` sabt mikonad. Agar movafagh bashad, service khodesh (biroon az in route) `notifyTransactionVoided` ra ham seda mizanad — route az in janbe-ye janbi bi-khabar ast, faghat natije-ye nahaee-e `Transaction` ra dar response migozarad.

**Tabe va export haye asli:**
`POST(_, context)` — success: `200` ba `{transaction}` (voidedAt/voidedById por-shode). Failure: 404 (NOT_FOUND), 409 (VOIDED — agar ghablan void shode bood), 401/403 (auth/permission).

**Kojaha estefade mishe va che asari dare:**
Masir-e asli-e void dar UI az `voidTransactionAction` (Server Action, ba `window.confirm()` ghabl az seda-zadan) ast — in route ehtemalan baraye API-e mostaghil/external negah dashte shode [niaz be barrasi bishtar: aya consumer-e vaghei-e in route vojood darad].

**Vabastegi ha:**
`voidTransaction` az `financial/transactions.ts` (ghesmat 1) — hame-ye rule (not-already-voided, not-payroll-sourced) va notification anja hastand.

**Noktee mohem:**
Hich confirmation/undo dar sath-e API nist — void yek-tarafeh va ghabl-e bazgasht ast; dar UI, dialog-e tayid (`window.confirm`) in ra jobran mikonad, vali agar kasi mostaghim in route ra seda bezanad (masalan az script), hich mane'-e ezafe joz permission-check vojood nadarad.

---

## `app/api/admin/financial/[id]/notes/route.ts`

**Kar chie:**
In route do amaliyat-e note ra pushesh midahad. `GET` transaction-e komel ra ba `getTransaction` migirad, vali dar response faghat field-e `notes`-esh ra bar migardanad (na kol-e transaction) — in yek behine-sazi-e kuchak-e response-shape baraye consumer-haee ke faghat list-e note mikhahand, be haziye-e in ke bishtar-e mantegh-e `getTransaction` (include-e company/project/files/events) barayeshan lazem nist. `POST` body-e JSON (`{body: string}`) ra migirad va be `addTransactionNote(actor, id, body)` midahad ke note-e taze ezafe mikonad va `TransactionEvent` az no' `NOTE_ADDED` sabt mikonad — bar-khalaf-e `GET`, `POST` kol-e `Transaction` ra dar response bar migardanad, na faghat note-e taze.

**Tabe va export haye asli:**
`GET(_, context)` — success: `200` ba `{notes: TransactionNote[]}`. Failure: 404 (NOT_FOUND).
`POST(request, context)` — success: `201` ba `{transaction}` (kol-e transaction, shamel-e note-e taze). Failure: 404, 400 (VALIDATION — masalan body-e note khali), 409 (VOIDED).

**Kojaha estefade mishe va che asari dare:**
`components/financial/transaction-panels.tsx` tab-e note-ha ra az safheh-e Server Component migirad (natije-ye `getTransaction` dar khod-e safheh), na az in `GET` mostaghim — add-e note az tarigh-e `addFinanceNoteAction` (Server Action) ast, pas in `POST` ham momken ast consumer-e mostaghim-e UI nadashte bashad.

**Vabastegi ha:**
`getTransaction` az `financial/transactions.ts`, `addTransactionNote` az `financial/notes.ts` (ghesmat 1).

**Noktee mohem:**
Asymmetry-e response-shape (`GET` faghat `notes`, `POST` kol-e `transaction`) — agar client-e jadidi entezar-e symmetry dashte bashad (masalan hamun shape ra az har do bekhahad), in mitavanad bug-e ezafe besazad [niaz be barrasi bishtar baraye yeksan-sazi].

---

## `app/api/admin/financial/[id]/notes/[noteId]/route.ts`

**Kar chie:**
In route faghat yek `PATCH` darad baraye virayesh-e note-e mojood — hich `GET` ya `DELETE` nadarad, motabegh ba tarahi-e `notes.ts` ke hich delete-e note ra pashtibani nemikonad. `id` va `noteId` az `context.params` estekhraj mishavand, body-e JSON (`{body: string}`) mikhonad, va be `updateTransactionNote(actor, id, noteId, body)` midahad. Service khodesh tayid mikonad ke `noteId` motabegh-e `transactionId` bashad (jelogiri az cross-transaction edit) va transaction voided nabashad ghabl az ejaze-ye virayesh.

**Tabe va export haye asli:**
`PATCH(request, context)` — success: `200` ba `{transaction}` (kol-e transaction, note-e virayesh-shode dakhelesh). Failure: 404 (transaction ya `noteId` motabegh nist), 409 (VOIDED), 400 (VALIDATION — body-e khali).

**Kojaha estefade mishe va che asari dare:**
`updateFinanceNoteAction` (Server Action) masir-e asli-e UI ast baraye dokme-ye "zakhire" dar panel-e virayesh-e note dar `transaction-panels.tsx`.

**Vabastegi ha:**
`updateTransactionNote` az `financial/notes.ts` (ghesmat 1).

**Noktee mohem:**
Hich `DELETE` baraye note vojood nadarad — motabegh ba tarahi-e amdi-e `notes.ts` (faghat create/update, hich delete-e soft ya hard).

---

## `app/api/admin/financial/[id]/files/route.ts`

**Kar chie:**
In route faghat `POST` darad baraye upload-e file rooye transaction. Avval `request.formData()` ra mikhonad, field-e `file` ra estekhraj mikonad, va agar `instanceof File` na-bashad, mostaghim (ghabl az residan be service) `400` ba code `VALIDATION` bar migardanad — in check dar khod-e route ast, na dar service, chon `formData`/`File` mafhoom-e Web API ast ke bayad ghabl az tabdil be `Buffer` tayid beshavad. Agar file motabar bashad, `Buffer.from(await file.arrayBuffer())` sakhte mishavad va be `uploadTransactionFile(actor, id, {fileName, mimeType, buffer})` dade mishavad — service khodesh size/extension/mime ra dobare check mikonad (defense-e dovom).

**Tabe va export haye asli:**
`POST(request, context)` — success: `201` ba `{transaction}` (shamel-e file-e taze). Failure: `400` (VALIDATION — az khod-e route agar `file` na-mojood/na-motabar bashad, ya az service agar size/type ghalat bashad), `404` (NOT_FOUND), `409` (VOIDED).

**Kojaha estefade mishe va che asari dare:**
`uploadFinanceFileAction` (Server Action) masir-e asli-e UI ast — `transaction-panels.tsx` input-e `<input type="file">` ra be in action vasl mikonad, na mostaghim be in route.

**Vabastegi ha:**
`uploadTransactionFile` az `financial/files.ts` (ghesmat 1) — validation-e size/extension/mime va storage-save anja hastand.

**Noktee mohem:**
Check-e `file instanceof File` do bar anjam mishavad — yek bar inja (route) va yek bar dar `uploadFinanceFileAction` (Server Action) — chon do masir-e mostaghil-e vorud daran (form submit-e mostaghim-e client vs API call-e mostaghim), va har kodam bayad mostaghelan defensive bashand.

---

## `app/api/admin/financial/[id]/files/[fileId]/route.ts`

**Kar chie:**
In route faghat `DELETE` darad — `id` (transactionId) va `fileId` az path migirand va be `deleteTransactionFile(actor, id, fileId)` midahand. Service tayid mikonad ke `fileId` motabegh-e `transactionId` bashad (jelogiri az hazf-e file-e transaction-e digar), transaction voided nabashad, va bad az hazf-e radif-e database, physical file ra ham az storage pak mikonad. Route khodesh hich logic-e ezafe nadarad — faghat do path-param ra estekhraj mikonad va natije-ye service ra dar `try/catch` be `financeErrorResponse` midahad agar khataee bioftad.

**Tabe va export haye asli:**
`DELETE(_, context)` — success: `200` ba `{transaction}` (bedune file-e hazf-shode). Failure: 404 (transaction ya file peida nashe), 409 (VOIDED).

**Kojaha estefade mishe va che asari dare:**
`deleteFinanceFileAction` (Server Action) masir-e asli ast baraye dokme-ye "hazf" dar list-e file-haye `transaction-panels.tsx`.

**Vabastegi ha:**
`deleteTransactionFile` az `financial/files.ts` (ghesmat 1).

**Noktee mohem:**
Path-e in route (`[id]/files/[fileId]`) ba path-e `files/[fileId]` (bedune `[id]`, baraye download) amdan mote-favet ast — in yeki scoped be transaction ast (delete, chon bayad tayid koni file be'in transaction ta'logh darad), an yeki global-scoped be `fileId` ast (download, chon `fileId` khodesh globally unique ast).

---

## `app/api/admin/financial/files/[fileId]/route.ts`

**Kar chie:**
In route (bar-khalaf-e route-e ghabli) zir-e `[id]` nist — faghat `fileId` az path migirad, chon `fileId` khodesh CUID-e globally-unique ast va niaz be `transactionId` dar URL nadarad. `GET` be `getDownloadableFinanceFile(actor, fileId)` midahad ke ham vojood-e radif-e database va ham vojood-e physical file dar storage ra check mikonad, sepas natije ra be `privateFileDownloadResponse` (az `lib/providers/storage/download`) midahad ke response-e binary/stream-e monaseb (Content-Type, Content-Disposition) misazad.

**Tabe va export haye asli:**
`GET(_, context)` — success: `200` ba stream-e file (headers az `privateFileDownloadResponse`). Failure: 404 (file dar database ya dar storage-e physical peida nashe), 401/403 (auth/permission-e Finance).

**Kojaha estefade mishe va che asari dare:**
`transaction-panels.tsx` link-e download-e har file (`<a href="/api/admin/financial/files/{id}">`) ra be in route point mikonad — navigation-e browser-e ma'muli ast, na fetch, chon file bayad stream/download beshavad na JSON bar-gardad.

**Vabastegi ha:**
`getDownloadableFinanceFile` az `financial/files.ts` (ghesmat 1). `privateFileDownloadResponse` az `lib/providers/storage/download` — utility-e sarasari-e storage, ehtemalan moshtarek ba module-haye digar ke file-e private daran (masalan Payroll payslip).

**Noktee mohem:**
Chon in route path-e `[id]` nadarad, permission-check-esh faghat `assertFinanceAccess` (aya actor be Finance dastresi darad) ast, na "aya in file-e khas be transaction-e khasi ta'logh darad ke actor ejaze-ye didanash ra darad" — dar in system chon RBAC-e Finance binary ast (ya hameye Finance ra mibini ya hichkodam), in gap-e amniyati nist, vali agar dar ayande scoping-e per-transaction ezafe beshavad [niaz be barrasi bishtar].

---

## `app/api/admin/financial/reports/route.ts`

**Kar chie:**
In route yek `GET`-e sade ast ke tamam-e `searchParams`-e URL ra be object tabdil mikonad va mostaghim be `getFinanceReports(actor, filters)` midahad. Khod-e service (`bundle.ts`) mantegh-e komel-e resolve-e filter/range/aggregate ra ejra mikonad; route hich validation ya transformation-e ezafe nadarad, faghat natije-ye JSON ra zir-e kelid `reports` bar migardanad. Path-e in route hamun `parseFinanceReportQuery` ra dar zir estefade mikonad ke `export.ts` va `bundle.ts` ham az an estefade mikonand, pas filter-e query-string dorost hamun semantics-e do CSV export ra darad — agar user filter-e URL ra dast-kari konad, natije-ye JSON-e in route va CSV-e export-shode hamun logic-e resolve-e range/where ra donbal mikonand.

**Tabe va export haye asli:**
`GET(request)` — success: `200` ba `{reports: FinanceReportBundle}` (shamel-e `filters`, `byMonth`, `byIncomeCategory`, `byExpenseCategory`, `byCompany`, `byProject`, `pendingChecks`). Failure: 400 (VALIDATION — filter-e query-string na-motabar, masalan bazeh-ye tarikh bishtar az 36 mah), 401/403 (auth/permission-e `finance.export`/`finance.read`).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/financial-reports/page.tsx` mostaghim (na az tarigh-e fetch) `getFinanceReports` ra dar Server Component seda mizanad baraye render-e chart-ha va jadval-e report — pas in route ham bishtar baraye consumer-e client-side/external negah dashte shode, moshabeh-e route-e asli-e list.

**Vabastegi ha:**
`getFinanceReports` az `financial/reports/bundle.ts` (ghesmat 2).

**Noktee mohem:**
Hich noktee-ye khas — sadeh-tarin az se route-e `reports/*`.

---

## `app/api/admin/financial/reports/export/summary/route.ts`

**Kar chie:**
In route CSV-e khalase-ye mahi ra tolid mikonad. `searchParams` ra be object tabdil mikonad va be `exportFinanceSummaryCsv(actor, filters)` midahad ke yek `{fileName, stream}` bar migardanad; route in `stream` ra mostaghim be `new Response(stream, {headers})` midahad — hich buffering-e komel dar memory-e route nist, CSV be-surat-e streaming be client miravad. Header-haye response amdan set shodand: `Content-Type: text/csv; charset=utf-8` baraye encoding-e dorost-e Farsi, `Content-Disposition: attachment; filename=...` baraye force-e download (na namayesh dar browser), va `Cache-Control: private, no-store` chon data-ye mali-e hassas ast va nabayad tavassot-e proxy/CDN/browser cache beshavad.

**Tabe va export haye asli:**
`GET(request)` — success: `200` ba CSV-stream (`financial-summary.csv`) — 4 sotoon (mah-e jalali, daramad, hazine, khales) be-hamrah-e satr-haye jam'-e koll. Failure: `financeErrorResponse` (400 VALIDATION agar filter na-motabar, 401/403 agar login/permission-e `finance.export` nabashad).

**Kojaha estefade mishe va che asari dare:**
`components/financial/export-links.tsx` (dar safheh-ye report) va `components/financial/ledger-export-link.tsx` (dar safheh-ye list, faghat baraye `transactions` na `summary`) link-e download ra ba query-string-e filter-e jari be in route point mikonand — CSV motabegh-e hamun filter-i ast ke user dar safheh mibinad, chon hardo az `parseFinanceReportQuery` migozarand.

**Vabastegi ha:**
`exportFinanceSummaryCsv` az `financial/reports/export.ts` (ghesmat 2).

**Noktee mohem:**
`Cache-Control: private, no-store` amdan barayye jelogiri az cache-e CSV-e hassas dar CDN ya browser-history ast.

---

## `app/api/admin/financial/reports/export/transactions/route.ts`

**Kar chie:**
In route CSV-e row-by-row-e tamam-e transaction-haye filter-shode ra tolid mikonad — mashabeh-e route-e `summary` az nazar-e alagoo (searchParams → service → stream → Response), vali service-e zir-e bana (`exportFinanceTransactionsCsv`) mostaghim `prisma.transaction.findMany` mizanad ba select-e mahdud, na az `aggregateFinanceReports`, chon niazi be group-bandi nadarad. Har radif dar CSV 13 sotoon darad (shomare, no', manba', dastebandi, mablagh, ravesh-e pardakht, sarresid-e chek, sherkat, project, kod-e project, sharh, tarikh, vaziyat) va tamam-e enum-ha be label-e Farsi (az `constants/finance.ts`) tarjome mishavand ghabl az neveshtan dar CSV.

**Tabe va export haye asli:**
`GET(request)` — success: `200` ba CSV-stream (`transactions.csv`), hamun header-haye route-e `summary` (Content-Type/Disposition/Cache-Control). Failure: `financeErrorResponse` (400/401/403).

**Kojaha estefade mishe va che asari dare:**
`components/financial/ledger-export-link.tsx` (safheh-ye list, ba filter-haye raw-field mesle `createdFrom`/`incomeCategory`) va `components/financial/export-links.tsx` (safheh-ye report, ba filter-haye alias mesle `from`/`category`) hardo be in route point mikonand — chon `financeReportFilterSchema` hardo shekl-e query ra mipazirad, natije baraye har do consumer dorost kar mikonad.

**Vabastegi ha:**
`exportFinanceTransactionsCsv` az `financial/reports/export.ts` (ghesmat 2).

**Noktee mohem:**
Do consumer-e UI-e mostaghil (list-e ledger va safheh-ye report) be hamun route-e vahed miresand ba shekl-haye mokhtalef-e query-string — agar `financeReportFilterSchema` yek ravesh-e alias ra hazf konad, faghat yeki az in do consumer momken ast dorost kar konad [niaz be barrasi bishtar].
