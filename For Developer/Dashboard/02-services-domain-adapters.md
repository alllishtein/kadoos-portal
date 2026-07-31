# Dashboard — services-e domain adapter (ghesmat 2)

In file-ha adapter-e read-only hastan rooye domain-haye digar (tickets, payroll, organizations) va chart-builder-e markazi. Hich table-e khodesh nadaran — kolan aggregation/composition.

## `lib/services/dashboard/tickets.ts`

**Kar chie:**
In file khoolase-ye counter-haye tiket ro baraye widget-e dashboard misaze — do mode-e mokhtalef dare bar asas-e role: "admin" (SUPER_ADMIN / COLLABORATING_ENGINEER) ke aggregate-e kolle scope-e visibility ro migire (kol, baz, overdue, at-risk, in-mah), va "agent" (baghiye role-haye majaz) ke faghat counter-haye shakhsi-e khod-e actor ro migire (tiket-haye ijad-shode/ارجاع-shode be khodesh). `breachedTicketWhere` (dueAt≤now va status≠CLOSED) va `atRiskCandidateWhere` (dueAt>now va status≠CLOSED) do Prisma-where-e sabet hastan ke ba ADR-044 ham-rasta and; "at-risk" vaghei bayad az `countAtRisk` biyad chon niaz be `computeTicketSlaBucket` (mantegh-e ghair-Prisma) dare — pas aval candidate-ha ba where migiran, ba'd dar JS filter mishavand ke vaghean bucket-e "at_risk" bashan (na "on_track" ya "overdue"). Hame count-haye admin-mode dakhel yek `$transaction` hastan ta consistent snapshot bashe.

**Tabe va export haye asli:**
Type `DashboardTicketOverview` — union: `{mode:"admin", totalTickets, openTickets, overdueTickets, atRiskTickets, createdThisMonth}` ya `{mode:"agent", myTickets, assignedTickets, overdueAssignedTickets, atRiskAssignedTickets}`.
`breachedTicketWhere(now?)`, `atRiskCandidateWhere(now?)` — Prisma.TicketWhereInput exported, dobare estefade mishavand dar `charts.ts`.
`getDashboardTicketOverview(actor)` — success: overview bar asas mode; FORBIDDEN agar `hasTicketWidgetAccess` false bashe (`TicketServiceError`).

**Kojaha estefade mishe va che asari dare:**
`overview.ts` faghat agar widget "tickets" enabled bashe in ro seda mizane. `TicketOverview` component do mode-e UI-e mokhtalef render mikone (T-01 ta T-05 baraye admin, T-01 ta T-04 baraye agent) bar asas `overview.mode`. Agar `atRiskCandidateWhere` va `breachedTicketWhere` az ADR-044 out-of-sync beshan (masalan dar `sla.ts` bucket-boundary avaz beshe), in adad-ha ba UI-e SLA-e asli-e tiket mokhtalef mishavand.

**Vabastegi ha:**
`ticketWhereForRole` az crm visibility baraye scope-e per-role; `computeTicketSlaBucket` az tickets/sla; `getPersianDateParts`/`getPersianMonthBounds` baraye bazeh-e "in mah" Jalali; `hasTicketWidgetAccess` az `./permissions` baraye gate.

**Noktee mohem:**
"At-risk" hich vaght mostaghim az Prisma-where nemiyad — hamishe bayad az `computeTicketSlaBucket` ro-e candidate-haye pre-filtered migzare, chon "at-risk" ye penjere-ye nesbi (kamtar az X% zaman SLA) ast na yek sharte sabet. Agar in ro faramoosh koni va faghat `atRiskCandidateWhere` ro count koni, adad "at-risk" bishtar az vaghei mishe (hame future-dueAt-ha ro shamel mishe, na faghat oonaii ke vaghean nazdik-e breach hastan).

---

## `lib/services/dashboard/payroll.ts`

**Kar chie:**
In file kootah-tarin composition-e dashboard hast — faghat "akharin dore" va "akharin run"-e payroll ro migire, bedune hich permission-check-e mostaghim dakhel-e khodesh (chera: caller — `overview.ts` — ghablesh `hasPayrollWidgetAccess` ro check karde). Do query-e parallel: `listPeriods` (page 1, pageSize 1 → akharin dore bar asas order-e dakheli-e service) va `listEmployees` (faghat `isPayrollActive: "true"` baraye shomordan-e total). Agar dore-i vojood dashte bashad, `listPayrollRuns` ba `periodId` filter mishavad ta akharin run-e hamun dore biyayad — agar dore vojood nadashte bashad, run ham `undefined` mimonad. Field `paid` az `run.status === "PAID"` mohasebe mishe na az vojood-e `paidAt`, chon comment sarih mige run-haye voided-e paid-shode hanooz `paidAt` ro negah midaran — pas status source-of-truth-e vaghei-e "paid budan" ast.

**Tabe va export haye asli:**
Type `DashboardPayrollOverview` — `activeEmployeeCount` + `latestPeriod` (nullable) + `latestRun` (nullable, ba grossTotal/netTotal be soorat string baraye jelogiri az float precision loss).
`getDashboardPayrollOverview(actor)` — success: overview; hich throw-e mostaghim nadare (delegate mikone be `listPeriods`/`listEmployees`/`listPayrollRuns` baraye khataha).

**Kojaha estefade mishe va che asari dare:**
`overview.ts` faghat agar widget "payroll" enabled bashad seda mizanad. `charts.ts` (`buildPayrollTrend`) mostaghelan az hamun `hasPayrollWidgetAccess` estefade mikone vali data-esh ro az `getHistoricalPayrollReport` migire, na az in file — pas do masir-e mostaghel be Payroll domain vojood dare. `PayrollOverview` component (P-01 ta P-06) mostaghim in shape ro render mikone.

**Vabastegi ha:**
`listEmployees`, `listPeriods` az payroll domain services; `listPayrollRuns` az `payroll/runs/queries`. Types `PayrollPeriodStatus`/`PayrollRunStatus` az Prisma.

**Noktee mohem:**
In file khodesh hich ACL nadare — kamelan mottaki bar caller (`overview.ts`) ast ke ghablesh permission ro check karde va faghat baraye widget-e enabled seda mizane. Agar in tabe joda (masalan az yek route-e digar) bedune gate seda zade beshe, data-ye payroll-e sensitive bedune check leak mishe.

---

## `lib/services/dashboard/organizations.ts`

**Kar chie:**
In file khoolase-ye sazmani (sherkat-ha, proje-ha, kaarkonan-e takhsis-yafte) ro baraye widget "نمای سازمان‌ها" misaze — tanha service-e in module ke khodesh mostaghim `assertCrmAdminAccess` ro seda mizane (baghiye services be `overview.ts` mottaki hastan ke ghablesh check karde bashe). Panj count dakhel yek `$transaction` parallel run mishavand: total/active companies, total/active projects, va `groupBy` rooye `ProjectAssignment.userId` baraye shomordan-e tedad-e kaarkonan-e monhaser-be-fard-i ke be aghal yek proje takhsis daran (`assignedUsers.length`, na majmoo-e assignment-ha).

**Tabe va export haye asli:**
Type `DashboardOrganizationOverview` — totalCompanies/activeCompanies/totalProjects/activeProjects/assignedEmployees (hame `number`, hich field nullable nist chon function throw mikone agar access nabashe).
`getDashboardOrganizationOverview(actor)` — success: overview; FORBIDDEN: throw az `assertCrmAdminAccess` (CrmAdminServiceError).

**Kojaha estefade mishe va che asari dare:**
`overview.ts` faghat agar widget "organizations" enabled bashad seda mizanad (widget enabled-check khodesh az `hasOrganizationWidgetAccess` miyad ke ba `assertCrmAdminAccess` bayad ham-rah bashe). `OrganizationOverview` component (S-01 ta S-05) mostaghim render mikone. Agar `assertCrmAdminAccess` sakht-tar ya sost-tar az `hasOrganizationWidgetAccess` beshe, widget momkene enabled bashe vali service throw kone (ya bar-aks) — do gate-e joda baraye hamun ozv bayad sync bemonan.

**Vabastegi ha:**
`assertCrmAdminAccess` az crm-admin permissions baraye gate; Prisma mostaghim baraye panj count/groupBy.

**Noktee mohem:**
Bar-khalaf baghiye services-e in module (payroll.ts, tickets.ts az `hasXWidgetAccess` boolean estefade mikonan), in file `assert*` (throw-based) ro seda mizane — yani agar caller forbidden bashe, exception mipichad na null. Bayad hamishe dar bala-dast (widgets.ts) ghabl az in seda zade beshe ta widget kolan hide beshe, na inke exception dar UI leak kone.

---

## `lib/services/dashboard/charts.ts`

**Kar chie:**
In file markaz-e sakht-e "chart-ready series" hast baraye chahar hoze: payroll, finance, tickets, operations — hich chart-library ya rendering-e mostaghim inja nist, faghat data-shape-e amade baraye recharts (ADR-026). Har `buildXTrend` mostaghelan permission-esh ro check mikone (masalan `buildPayrollTrend` az `hasPayrollWidgetAccess`) va agar forbidden bashad, `null` barmigardune — hich series-e khali-ye fake sakhte nemishe baraye role-haye forbidden. `buildPayrollTrend` az `getHistoricalPayrollReport` (6 dore-ye akhir, reverse-shode ta chronological) datasets-e gross/net misaze; `buildFinanceTrend` az `getFinanceReports().byMonth` income/expense misaze; `buildTicketTrend` va `buildOperationsTrend` khodeshun 6 mah-e Jalali-ye akhir ro (`listRecentPersianMonthKeys`) loop mizanan va per-mah query-haye jodagane run mikonan — baraye tiket-ha "at-risk" hamishe live mohasebe mishe (na az field-e zakhire-shode) chon mafhoom-e nesbi dare, ainan mesle `tickets.ts`.

**Tabe va export haye asli:**
Types `ChartDataset` ({id,label,data:number[]}), `ChartReadySeries` ({id,kind,labels,datasets}), `DashboardChartBundle` ({payroll,finance,tickets,operations} — hame nullable).
`getDashboardChartBundle(actor)` — success: bundle-e char-tayi; agar hich permission-i true nabashad, `emptyBundle()` (hame null) bedune hich query-e ezafi barmigardune (early-exit optimization).

**Kojaha estefade mishe va che asari dare:**
`overview.ts` hamishe (bedune gate-e ezafi) seda mizane — chon khod-e in file ACL-e mostaghel dare. Har chahar `Lazy*TrendChart` component in DTO-ha ro mostaghim consume mikonan. `page.tsx` faghat vaghti chart-e mortabet ro render mikone ke ham widget enabled bashad va ham `overview.charts.<domain> != null` — do-layer gate (ADR-026 rule 4). Query-haye 6-mahe-ye tiket/operations nesbatan sangin hastan chon dakhel loop-e months bar-ye har mah 2-3 ta query-e Prisma jodagane run mishavand — bishtar az 6 mah gerooun mishe.

**Vabastegi ha:**
`getHistoricalPayrollReport`, `getFinanceReports`, `hasFinanceReportsAccess`, `getOperationsReadScope`, `hasOperationsWidgetAccess`, `hasPayrollWidgetAccess`, `hasTicketWidgetAccess` az domain-haye digar; `computeTicketSlaBucket`, `ticketWhereForRole`; `listRecentPersianMonthKeys` az `./cache`; `getPersianMonthBounds` az utils.

**Noktee mohem:**
`buildFinanceTrend` az `hasFinanceReportsAccess` estefade mikone — na hamun `hasFinanceWidgetAccess`-i ke `widgets.ts` baraye khod-e widget "finance" estefade mikone (ADR-026 rule 4 sarih in ro mige: "Finance trends remain gated by finance report ACL"). Yani mumken ast counter-haye finance be actor neshan dade beshe vali chart-e trend-esh na (ya bar-aks) — in ye gate-e mostaghel-e amdi ast, na bug.
