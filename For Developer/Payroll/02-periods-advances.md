# Payroll — Sub-group B (Periods & advances)

In file service-e `PayrollPeriod` va `SalaryAdvance`, hamrah ba yek helper-e mahasebe-ye kuchak (`calc/advances.ts` — pol-e Sub-group B be Sub-group C), API route-haye periods/advances, page-ha, va panel-component-haye client ra tozih midahad. Label-ha kamelan Finglish-an. Baraye shape-e schema (`PayrollPeriod`, `SalaryAdvance`, enum-haye `PayrollPeriodStatus`/`AdvanceStatus`) va baraye file-haye moshtarek-e `permissions.ts`/`errors.ts`/`lib/actions/payroll.ts`/`lib/validations/payroll.ts`/`lib/constants/payroll.ts`/`lib/api/payroll.ts` be `01-schema-employees-compensation.md` moraje'e konid — inja tekrar nashodand.

## `lib/services/payroll/periods.ts`

**Kar chie:**
In service `PayrollPeriod` ra CRUD mikonad — kelid-e business-e in model, `year`/`month`, Jalali ast (comment-e schema sarih mige ADR-022), dar hali ke `startDate`/`endDate` bazeh-ye vaghei-e UTC hastand ke tavassot-e `generatePayrollRun` (Sub-group D, inja document nashode) baraye tashkhis-e "employee vajed-e sharayet dar in doreh" estefade mishavand. `listPeriods` bedune jostoju-ye matni ast (bar-khalaf-e `listEmployees`), faghat filter-e `status` darad va order bar-hasab-e `year desc, month desc`. `createPeriod` `startDate`/`endDate` ra parse mikonad, agar `endDate < startDate` bashad `VALIDATION` throw mikonad, va agar `P2002` (naghz-e `@@unique([year, month])`) bioftad, be `PayrollServiceError("Period already exists", "CONFLICT")` tabdil mishavad. `updatePeriod` yek comment-e "no-op" jaleb darad: `if (existing.status === "CLOSED" && data.status === undefined) { // Allow metadata edits on closed periods; status change handled below. }` — in block-e khali amdan hich kar nemikonad, faghat comment-e tozihi ast ke mige "agar period CLOSED bashad va status dar payload nayamade, ejaze bede label/notes/date taghir konand" — yani CLOSED period az nazar-e metadata (label, notes, startDate, endDate) hanuz ghabel-e virayesh ast, faghat status-transition khodesh mahdud nist (chon in tabe khodesh mostaghim `status` ra az `data.status` migirad agar dade shode bashad, bedune extra-check). `closePeriod`/`reopenPeriod` faghat wrapper-haye kuchak-e `updatePeriod(actor, id, {status: "CLOSED"/"OPEN"})` hastand.

**Tabe va export haye asli:**
`listPeriods(actor, raw)` — success: `{items, total, page, pageSize}` (har item ba `createdBy: {id, name}`). Failure: `VALIDATION` (query), `FORBIDDEN`.
`getPeriod(actor, id)` — success: `PayrollPeriod` ba `createdBy`. Failure: `NOT_FOUND`.
`createPeriod(actor, raw)` — success: period-e taze, `status: "OPEN"` be surat-e sabet. Failure: `VALIDATION` (`endDate < startDate` ya input-e ghalat), `CONFLICT` (`[year, month]` tekrari).
`updatePeriod(actor, id, raw)` — success: period-e be-roz-shode (partial — `label`/`notes`/`status` faghat agar `!== undefined`, vali `startDate`/`endDate` hamishe neveshte mishavand chon az `existing` ya `data` mohasebe shodand). Failure: `NOT_FOUND`, `VALIDATION` (`endDate < startDate`).
`closePeriod(actor, id)` / `reopenPeriod(actor, id)` — hamun success/failure-e `updatePeriod`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/periods/route.ts` (GET/POST) va `[id]/route.ts` (GET/PATCH) mostaghim in tabe-ha ra seda mizanand. `lib/actions/payroll.ts` `createPeriodAction`/`updatePeriodAction`/`closePeriodAction`/`reopenPeriodAction` az Server Action farakhani mishavand. `app/(app)/admin/payroll/periods/page.tsx` va `app/(app)/admin/payroll/runs/page.tsx`/`runs/new/page.tsx` (Sub-group D) `listPeriods` ra baraye dropdown/jadval seda mizanand. `lib/services/dashboard/payroll.ts` (khareji az Payroll module, baraye counters-e dashboard) ham `listPeriods` ra estefade mikonad. Agar `@@unique([year, month])` dar schema hazf beshavad, `CONFLICT`-e `createPeriod` digar tavassot-e Prisma trigger nemishavad va do period-e hamzaman baraye yek Jalali-mah momken mishavad.

**Vabastegi ha:**
`prisma`. `Actor` az `crm/visibility`. `periodListQuerySchema`/`payrollPeriodCreateSchema`/`payrollPeriodUpdateSchema` az `lib/validations/payroll.ts` (`01-schema-employees-compensation.md`). `PayrollServiceError` az `./errors`. `assertManagePeriods`/`assertPayrollAccess` az `./permissions` (hardo dar `01-schema-employees-compensation.md`).

**Noktee mohem:**
`updatePeriod` hich mane'-i baraye taghir-e `startDate`/`endDate` rooye yek period-e CLOSED nemigozarad — agar yek `PayrollRun` ghablan bar-asas-e in bazeh generate shode bashad (employee-haye vajed-e sharayet mohasebe shodand), taghir-e `startDate`/`endDate` ba'd az generate momken ast bein-e run-e mojood va period-e jadid-taghir-yafte "drift" ijad konad — hich revalidation-e khodkar-e run vojood nadarad [niaz be barrasi bishtar baraye guard-e ezafe agar run-e vabaste mojood bashad].

---

## `lib/services/payroll/advances.ts`

**Kar chie:**
In service `SalaryAdvance` ra CRUD mikonad — mas'ade-i ke be yek `EmployeeProfile` ta'lough darad va dar mahasebe-ye payroll (`buildAdvanceRecoveryItems`, hamin doc) be onvan-e kosur-e "بازپرداخت مساعده" estefade mishavad. `listAdvances` filter-e `employeeId`/`status` darad, order bar-hasab-e `createdAt desc`, va `employee.user` (id/name/mobile) ra include mikonad. `createAdvance` check mikonad ke `employeeId` vojood dashte bashad, sepas `SalaryAdvance` misazad ba `amount` **va** `balance` hardo barabar-e mablagh-e vorodi (chon dar zaman-e sakht, hich bazpardakht-i hanuz anjam nashode), `status: "PENDING"` sabet. `updateAdvance` aval check mikonad ke advance dar state-e terminal (`VOIDED` ya `SETTLED`) nabashad — agar bashad, `PayrollServiceError("Advance is terminal", "CONFLICT")` throw mishavad, chon in do state amdan ghabel-bazgasht nistand. Agar `data.status === "VOIDED"` bashad, yek shortcut-e khas ejra mishavad: `balance` mostaghim be `0` set mishavad (bedune tavajjoh be baghiye field-haye `data`) — in yani void kardan-e yek advance hamishe balance-e an ra sefr mikonad, sarf-e nazar az inke che mablaghi hanuz bazpardakht nashode bood. Baraye baghiye taghirat (`DISBURSED`, `SETTLED`, `notes`, `issuedAt`), yek update-e partial-e ma'muli anjam mishavad — ba yek shortcut-e ezafe: agar `status` be `"DISBURSED"` taghir konad va `existing.issuedAt` hanuz null bashad va `data.issuedAt` khodesh explicit dade nashode bashad, `issuedAt` be surat-e khodkar `new Date()` (zaman-e vaghei-e update) set mishavad.

**Tabe va export haye asli:**
`listAdvances(actor, raw)` — success: `{items, total, page, pageSize}`. Failure: `VALIDATION` (query), `FORBIDDEN`.
`createAdvance(actor, raw)` — success: advance-e taze ba `employee.user` include-shode, `amount === balance`, `status: "PENDING"`. Failure: `VALIDATION`, `NOT_FOUND` (employee), `FORBIDDEN`.
`updateAdvance(actor, id, raw)` — success: advance-e be-roz-shode; agar `status: "VOIDED"`, `balance` hamishe `0` mishavad; agar `status: "DISBURSED"` baraye avvalin bar, `issuedAt` khodkar por mishavad agar explicit nayamade. Failure: `NOT_FOUND`, `CONFLICT` (advance dar halat-e terminal — `VOIDED`/`SETTLED` — ast), `VALIDATION`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/advances/route.ts` (GET/POST) va `[id]/route.ts` (PATCH-only, hich GET-e tak-mored nadarad) mostaghim in tabe-ha ra seda mizanand. `lib/actions/payroll.ts` `createAdvanceAction`/`updateAdvanceAction` az Server Action farakhani mishavand. `app/(app)/admin/payroll/advances/page.tsx` `listAdvances` ra dar Server Component seda mizanad. `lib/services/payroll/runs/generate.ts` (Sub-group D) mostaghim `prisma.employeeProfile.findMany({..., advances: {where: {status: "DISBURSED", balance: {gt: 0}}}})` mizanad (na az tarigh-e `listAdvances`) va natije ra be `buildAdvanceRecoveryItems` (hamin doc) midahad — pas `advances.ts` va `calc/advances.ts` do masir-e mostaghil-e residan be advance-data hastand: yeki (`advances.ts`) CRUD-e admin ast, digari (query-e mostaghim dar `generate.ts`) baraye mahasebe. Agar `balance`-e yek advance dastkari-e ghalat beshavad (masalan mostaghim dar database), mablagh-e bazpardakht dar payroll-e ba'di ham ghalat mishavad chon `generate.ts` mostaghim `balance` ra mikhanad.

**Vabastegi ha:**
`Prisma`/`Prisma.Decimal` az `@prisma/client`. `prisma`. `Actor` az `crm/visibility`. `advanceListQuerySchema`/`salaryAdvanceCreateSchema`/`salaryAdvanceUpdateSchema` az `lib/validations/payroll.ts`. `PayrollServiceError` az `./errors`. `assertManageAdvances`/`assertPayrollAccess` az `./permissions`.

**Noktee mohem:**
Hich ja dar in file `balance`-e advance kam nemishavad be onvan-e natije-ye mostaghim-e "payroll pay shod" — kam-shodan-e vaghei-e `balance` (bad az inke run-e marboote PAID beshavad) dar Sub-group D (masalan `runs/pay.ts` ya `runs/generate.ts`) anjam mishavad, na inja; in file faghat CRUD-e admin-e advance ast (create/void/mark-disbursed/mark-settled), na state-transition-e automatic-e nashi az payroll-run. Agar in coupling (Sub-group D mostaghim `balance`-e `SalaryAdvance` ra update mikonad, biroon az in service) taghir konad, in file bayad hamgam beshavad.

---

## `lib/services/payroll/calc/advances.ts`

**Kar chie:**
In file (dar pooshe-ye `calc/`, vali dar TODO zir-e Sub-group B — B, chon mostaghim be advance-domain marboot ast, na be mahasebe-ye omumi) yek tabe-e pure (bedune side-effect, bedune database) darad ke advance-haye `DISBURSED` ba `balance > 0` ra be `SnapshotItem[]` az no' `ADVANCE_RECOVERY` tabdil mikonad. Loop rooye `advances` mizanad, har advance-i ke `status !== "DISBURSED"` bashad ya `balance <= 0` bashad skip mishavad (masalan `PENDING`, `SETTLED`, `VOIDED`, ya `DISBURSED` ba `balance` sefr — yani ghablan kamelan bazpardakht shode). Baraye har advance-e vajed-e sharayet, yek `SnapshotItem` sakhte mishavad ba `label` sabet ("بازپرداخت مساعده"), `amount` barabar-e `balance`-e komel (na bakhshi az an — yani in tabe farz mikonad tamam-e `balance` dar hamin yek doreh bazpardakht mishavad, hich taghsim-bandi/installment-e chand-mahe vojood nadarad), `isTaxable: false`, va `sortOrder` az `sortOrderStart` (ke caller, `generate.ts`, be onvan-e tedad-e item-haye ghabli — yani `compensationItems.length` — pass midahad) shoru' mishavad ta index-haye item-ha dar UI motasel/monazam bemanand.

**Tabe va export haye asli:**
`buildAdvanceRecoveryItems(advances, sortOrderStart)` — success: `SnapshotItem[]` (mitavand khali bashad agar hich advance-e vajed-e sharayeti nabashad). Hich failure/throw nadarad — tabe-e pure-e mahz ast, hich vorudi-e ghalat nemitavand khataee bedahad (agar `balance` `NaN` bashad az `Number()`, `!(balance > 0)` an ra khodkar skip mikonad).

**Kojaha estefade mishe va che asari dare:**
`lib/services/payroll/runs/generate.ts` (Sub-group D) tanha caller ast — dar `buildEmployeeLine`, bad az `buildCompensationItems`, in tabe seda zade mishavad ba `employee.advances` (az query-e `loadEligibleEmployees`, ke faghat advance-haye `DISBURSED`/`balance > 0` ra az database migirad) va `compensationItems.length` be onvan-e `sortOrderStart`. Natije ba `compensationItems` va `extensionItems` (`calc/extensions.ts`, `03-calc-engine.md`) tarkib mishavad ta `items`-e komel-e yek `PayrollLine` besazad. Agar in tabe `isTaxable: true` bar gardanad be jaye `false`, mahasebe-ye maliyat (agar dar ayande ezafe shavad) ghalat mishavad chon bazpardakht-e mas'ade dorost nist ke be onvan-e "daramad-e mashmul-e maliat" hesab shavad.

**Vabastegi ha:**
Type-haye `AdvanceLike`/`SnapshotItem` az `./types` (`03-calc-engine.md`) — hich import-e Prisma ya database dar in file nist, kamelan pure/testable ast.

**Noktee mohem:**
`toNumber` (helper-e mahali) `balance` ra az `Prisma.Decimal`/`number`/`string` be `number`-e JS tabdil mikonad — in yani precision-e Decimal (18 raghame) dar in mohasebe be `number`-e JS (float 64-bit) tabdil mishavad; baraye mabaligh-e IRR-e ma'mul (bedune fraction) in mored-e moshkeli nist, vali agar rooz-i vahed-e pool-tar (masalan arz-e khareji ba fraction) ezafe shavad, in tabdil bayad bazbini shavad.

---

## `app/api/admin/payroll/periods/route.ts`

**Kar chie:**
In route do amaliyat-e sath-e collection-e period-ha ra pushesh midahad. Hardo method aval `requirePayrollActor()` ra migozarand — agar session-e zende/active nabashad, `401` bar migardad ghabl az residan be service. `GET` `searchParams` ra be object tabdil karde va be `listPeriods` midahad — hich validation-e ezafe dar khod-e route nist, `periodListQuerySchema` (dar service) tamam-e parse ra anjam midahad va agar `assertPayrollAccess` fail beshavad `403` bar migardad. `POST` body-e JSON ra be `createPeriod` midahad — service `assertManagePeriods` ra check mikonad, `endDate < startDate` ra rad mikonad (`400` VALIDATION), va agar `[year, month]` az ghabl vojood dashte bashad (`@@unique` constraint), `409` (CONFLICT) bar migardad ba jaye 500-e kham.

**Tabe va export haye asli:**
`GET(request)` — success: `200` ba `{items, total, page, pageSize}`. Failure: `payrollErrorResponse` (400 query-e ghalat, 401/403).
`POST(request)` — success: `201` ba `{period}`. Failure: 400 (VALIDATION — `endDate < startDate`), 409 (CONFLICT — `[year, month]` tekrari), 401/403.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/periods/page.tsx` mostaghim `listPeriods` ra dar Server Component seda mizanad (na az tarigh-e in `GET`). Sakht-e period az tarigh-e `createPeriodAction` (Server Action, dar `PeriodPanel`) anjam mishavad, na mostaghim in `POST`.

**Vabastegi ha:**
`payrollErrorResponse`/`requirePayrollActor` az `@/lib/api/payroll` (`01-schema-employees-compensation.md`). `createPeriod`/`listPeriods` az `@/lib/services/payroll/periods`.

**Noktee mohem:**
Hamun olgu-ye "do masir-e mostaghil baraye yek amaliyat" (API route-e mostaghil va Server Action) ke dar tamam-e Payroll tekrar shode — agar rule-e jadid faghat be yeki ezafe shavad, momken ast desync ijad shavad.

---

## `app/api/admin/payroll/periods/[id]/route.ts`

**Kar chie:**
In route yek `PayrollPeriod`-e vahed ra modiriat mikonad. `GET` be `getPeriod(actor, id)` midahad. `PATCH` body-e JSON (mitavand shamel `label`/`notes`/`startDate`/`endDate`/`status` bashad) ra be `updatePeriod(actor, id, body)` midahad — hich route-e mostaghil-e `close`/`reopen` vojood nadarad, in do amaliyat az hamin `PATCH` (ba `status: "CLOSED"`/`"OPEN"`) anjam mishavand dar sath-e route (agarche `lib/actions/payroll.ts` khodesh do Server Action-e jodagane, `closePeriodAction`/`reopenPeriodAction`, darad ke mostaghim `closePeriod`/`reopenPeriod`-e service ra seda mizanand, na in `PATCH`).

**Tabe va export haye asli:**
`GET(_request, ctx)` — success: `200` ba `{period}`. Failure: 404 (NOT_FOUND).
`PATCH(request, ctx)` — success: `200` ba `{period}` be-roz-shode. Failure: 404, 400 (VALIDATION — `endDate < startDate`).

**Kojaha estefade mishe va che asari dare:**
Hich consumer-e mostaghim-e UI baraye in `GET`/`PATCH` didyan nashod dar file-haye khande-shode — `PeriodPanel` mostaghim `closePeriodAction`/`reopenPeriodAction`/`createPeriodAction`/`updatePeriodAction` (Server Action-ha) ra seda mizanad, na fetch be in route.

**Vabastegi ha:**
`payrollErrorResponse`/`requirePayrollActor` az `@/lib/api/payroll`. `getPeriod`/`updatePeriod` az `@/lib/services/payroll/periods`.

**Noktee mohem:**
Hich `DELETE` vojood nadarad — period hich vaght hazf nemishavad, faghat `CLOSED`/`OPEN` toggle mishavad, chon `PayrollRun.periodId` `onDelete: Restrict` ast va hazf-e period ba vojood-e run-e vabaste kamelan mamnoo' ast dar sath-e database ham.

---

## `app/api/admin/payroll/advances/route.ts`

**Kar chie:**
In route do amaliyat-e sath-e collection-e advance-ha ra pushesh midahad. Hardo method aval `requirePayrollActor()` ra migozarand ta session-e zende/active tayid shavad — `401` dar gheyr in soorat. `GET` `searchParams` ra be object tabdil karde va be `listAdvances` midahad, ke `advanceListQuerySchema`-e dakhele-service filter-e `employeeId`/`status` ra parse mikonad va `assertPayrollAccess` ra check mikonad (`403` agar nabashad). `POST` body-e JSON (`employeeId`, `amount`, `notes`) ra be `createAdvance` midahad — service aval `assertManageAdvances` check mikonad, sepas vojood-e `employeeId` ra tayid mikonad (`404` agar nabashad) va `SalaryAdvance`-i misazad ba `amount === balance` va `status: "PENDING"` be surat-e sabet.

**Tabe va export haye asli:**
`GET(request)` — success: `200` ba `{items, total, page, pageSize}`. Failure: `payrollErrorResponse` (400, 401/403).
`POST(request)` — success: `201` ba `{advance}` (`status: "PENDING"`, `amount === balance`). Failure: 400 (VALIDATION), 404 (employee), 401/403.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/advances/page.tsx` mostaghim `listAdvances` ra dar Server Component seda mizanad. Sakht-e advance az tarigh-e `createAdvanceAction` (Server Action, dar `AdvancePanel`) anjam mishavad, na mostaghim in `POST`.

**Vabastegi ha:**
`payrollErrorResponse`/`requirePayrollActor` az `@/lib/api/payroll`. `createAdvance`/`listAdvances` az `@/lib/services/payroll/advances`.

**Noktee mohem:**
Hich noktee-ye khas — kamelan motabegh-e olgu-ye "thin controller"-e baghiye route-haye Payroll.

---

## `app/api/admin/payroll/advances/[id]/route.ts`

**Kar chie:**
In route bar-khalaf-e hamtaha-ye khodesh (employees/compensation/periods) **faghat** `PATCH` darad — hich `GET`-e tak-mored vojood nadarad baraye advance (chon UI hich safheh-ye "detail-e advance" jodagane nadarad, faghat jadval-e list dar `AdvancePanel`). `requirePayrollActor()` aval seda mishavad (`401` agar session zende/active nabashad), sepas `PATCH` body-e JSON (`status`, `notes`, `issuedAt`) ra be `updateAdvance(actor, id, body)` midahad. Service `assertManageAdvances` ra check mikonad, agar advance dar state-e terminal (`VOIDED`/`SETTLED`) bashad `409` (CONFLICT) midahad, agar `status: "VOIDED"` bashad `balance` ra khodkar be `0` set mikonad, va agar `status: "DISBURSED"` baraye avalin bar bashad va `issuedAt` explicit nayamade bashad, an ra khodkar `new Date()` mikonad.

**Tabe va export haye asli:**
`PATCH(request, ctx)` — success: `200` ba `{advance}` be-roz-shode. Failure: 404 (NOT_FOUND), 409 (CONFLICT — advance dar halat-e terminal ast), 400 (VALIDATION).

**Kojaha estefade mishe va che asari dare:**
`AdvancePanel` az tarigh-e `updateAdvanceAction` (Server Action) status-e advance ra taghir midahad (masalan "پرداخت"/"ابطال"/"تسویه") — mostaghim be in route fetch nemikonad.

**Vabastegi ha:**
`payrollErrorResponse`/`requirePayrollActor` az `@/lib/api/payroll`. `updateAdvance` az `@/lib/services/payroll/advances`.

**Noktee mohem:**
Nabud-e `GET`-e tak-mored motabegh-e in ast ke hich UI-e "safheh-ye detail-e advance" dar in codebase vojood nadarad — tamam-e etela'at az tariq-e jadval-e list (`listAdvances`) migozarad.

---

## `app/(app)/admin/payroll/periods/page.tsx`

**Kar chie:**
Safheh-ye list-e period-ha. Bad az gate-e `hasPayrollAdminAccess`, do query movazi (`Promise.all`) mizanad: `listPeriods(actor, {page: 1, pageSize: 50})` va `listPayrollRuns(actor, {page: 1, pageSize: 50})` (az Sub-group D, inja document nashode) — chon safheh mikhahad baraye har period neshan bedahad "aya run-e marboote saakhte shode va che status-i darad". Natije-ye `listPayrollRuns` be yek `Record<periodId, LinkedRun>` (`runsByPeriodId`) tabdil mishavad ghabl az pass-dadan be `PeriodPanel` — in yek in-memory join ast (na Prisma `include`), chon `PayrollPeriod` va `PayrollRun` az do query-e mostaghil miayand.

**Tabe va export haye asli:**
`PayrollPeriodsPage()` (default export) — success: JSX. `metadata` — `{title: "دوره‌های حقوق"}`.

**Kojaha estefade mishe va che asari dare:**
`PeriodPanel` (hamin doc) tamam-e UI-e vaghei (form-e create, jadval, dokme-haye close/reopen) ra render mikonad. Agar `listPayrollRuns` (Sub-group D) taghir konad (masalan pagination-e default kamtar az tedad-e period-ha beshavad), in join-e in-memory momken ast baraye period-haye ba'di natavanad run-e marboote ra peida konad — chon `pageSize: 50` hardkode shode, na dynamic bar-asas-e tedad-e period.

**Vabastegi ha:**
`requireAuth`, `listPeriods`, `hasPayrollAdminAccess`, `canManagePeriods`, `listPayrollRuns` (Sub-group D), `PeriodPanel`, `SectionHeader`.

**Noktee mohem:**
`pageSize: 50` baraye hardo query (period va run) sabet ast — agar tedad-e period-ha ya run-ha az 50 ta bogzarad, safheh-e dovom-e Prisma nadidan mimonad; in yek "good enough for now" ast, na pagination-e vaghei baraye in safheh-e khas.

---

## `app/(app)/admin/payroll/advances/page.tsx`

**Kar chie:**
Safheh-ye list-e advance-ha. Bad az gate, do query movazi mizanad: `listAdvances(actor, {page: 1, pageSize: 50})` va `listEmployees(actor, {page: 1, pageSize: 50, isPayrollActive: "true"})` (baraye por-kardan-e dropdown-e "kaarmand" dar form-e sakht-e advance-e jadid dar `AdvancePanel` — faghat employee-haye fa'al dar payroll namayesh dade mishavand, chon mantegh nadarad be yek employee-e gheyr-fa'al mas'ade dad). `employees.items` map mishavad be yek shape-e sadeh-tar (`{id, employeeNumber, user: {name, mobile}}`) ghabl az pass-dadan be `AdvancePanel`.

**Tabe va export haye asli:**
`PayrollAdvancesPage()` (default export) — success: JSX. `metadata` — `{title: "مساعده‌ها"}`.

**Kojaha estefade mishe va che asari dare:**
`AdvancePanel` (hamin doc) UI-e vaghei ast. Agar `isPayrollActive: "true"` filter-e in query hazf beshavad, employee-haye terminated/inactive ham dar dropdown-e mas'ade-ye jadid namayan mishavand — in filter amdan gharar dade shode ta jelo-ye khata-ye biznesi (mas'ade be kesi ke digar kaar nemikonad) gerefte shavad, agarche service-e `createAdvance` khodesh hich check-e `isPayrollActive` nadarad (faghat check mikonad employee vojood dashte bashad) — pas in guard faghat sath-e UI ast, na sath-e service [niaz be barrasi bishtar agar API-e mostaghim (bedune in UI) betavanad be employee-e gheyr-fa'al mas'ade bedahad].

**Vabastegi ha:**
`requireAuth`, `listAdvances`, `listEmployees` (`01-schema-employees-compensation.md`), `hasPayrollAdminAccess`, `canManageAdvances`, `AdvancePanel`, `SectionHeader`.

**Noktee mohem:**
Hamun mahdudiat-e `pageSize: 50`-e hardkode mesle safheh-ye periods — safheh-e dovom-e advance-ha ya employee-haye fa'al dar in list-e UI-e khas dide nemishavand agar tedad az 50 bogzarad.

---

## `components/payroll/period-panel.tsx`

**Kar chie:**
Client Component-e asli-e safheh-ye periods — ham form-e create ham jadval-e list ham dokme-haye close/reopen ra dar yek component vahed darad. Do helper-e mahali (`approxJalaliYear`, `approxJalaliMonth`) yek tabdil-e **taghribi** (na daghigh) az tarikh-e Gregorian-e emrooz be sal/mah-e Jalali misazand faghat baraye por-kardan-e default-e form (comment sarih mige "good enough for form default" va "user should set explicitly") — in mahasebe rooye "21 esfand ~ shoru'-e sal-e Jalali" farz mikonad ke daghigh nist (chon Nowruz har sal daghighan 20/21/22 Esfand nemibashad bar-hasab-e mahasebe-ye nojoumi). `onCreate` `createPeriodAction` ra ba `year`/`month`-e `Number()`-shode va `startDate`/`endDate`-e ISO seda mizanad. `toggleStatus` bar-hasab-e status-e fe'li (`OPEN` → `closePeriodAction`, `CLOSED` → `reopenPeriodAction`) ra farakhani mikonad va bad az movafaghiat `router.refresh()` mizanad.

**Tabe va export haye asli:**
`PeriodPanel({periods, canManage, runsByPeriodId})` — component-e React. Dakheli: `approxJalaliYear(d?)`, `approxJalaliMonth(d?)` (pure helper-ha, mostaghim export nemishavand), `onCreate(e)`, `toggleStatus(id, status)`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/periods/page.tsx` in component ra mount mikonad. Jadval `runsByPeriodId[p.id]` ra baraye namayesh-e link-e run-e marboote (agar mojood) check mikonad — agar `linked` mojood bashad, link-e `/admin/payroll/runs/{id}` ba `PAYROLL_RUN_STATUS_LABELS_FA[status]` namayan mishavad.

**Vabastegi ha:**
`createPeriodAction`, `closePeriodAction`, `reopenPeriodAction` az `lib/actions/payroll.ts`. `PAYROLL_PERIOD_STATUS_LABELS_FA`, `PAYROLL_RUN_STATUS_LABELS_FA` az `lib/constants/payroll.ts`. `Alert`, `Button`, `DatePickerInput`, `FormField`, `Input` az `components/ui/*`. `useRouter` az `next/navigation`.

**Noktee mohem:**
`approxJalaliYear`/`approxJalaliMonth` faghat baraye **default-e avvalie-ye form** hastand — user bayad manual sal/mah-e Jalali-e vaghei ra vared/tayid konad, chon in do tabe khodeshan comment-e sarih daran ke taghribi hastand va nabayad be onvan-e manba-e sahih-e tabdil-e calendar dar ja-ye digar-e code estefade shavand.

---

## `components/payroll/advance-panel.tsx`

**Kar chie:**
Client Component-e asli-e safheh-ye advances — form-e create (dropdown-e employee, amount, notes) va jadval-e list (ba dokme-haye "پرداخت"/"ابطال" baraye `PENDING`, "تسویه" baraye `DISBURSED`) ra dar yek component vahed darad. `money(v)` helper-e mahali `Number(v).toLocaleString("fa-IR")` ast baraye namayesh-e mabaligh-e Farsi-format-shode az `amount`/`balance` (ke az server be surat-e `unknown`, dar amal `string` az Prisma-Decimal-serialized-e JSON, miayand). `setStatus(id, status)` `updateAdvanceAction(id, {status})` ra seda mizanad va bad az movafaghiat `router.refresh()` mizanad. Agar `employees.length === 0`, form-e create render nemishavad (faghat jadval).

**Tabe va export haye asli:**
`AdvancePanel({employees, advances, canManage})` — component-e React. Dakheli: `money(v)` (pure formatter), `onCreate(e)`, `setStatus(id, status)`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/advances/page.tsx` in component ra mount mikonad ba `employees` (map-shode az `listEmployees`) va `advances` (az `listAdvances`). Dokme-haye status bar-hasab-e `a.status` be surat-e conditional namayan mishavand (`PENDING` → do dokme, `DISBURSED` → yek dokme, `SETTLED`/`VOIDED` → hich dokme, chon terminal hastand).

**Vabastegi ha:**
`createAdvanceAction`, `updateAdvanceAction` az `lib/actions/payroll.ts`. `ADVANCE_STATUS_LABELS_FA` az `lib/constants/payroll.ts`. `Alert`, `Button`, `FormField`, `Input` az `components/ui/*`. `useRouter` az `next/navigation`.

**Noktee mohem:**
Hich dokme-i baraye "SETTLED → chizi" ya "VOIDED → chizi" vojood nadarad chon in do state dar service (`updateAdvance`) terminal hastand va har talash baraye taghir-e digar `PayrollServiceError("Advance is terminal", "CONFLICT")` migirad — UI in ra motabegh ba service-e vaghei render mikonad, na faghat sylistically.
