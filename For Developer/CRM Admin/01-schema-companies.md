# CRM Admin — schema va companies (ghesmat 1)

In file model-haye Prisma-ye CRM Admin (`Company`, `Department`, `DepartmentOperator`, `Project`, `ProjectAssignment`) va service-haye `companies/*` ra poshesh midahad. Cross-link: `Department`/`DepartmentOperator` dar `02-departments-operators.md` amigh-tar tozih dade mishavand; `Project`/`ProjectAssignment` dar `03-projects-assignments.md`. Label-ha kamelan Finglish-an.

## `prisma/schema.prisma` — `Company`, `Department`, `DepartmentOperator`, `Project`, `ProjectAssignment`

**Kar chie:**
In panj model va enum `CompanyKind` sakhtar-e sazmani-e CRM Admin ra tarif mikonand. `Company` yek client-e biroon-e sazman ast (moshaver ya peymankar, az `CompanyKind` — `CONSULTANT` ya `CONTRACTOR`) ba `name`/`nameEn`/`sortOrder`/`isActive`, va relation be `tickets`, `transactions`, `fieldMissions`, `projects`. `Department` vahed-e dakheli-e sazman ast (masalan "general", "legal") ba `slug` yekta baraye routing, `managerId` (relation `DepartmentManager` be `User`), `lastAssignedUserId` (relation `DepartmentRoundRobin` baraye round-robin tikhsis tiket), va `defaultSlaHours` (ADR-044 — paye SLA khodkar baraye `dueAt`; null yani in dept SLA khodkar nadarad). `DepartmentOperator` join-table-e composite-key (`departmentId`+`userId`, `@@id`) ast ke moshakhas mikone che user-i ejaze-ye kar rooye tiket-haye an dept ra darad — hamzaman baraye round-robin va baraye chat room sync (Messenger) estefade mishavad. `Project` proje-ye kari ast, `companyId` optional (proje mitune bedune sherkat bashad), `code` yekta (nullable), `caseNumber`/`zone` free-text, relation be `assignments`, `siteVisits`, `transactions`. `ProjectAssignment` composite-key (`projectId`+`userId`) tikhsis-e karmand be proje ast — chon standalone id nadarad, layer-haye bala (`repository.ts`, action-ha) az `userId` be onvan "assignment id" estefade mikonand.

**Tabe va export haye asli:**
`CompanyKind` — enum `CONSULTANT` | `CONTRACTOR`; label Farsi-esh dar `lib/constants/organizations.ts` ast. Panj model bala hamashun ba `@id`/`@default(cuid())` ya composite `@@id` hastand; hich-kodum soft-delete nadarand — ghair-fa'al-sazi faghat `isActive: false` ast, radif hargez pak nemishavad.

**Kojaha estefade mishe va che asari dare:**
Tamam-e file-haye `lib/services/crm-admin/**` mostaghim ya ghair-mostaghim in model-ha ra mikhonand/minevisand. Tickets module az `Department`/`DepartmentOperator` baraye masiryabi (`ticketWhereForRole`, round-robin) estefade mikone. Payroll/Recruitment az `Department` (`employeeProfiles`) estefade mikonand. Operations az `Project` (`siteVisits`) va `Company` (`fieldMissions`) estefade mikone. Finance az `Company`/`Project` baraye `transactions` estefade mikone. Agar `slug` ya `code` unique constraint bardashte beshe, service-haye bala P2002 catch-e ghalat mikonan va payam-e ghalat be user midahand. Agar `defaultSlaHours` taghir kone, mahasebe khodkar-e SLA-ye tiket-haye jadid-e an dept avaz mishavad (ADR-044).

**Vabastegi ha:**
Hich model-e digar-i mostaghiman dar in file taghir nemikone, vali relation-ha be `User`, `Ticket`, `Transaction`, `FieldMission`, `SiteVisit`, `EmployeeProfile` migozarand — pas migration-e in bakhsh bayad additive-only bemoonad ta module-haye digar ke be in model-ha vasl-and nashkanand.

**Noktee mohem:**
`DepartmentOperator` va `ProjectAssignment` hardo composite-key (na standalone `id`) darand — in tasmim-e ghasdi baraye jelogiri az duplicate assignment ast, vali be in ma'ni ast ke API/UI bayad be jaye "assignment id" az `userId` (dar context-e yek department/project khas) estefade konand; in dar layer-haye bala (repository, action, component) tekrar mishavad va agar faramoosh beshe, bug-e "remove wrong row" ehtemal darad.

---

## `lib/services/crm-admin/companies/create.ts`

**Kar chie:**
In file tabe `createCompany(actor, raw)` ra export mikone ke yek `Company` jadid misaze. Aval `assertCrmAdminAccess(actor)` seda mishavad — agar actor ejaze nadashte bashad, exception `FORBIDDEN` throw mishavad ghabl az hich DB call. Ba'd input ba `companyCreateSchema` (Zod, az `lib/validations/organizations.ts`) safeParse mishavad; agar invalid, `CrmAdminServiceError("Invalid input", "VALIDATION")`. Dar soorat-e movafaghiyat, dakhel-e yek `prisma.$transaction` do kar anjam mishavad: (1) `tx.company.create` ba `isActive: true` sabet (hamishe fa'al sakhte mishavad) va `sortOrder` default 0 agar nayamade, (2) `appendGapAuditEvent` baraye sabt-e ravedad audit (`COMPANY_CREATED`) ba metadata `{ kind, name }`. Transaction ta'min mikone create + audit atomic bashand — agar audit fail konad, company ham create nemishavad.

**Tabe va export haye asli:**
`createCompany(actor: Actor, raw: unknown)` — success → radif-e company ba `companyDetailSelect` (shamel-e `projects` list); fail-e business → throw `CrmAdminServiceError` ba code moshakhas (`FORBIDDEN`/`VALIDATION`); fail-e system → throw khali (Prisma error).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/organizations.ts` (`createCompanyAction`) in ra seda mizanad va bad az movafaghiyat redirect be safhe-ye jozeiat mikone. `app/api/admin/organizations/companies/route.ts` (`POST`) ham mostaghim seda mizane baraye API client-ha. Agar `assertCrmAdminAccess` hazf beshe, har user-e login-karde mitune sherkat besazad — security hole. Agar audit event hazf beshe, tarikhche-ye taghirat CRM baraye compliance/troubleshooting az beyn mire.

**Vabastegi ha:**
`companyCreateSchema` baraye validation-e shape. `assertCrmAdminAccess` az `../permissions` baraye RBAC gate. `appendGapAuditEvent` az audit module baraye log. `companyDetailSelect` az `./repository` baraye shekl-e khoroji-ye yeksan dar hameh services.

**Noktee mohem:**
`isActive` hamishe `true` set mishavad — hich rah-i baraye "create as inactive" nist; agar niaz beshe, bayad ye deactivate-e jodagane bad az create seda zade beshe. Validation ghabl az permission check nist — tartib ax ast (`assertCrmAdminAccess` aval), yani user-e bedune dastresi hatta payam-e validation ham nemibinad, faghat FORBIDDEN.

---

## `lib/services/crm-admin/companies/update.ts`

**Kar chie:**
`updateCompany(actor, id, raw)` yek company-e mojood ra partial-update mikone. Tartib: (1) `assertCrmAdminAccess`, (2) parse ba `companyUpdateSchema` (hame field-ha optional), (3) `findCompanyById` — agar `null`, `NOT_FOUND`, (4) check ke agar hich field-i dar `data` nabashad (`name`/`nameEn`/`kind`/`sortOrder` hame `undefined`), `CrmAdminServiceError("No fields to update", "VALIDATION")` throw mishavad ta call-haye bihoode-ye "PATCH khali" ra rad kone. Dar `$transaction`, `update` faghat field-haye tarif-shode ra spread mikone (pattern-e `...(data.x !== undefined ? {x: data.x} : {})`) ta field-haye nayamade dast-nakhorde bemanand — in ba `PUT` (jaygozini kamel) fargh dare. Ba'd audit event `COMPANY_UPDATED` ba `metadata: { fields: Object.keys(data) }` sabt mishavad (faghat name-e field-ha, na value-ha — baraye jelogiri az leak-e ehtemali).

**Tabe va export haye asli:**
`updateCompany(actor, id, raw)` — success → company-e be-ruz-shode ba `companyDetailSelect`; `NOT_FOUND` agar id nabashad; `VALIDATION` agar input ghalat ya khali bashad.

**Kojaha estefade mishe va che asari dare:**
`updateCompanyAction` dar `lib/actions/organizations.ts` va `PATCH` dar `app/api/admin/organizations/companies/[id]/route.ts`. `components/organizations/company-form.tsx` (mode="edit") in action ra seda mizane. Agar check "no fields" hazf beshe, PATCH-e khali (bedune taghir) ye audit event-e biman'a misaze — noise dar tarikhche.

**Vabastegi ha:**
`companyUpdateSchema`, `assertCrmAdminAccess`, `appendGapAuditEvent`, `findCompanyById`+`companyDetailSelect` az `./repository`.

**Noktee mohem:**
`kind` (`CONSULTANT`/`CONTRACTOR`) dar hamin tabe partial-update mishavad — hich validation-e "aya kind avaz shodan mojaz ast agar proje vasl bashe" vojood nadarad; taghir-e kind-e shrekat-i ke proje-haye active dare bedune ekhtar anjam mishavad.

---

## `lib/services/crm-admin/companies/deactivate.ts`

**Kar chie:**
`deactivateCompany(actor, id)` shrekat ra soft-ghair-fa'al mikone. Ghabl az DB write, se check anjam mishavad: (1) `assertCrmAdminAccess`, (2) `findCompanyById` — `NOT_FOUND` agar nabashad, (3) `existing.isActive` bayad `true` bashad, vagarna `CONFLICT` ("already inactive") — in idempotency ra jelogiri mikone (dobare deactivate kardan error mide, na no-op-e khamoosh). Mohem-tarin ghayd-e business: `countActiveProjectsForCompany` bayad `0` bashad — agar shrekat proje-ye active dashte bashad, `CONFLICT` ("Cannot deactivate company with active projects") throw mishavad. In yani UI/user bayad avval proje-ha ra deactivate/move kone. Dar soorat-e obur az hame check-ha, `$transaction` update + audit (`COMPANY_DEACTIVATED`) anjam mishavad.

**Tabe va export haye asli:**
`deactivateCompany(actor, id)` — success → company ba `isActive: false`; `NOT_FOUND`/`CONFLICT` (do no'ash: already-inactive, ya active-projects) mitavanand throw shavand.

**Kojaha estefade mishe va che asari dare:**
`deactivateCompanyAction` va `POST /api/admin/organizations/companies/[id]/deactivate`. `components/organizations/company-header.tsx` in action ra az dokme-ye "غیرفعال‌سازی شرکت" seda mizane, ba `window.confirm` ghabl. Agar `countActiveProjectsForCompany` hazf beshe, shrekat-haye active-e mortabet ba proje-haye jari mitavanand bi-hoshdar ghat' shavand — proje-haye an ham ghatan az list-e "shrekat-haye fa'al" nemioftand chon `companyId` hanooz vasl ast, vali filter-haye UI ke `isActive: true` mizanan digar an ra neshan nemidahand.

**Vabastegi ha:**
`assertCrmAdminAccess`, `findCompanyById`, `countActiveProjectsForCompany` az `./repository`, `appendGapAuditEvent`.

**Noktee mohem:**
Deactivate hardo `Company` va `Project` (dar file-haye digar) hamin pattern-e "check dependent active count" ra darand — in ye alghoo-ye tekrari dar CRM Admin ast: hich chiz-i ke vabastegi-ye active dare pak/deactivate nemishavad ta vabastegi-ha khodeshan aval jam' shavand.

---

## `lib/services/crm-admin/companies/reactivate.ts`

**Kar chie:**
`reactivateCompany(actor, id)` aks-e deactivate ast — shrekat-e ghair-fa'al ra dobare fa'al mikone. Check-ha: `assertCrmAdminAccess`, `findCompanyById` (`NOT_FOUND`), va `existing.isActive` bayad `false` bashad vagarna `CONFLICT` ("already active"). Bar khalaf-e deactivate, hich check-e dependency-i nadarad — chon reactivate hich chiz-i ra "gher-mojaz" nemikone, faghat entity ra dobare dar dastres migzarad. `$transaction` update + audit (`COMPANY_REACTIVATED`).

**Tabe va export haye asli:**
`reactivateCompany(actor, id)` — success → company ba `isActive: true`; `NOT_FOUND`/`CONFLICT` ("already active").

**Kojaha estefade mishe va che asari dare:**
`reactivateCompanyAction` va dokme-ye "فعال‌سازی مجدد شرکت" dar `company-header.tsx`. Hich API route-e mostaghim baraye reactivate dar in codebase nist barkhalaf-e `deactivate` (chek `03` — API routes doc) — faghat az tarigh-e Server Action reactivate mishavad, na REST endpoint.

**Vabastegi ha:**
`assertCrmAdminAccess`, `findCompanyById`, `appendGapAuditEvent`.

**Noktee mohem:**
Reactivate proje-haye an shrekat ra taghir nemidahad — agar proje-i dar zaman-e deactivate-e shrekat digar-jaee move shode bashad, reactivate anha ra bar nemigardune; faghat khod-e Company flag avaz mishavad.

---

## `lib/services/crm-admin/companies/queries.ts`

**Kar chie:**
Do tabe-ye khandani ra export mikone. `listCompanies(actor, raw)` ba'd az `assertCrmAdminAccess`, query-ha ra ba `companyListQuerySchema` parse mikone (`page`, `pageSize`, `q`, `kind`, `isActive`) — hame optional ba default (`page=1`, `pageSize=20`). Where-clause dynamic sakhte mishavad: `kind` exact match, `isActive` faghat agar literally `"true"`/`"false"` string bashad (na boolean) chon az query-string miad, va `q` yek `OR` rooye `name`/`nameEn` ba `contains`+`insensitive`. Do query dar yek `prisma.$transaction` (array form, na callback) — `findMany` va `count` — hamzaman ejra mishavand ta consistency-e total/list dar mojaves-e race-e bein-e do query ham hefz beshe. `getCompany(actor, id)` sade-tar ast: `assertCrmAdminAccess` + `findCompanyById`, agar `null` → `NOT_FOUND`.

**Tabe va export haye asli:**
`listCompanies(actor, raw)` → `{ items, total, page, pageSize }`. `getCompany(actor, id)` → company ba detail select ya throw `NOT_FOUND`. Hamchenin `companyDetailSelect` ra re-export mikone (`export { companyDetailSelect }`) baraye rahati-e import dar ja-haye digar.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/organizations/companies/page.tsx` (list+filter+pagination), `companies/[id]/page.tsx` (detail), `app/api/admin/organizations/companies/route.ts` (`GET`), `.../[id]/route.ts` (`GET`), va safhat-e digar (masalan `projects/page.tsx`) `listCompanies` ra baraye dropdown-e "select company" ba `pageSize: 100` seda mizanand. Agar `isActive` filter-e string-e "true"/"false" ra ghalat handle kone, list-e shrekat-ha ghalat filter mishe — masalan agar boolean vaghei ferestade beshe be jaye string, filter be soorat-e khamoosh nadide gerefte mishe.

**Vabastegi ha:**
`companyListQuerySchema` az validations, `assertCrmAdminAccess`, `companyListSelect`/`companyDetailSelect`/`findCompanyById` az `./repository`, `Prisma.CompanyWhereInput` type.

**Noktee mohem:**
`pageSize` max 100 ast (Zod `.max(100)`) — safhat-e digar ke "hame-ye shrekat-ha" mikhahand (masalan dropdown) az `pageSize: 100` estefade mikonand va farz mikonand hamishe kamtar az 100 shrekat vojood dare; agar bishtar beshavad, dropdown-ha sakit truncate mishavand bedune hoshdar.

---

## `lib/services/crm-admin/companies/repository.ts`

**Kar chie:**
In file "data access layer"-e khales-e Company ast — hich business logic, hich permission check nadarad, faghat Prisma select shape-ha va query-haye khandani-e sade. `companyListSelect` field-haye asasi + `_count` (`projects`, `tickets`, `transactions`, `fieldMissions`) ra migirad — in count-ha baraye namayesh-e "N proje" dar table bedune N+1 query hastand. `companyDetailSelect` = `companyListSelect` + `projects` (list-e mokhtasar, sorted by name) baraye safhe-ye jozeiat. `findCompanyById(db, id)` va `countActiveProjectsForCompany(db, companyId)` do helper-e sade hastand ke `db: DbClient` migirand (na `prisma` mostaghim) — in yani mitavanand ham ba `prisma` mamoli va ham dakhel-e `tx` (transaction client) seda zade shavand, chon type-e mostarak `DbClient` az `lib/services/recruitment/repository` import shode (module-e digar, baraye reuse-e type).

**Tabe va export haye asli:**
`companyListSelect`, `companyDetailSelect` — Prisma `Select` object-ha, `satisfies Prisma.CompanySelect` baraye type-safety bedune widening. `findCompanyById(db, id)` → company ya `null`. `countActiveProjectsForCompany(db, companyId)` → adad.

**Kojaha estefade mishe va che asari dare:**
Tamam-e panj file-e digar dar `companies/*` (create/update/deactivate/reactivate/queries) in select-ha ra import mikonand ta shekal-e khoroji-e API/UI hamishe yeksan bashad — agar field-i be `companyListSelect` ezafe/kam beshe, hame-ye endpoint-ha ham-zaman taghir mikonand. `deactivate.ts` az `countActiveProjectsForCompany` baraye ghayd-e business estefade mikone.

**Vabastegi ha:**
`type DbClient` az `@/lib/services/recruitment/repository` — ye cross-module import-e amdi baraye reuse-e "Prisma client ya transaction client" type, na vabastegi-ye vaghei be recruitment logic.

**Noktee mohem:**
In file hich `assertCrmAdminAccess` seda nemizane — masuliyat-e permission check hamishe ba caller (create/update/queries/...) ast, na ba repository. Agar kasi mostaghim az in repository dar jaee jadid estefade kone bedune seda zadan-e `assertCrmAdminAccess` dar caller-e khodesh, RBAC dor zade mishavad.
