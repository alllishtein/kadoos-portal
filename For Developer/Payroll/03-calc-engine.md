# Payroll — Sub-group C (Calc engine)

In file hasteh-ye pure/bedune-side-effect-e mahasebe-ye payroll (`calc/types.ts`, `calc/snapshot.ts`, `calc/totals.ts`, `calc/extensions.ts`) ra tozih midahad — chahar file-i ke hich Prisma/database mostaghim nadarand, faghat tabdil va jam'-e adad hastand ta bedune I/O testable bemanand. `calc/advances.ts` (ke az nazar-e mahtava ham be in dasteh ta'lough darad) dar `02-periods-advances.md` document shode chon TODO an ra zir-e Sub-group B list karde bood. Caller-e asli-e hameye in file-ha `lib/services/payroll/runs/generate.ts` (Sub-group D) ast, ke inja document nashode — faghat be onvan-e "kojaha estefade mishe" reference mishavad.

## `lib/services/payroll/calc/types.ts`

**Kar chie:**
In file hich mantegh-e ejraee nadarad — faghat majmu'e-i az type-haye TypeScript ast ke sarasar-e calc engine (va `runs/generate.ts`, `runs/adjust.ts`, `runs/repository.ts`) az anha estefade mikonand ta shape-e "chizi ke hanuz dar database nist" (draft/snapshot) az shape-e Prisma-model joda bemanad. `SnapshotItem` shape-e yek radif-e draft-e `PayrollLineItem` ghabl az `create` ast — `kind`/`source` mostaghim az enum-haye Prisma miayand, vali `amount: number` ast (na `Decimal`), chon dar in marhale-ye mahasebe hanuz vared-e database nashode. `LineTotals`/`RunTotals` shape-e khoroji-e `computeLineTotals`/`computeRunTotals` (`calc/totals.ts`) hastand. `CompensationComponentLike`/`CompensationProfileLike`/`AdvanceLike` "duck-typed" hastand — amdan ba `amount: {toString(): string} | number | string` ta'rif shodand (na mostaghim `Prisma.Decimal`) ta calc engine betavanad ham ba object-e vaghei-e Prisma (ba `Decimal`) ham ba object-e sakhtegi-e test (ba `number`/`string`) kar konad, bedune inke behesh be `@prisma/client` runtime-import vabaste bashad. `ExtensionHookContext` shape-e vorudi-e `applyExtensionHooks` ast. `SkippedEmployee` shape-e yek employee-i ast ke dar `generatePayrollRun` az mahasebe kenar gozashte shode (masalan chon compensation-profile-e motabegh nadarad).

**Tabe va export haye asli:**
`SnapshotItem`, `LineTotals`, `RunTotals`, `CompensationComponentLike`, `CompensationProfileLike`, `AdvanceLike`, `ExtensionHookContext`, `SkippedEmployee` — hameye in-ha `type`-e sadeh hastand, hich `function` yek behavior/failure-mode nadarand (compile-time only, hich runtime code tolid nemikonand).

**Kojaha estefade mishe va che asari dare:**
`calc/snapshot.ts` `CompensationProfileLike`/`SnapshotItem` ra import mikonad. `calc/totals.ts` `LineTotals`/`RunTotals`/`SnapshotItem`. `calc/extensions.ts` `ExtensionHookContext`/`SnapshotItem`. `calc/advances.ts` (`02-periods-advances.md`) `AdvanceLike`/`SnapshotItem`. `runs/generate.ts` (Sub-group D) `SkippedEmployee`/`SnapshotItem` ra type-e local-e khodesh (`BuiltLine`) mibavarad. Agar shape-e `SnapshotItem` taghir konad (masalan field-e jadid ezafe shavad), hameye in char consumer hamzaman bayad be-roz shavand — chon hameye anha mostaghim in yek type ra be eshterak migozarand.

**Vabastegi ha:**
Faghat `type`-haye Prisma (`CompensationComponentType`, `PayrollLineItemKind`, `PayrollLineItemSource`) az `@prisma/client` — hich value-e runtime az Prisma import nemishavad, faghat type-level.

**Noktee mohem:**
Design-e "Like" type-ha (`CompensationComponentLike` va gheyre, na mostaghim `CompensationComponent` az Prisma) yek tasmim-e amdan-e decoupling ast — calc engine az shape-e daghigh-e database mostaghel mimanad, pas agar Prisma model-e vaghei field-e ezafe begirad (masalan `createdAt`), calc engine majbur nist an ra bebinad ya nadide begirad; faghat field-haee ke vaghean lazem darad ra dar in "Like" type ta'rif karde.

---

## `lib/services/payroll/calc/snapshot.ts`

**Kar chie:**
In file do vazife-ye pure dar mahasebe-ye payroll darad. `pickCompensationProfile` az beyn tamam-e `CompensationProfile`-haye yek employee, an-i ra entekhab mikonad ke ba bazeh-ye `[periodStart, periodEnd]` "overlap" dashte bashad — rule-e overlap sarih dar comment neveshte shode: `effectiveFrom <= endDate AND (effectiveTo == null OR effectiveTo >= startDate)`. Agar chand profile hamzaman overlap dashte bashand (masalan agar HR do bar profile baraye hamun bazeh sabt karde bashad, ya profile-e jadid ba `effectiveFrom` dar vasat-e doreh sabt shode bashad), profile-ha bar-hasab-e `effectiveFrom` be surat-e **descending** sort mishavand va **akharin** (yani `effectiveFrom`-e bishtarin, jadidtarin) entekhab mishavad — in yani "jadidtarin taghir barande ast", na "avvalin profile-e sabt-shode". Agar hich overlap-i nabashad, `null` bar migardad (ke dar `generate.ts` be `SkippedEmployee` tabdil mishavad ba reason `"NO_COMPENSATION_OVERLAP"`). `buildCompensationItems` profile-e entekhab-shode ra be `SnapshotItem[]` tabdil mikonad: aval yek `SnapshotItem` sabet baraye "حقوق پایه" (kind `EARNING`, source `BASE_SALARY`) misazad az `profile.baseSalary`, sepas rooye `components`-e sort-shode (bar-hasab-e `sortOrder`) loop mizanad — agar `component.type === "BASE_SALARY"` bashad, **skip** mishavad (comment: "Profile.baseSalary is authoritative; skip duplicate component rows" — yani agar kesi tasadofan ya amdan yek `CompensationComponent` az no' `BASE_SALARY` sabt kone, in dobare hesab nemishavad chon `profile.baseSalary` khodesh field-e mostaghil ast, na component). Baghiye component-ha bar-hasab-e `EARNING_TYPES` (ALLOWANCE, OVERTIME, BONUS, OTHER_EARNING) ya `DEDUCTION_TYPES` (TAX, INSURANCE, OTHER_DEDUCTION) be `kind: EARNING` ya `kind: DEDUCTION` map mishavand ba `source: COMPENSATION_COMPONENT`.

**Tabe va export haye asli:**
`pickCompensationProfile(profiles, periodStart, periodEnd)` — success: `CompensationProfileLike | null`. Hich throw nadarad — `null` yani "hich profile-e motabeghi nist", na error.
`buildCompensationItems(profile)` — success: `{baseSalary: number, items: SnapshotItem[]}`. Hich throw nadarad; agar `profile.components` khali bashad, faghat yek item (base salary) bar migardad.

**Kojaha estefade mishe va che asari dare:**
`lib/services/payroll/runs/generate.ts` (Sub-group D) dar `buildEmployeeLine` in do tabe ra be tartib seda mizanad: aval `pickCompensationProfile` (agar `null`, employee skip mishavad — `PayrollLine` baraye an sakhte nemishavad), ba'd `buildCompensationItems` (agar profile peida shode). Natije-ye `baseSalary`/`items` mostaghim dar `PayrollLine.baseSalary`/aval-e `items`-e nahaee zakhire mishavad. Agar `EARNING_TYPES`/`DEDUCTION_TYPES` set-ha taghir konand (masalan type-e jadid `CompensationComponentType` ezafe shavad bedune ezafe-shodan be yeki az in do set), an component **hich jayi map nemishavad** — na EARNING na DEDUCTION — va be surat-e khamoosh nadide gerefte mishavad (hich error/warning).

**Vabastegi ha:**
Type-haye `CompensationProfileLike`/`SnapshotItem` az `./types` (hamin doc). Hich Prisma/database mostaghim — kamelan pure/testable.

**Noktee mohem:**
Agar enum-e `CompensationComponentType` dar schema.prisma yek ghadir-e jadid begirad (masalan `COMMISSION`), in file **hich compile-error** nemidahad chon `EARNING_TYPES`/`DEDUCTION_TYPES` `Set<string>`-e sabet-e dasti hastand, na `Record`-e exhaustive-e TypeScript (bar-khalaf-e `lib/constants/payroll.ts` ke amdan az `Record` exhaustive estefade mikonad) — ghadir-e jadid be surat-e khamoosh az mahasebe kenar gozashte mishavad ta zamani ke kesi dasti in do `Set` ra be-roz konad [niaz be barrasi bishtar baraye tabdil be exhaustive-check mesle constants-e digar-e Payroll].

---

## `lib/services/payroll/calc/totals.ts`

**Kar chie:**
In file jam'-zani-e pure baraye do sath-e mokhtalef ra piade mikonad: sath-e "yek `PayrollLine`" (`computeLineTotals`) va sath-e "yek `PayrollRun`-e komel" (`computeRunTotals`). `computeLineTotals` rooye array-e item-ha (mitavand `SnapshotItem[]` ya array-e `PayrollLineItem`-e mojood-e database bashad, chon signature faghat `{kind, amount}` mikhahad) loop mizanad va bar-hasab-e `kind` jam' mikonad: `EARNING` → `earningsTotal`, `DEDUCTION` → `deductionsTotal`, `ADVANCE_RECOVERY` → `advanceRecoveryTotal`, va `ADJUSTMENT` — in yeki khas ast: agar `amount >= 0` bashad be `earningsTotal` ezafe mishavad, agar `amount < 0` bashad, ghadr-e motlagh-esh (`-amount`) be `deductionsTotal` ezafe mishavad — yani `ADJUSTMENT`-e mosbat mesle "ezafe-kar-e dasti" raftar mikonad va `ADJUSTMENT`-e manfi mesle "kosur-e dasti". Dar payan, `grossAmount = earningsTotal` (bedune kam-kardan-e chizi) va `netAmount = grossAmount - deductionsTotal - advanceRecoveryTotal`. `computeRunTotals` hamun kar ra dar sath-e balatar anjam midahad — rooye array-e `PayrollLine`-haye az-ghabl-mohasebe-shode loop mizanad va `grossAmount`/`deductionsTotal`/`advanceRecoveryTotal`/`netAmount`-e har line ra jam' mikonad, be hamrah-e `employeeCount = lines.length`. `emptyRunTotals` faghat yek shortcut baraye "hameye adad sefr" ast, baraye halat-e "run-e taze-sakhte-shode, hich line-i hanuz generate nashode".

**Tabe va export haye asli:**
`computeLineTotals(items)` — success: `LineTotals` (`earningsTotal`, `deductionsTotal`, `advanceRecoveryTotal`, `grossAmount`, `netAmount`). Hich throw nadarad; `items`-e khali → hameye maghadir sefr.
`computeRunTotals(lines)` — success: `RunTotals` (`employeeCount`, `grossTotal`, `deductionTotal`, `advanceTotal`, `netTotal`). Hich throw nadarad; `lines`-e khali → `employeeCount: 0` va baghiye sefr (motabegh-e `emptyRunTotals`).
`emptyRunTotals()` — hamishe `{employeeCount: 0, grossTotal: 0, deductionTotal: 0, advanceTotal: 0, netTotal: 0}` bar migardanad.

**Kojaha estefade mishe va che asari dare:**
`runs/generate.ts` (Sub-group D) `computeLineTotals` ra baraye har `BuiltLine` va `computeRunTotals` ra baraye jam'-e nahaee-e tamam-e line-ha seda mizanad, ta'in mikonad `PayrollRun.grossTotal`/`deductionTotal`/`advanceTotal`/`netTotal`/`employeeCount`. `runs/adjust.ts` (Sub-group D) bad az har taghir-e manual-e yek `PayrollLineItem` (add/update/delete), `computeLineTotals` ra dobare rooye item-haye be-roz-shode-e hamun line seda mizanad va sepas `computeRunTotals` ra rooye tamam-e line-haye run baraye "recompute" — yani hich mablagh-e cache-shode-e ghadimi bedune recompute bemanad. `runs/repository.ts` `emptyRunTotals` ra baraye default-e yek run-e taze estefade mikonad. Agar rule-e `ADJUSTMENT` (mosbat → earning, manfi → deduction) taghir konad, mahasebe-ye net-e tamam-e run-haye ayande (va recompute-e run-haye mojood agar `adjust.ts` dobare seda zade shavad) taht-e ta'sir gharar migirad.

**Vabastegi ha:**
Type-haye `LineTotals`/`RunTotals`/`SnapshotItem` az `./types` (hamin doc). Hich Prisma/database mostaghim — kamelan pure.

**Noktee mohem:**
`netAmount`/`netTotal` mitavanand manfi shavand agar `deductionsTotal + advanceRecoveryTotal > earningsTotal` — in file khodesh hich guard/clamp baraye jelogiri az net-e manfi nadarad; check-e "agar `totals.netAmount < 0` bashad" (didan-shode dar `generate.ts` dar zamine-ye khande-shode-e ghabli) dar sath-e caller (`runs/generate.ts`, Sub-group D) anjam mishavad, na dar in file-e pure — calc engine faghat mahasebe mikonad, tasmim-giri-e biznesi (rad/hoshdar) mas'uliyat-e layer-e balatar ast.

---

## `lib/services/payroll/calc/extensions.ts`

**Kar chie:**
In file yek "extension point" ast baraye ayande — comment-e bala-ye tabe sarih mige "Extension point for future statutory plugins (tax tables, etc.)" va "P2: always returns an empty list — no Iranian formulas". Ya'ni in file emrooz **hich mahasebe-ye vaghei anjam nemidahad** — signature-e `applyExtensionHooks(ctx: ExtensionHookContext): SnapshotItem[]` amadeh ast ta dar milestone-haye ba'di (masalan piade-sazi-e formul-haye rasmi-e maliat-e Iran, ya jadval-haye bimeh) betavan bedune taghir-e caller (`runs/generate.ts`), mantegh-e vaghei ra dakhel-e hamin tabe ezafe kard — `ctx` (shamel `employeeId`, `periodStart`, `periodEnd`, `compensationProfileId`, `itemsSoFar`) hame-ye context-i ast ke yek hook-e ayande mitavanad niaz dashte bashad (masalan baraye mahasebe-ye maliat bar-asas-e majmu'-e daramad-e ta in laheh, `itemsSoFar` dar dastres ast).

**Tabe va export haye asli:**
`applyExtensionHooks(ctx)` — hamishe `[]` (array-e khali) bar migardanad dar in marhale (P2). Hich throw/failure-mode-i nadarad — `void ctx` mostaghim neveshte shode ta TypeScript az "unused parameter" shekayat nakonad, chon `ctx` faghat baraye shape-e ayande negah dashte shode, emrooz estefade nemishavad.

**Kojaha estefade mishe va che asari dare:**
`runs/generate.ts` (Sub-group D) in tabe ra bad az `buildCompensationItems` va `buildAdvanceRecoveryItems` (`02-periods-advances.md`) seda mizanad, natije ra (dar amal hamishe khali) be `items`-e nahaee ezafe mikonad — pas emrooz hich asar-e vaghei rooye `PayrollLine` nadarad, faghat "jaee negah dashte shode" ast. Agar in tabe dar ayande piade-sazi shavad, `runs/generate.ts` hich taghiri niaz nadarad chon call-site az ghabl amadeh ast.

**Vabastegi ha:**
Type-haye `ExtensionHookContext`/`SnapshotItem` az `./types` (hamin doc). Hich vabastegi-ye digar.

**Noktee mohem:**
In file amdan "no-op" ast — agar kesi tasavvor konad in tabe formul-haye vaghei-e maliat/bimeh-e Iran ra piade mikonad, ghalat ast; tamam-e maliat/bimeh-e emrooz dar system faghat az tarigh-e `CompensationComponent`-haye **dasti** (type `TAX`/`INSURANCE`, sabte-shode tavassot-e HR/Finance dar `compensation.ts`) anjam mishavad, na yek formul-e khodkar. `applyExtensionHooks` faghat baraye plugin-haye khodkar-e ayande amadeh shode, hanuz hich plugin-i vojood nadarad.
