# Payroll — schema + Sub-group A (Employees & compensation)

In file schema-e Prisma-e module-e Payroll ra be hamrah-e tamam-e file-haye Sub-group A (employee profile, compensation profile, permissions, shared error/action/validation/constant layer, API route-haye employees/compensation, page-ha va form-component-ha) tozih midahad. Label-ha kamelan Finglish-an. Sub-group-haye B/C/D/E/F (periods, advances, calc engine, runs lifecycle, reports, self-service/payslip) inja document nashodand.

## `prisma/schema.prisma` — model-haye Payroll (Employees & compensation)

**Kar chie:**
In ghesmat az schema soorat-e domain-e Payroll ra ta'rif mikonad — az `EmployeeProfile` (profile-e hoghoughi-e yek `User`) ta `PayrollRun`/`PayrollLine`/`PayrollLineItem` (natije-ye vaghei-e mahasebe). `EmployeeProfile` yek-be-yek be `User` vasl mishavad (`userId @unique`), `employeeNumber` unique darad, va `isPayrollActive`/`hireDate`/`terminationDate` ta'yin mikonand ke aya kesi dar yek doreh-ye khas vajed-e sharayet-e hoghough-gereftan hast. `bankAccountMasked` amdan faghat namayesh-e maskshode ast — IBAN-e kamel dar v1 zakhire nemishavad (comment dar schema sarih in ra migoyad, "zero-migration" design). `CompensationProfile` tarikhche-ye jobran-e khadamat-e yek employee ast: `effectiveFrom`/`effectiveTo` bazeh-ye zamani ra moshakhas mikonand, `baseSalary` `Decimal(18,0)` ast (IRR bedune raghame-e a'shari), va `components` (`CompensationComponent[]`) list-e mavared-e ezafe (allowance, overtime, bonus, tax, insurance, va gheyre) hastand ba `type` az enum `CompensationComponentType`. `SalaryAdvance` mas'ade-ye employee ra ba `amount`/`balance`/`status` (enum `AdvanceStatus`: PENDING → DISBURSED → SETTLED, ya VOIDED) negahdari mikonad — `balance` jodagane az `amount` negahdari mishavad chon dar vaght-e generate-e payroll, mablagh-e bazpardakht az `balance` kam mishavad na az `amount`-e asli. `PayrollPeriod` kelid-e Jalali-ye business (`year`/`month`, `@@unique([year, month])`) ra be bazeh-ye vaghei-e UTC (`startDate`/`endDate`) vasl mikonad — in do az ham joda hastand chon Iran calendar-e Jalali darad vali database UTC negah midarad (ADR-022). `PayrollRun` yek "ejra"-ye vaghei-e mahasebe baraye yek period ast; `runNumber` unique ast, `status` (enum `PayrollRunStatus`: DRAFT → GENERATED → IN_REVIEW → APPROVED → LOCKED → PAID, ya VOIDED) state-machine-e run ra negah midarad, va comment sarih mige "one non-VOIDED run per period" tavassot-e partial unique index dar migration (na dar Prisma schema khodesh) enforce mishavad. `PayrollLine` snapshot-e yek employee dar yek run ast — `employeeNumber`/`employeeName`/`departmentId` dar vaght-e generate/regenerate "freeze" mishavand ta agar master data-e employee ba'dan avaz beshavad, tarikhche-ye run taghir nakonad. `PayrollLineItem` har radif-e mojzza (earning/deduction/advance-recovery/adjustment) dar dakhel-e yek line ast, ba `sourceComponentId`/`sourceAdvanceId` be onvan-e "soft provenance ref bedune FK" — amdan FK vaghei nist chon master data mitavanad ba'd az snapshot taghir konad ya hazf shavad. `PayrollRunEvent` audit-e state-transition-haye run ast (enum `PayrollRunEventType`), `PayslipArtifact` cache-e PDF-e generate-shode ast, va `PayrollAccessEvent` (enum `PayrollAccessEventType`) audit-e sabok-e view/download-e payslip ast baraye P5.

**Tabe va export haye asli:**
Model-ha: `EmployeeProfile`, `CompensationProfile`, `CompensationComponent`, `SalaryAdvance`, `PayrollPeriod`, `PayrollRun`, `PayrollLine`, `PayrollLineItem`, `PayrollRunEvent`, `PayslipArtifact`, `PayrollAccessEvent`.
Enum-ha: `PayrollPeriodStatus` (OPEN, CLOSED), `CompensationComponentType` (BASE_SALARY, ALLOWANCE, OVERTIME, BONUS, OTHER_EARNING, TAX, INSURANCE, OTHER_DEDUCTION), `AdvanceStatus` (PENDING, DISBURSED, SETTLED, VOIDED), `PayrollRunStatus` (DRAFT, GENERATED, IN_REVIEW, APPROVED, LOCKED, PAID, VOIDED), `PayrollRunEventType` (12 value, az CREATED ta PAID), `PayrollLineItemKind` (EARNING, DEDUCTION, ADVANCE_RECOVERY, ADJUSTMENT), `PayrollLineItemSource` (BASE_SALARY, COMPENSATION_COMPONENT, ADVANCE, MANUAL, EXTENSION_HOOK), `PayrollAccessEventType` (PAYSLIP_VIEWED, PAYSLIP_DOWNLOADED). Hameye Decimal-ha `@db.Decimal(18, 0)` hastand — IRR bedune fraction.

**Kojaha estefade mishe va che asari dare:**
`lib/services/payroll/employees.ts` va `compensation.ts` (in doc) mostaghim `EmployeeProfile`/`CompensationProfile`/`CompensationComponent` ra CRUD mikonand. `lib/services/payroll/periods.ts` va `advances.ts` (doc-e ba'di) `PayrollPeriod`/`SalaryAdvance` ra modiriat mikonand. `lib/services/payroll/calc/*` (doc-e sevom) shape-e `CompensationProfileLike`/`AdvanceLike` ra az ruye in model-ha type mikonand. `lib/services/payroll/runs/*` (Sub-group D, inja document nashode) `PayrollRun`/`PayrollLine`/`PayrollLineItem`/`PayrollRunEvent` ra misazad va state-machine ra piade mikonad. `Transaction.payrollRunId` (Finance) inverse-e `PayrollRun.ledgerTransaction` ast — vaghti run pay mishavad, yek radif-e Finance sakhte mishavad. Agar `@@unique([runId, employeeId])` rooye `PayrollLine` hazf beshavad, emkan-e do-bar generate-shodan-e yek employee dar yek run be vojood miayad.

**Vabastegi ha:**
`User` baraye `EmployeeProfile.user` va chandin relation-e creator/approver/locker/voider/payer (`CompensationProfileCreator`, `SalaryAdvanceCreator`, `PayrollPeriodCreator`, `PayrollRunCreator`, `PayrollRunApprover`, `PayrollRunLocker`, `PayrollRunVoider`, `PayrollRunPayer`, `PayrollRunEventActor`, `PayslipArtifactGenerator`, `PayrollAccessEventActor`). `Department` baraye `EmployeeProfile.department` (onDelete SetNull). `Transaction` (Finance) baraye posting-e run-e pay-shode.

**Noktee mohem:**
Hameye Decimal-ha `Decimal(18, 0)` hastand — yani precision-e a'shari vojood nadarad, chon IRR (Rial-e Iran) ma'mulan bedune sub-unit dar in system model mishavad; agar rooz-i niaz be arz-e digar ya vahed-e sub-unit bashad, in tasmim bayad amdan bazbini shavad. `PayrollRun.periodId` `onDelete: Restrict` ast — nemishavad yek `PayrollPeriod` ra hazf kard agar run vabaste dashte bashad, dar hali ke `PayrollLine.employeeId` ham `Restrict` ast (nemishavad employee-i ra ke dar yek run hast hazf kard, faghat mishavad `isPayrollActive: false` kard). `sourceComponentId`/`sourceAdvanceId` dar `PayrollLineItem` amdan FK nistand — in "soft ref" design ye trade-off ast beyn data-integrity-e sakht va flexibility-e in ke master data (component/advance) betavanad mostaghelan taghir/hazf shavad bedune shekastan-e tarikhche-ye payroll.

---

## `lib/services/payroll/employees.ts`

**Kar chie:**
In service tamam-e amaliyat-e CRUD-e `EmployeeProfile` ra piade mikonad — list (ba pagination, jostoju rooye employeeNumber/name/mobile, filter-e isPayrollActive), get-e tak (ba include-e compensation-profiles va 20 advance-e akhar), create, update, va yek query-e komaki (`listEligibleUsers`) baraye peida-kardan-e user-haee ke hanuz profile-e payroll nadarand. Har tabe aval permission ra check mikonad (`assertPayrollAccess` baraye khandan, `assertManageEmployees` baraye neveshtan), sepas Zod-schema-e monaseb az `lib/validations/payroll.ts` ra `safeParse` mikonad va agar fail beshavad `PayrollServiceError` az no' `VALIDATION` throw mikonad. `createEmployee` chand check-e ezafe darad: user bayad vojood dashte bashad, role-e user nabayad `EXTERNAL_USER` ya `COLLABORATING_ENGINEER` bashad (in do role az system-e website/hamkari mian, na kaarmand-e dakheli), va agar `departmentId` dade shode, department bayad vojood dashte bashad. Agar `P2002` (unique constraint, masalan `employeeNumber` tekrari) bioftad, be `CONFLICT` tabdil mishavad ta caller message-e Farsi-e monaseb bebinad, na 500-e kham. `updateEmployee` patch-e partial ast — faghat field-haee ke `!== undefined` hastand update mishavand.

**Tabe va export haye asli:**
`listEmployees(actor, raw)` — success: `{items, total, page, pageSize}`. Failure: `VALIDATION` (query-e ghalat), `FORBIDDEN` (az `assertPayrollAccess`).
`getEmployee(actor, id)` — success: `EmployeeProfile` ba `user`, `department`, `compensationProfiles` (ba `components`), `advances` (20-taye akhar). Failure: `NOT_FOUND`.
`createEmployee(actor, raw)` — success: `EmployeeProfile`-e taze. Failure: `VALIDATION`, `NOT_FOUND` (user/department), `CONFLICT` (employeeNumber tekrari), `FORBIDDEN`.
`updateEmployee(actor, id, raw)` — success: `EmployeeProfile`-e be-roz-shode. Failure: hamun code-ha be joz nadashtan-e "user role" check (chon userId dar update taghir nemikonad).
`listEligibleUsers(actor)` — success: array-e `{id, name, mobile, role}` az user-haye `isActive`, role-e gheyr-external, va `employeeProfile: null`. Faghat baraye `assertManageEmployees`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/employees/route.ts` (GET/POST) va `[id]/route.ts` (GET/PATCH) mostaghim in tabe-ha ra seda mizanand. `lib/actions/payroll.ts` `createEmployeeAction`/`updateEmployeeAction` (Server Action baraye form-e client) hamin tabe-ha ra farakhani mikonand. `app/(app)/admin/payroll/employees/page.tsx` `listEmployees` ra dar Server Component seda mizanad baraye render-e jadval. `app/(app)/admin/payroll/employees/new/page.tsx` `listEligibleUsers` ra baraye por-kardan-e dropdown-e form estefade mikonad. `app/(app)/admin/payroll/advances/page.tsx` ham `listEmployees` ra baraye dropdown-e mas'ade seda mizanad. Agar `EXTERNAL_USER`/`COLLABORATING_ENGINEER` block-e role dar `createEmployee` hazf beshavad, momken ast user-haye website (bedune ejaze-ye dasti-e HR) be onvan-e employee-e hoghough-bagir sabt shavand.

**Vabastegi ha:**
`prisma` baraye database. `Actor` (az `lib/services/crm/visibility.ts`) — shape-e moshtarek-e `{id, role, appRoleId?}` ke dar sarasar-e Payroll (va module-haye digar) estefade mishavad. `employeeListQuerySchema`/`employeeProfileCreateSchema`/`employeeProfileUpdateSchema` az `lib/validations/payroll.ts`. `PayrollServiceError` az `./errors`. `assertManageEmployees`/`assertPayrollAccess` az `./permissions`.

**Noktee mohem:**
Role-block (`EXTERNAL_USER`/`COLLABORATING_ENGINEER`) faghat dar `createEmployee` check mishavad, na dar `updateEmployee` — chon `userId` dar update taghir nemikonad, in tekrar lazem nist. `bankAccountMasked` faghat namayesh ast; hich ja dar in file IBAN-e vaghei zakhire ya khande nemishavad, motabegh-e comment-e amdan-e schema.

---

## `lib/services/payroll/compensation.ts`

**Kar chie:**
In service `CompensationProfile` (ba nested `CompensationComponent[]`) ra CRUD mikonad. `listCompensationProfiles`/`getCompensationProfile` khandan hastand va faghat `assertPayrollAccess` mikhahand; `createCompensationProfile`/`updateCompensationProfile` neveshtan hastand va `assertManageCompensation` mikhahand. `createCompensationProfile` aval vojood-e `employeeId` ra check mikonad, sepas `effectiveFrom`/`effectiveTo` ra parse mikonad va agar `effectiveTo < effectiveFrom` bashad `PayrollServiceError` (`VALIDATION`) midahad. `components` (array-e ekhtiari) ba yek `create: { ... }` nested tavassot-e Prisma dar hamun transaction-e create-e profile sakhte mishavand — `sortOrder` agar dade nashode, az index-e array por mishavad. `updateCompensationProfile` jaleb-tar ast: agar `data.components` dade shode bashad, dakhel-e `prisma.$transaction` aval tamam-e `CompensationComponent`-haye ghabli-e in profile `deleteMany` mishavand, ba'd list-e jadid `createMany` mishavad — in yani "replace-e kamel", na "merge/patch"; agar client faghat yek component ra befrestad, baghiye pak mishavand. `toDecimal` helper-e mahali `Prisma.Decimal` az `number`-e JS misazad ta baraye Prisma sazegar bashad.

**Tabe va export haye asli:**
`listCompensationProfiles(actor, employeeId)` — success: array-e profile (ba `components`), order bar-hasab-e `effectiveFrom desc`. Failure: `NOT_FOUND` (employee vojood nadarad), `FORBIDDEN`.
`getCompensationProfile(actor, id)` — success: profile-e tak ba `components` va `employee.user`. Failure: `NOT_FOUND`.
`createCompensationProfile(actor, raw)` — success: profile-e taze ba `components`. Failure: `VALIDATION` (input ya `effectiveTo < effectiveFrom`), `NOT_FOUND` (employee).
`updateCompensationProfile(actor, id, raw)` — success: profile-e be-roz-shode. Failure: hamun code-ha, be ezafe-ye "agar components dade beshavad, kamelan replace mishavad" (behavior, na error).

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/payroll/compensation/route.ts` (GET ba query `employeeId`, POST) va `[id]/route.ts` (GET/PATCH) in tabe-ha ra seda mizanand. `lib/actions/payroll.ts` `createCompensationAction`/`updateCompensationAction` az tarigh-e Server Action farakhani mishavand. `components/payroll/compensation-form.tsx` az tarigh-e `createCompensationAction` in service ra seda mizanad. `app/(app)/admin/payroll/employees/[id]/page.tsx` `getEmployee` (na mostaghim in file) ra baraye namayesh-e tarikhche estefade mikonad, vali form-e ezafe-kardan-e jobran az `CompensationForm` (hamin doc) miayad. `lib/services/payroll/calc/snapshot.ts` (doc-e sevom) `CompensationProfile`-e generate-shode az in service ra be shape-e `SnapshotItem` tabdil mikonad — agar shape-e `components` dar in file avaz beshavad, `snapshot.ts` bayad ham-gam beshavad.

**Vabastegi ha:**
`Prisma`/`Prisma.Decimal` az `@prisma/client`. `prisma` baraye database. `Actor` az `crm/visibility`. `compensationProfileCreateSchema`/`compensationProfileUpdateSchema` az `lib/validations/payroll.ts`. `PayrollServiceError` az `./errors`. `assertManageCompensation`/`assertPayrollAccess` az `./permissions`.

**Noktee mohem:**
`updateCompensationProfile` "delete-all-then-create-all" ast baraye `components` — in atomically dakhel-e yek `$transaction` anjam mishavad pas partial-failure momken nist, vali agar caller (masalan bug-e UI) tasadofan array-e khali befrestad, tamam-e component-hai profile pak mishavand bedune confirmation-e ezafe dar layer-e service (UI khodesh in ra jelogiri mikonad, na service).

---

## `lib/services/payroll/permissions.ts`

**Kar chie:**
In file do nasl-e mokhtalef-e access-control ra baraye Payroll darad. Nasl-e ghadimi-tar (`canAccessPayroll`, `canManageEmployees`, `canManageCompensation`, `canManageAdvances`, `canManagePeriods`, `canGeneratePayroll`, `canAdjustPayrollRun`, `canSubmitPayrollForReview`, `canApprovePayroll`, `canRejectPayroll`, `canLockPayroll`, `canVoidPayroll`, `canReopenPayroll`, `canPayPayrollRun`, `canAccessPayrollReports`, `canExportPayroll`) hame **sync** hastand, faghat `role: Role` migirand, va `@deprecated` marked shodand — role-check-e sakht-coded (masalan `role === "SUPER_ADMIN" || role === "HR_MANAGER"`) ke bara-ye UI-e client-side (jaee ke async RBAC dar dastres nist) hanuz zende negah dashte shode. Nasl-e jadid (`hasPayrollAdminAccess`, `hasPayrollExportAccess`, va tamam-e `assert*` tabe-ha) **async** hastand va az `hasPermission(actor, "payroll.admin")` (RBAC-e centralized dar `lib/auth/permissions/resolve`) estefade mikonand — in yani access-control-e vaghei az permission-catalog miayad, na az role-string-e hardcoded. `hasPayrollExportAccess` yek estesna-e biznesi darad: `ACCOUNTANT` hatta agar `payroll.admin` dashte bashad, ejaze-ye export-e bulk-e salary nadarad — comment sarih mige "P5 locked decision". Tamam-e `assert*` tabe-ha (12 ta) hamun yek pattern ra tekrar mikonand: agar `hasPayrollAdminAccess(actor)` false bashad, `PayrollServiceError("Forbidden", "FORBIDDEN")` throw mikonand — be joz `assertReopenPayroll` ke mostaghim `actor.role !== "SUPER_ADMIN"` check mikonad (bedune RBAC), chon reopen-e run yek amaliyat-e khatarnak ast va amdan faghat be SUPER_ADMIN mahdud shode.

**Tabe va export haye asli:**
Sync (`@deprecated`, faghat `role`): `canAccessPayroll`, `canManageEmployees`, `canManageCompensation`, `canManageAdvances`, `canManagePeriods`, `canGeneratePayroll`, `canAdjustPayrollRun`, `canSubmitPayrollForReview`, `canApprovePayroll`, `canRejectPayroll`, `canLockPayroll`, `canVoidPayroll`, `canReopenPayroll`, `canPayPayrollRun`, `canAccessPayrollReports`, `canExportPayroll` — hame `boolean` bar migardanand, hich failure-mode-i nadarand.
Async: `hasPayrollAdminAccess(actor)`, `hasPayrollExportAccess(actor)` — `Promise<boolean>`.
Assert (hame `Promise<void>`, throw `PayrollServiceError("Forbidden", "FORBIDDEN")` agar fail): `assertPayrollAccess`, `assertPayrollReportAccess`, `assertPayrollExportAccess`, `assertManageEmployees`, `assertManageCompensation`, `assertManageAdvances`, `assertManagePeriods`, `assertGeneratePayroll`, `assertAdjustPayrollRun`, `assertSubmitPayrollForReview`, `assertApprovePayroll`, `assertRejectPayroll`, `assertLockPayroll`, `assertVoidPayroll`, `assertReopenPayroll` (role-check-e mostaghim, na RBAC), `assertPayPayrollRun`.

**Kojaha estefade mishe va che asari dare:**
Tamam-e service-haye Payroll (employees, compensation, periods, advances, runs/*, reports/*, pdf/*) az yek ya chand `assert*` estefade mikonand baraye gate-e server-side — in inja document nashode hastand (Sub-group B/D/E/F), vali chon in file be tamam-e sub-group-ha vasl ast, taghir dar in file rooye kol-e module asar migozarad. Page-haye Server Component (masalan `app/(app)/admin/payroll/page.tsx`) az `hasPayrollAdminAccess` baraye `redirect("/dashboard")` estefade mikonand agar user dastresi nadashte bashad. Component-haye client (masalan `employees/page.tsx`) az `canManageEmployees(user.role)` (sync, deprecated) baraye neshan-dadan/pinhan-kardan-e dokme-ye "پروفایل جدید" estefade mikonand — chon component client ast va nemitavand mostaghim `await hasPayrollAdminAccess` bezanad dar render, in do-layer (async dar service, sync dar UI-gate) hamzaman zende hastand. Agar RBAC-e `payroll.admin` az catalog hazf beshavad, hameye `assert*`-haye async fail mishavand, vali `can*`-haye sync (chon role-e hardcoded darand) hamchenan kar mikonand — in mismatch-e ehtemali bayad dar nazar gerefte shavad.

**Vabastegi ha:**
`hasPermission` az `lib/auth/permissions/resolve` — RBAC catalog-e markazi. `Actor` az `crm/visibility`. `PayrollServiceError` az `./errors`. `Role` (type) az `@prisma/client` baraye tabe-haye sync-e deprecated.

**Noktee mohem:**
In file yek "migration dar hal-e anjam" ast az role-hardcoded be RBAC-e permission-based — do system hamzaman zende hastand va bayad manual sync bemanand ta zamani ke tabe-haye `@deprecated` kamelan hazf shavand. `assertReopenPayroll` amdan az RBAC estefade nemikonad (faghat `SUPER_ADMIN`) chon reopen (bazgardandan-e run az state-e ghayr-DRAFT be aghab) yek amaliyat-e ba-risk-e bala ast ke nabayad be permission-matrix-e ghabel-taghir sepordeh shavad.

---

## `lib/services/payroll/errors.ts`

**Kar chie:**
In file yek class-e vahed, `PayrollServiceError`, ra ta'rif mikonad ke `Error`-e ma'muli-e JS ra extend mikonad va yek field-e ezafe, `code`, ezafe mikonad ba union-e sabet-e panj ghadir: `"FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "UNAUTHORIZED" | "CONFLICT"`. `name` mostaghim be `"PayrollServiceError"` set mishavad ta `instanceof` check-ha (dar `mapError`/`payrollErrorResponse`) va debug-e stack-trace ra rahat konad. Hich mantegh-e digar dar in file nist — kamelan yek "typed error" ast baraye jelogiri az throw-e `string` ya `Error`-e khali-e ma'ni, ta har ja dar Payroll ke error-i throw mishavad, caller betavanad `error.code` ra check konad va be status-e HTTP ya message-e Farsi-e monaseb map konad.

**Tabe va export haye asli:**
`PayrollServiceError` — constructor `(message: string, code: "FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "UNAUTHORIZED" | "CONFLICT")`. Hich success/failure-e digar nadarad chon khodesh yek Error-class ast, na yek tabe-e ejraee.

**Kojaha estefade mishe va che asari dare:**
Tamam-e service-haye Payroll (employees.ts, compensation.ts, periods.ts, advances.ts, permissions.ts, runs/*, reports/*, pdf/*, employee/*) in class ra throw mikonand baraye har khata-ye biznesi. `lib/api/payroll.ts` (`payrollErrorResponse`) va `lib/actions/payroll.ts` (`mapError`) hardo `instanceof PayrollServiceError` check mikonand va bar-hasab-e `error.code` be status-e HTTP (404/403/409/400) ya code-e result-object map mikonand. Agar in class taghir konad (masalan `code` union-e jadid ezafe/hazf beshavad), tamam-e nagh-haye map-kardan (API va Action) bayad hamzaman be-roz shavand vagarna TypeScript compile-error midahad dar `switch`/mapping-haye exhaustive.

**Vabastegi ha:**
Hich — faghat `Error`-e native-e JavaScript ra extend mikonad, hich import-e khareji nadarad. In amdan ast ta in file dar har layer (service, API, action) bedune cycle-e import estefade shavad.

**Noktee mohem:**
`code` union amdan mahdud (5 ta) negah dashte shode ta mapping-e status-HTTP sadeh bemanad — agar niaz be code-e jadid (masalan `"RATE_LIMITED"`) peida shod, bayad ham inja ham dar hameye jaee ke `switch(error.code)` darand (`lib/api/payroll.ts`, `lib/actions/payroll.ts`) hamzaman ezafe shavad.

---

## `lib/actions/payroll.ts`

**Kar chie:**
In file layer-e Server Actions (`"use server"`) baraye tamam-e amaliyat-e neveshtani-e Payroll ast — employees, compensation, advances, periods, va (agarche khodeshan dar Sub-group D hastand) tamam-e run-lifecycle actions (create/generate/regenerate/reset/submit/approve/reject/lock/pay/void/reopen) va line-item actions ra ham dar bar migirad, chon hameye in-ha dar amal az hamin yek file-e vahed export mishavand — in file yek-baar dar Sub-group A document mishavad chon TODO faghat inja an ra list karde, vali mohtavayash be tamam-e sub-group-haye Payroll marboot ast. Har action hamun se marhale ra darad: `actor()` (`requireAuth()` seda mizanad, agar login nabashad `UnauthorizedError` throw mishavad), farakhani-e service-e vaghei dakhel-e `try/catch`, va agar movafagh bashad `revalidatePayroll(id)` ya `revalidateRun(id)` (bar-hasab-e no'-e amaliyat) baraye invalidate-kardan-e Next.js cache-e safheh-haye marboote (`/admin/payroll`, `/admin/payroll/employees`, `/admin/payroll/periods`, `/admin/payroll/advances`, `/admin/payroll/runs`) va hamzaman `revalidateDashboardCache()` chon Payroll counters dar dashboard ham namayesh dade mishavand. `mapError` markazi ast: `UnauthorizedError` → code `UNAUTHORIZED`; `PayrollServiceError` → hamun `error.code`-e khodesh ba message-e Farsi az jadval-e `FA`; har chiz-e digar → log-e console va code `INTERNAL`. `createEmployeeAction`/`createPeriodAction`/`createPayrollRunAction` khas hastand: agar movafagh bashand, `redirect()` (throw-e khas-e Next.js navigation) seda mizanand be jaye return-e ma'muli.

**Tabe va export haye asli:**
`PayrollActionResult` type — union `{ok: true, data?}` ya `{ok: false, code, message}`.
`createEmployeeAction(raw)` — success: `redirect("/admin/payroll/employees/{id}")`. Failure: `PayrollActionResult` ba `ok: false`.
`updateEmployeeAction(id, raw)`, `createCompensationAction(raw)`, `updateCompensationAction(id, raw)`, `createAdvanceAction(raw)`, `updateAdvanceAction(id, raw)`, `updatePeriodAction(id, raw)`, `closePeriodAction(id)`, `reopenPeriodAction(id)` — hame `{ok: true, data}` ya `{ok: false, code, message}`.
`createPeriodAction(raw)`, `createPayrollRunAction(raw)` — success: `redirect()`.
`generatePayrollRunAction`, `regeneratePayrollRunAction`, `resetPayrollRunToDraftAction`, `submitPayrollRunForReviewAction`, `approvePayrollRunAction`, `rejectPayrollRunAction(runId, raw)`, `lockPayrollRunAction`, `payPayrollRunAction`, `voidPayrollRunAction(runId, raw?)`, `reopenPayrollRunAction`, `updatePayrollLineNotesAction`, `addPayrollLineItemAction`, `updatePayrollLineItemAction`, `deletePayrollLineItemAction` — hame result-object, marboot be Sub-group D (inja faghat baraye kamel-budan-e file document shodand).

**Kojaha estefade mishe va che asari dare:**
`components/payroll/employee-form.tsx` `createEmployeeAction` ra seda mizanad. `components/payroll/compensation-form.tsx` `createCompensationAction`. `components/payroll/advance-panel.tsx` `createAdvanceAction`/`updateAdvanceAction`. `components/payroll/period-panel.tsx` `createPeriodAction`/`closePeriodAction`/`reopenPeriodAction`. Component-haye Sub-group D (`new-run-form.tsx`, `run-header.tsx`, `line-detail-panel.tsx`, va gheyre — inja document nashode) baghiye action-haye run ra seda mizanand. Agar `revalidatePayroll`/`revalidateRun` faramoosh beshavad dar action-e jadid, UI-e list/detail/dashboard bad az submit tazeh nemishavad.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az `@/lib/auth/session`. `revalidateDashboardCache` az `@/lib/services/dashboard/cache` — cross-module coupling ghasdi. `PayrollServiceError` az `./errors`. Tamam-e service-haye `lib/services/payroll/*` (employees, compensation, advances, periods, runs/*) mostaghim import mishavand.

**Noktee mohem:**
Hamun tanaghoz-e do-masir-e authentication ke dar module-haye digar ham hast: Server Actions az `requireAuth()` (session-based, throw) estefade mikonand, dar hali ke API route-ha (`lib/api/payroll.ts`) az `requirePayrollActor()` (mostaghim `auth()` + `loadActiveSessionUser()`) estefade mikonand — natije-ye nahaee (Actor) moshabeh ast vali do implementation-e mostaghil hastand.

---

## `lib/validations/payroll.ts`

**Kar chie:**
Tamam-e Zod schema-haye Payroll (baraye har chahar sub-group A/B/C/D/E/F) dar in yek file motamarkez shodand ta rule-haye validation dar service, API, va client-form az yek manba-e vahed biayand. Baraye Sub-group A/B, ashna-tarin schema-ha: `employeeProfileCreateSchema`/`employeeProfileUpdateSchema` (`userId` bayad `cuid` bashad, `bankAccountMasked` az `bankAccountMaskedSchema` estefade mikonad), `bankAccountMaskedSchema` yek `.refine()` sakht darad ke IBAN-e kamel (`^IR\d{24}$`) ya raghame-e tulani (`\d{10,}`) ra rad mikonad va faghat format-e mask-shode (bayad shamel `*` bashad) ra ghabul mikonad — in yek layer-e security-e ezafe ast ta IBAN-e vaghei tasadofan az tarigh-e in field zakhire nashavad. `compensationComponentSchema`/`compensationProfileCreateSchema`/`compensationProfileUpdateSchema` shape-e nested-e jobran-e khadamat ra check mikonand — `decimalAmount` (`z.coerce.number().finite().nonnegative().max(1e15)`) baraye mabaligh-e ghyer-manfi, dar hali ke `signedDecimalAmount` (min -1e15) baraye `ADJUSTMENT` amount-haee ke mitavanand manfi bashand (Sub-group D). `salaryAdvanceCreateSchema`/`salaryAdvanceUpdateSchema`/`advanceListQuerySchema` va `payrollPeriodCreateSchema`/`payrollPeriodUpdateSchema`/`periodListQuerySchema` (Sub-group B) — `payrollPeriodCreateSchema` `year`/`month` ra be onvan-e "Jalali business key" (comment sarih) 1300 ta 1500 mahdud mikonad.

**Tabe va export haye asli:**
Sub-group A: `bankAccountMaskedSchema`, `employeeProfileCreateSchema`, `employeeProfileUpdateSchema`, `employeeListQuerySchema`, `compensationComponentSchema`, `compensationProfileCreateSchema`, `compensationProfileUpdateSchema`.
Sub-group B: `salaryAdvanceCreateSchema`, `salaryAdvanceUpdateSchema`, `advanceListQuerySchema`, `payrollPeriodCreateSchema`, `payrollPeriodUpdateSchema`, `periodListQuerySchema`.
Sub-group D/E/F (baraye kamel-budan): `payrollRunCreateSchema`, `payrollRunUpdateNotesSchema`, `runListQuerySchema`, `runLineListQuerySchema`, `payrollLineNotesSchema`, `payrollLineItemCreateSchema` (ba `.superRefine` — faghat `MANUAL` source ya `ADJUSTMENT` kind mitavanand az API sakhte shavand), `payrollLineItemUpdateSchema`, `payrollRunRejectSchema`, `payrollRunVoidSchema`, `myPayslipListQuerySchema`, `payslipLineIdParamSchema`, `periodSummaryQuerySchema`, `departmentBreakdownQuerySchema`, `advanceRegisterQuerySchema`, `payrollSummaryReportQuerySchema`, `payrollHistoryReportQuerySchema`, `payrollAdvanceReportQuerySchema`, `payslipArtifactCreateSchema`, `payrollAccessEventCreateSchema`. Hame `safeParse`/`parse` estefade mishavand dar service-ha; success → typed data, failure → `ZodError`/`{success: false}`.

**Kojaha estefade mishe va che asari dare:**
`lib/services/payroll/employees.ts`/`compensation.ts` (in doc) `employeeProfile*`/`compensation*` schema-ha ra `safeParse` mikonand. `lib/services/payroll/periods.ts`/`advances.ts` (doc-e ba'di) schema-haye mote'aleq ra estefade mikonand. `components/payroll/employee-form.tsx`, `compensation-form.tsx`, `period-panel.tsx`, `advance-panel.tsx` mostaghim payload-e monaseb ba in shape-ha ra misazand (client-side hich Zod-parse nadarand, faghat shape-e JS ra tatbiq midahand — validation-e vaghei server-side ast). Agar `decimalAmount`/`signedDecimalAmount` avaz shavand (masalan `max`), hameye Sub-group-ha hamzaman asar mibinand chon amount-haye hameye kind-ha az in do helper miayand.

**Vabastegi ha:**
`zod`. Enum-haye Prisma (`AdvanceStatus`, `CompensationComponentType`, `PayrollAccessEventType`, `PayrollLineItemKind`, `PayrollLineItemSource`, `PayrollPeriodStatus`, `PayrollRunStatus`) baraye `z.nativeEnum` — agar enum dar schema.prisma taghir konad, in file khodkar type-check mishavad vali message-e Farsi bayad dasti update shavad (dar `constants/payroll.ts`).

**Noktee mohem:**
`bankAccountMaskedSchema` faghat "shekl" ra check mikonad (bayad `*` dashte bashad, nabayad IBAN-e kamel ya raghame-e ziyad-e peyvasteh bashad) — hich validation-e vaghei-e IBAN (checksum, format-e mamlekat) anjam nemishavad chon in field faghat baraye namayesh ast, na baraye pardakht-e vaghei.

---

## `lib/constants/payroll.ts`

**Kar chie:**
Naghshe-e (mapping) sabet az enum-haye Prisma-e Payroll be label-e khanadani-e Farsi, baraye estefade dar UI, CSV export, va notification. Har `Record<Enum, string>` (masalan `Record<PayrollPeriodStatus, string>`) ta'min mikonad ke agar enum-e jadid ezafe beshavad, TypeScript compile-error midahad ta developer majbur beshe label-esh ra ham ezafe konad (`Record` exhaustive-e TypeScript). Baraye Sub-group A/B: `PAYROLL_PERIOD_STATUS_LABELS_FA` (OPEN/CLOSED), `COMPENSATION_COMPONENT_TYPE_LABELS_FA` (hasht type az BASE_SALARY ta OTHER_DEDUCTION), `ADVANCE_STATUS_LABELS_FA` (PENDING/DISBURSED/SETTLED/VOIDED). Baghiye (`PAYROLL_RUN_STATUS_LABELS_FA`, `PAYROLL_LINE_ITEM_KIND_LABELS_FA`, `PAYROLL_LINE_ITEM_SOURCE_LABELS_FA`, `PAYROLL_RUN_EVENT_TYPE_LABELS_FA`, `PAYROLL_ACCESS_EVENT_TYPE_LABELS_FA`) marboot be Sub-group D/F hastand vali dar hamin file zende hastand chon hameye label-ha markazi negah dashte shodand.

**Tabe va export haye asli:**
`PAYROLL_PERIOD_STATUS_LABELS_FA`, `COMPENSATION_COMPONENT_TYPE_LABELS_FA`, `ADVANCE_STATUS_LABELS_FA`, `PAYROLL_RUN_STATUS_LABELS_FA`, `PAYROLL_LINE_ITEM_KIND_LABELS_FA`, `PAYROLL_LINE_ITEM_SOURCE_LABELS_FA`, `PAYROLL_RUN_EVENT_TYPE_LABELS_FA` (in yeki `Record<string, string>` ast, na exhaustive rooye enum, chon `PayrollRunEventType` mostaghim import nashode), `PAYROLL_ACCESS_EVENT_TYPE_LABELS_FA` — hame `Record`-haye sabet, hich function-e ejraee nistand.

**Kojaha estefade mishe va che asari dare:**
`components/payroll/compensation-form.tsx` az `COMPENSATION_COMPONENT_TYPE_LABELS_FA` baraye dropdown-e type-e component estefade mikonad. `app/(app)/admin/payroll/employees/[id]/page.tsx` az hamun constant baraye namayesh-e tarikhche-e jobran estefade mikonad. `components/payroll/period-panel.tsx` az `PAYROLL_PERIOD_STATUS_LABELS_FA` va `PAYROLL_RUN_STATUS_LABELS_FA` (baraye namayesh-e run-e linked). `components/payroll/advance-panel.tsx` az `ADVANCE_STATUS_LABELS_FA`. Baghiye label-ha dar component-haye Sub-group D/E/F (run-status-badge, line-table, va gheyre — inja document nashode) estefade mishavand. Agar enum-e jadid dar schema.prisma ezafe beshavad bedune ezafe-kardan-e label, TypeScript compile fail mikonad baraye hame joz `PAYROLL_RUN_EVENT_TYPE_LABELS_FA` chon an `Record<string, string>` ast (gheyr-exhaustive amdan ya sahvan).

**Vabastegi ha:**
Type-haye enum az `@prisma/client` — mostaghim vabaste be schema.

**Noktee mohem:**
`PAYROLL_RUN_EVENT_TYPE_LABELS_FA` `Record<string, string>` type shode, na `Record<PayrollRunEventType, string>` mesle baghiye — in yani agar `PayrollRunEventType` enum-e jadid begirad, TypeScript hich khataee nemidahad va label-e jadid momken ast faramoosh shavad [niaz be barrasi bishtar baraye tashdid-e type-e in constant].

---

## `lib/api/payroll.ts`

**Kar chie:**
Helper-haye moshtarek baraye tamam-e route-haye `app/api/admin/payroll/**` (va `app/api/payroll/**`-e self-service) — hadaf DRY kardan-e do kar-e tekrari: authentication-e request va tarjome-ye `PayrollServiceError` be `NextResponse` ba status-e HTTP-e monaseb. `requirePayrollActor` mostaghim `auth()` (Auth.js) ra seda mizanad, sepas `loadActiveSessionUser(session.user.id)` ra baraye tayid-e "hanuz active ast" dar database (na faghat JWT-e edge) — agar har kodam fail beshavad, `401` bar migardanad ba message-e Farsi az jadval-e `FA`. `payrollErrorResponse` bar-hasab-e `error.code` status-e HTTP entekhab mikonad: `NOT_FOUND` → 404, `FORBIDDEN`/`UNAUTHORIZED` → 403, `CONFLICT` → 409, har chiz-e digar (`VALIDATION`) → 400. Agar error az no' `PayrollServiceError` nabashad, log-e console va 500 barmigardad.

**Tabe va export haye asli:**
`requirePayrollActor()` — success: `{ok: true, actor: Actor}` (ba `id`, `role`, `appRoleId`). Failure: `{ok: false, response: NextResponse}` (status 401) — caller (route) faghat `if (!gate.ok) return gate.response` minevisad.
`payrollErrorResponse(error)` — hamishe `NextResponse` barmigardanad (hich vaght throw nemikonad) — mapping `code` → status: 404/403/409/400/500.

**Kojaha estefade mishe va che asari dare:**
Tamam-e route-haye zir-e `app/api/admin/payroll/**` (employees, compensation, periods, advances, runs, reports) va `app/api/payroll/**` (self-service, Sub-group F) in do tabe ra estefade mikonand — agar `requirePayrollActor` avaz beshavad, tamam-e in route-ha hamzaman asar mibinand bedune niaz be taghir-e tak-tak-e route.

**Vabastegi ha:**
`auth` az `@/auth`. `loadActiveSessionUser` az `@/lib/auth/active-user`. `Actor` az `crm/visibility`. `PayrollServiceError` az `./errors` (Sub-group A, hamin doc).

**Noktee mohem:**
`requirePayrollActor` khodesh RBAC/permission-e Payroll ra check **nemikonad** — faghat "aya login va active hasti" ra tayid mikonad. Check-e vaghei-e "aya ejaze-ye Payroll dari" dar dakhel-e khod-e service (`assertPayrollAccess` va gheyre dar `permissions.ts`) anjam mishavad, na dar in layer-e API — hamun pattern-e Finance/module-haye digar.

---

## `app/api/admin/payroll/employees/route.ts`

**Kar chie:**
In route do amaliyat-e sath-e collection-e employee-ha ra pushesh midahad. `GET` bad az `requirePayrollActor()`, agar query-string `eligible=1` dashte bashad, `listEligibleUsers` ra seda mizanad (baraye por-kardan-e dropdown-e "user-e jadid" dar form-e sakht-e employee) — dar gheyr in soorat `searchParams` ra be object tabdil karde va be `listEmployees` midahad. `POST` body-e JSON ra mikhonad va mostaghim be `createEmployee` midahad.

**Tabe va export haye asli:**
`GET(request)` — success: `200` ba `{items: eligibleUsers}` (agar `eligible=1`) ya `{items, total, page, pageSize}` (halat-e ma'muli). Failure: `payrollErrorResponse` (401 login, 403 permission, 400 query-e ghalat).
`POST(request)` — success: `201` ba `{employee}`. Failure: 401/403, 400 (VALIDATION), 409 (CONFLICT — employeeNumber tekrari), 404 (user/department na-mojood).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/employees/page.tsx` mostaghim (na az tarigh-e fetch) `listEmployees` ra dar Server Component seda mizanad — pas in `GET` bishtar baraye consumer-e client-side/external negah dashte shode. Sakht-e employee dar UI az tarigh-e `createEmployeeAction` (Server Action) anjam mishavad, na mostaghim in `POST`.

**Vabastegi ha:**
`payrollErrorResponse`/`requirePayrollActor` az `@/lib/api/payroll`. `createEmployee`/`listEligibleUsers`/`listEmployees` az `@/lib/services/payroll/employees`.

**Noktee mohem:**
Do masir-e mostaghil baraye "sakht-e employee" vojood darad (in `POST` va `createEmployeeAction`) — agar rule-e jadid faghat be yeki ezafe beshavad, do masir az ham desync mishavand [niaz be barrasi bishtar baraye consolidation, hamun olgu-ye Finance].

---

## `app/api/admin/payroll/employees/[id]/route.ts`

**Kar chie:**
In route yek `EmployeeProfile`-e vahed ra bar-hasab-e `id`-e path param modiriat mikonad. Har do method aval `requirePayrollActor()` ra seda mizanand — agar session zende nabashad ya `loadActiveSessionUser` user ra active tashkhis nadahad, `401` bar migardad ghabl az residan be service. `GET` `id` ra az `context.params` (Promise-e Next.js) migirad va be `getEmployee(actor, id)` midahad — natije full-detail ast (user, department, compensation-profiles, advances-e akhar) va agar `assertPayrollAccess` fail beshavad `403` (FORBIDDEN) ya agar employee vojood nadashte bashad `404` (NOT_FOUND) az tarigh-e `payrollErrorResponse` bar migardad. `PATCH` hamun `id` ra migirad, body-e JSON ra mikhonad, va be `updateEmployee(actor, id, body)` midahad — service faghat field-haye `!== undefined` ra patch mikonad, `assertManageEmployees` ra check mikonad, va agar `employeeNumber`-e jadid ba yek employee-e digar tekrari bashad `409` (CONFLICT) bar migardad.

**Tabe va export haye asli:**
`GET(_request, ctx)` — success: `200` ba `{employee}`. Failure: 404 (NOT_FOUND).
`PATCH(request, ctx)` — success: `200` ba `{employee}` be-roz-shode (partial). Failure: 404, 400 (VALIDATION), 409 (CONFLICT — employeeNumber tekrari).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/employees/[id]/page.tsx` mostaghim `getEmployee` ra dar Server Component seda mizanad, na az tarigh-e fetch be in `GET`. `PATCH` az tarigh-e `updateEmployeeAction` (Server Action) seda zade mishavad — dar UI-e fe'li hich form-e mostaghim-e "edit employee" didyan nashod dar file-haye khande-shode, pas in `PATCH` momken ast consumer-e mahdud dashte bashad.

**Vabastegi ha:**
`payrollErrorResponse`/`requirePayrollActor` az `@/lib/api/payroll`. `getEmployee`/`updateEmployee` az `@/lib/services/payroll/employees`.

**Noktee mohem:**
Hich `DELETE` vojood nadarad — motabegh-e tarahi-e amdan-e "employee hich vaght hard-delete nemishavad", faghat `isPayrollActive: false` (soft) tavassot-e `PATCH` mishavad.

---

## `app/api/admin/payroll/compensation/route.ts`

**Kar chie:**
In route do amaliyat-e sath-e collection-e compensation-profile ra pushesh midahad. `GET` niaz be query-param-e `employeeId` darad — agar na-mojood bashad, mostaghim (ghabl az residan be service) `400` (`VALIDATION`) bar migardanad, sepas `listCompensationProfiles(actor, employeeId)` ra seda mizanad. `POST` body-e JSON (shamel `employeeId`, `baseSalary`, `effectiveFrom`, `components` va gheyre) ra migirad va be `createCompensationProfile` midahad.

**Tabe va export haye asli:**
`GET(request)` — success: `200` ba `{items}`. Failure: `400` (agar `employeeId` na-mojood, mostaghim az khod-e route; ya `VALIDATION`-e digar az service), 404 (employee na-mojood).
`POST(request)` — success: `201` ba `{profile}`. Failure: 400 (VALIDATION — masalan `effectiveTo < effectiveFrom`), 404 (employee na-mojood), 401/403.

**Kojaha estefade mishe va che asari dare:**
Hich consumer-e mostaghim-e UI baraye `GET`/`POST` didyan nashod dar file-haye khande-shode — `app/(app)/admin/payroll/employees/[id]/page.tsx` mostaghim `getEmployee` (ke `compensationProfiles` ra include mikonad) seda mizanad, na in `GET`, va `CompensationForm` az `createCompensationAction` (Server Action) estefade mikonad, na mostaghim in `POST` — in route ehtemalan baraye API-e mostaghil/external negah dashte shode [niaz be barrasi bishtar].

**Vabastegi ha:**
`payrollErrorResponse`/`requirePayrollActor` az `@/lib/api/payroll`. `createCompensationProfile`/`listCompensationProfiles` az `@/lib/services/payroll/compensation`.

**Noktee mohem:**
Check-e "`employeeId` required" dar khod-e route anjam mishavad (na dar service) chon service (`listCompensationProfiles`) `employeeId` ra be onvan-e parametr-e required-e TypeScript migirad, pas agar route in check ra nadashte bashad, `undefined` be TypeScript-e service resid mikard — in check-e route defense-e ezafe baraye runtime (JS bedune type-safety) ast.

---

## `app/api/admin/payroll/compensation/[id]/route.ts`

**Kar chie:**
In route yek `CompensationProfile`-e vahed ra modiriat mikonad. Hardo method aval `requirePayrollActor()` ra migozarand — 401 agar session-e zende/active nabashad. `GET` be `getCompensationProfile(actor, id)` midahad (natije shamel `components` va `employee.user`) va agar `assertPayrollAccess` fail beshavad `403` ya profile peida nashavad `404` bar migardad. `PATCH` body-e JSON ra migirad va be `updateCompensationProfile(actor, id, body)` midahad — service aval `assertManageCompensation` ra check mikonad, sepas agar `effectiveTo < effectiveFrom` bashad `400` (VALIDATION) midahad, va agar `body.components` mojood bashad, dakhele yek `$transaction` kamelan components-e ghabli ra `deleteMany` karde va list-e jadid ra `createMany` mikonad — yani "replace-e kamel", na "merge/patch" (tozih-e komel dar `compensation.ts`).

**Tabe va export haye asli:**
`GET(_request, ctx)` — success: `200` ba `{profile}`. Failure: 404 (NOT_FOUND).
`PATCH(request, ctx)` — success: `200` ba `{profile}` be-roz-shode (`components` agar dade shode, kamelan replace shode). Failure: 404, 400 (VALIDATION — masalan `effectiveTo < effectiveFrom`).

**Kojaha estefade mishe va che asari dare:**
Hich consumer-e mostaghim-e UI baraye edit-e yek compensation-profile-e mojood didyan nashod — `CompensationForm` faghat "create" darad, hich form-e "edit" baraye profile-e ghabli dar component-haye khande-shode nist. In route ehtemalan baraye estefade-ye ayande ya external negah dashte shode [niaz be barrasi bishtar].

**Vabastegi ha:**
`payrollErrorResponse`/`requirePayrollActor` az `@/lib/api/payroll`. `getCompensationProfile`/`updateCompensationProfile` az `@/lib/services/payroll/compensation`.

**Noktee mohem:**
Hich `DELETE` vojood nadarad baraye compensation-profile — tarikhche-ye jobran-e khadamat amdan append-only ast (profile-e jadid ba `effectiveFrom`-e jadid ezafe mishavad, ghabli-ha hazf nemishavand) ta tarikhche-ye payroll-e ghabli ham motabar bemanad.

---

## `app/(app)/admin/payroll/page.tsx`

**Kar chie:**
In safheh index-e kol-e module-e Payroll ast — yek `SectionHeader` va panj `Link` be zir-safheh-ha (`employees` PAY-01, `periods` PAY-02, `advances` PAY-03, `runs` PAY-04, `reports` PAY-05) namayesh midahad. Ghabl az render, `requireAuth()` seda mishavad va agar `hasPayrollAdminAccess(actor)` false bashad, `redirect("/dashboard")` anjam mishavad — in yani hich user-e bedune permission-e `payroll.admin` nemitavand hatta safheh-ye index ra bebinad, che beresad be zir-safheh-ha.

**Tabe va export haye asli:**
`PayrollIndexPage()` (default export, Server Component async) — success: JSX-e safheh. Failure (nadare dar ma'na-ye JS) — dar avaz, `redirect()` throw mishavad agar access nabashad, ke Next.js an ra be onavan-e navigation migirad, na error.
`metadata` — `{title: "حقوق و دستمزد"}` baraye tab-e browser.

**Kojaha estefade mishe va che asari dare:**
In safheh nokte-ye vorud-e asli-e Payroll dar navigation-e admin ast (masalan az sidebar). Agar `hasPayrollAdminAccess` avaz beshavad, dastresi be in safheh va tamam-e link-hayash hamzaman asar mibinad, agarche har zir-safheh khodesh ham mostaghelan hamun check-e `hasPayrollAdminAccess` ra tekrar mikonad (defense-e dovom, chon URL-e mostaghim mitavand redirect-e in safheh ra dor bezanad).

**Vabastegi ha:**
`requireAuth` az `@/lib/auth/session`. `hasPayrollAdminAccess` az `./permissions` (hamin doc). `SectionHeader` az `@/components/ui/section-header`.

**Noktee mohem:**
Kod-haye `PAY-01` ta `PAY-05` (dwgNo-e SectionHeader) hich mantegh-e ejraee nadarand — faghat convention-e "drawing number"-e UI-e in project hastand baraye reference-e visual, moshabeh-e module-haye digar.

---

## `app/(app)/admin/payroll/employees/page.tsx`

**Kar chie:**
Safheh-ye list-e employee-ha. Bad az `requireAuth`/`hasPayrollAdminAccess`-gate, `searchParams` (Promise-e Next.js) ra `await` mikonad va `listEmployees(actor, {page, pageSize, q, isPayrollActive})` ra seda mizanad — pas filter/pagination az tarigh-e URL query-string kontrol mishavad (Server Component-e pure, hich state-e client nadarad baraye khod-e list). Jadval-e natije employeeNumber (link be detail), nam, mobile, department, va `isPayrollActive` ra namayesh midahad. Dokme-ye "پروفایل جدید" faghat agar `canManageEmployees(user.role)` (nasl-e sync-e deprecated) true bashad namayesh dade mishavad.

**Tabe va export haye asli:**
`PayrollEmployeesPage({searchParams})` (default export) — success: JSX-e jadval. `metadata` — `{title: "کارمندان حقوق"}`.

**Kojaha estefade mishe va che asari dare:**
Link-e `/admin/payroll/employees/new` va `/admin/payroll/employees/{id}` be safheh-haye digar-e hamin doc vasl mishavand. `revalidatePayroll` (dar `lib/actions/payroll.ts`) in path ra invalidate mikonad bad az create/update-e employee ta jadval taze bemanad.

**Vabastegi ha:**
`requireAuth`, `listEmployees`, `hasPayrollAdminAccess`, `canManageEmployees`, `SectionHeader`.

**Noktee mohem:**
`canManageEmployees` (sync, role-hardcoded) baraye UI-gate-e dokme estefade mishavad, na `hasPayrollAdminAccess`-e async (ke amdan faghat baraye gate-e vorod-e safheh, ke async mitavand bashad, estefade shode) — in tafavot-e amdi beyn "gate-e safheh" (mitavand await konad) va "gate-e UI-element" (bayad sync bashad dar in tarahi) ast.

---

## `app/(app)/admin/payroll/employees/new/page.tsx`

**Kar chie:**
Safheh-ye form-e sakht-e employee-e jadid. Bad az `requireAuth`, agar `canManageEmployees(user.role)` false bashad, `redirect("/admin/payroll/employees")` (na `/dashboard` — chon in check-e sath-e "manage" ast, khafif-tar az check-e sath-e "access" ke dar safheh-ye list ast). Do query movazi (`Promise.all`) mizanad: `listEligibleUsers(actor)` (user-haye vajed-e sharayet) va `prisma.department.findMany` (mostaghim rooye Prisma, na az tarigh-e yek service-e Payroll — chon `Department` khodesh module-e mostaghil ast). Natije be `EmployeeForm` (component-e client) pass mishavad.

**Tabe va export haye asli:**
`NewEmployeePage()` (default export) — success: JSX-e form. `metadata` — `{title: "پروفایل کارمند جدید"}`.

**Kojaha estefade mishe va che asari dare:**
`EmployeeForm` (hamin doc) UI-e vaghei-e form ast. Agar `listEligibleUsers` array-e khali bar gardanad (hich user-e vajed-e sharayeti namande), `EmployeeForm` yek `Alert` neshan midahad be jaye form.

**Vabastegi ha:**
`requireAuth` az `@/lib/auth/session`. `prisma` az `@/lib/db/prisma` (mostaghim, na az tarigh-e service — istisna dar in safheh). `listEligibleUsers` az `./employees`. `canManageEmployees` az `./permissions`. `EmployeeForm` az `components/payroll/employee-form.tsx`.

**Noktee mohem:**
Redirect-e in safheh be `/admin/payroll/employees` ast (na `/dashboard`) — farz bar in ast ke agar kesi be in safheh residad, hatman hadeaghal `hasPayrollAdminAccess` darad (chon safheh-ye list ghablan an ra check karde), pas faghat "manage" kam darad, na "access"-e kol.

---

## `app/(app)/admin/payroll/employees/[id]/page.tsx`

**Kar chie:**
Safheh-ye detail-e yek employee. Bad az gate-e `hasPayrollAdminAccess`, `getEmployee(actor, id)` ra seda mizanad va natije ra dar se bakhsh namayesh midahad: `dl` (mobile, department, isPayrollActive, bankAccountMasked-e mask-shode), list-e tarikhche-ye `compensationProfiles` (har profile ba `baseSalary` va `components`-e format-shode ba `toLocaleString("fa-IR")` va `COMPENSATION_COMPONENT_TYPE_LABELS_FA`), va agar `canManageCompensation(user.role)` true bashad, `CompensationForm` baraye ezafe-kardan-e profile-e jadid.

**Tabe va export haye asli:**
`EmployeeDetailPage({params})` (default export) — success: JSX-e safheh-ye detail. Failure (dar amal): agar `getEmployee` `PayrollServiceError("Not found")` throw konad, in dar Next.js be onavan-e error-e safheh (unhandled) namayan mishavad — safheh khodesh try/catch nadarad.

**Kojaha estefade mishe va che asari dare:**
`CompensationForm` (hamin doc) dar payan-e safheh mount mishavad agar permission bashad. Link-e `/admin/payroll/employees` baraye bazgasht. `router.refresh()` dar `CompensationForm` bad az submit-e movafagh in safheh-ye parent ra dobare fetch mikonad ta tarikhche-ye taze namayan shavad.

**Vabastegi ha:**
`requireAuth`, `getEmployee`, `hasPayrollAdminAccess`, `canManageCompensation`, `COMPENSATION_COMPONENT_TYPE_LABELS_FA`, `SectionHeader`, `CompensationForm`.

**Noktee mohem:**
Agar `id` motabegh-e hich `EmployeeProfile`-i nabashad, `getEmployee` `PayrollServiceError("Not found", "NOT_FOUND")` throw mikonad ke inja catch nemishavad — safheh be Next.js error-boundary/500 miravad, na be yek `notFound()`-e monaseb-e Next.js [niaz be barrasi bishtar baraye UX-e behtar-e 404].

---

## `components/payroll/employee-form.tsx`

**Kar chie:**
Client Component (`"use client"`) baraye form-e sakht-e `EmployeeProfile`-e jadid. State-haye mahali (`useState`) baraye `userId`, `employeeNumber`, `departmentId`, `hireDate`, `bankAccountMasked`, `notes` negah dashte mishavand. `onSubmit` mostaghim `createEmployeeAction` (Server Action) ra seda mizanad ba object-e JS (na `FormData`) — agar `result.ok === false`, `error` set mishavad va `Alert tone="error"` namayan mishavad; agar movafagh bashad, khod-e action `redirect()` mizanad pas hich state-e "success" jodagane lazem nist inja. Agar `eligibleUsers.length === 0`, kolle form render nemishavad, be jash yek `Alert tone="info"` neshan dade mishavad.

**Tabe va export haye asli:**
`EmployeeForm({eligibleUsers, departments})` — component-e React, hich return-e "success/failure" be ma'na-ye API nadarad, faghat JSX render mikonad. Dakheli: `onSubmit(e)` — async, `createEmployeeAction` ra `await` mikonad va `error`/`loading` state ra be-roz mikonad.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/employees/new/page.tsx` in component ra ba `eligibleUsers`/`departments` (az Prisma va `listEligibleUsers`) mount mikonad. Agar `createEmployeeAction` movafagh bashad, khod-e action `redirect()` mizanad — in component hich `router.push` mostaghim nadarad.

**Vabastegi ha:**
`createEmployeeAction` az `lib/actions/payroll.ts`. `ROLE_LABELS_FA` az `lib/constants/roles` (baraye namayesh-e role-e user dar dropdown). `Alert`, `Button`, `DatePickerInput`, `FormField`, `Input` az `components/ui/*`.

**Noktee mohem:**
`hireDate` az `<DatePickerInput>` (rooz-e Jalali-e ehtemali) migirad va bedune tabdil-e khas mostaghim `new Date(hireDate).toISOString()` mikonad — masaleh-ye tabdil-e Jalali-be-Gregorian dar khod-e `DatePickerInput` anjam mishavad (in file frazi nemikonad), pas value-e khoroji hamishe ISO-e Gregorian-e motabar ast.

---

## `components/payroll/compensation-form.tsx`

**Kar chie:**
Client Component baraye form-e sakht-e `CompensationProfile`-e jadid rooye yek employee-e mojood (`employeeId` az prop). State-e `components` (array-e `ComponentDraft`) dar client negah dashte mishavad — dokme-haye "افزودن جزء" (component-e ekhtiari-e default `ALLOWANCE`), "+ مالیات", "+ بیمه", "+ کسورات دیگر" har kodam yek radif-e jadid be array ezafe mikonand ba `type` az pish moshakhas. `COMPONENT_TYPES` (baraye dropdown-e "افزودن جزء") `BASE_SALARY` ra az list filter mikonad chon `baseSalary` khodesh field-e jodagane-ye form ast, na yek component. `onSubmit` `createCompensationAction` ra ba `baseSalary`/`effectiveFrom`/`effectiveTo`-e tabdil-shode be `Number`/ISO-string va `components`-e map-shode (ba `sortOrder` az index-e array) seda mizanad. Agar movafagh bashad, form reset mishavad (`baseSalary`, `components`, `notes` khali) va `router.refresh()` seda mishavad ta safheh-ye parent (detail-e employee) tarikhche-ye jadid ra bebinad.

**Tabe va export haye asli:**
`CompensationForm({employeeId})` — component-e React. Dakheli: `addComponent()`, `addDeduction(type)`, `onSubmit(e)` — hich API-e khareji-e digar export nemishavad joz khod-e component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/payroll/employees/[id]/page.tsx` in component ra dar payan-e safheh-ye detail mount mikonad, faghat agar `canManageCompensation(user.role)` true bashad. Bad az submit-e movafagh, `router.refresh()` safheh-ye Server Component-e parent ra dobare fetch mikonad — pas tarikhche-ye jadid (az `getEmployee`) namayan mishavad bedune full page-reload.

**Vabastegi ha:**
`createCompensationAction` az `lib/actions/payroll.ts`. `COMPENSATION_COMPONENT_TYPE_LABELS_FA` az `lib/constants/payroll.ts`. `Alert`, `Button`, `DatePickerInput`, `FormField`, `Input` az `components/ui/*`. `useRouter` az `next/navigation`.

**Noktee mohem:**
Component-haye `TAX`/`INSURANCE`/`OTHER_DEDUCTION` ke az tarigh-e `addDeduction` ezafe mishavand, `isTaxable: false` migirand be surat-e default (chon khodeshan kosur/maliyat hastand, mantegh nadarad "mashmul-e maliyat" bashand), dar hali ke component-haye ma'muli (`addComponent`) `isTaxable: true` default darand — in tafavot-e default dar khod-e component-e client hardcoded ast, na az backend.
