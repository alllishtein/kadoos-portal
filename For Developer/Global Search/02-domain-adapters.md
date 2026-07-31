# Global Search — domain adapters (ghesmat 2)

Har adapter yek domain ro be Global Search vasl mikone, ba reuse-e ACL-e hamun domain — na yek permission matrix-e jadid. Hameshun az yek pattern peyravi mikonan: check-e `canSearch*`, Prisma `findMany` ba `OR contains`, `take: SEARCH_PER_DOMAIN_CAP`, `orderBy updatedAt desc`, va map be `SearchHit` ba `scoreHit`. Label-ha kamelan Finglish-an.

## `lib/services/search/adapters/tickets.ts`

**Kar chie:**
In adapter tiket-haro baraye Global Search jost-o-ju mikone. Aval `canSearchTickets(actor.role)` check mishe — agar false, array-e khali fori barmigarde bedune Prisma call. Ba'd `ticketWhereForRole(actor)` seda zade mishe ta hamun visibility-e domain-e tiket (masalan mahdodiat-e department-e agent, ya faghat tiket-haye khod-e external user) reuse beshe — in adapter hich query-ye jadid-e visibility ekhtera nemikone. Query-ye nahayi `AND` beyne in visibility va yek `OR` (subject contains, id contains, createdBy.name contains) ast, ba `take: SEARCH_PER_DOMAIN_CAP` (5) va sort bar asas `updatedAt desc`. Har row be `SearchHit` map mishe: title=subject, subtitle=status-e Farsi + department, description=snippet(createdBy.name + short id), href=`/tickets/{id}`, score az `scoreHit("TICKET", q, subject, [id, createdByName])`.

**Tabe va export haye asli:**
`searchTickets(actor, q)` — tanha export, async, khorooji `Promise<SearchHit[]>`.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` in ro dar `SEARCH_ADAPTERS` ba id `"tickets"` va type `TICKET` wire mikone. Agar `ticketWhereForRole` taghir kone (masalan qavanin-e visibility-e tiket sakht-tar beshe), in adapter khodkar hamun taghir ro migire — hamin ham khoobi ham risk hast: agar `ticketWhereForRole` bug dashte bashe, search ham hamun bug ro tekrar mikone.

**Vabastegi ha:**
`ticketWhereForRole`, `Actor` az `lib/services/crm/visibility`. `TICKET_STATUS_LABELS_FA` az `lib/constants/tickets`. `SEARCH_PER_DOMAIN_CAP`, `scoreHit`, `snippet` az `../dto`. `canSearchTickets` az `../permissions`.

**Noktee mohem:**
`id: { contains: q, mode: insensitive }` dar OR yani hatta CUID-haye partial ham match mishavand — in baraye jost-o-ju-ye "چند حرف از شناسه" mofid ast, ama chon `SEARCH_PER_DOMAIN_CAP=5`, agar chand tiket id-e mosharek dashte bashand faghat 5 ta-ye avval (bar asas updatedAt) barmigardand.

---

## `lib/services/search/adapters/finance.ts`

**Kar chie:**
In adapter tarakonesh-haye mali (`Transaction`) ro jost-o-ju mikone. `canSearchFinance` check mishe, ba'd query rooye tarakonesh-haye ghair-void (`voidedAt: null`) ba OR rooye id, description, companyLabel, transactionNumber (hame insensitive contains) anjam mishe. `select` shamel `company.name` ham hast ta agar description khali bashe, name-e sherkat be onvan-e fallback dar description neshan dade beshe. Natije bar asas `updatedAt desc` sort mishe va be `SEARCH_PER_DOMAIN_CAP` (5) mahdood mishe. har row be SearchHit map mishe: title=transactionNumber, subtitle=type + amount, href=`/admin/financial/{id}`.

**Tabe va export haye asli:**
`searchFinance(actor, q)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` ba id `"finance"`, type `TRANSACTION`. `exact-resolvers.ts` ham mostaghelan yek `resolveExactTransaction` dare ke fields-e mosaba (transactionNumber, id) ro dobare query mikone — in do query mostaghel az ham hastan (yeki federated ba `contains`, yeki exact ba `equals`).

**Vabastegi ha:**
`prisma`, `Actor`, `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet` az `../dto`, `canSearchFinance` az `../permissions`.

**Noktee mohem:**
`voidedAt: null` filter yani tarakonesh-haye void-shode hargez dar Global Search zaher nemishavand, hata age match-e daghigh bashand — in ba safheye Finance mostaghim hamsu ast ke void-ha ro az list-e asli hazf mikonad.

---

## `lib/services/search/adapters/payroll.ts`

**Kar chie:**
In adapter tanha adapter-i ast ke do type-e mokhtalef ro hamzaman barmigardune: `EMPLOYEE` (EmployeeProfile) va `PAYROLL_RUN` (PayrollRun). Aval `canSearchPayroll` check mishe. Ba'd bar asas parametr-e `types`-e voroodi, `wantEmployees`/`wantRuns` tasmim migirand kodoom query-ha vaghean ejra beshan (agar caller faghat `PAYROLL_RUN` khaste, query-ye employee-haa `Promise.resolve([])` mishe — bedune hit zadan be DB). Har do query hamzaman (`Promise.all`) run mishan. Employee query rooye id, employeeNumber, user.name, user.mobile OR mizane; run query rooye id, runNumber, notes, period.label. Natije-ha dar yek array-e vahed `hits` jam mishan va joda joda map mishan (title-e employee=user.name ya employeeNumber, title-e run=runNumber).

**Tabe va export haye asli:**
`searchPayroll(actor, q, types?)` — tanha export, seyomin parametr-e ekhtiyari-ye `types` ro migire ta bedune niaz be filter-e biroon, khodesh tasmim begire che query-i lazem ast.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` in adapter ro ba `types: ["EMPLOYEE", "PAYROLL_RUN"]` sabt mikone va `search: (actor, q, types) => searchPayroll(actor, q, types)` — in tanha adapter-i ast ke parametr-e sevom-e `types` ro vaghean estefade mikone (baghiye adapter-ha faghat yek type daran, niazi be filter-e dakheli nadaran). `service.ts` dobare filter-e nahayi rooye `hit.type` ham anjam midahad — pas hatta agar in adapter ghalat filter kone, laye-ye service dobare pak mikone.

**Vabastegi ha:**
`prisma`, `Actor`, `PAYROLL_RUN_STATUS_LABELS_FA` az `lib/constants/payroll`, `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet`, `canSearchPayroll`.

**Noktee mohem:**
Agar `types` undefined bashe (caller hich filter nakhaste), har do query hamishe ejra mishavand — in ba tahajom-e per-domain-cap=5 baraye har type (na majmoo) hamkhani darad, yani natije-ye nahayi tا 10 hit (5 employee + 5 run) mitune bede, na 5.

---

## `lib/services/search/adapters/missions.ts`

**Kar chie:**
In adapter ma'muriat-haye maidani (`FieldMission`) ro jost-o-ju mikone. `canSearchMissions` check mishe. Query OR rooye id, notes, companyLabel, va `company.name` (relation) anjam mishe. Chon `notes` field-e azad va zaif ast (ADR-029 in domain-ro "weak text" mishomarad), title bar asas fallback chain sakhte mishe: aval `snippet(notes, 80)`, agar khali bashe `companyName` (az relation ya label), agar an ham khali bashe rooshan-e generic `"مأموریت {agency-e Farsi}"`. In fallback chain baes mishe hich mission bedune title-e ghabel-fahm namimune.

**Tabe va export haye asli:**
`searchMissions(actor, q)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` ba id `"missions"`, type `MISSION`. `exact-resolvers.ts` `resolveExactMission` hamun fallback title logic ro (copy-paste-e mostaghim) baraye halat-e exact-CUID takrar mikone — do file in logic ro joda joda daran, na shared helper.

**Vabastegi ha:**
`prisma`, `Actor`, `FIELD_MISSION_STATUS_LABELS_FA`/`MISSION_AGENCY_LABELS_FA` az `lib/constants/operations`, `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet`, `canSearchMissions`.

**Noktee mohem:**
ADR-029 sarih mige Mission hich "business number" (mesle MIS-xxx) nadare — pas dar in adapter ham hich normalize-e code-e khas nist, faghat text-e azad va CUID. Vazn-e domain-e MISSION dar `DOMAIN_WEIGHTS` (50) az domain-haye "strong key" (masalan TICKET=100) amdan payin-tar ast.

---

## `lib/services/search/adapters/site-visits.ts`

**Kar chie:**
In adapter bazdid-haye maidani (`SiteVisit`) ro jost-o-ju mikone va tanha adapter-i ast (be jaz exact-resolver-e mosabesh) ke project-scoping-e sath-e row anjam midahad. `canSearchSiteVisits` check mishe. Ba'd agar actor `canBypassProjectAssignment` nadashte bashad (masalan FIELD_INSPECTOR), `listAssignedProjectIds` seda zade mishe ta list-e project-haye assign-shode be actor gerefte beshe; agar khali bashe, fori array-e khali barmigarde (hich query-ye digar anjam nemishavad). Age scope mojood bashe, `where.projectId: { in: scopeProjectIds }` be OR-e text-e mo'mooli (id, summary, project.name, project.code) ezafe mishe. Title bar asas `snippet(summary, 80)` ya fallback `"{project.name} · {discipline Farsi}"` sakhte mishe.

**Tabe va export haye asli:**
`searchSiteVisits(actor, q)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` ba id `"site-visits"`, type `SITE_VISIT`. `exact-resolvers.ts` `resolveExactSiteVisit` hamun project-scoping logic-ro joda-gane baraye halat-e exact-CUID tekrar mikone.

**Vabastegi ha:**
`prisma`, `Actor`, `SITE_VISIT_STATUS_LABELS_FA`/`VISIT_DISCIPLINE_LABELS_FA` az `lib/constants/operations`, `canBypassProjectAssignment`/`listAssignedProjectIds` az `lib/services/operations/permissions` (reuse-e ACL-e Operations, na duplicate), `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet`, `canSearchSiteVisits`.

**Noktee mohem:**
Agar `listAssignedProjectIds` ghalat bashe ya query-ye sangin bezane, in adapter dar HAR request-e search (hata age query-ye search hich robti be site-visit nadashte bashe, chon caller mitune types filter nakone) in call ro ejra mikone — performance-e in adapter mostaghim vabaste be performance-e Operations assignment lookup ast.

---

## `lib/services/search/adapters/recruitment.ts`

**Kar chie:**
In adapter darkhast-haye hamkari (`CooperationSubmission`) ro jost-o-ju mikone. `canSearchRecruitment` check mishe. Query hamishe `status: { not: "DRAFT" }` dare — yani submission-haye hanooz-e draft (ke user tekmil nakarde) hargez dar Global Search zaher nemishavand, chon anha "vojood-e rasmi" nadaran ta review shavand. OR rooye id, fullName, mobile, email anjam mishe. Title=fullName, subtitle=discipline + status, description=snippet(email ya mobile), href=`/admin/recruitment/{id}`.

**Tabe va export haye asli:**
`searchRecruitment(actor, q)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` ba id `"recruitment"`, type `RECRUITMENT`. `exact-resolvers.ts` `resolveExactRecruitment` hamun `status: { not: "DRAFT" }` filter-ro baraye halat-e exact-CUID takrar mikone — pas hatta agar kasi CUID-e daghigh-e ye submission-e DRAFT ro bezane, exact resolver ham chizi barnemigardune.

**Vabastegi ha:**
`prisma`, `Actor`, `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet`, `canSearchRecruitment`.

**Noktee mohem:**
`canSearchRecruitment` (dar `permissions.ts`) faghat `SUPER_ADMIN` va `CRM_SUPPORT_AGENT` ro majaz midune — sakht-tar az baghiye adapters ke az tabe-haye ACL-e domain-e digar delegate mikonan; in check mostaghim dar khod-e `search/permissions.ts` neveshte shode, na az yek `canAccessRecruitment` biroon import shode.

---

## `lib/services/search/adapters/companies.ts`

**Kar chie:**
In adapter sherkat-ha (`Company`) ro jost-o-ju mikone. `canSearchCompanies` (delegate be `canAccessCrmAdmin`) check mishe. Query OR rooye id, name, nameEn anjam mishe, sort bar asas `[updatedAt desc, name asc]` (tie-break-e alphabetic vaghti updatedAt yeksan bashe). Title=name, subtitle=kind + (agar inactive) "· غیرفعال", description=snippet(nameEn), href=`/admin/organizations/companies/{id}`. `take: SEARCH_PER_DOMAIN_CAP` hamanand baghiye adapter-ha natije-ra mahdood mikone, pas in file directory-e kamel-e CRM nist; faghat chand match-e jadidtar ra be federation midahad ta service betavanad anha ra ba domain-haye digar rank kone.

**Tabe va export haye asli:**
`searchCompanies(actor, q)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` ba id `"companies"`, type `COMPANY`. `exact-resolvers.ts` `resolveExactCompany` faghat CUID-ro handle mikone (hich business-code-e digar baraye Company nist), pas in federated adapter tanha rah-e "text search"-e vaghei rooye sherkat-ha ast.

**Vabastegi ha:**
`prisma`, `Actor`, `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet`, `canSearchCompanies` (→ `canAccessCrmAdmin`).

**Noktee mohem:**
Bar-khalaf-e baghiye adapters, in adapter hich `voidedAt`/`status: not DRAFT`-e mosabesh nadare — sherkat-haye inactive ham (ba tag-e "غیرفعال") dar natije zaher mishavand, na hazf. In entekhab-e amdi ast chon Company (bar-khalaf Transaction/Recruitment) yek entity-e "reference"-e comparatively durable ast.

---

## `lib/services/search/adapters/projects.ts`

**Kar chie:**
In adapter proje-ha (`Project`) ro jost-o-ju mikone. `canSearchProjects` (delegate be `canAccessCrmAdmin`) check mishe. Query OR rooye id, name, code, caseNumber, zone (hame text-e ghavi-tar nesbat be domain-haye digar) anjam mishe, `select` shamel `company.name`. Title=name, subtitle=[code, company.name, "غیرفعال"?].filter(Boolean).join(" · "), description=snippet(caseNumber + zone). Query ba cap-e moshtarak-e domain ejra mishavad va row-ha pish az ranking-e kol-e federation be `SearchHit` normalize mishavand; pas `updatedAt` va score-e lexical faghat candidate-ha ra ta service-e markazi miresanan, na inke in adapter guarantee-e pagination-e kamel-e Project bede.

**Tabe va export haye asli:**
`searchProjects(actor, q)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` ba id `"projects"`, type `PROJECT`. `exact-resolvers.ts` `resolveExactProject` bar-khalaf-e baghiye exact resolvers, `findMany` (na `findFirst`/`findUnique`) ba `take: 5` ejra mikone chon `code` mitune unique nabashe dar hameye halat-ha — pas "exact" inja mitune chand natije bede.

**Vabastegi ha:**
`prisma`, `Actor`, `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet`, `canSearchProjects` (→ `canAccessCrmAdmin`).

**Noktee mohem:**
ADR-029 `Project.code`/`caseNumber`/`zone` ro "strong keys" mishomarad — hamin baes shode `DOMAIN_WEIGHTS.PROJECT=90` (dovomin bala-tarin ba'd az TICKET=100) bashad, chon lexical match rooye in field-ha ehtemalan daghigh-tar az domain-haye "weak text" (Mission/SiteVisit) ast.

---

## `lib/services/search/adapters/users.ts`

**Kar chie:**
In adapter karbaran (`User`) ro jost-o-ju mikone. `canSearchUsers` (delegate be `canAccessUserAdmin`) check mishe — yani faghat kasani ke dastresi be User Admin daran mitunan az tarigh-e search karbar peida konan. Query OR rooye id, name, mobile, email anjam mishe. Title fallback chain: `name?.trim() || mobile || id`. Subtitle=role + (agar inactive) "· غیرفعال". href=`/admin/users/{id}`. Natije-ha ba `SEARCH_PER_DOMAIN_CAP` mahdood va ba `scoreHit` rank-e ibtedai migirand, pas mobile ya email faghat kalid-e search ast va lazeman dar description render nemishavad; UI ham identity-e kamtar va route-e admin-e marboot ra neshan midahad.

**Tabe va export haye asli:**
`searchUsers(actor, q)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` ba id `"users"`, type `USER`. ADR-029 in domain-ro "SUPER_ADMIN directory" mishomarad va sarih mige "mask PII for any wider exposure" — dar amal in adapter felan mobile/email-ro dar description khali nemikone, chon dastresi-esh az avval mahdood be User Admin ACL ast (na hameye karbaran).

**Vabastegi ha:**
`prisma`, `Actor`, `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet`, `canSearchUsers` (→ `canAccessUserAdmin`).

**Noktee mohem:**
Agar rooz-i `canAccessUserAdmin` gostaresh peida kone (masalan be role-haye bishtar bede), in adapter khodkar dastresi-ye search-e karbaran-ro ham gostaresh mide — chon hich extra ACL-e "search-specific" barash tarif nashode, faghat delegate-e mostaghim.

---

## `lib/services/search/adapters/audit.ts`

**Kar chie:**
In adapter roydad-haye audit ledger (`AuditEvent`) ro jost-o-ju mikone — ADR-029 in-ro "activity group", SUPER_ADMIN-only, va sarih mige "does not grant entity access" mishomarad. `canSearchAudit` (delegate be `canAccessAuditAdmin`) check mishe. Query OR rooye id, summary, searchText, entityId, actorName anjam mishe (`searchText` mostaghim baraye hamin manzoor dar AuditEvent zakhire shode). Title=summary, subtitle=module-e Farsi + entityType. Description ba yek gate-e ekhtesasi sakhte mishe: agar `sensitivity === "SENSITIVE"`, faghat `actorName` neshan dade mishe (na `searchText` ke momkene detail-e hasas dashte bashe); dar gheyr in soorat `searchText` ya fallback `actorName`. href az `buildAuditHref(entityType, entityId, metadata)` — link be safheye khod-e entity, na be safheye audit.

**Tabe va export haye asli:**
`searchAudit(actor, q)` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` ba id `"audit"`, type `AUDIT_EVENT`. `search-group.tsx` in type-ro dar group-e mostaghel "حسابرسی" neshan mide.

**Vabastegi ha:**
`prisma`, `Actor`, `AUDIT_MODULE_LABELS_FA`/`buildAuditHref` az `lib/services/audit/dto` (reuse-e kamel-e audit domain, hich duplicate logic), `SEARCH_PER_DOMAIN_CAP`/`scoreHit`/`snippet`, `canSearchAudit`.

**Noktee mohem:**
In tanha adapter-i ast ke ye masking-e sath-e field bar asas sensitivity dare (baghiye adapter-ha in-tori masking nadaran) — chon audit ledger tavassot-e tarahi mitune summary/searchText-e hasas dashte bashe (masalan taghirat-e password ya PII), dar halike title (summary) hanooz kamel neshan dade mishavad. In yani title-e audit hit-ha momkene hanooz sensitive bashe — masking faghat rooye description ast, na title.
