# CRM Admin — projects va assignments (ghesmat 3)

In file-ha `Project` (proje-ye kari, mortabet ba `Company`) va `ProjectAssignment` (tikhsis-e karmand be proje) ra modiriyat mikonand. Cross-link: Operations module (site visits) az `Project`/`ProjectAssignment` baraye scoping estefade mikone; check-haye "active site visit" dar `deactivate.ts` va `assign.ts`/`unassign.ts` mostaghiman be `SiteVisit` vasl hastand. Model-ha dar `01-schema-companies.md`. Label-ha kamelan Finglish-an.

## `lib/services/crm-admin/projects/create.ts`

**Kar chie:**
`createProject(actor, raw)` yek proje-ye jadid misaze. Ba'd az `assertCrmAdminAccess` va parse (`projectCreateSchema`), agar `companyId` amade bashad, check mishavad an sherkat vojood dashte bashad (`NOT_FOUND`) va active bashad (`CONFLICT` — "Cannot link project to inactive company") — bar khalaf-e Company ke `kind` ra bedune check-e state avaz mikone, inja rabete-ye Project→Company be soorat-e sakht-gir kontrol mishavad. Dar `try/catch` dor-e `$transaction`, `project.create` ba `isActive: true` sabet va `code`/`caseNumber`/`zone`/`companyId` optional (null agar nayamade). Agar `code` tekrari bashe (unique constraint dar schema), P2002 catch mishavad va be `CrmAdminServiceError("Project code already exists", "CONFLICT")` tabdil mishavad be jaye 500-e khaam. Audit `PROJECT_CREATED` ba `metadata: { companyId, code }`.

**Tabe va export haye asli:**
`createProject(actor, raw)` — success → proje ba `projectDetailSelect`; `NOT_FOUND`/`CONFLICT` (inactive company, duplicate code), `VALIDATION`.

**Kojaha estefade mishe va che asari dare:**
`createProjectAction` va `ProjectForm` (mode="create") dar `projects/page.tsx`. `POST /api/admin/organizations/projects` ham mostaghim seda mizane. Agar check-e "company must be active" hazf beshe, proje-haye jadid be sherkat-haye archived vasl mishavand — dar `company-header.tsx` in sherkat-haye deactivate-shode digar dar dropdown-e "select company" (list-e active) zaher nemishavand, pas in inconsistency faghat az DB direct query dide mishavad.

**Vabastegi ha:**
`projectCreateSchema`, `assertCrmAdminAccess`, `appendGapAuditEvent`, `projectDetailSelect` az `./repository`, `prisma.company.findUnique` mostaghim (na az `companies/repository.ts` — cross-check-e kootah-e local).

**Noktee mohem:**
Check-e company-active dar `create.ts` mostaghim `prisma.company.findUnique` ra seda mizane, na `findCompanyById` az `companies/repository.ts` — do path-e mokhtalef baraye khandan-e hamun radif; agar select-e Company dar ja-i taghir kone, in select-e local-e mahdud (`{ id, isActive }`) hich vaght sync nemishavad chon jodagane tarif shode.

---

## `lib/services/crm-admin/projects/update.ts`

**Kar chie:**
`updateProject(actor, id, raw)` mosahabe-ye create baraye edit ast. Check-e "hich field-i nist" (`name`/`code`/`caseNumber`/`zone`/`companyId` hame `undefined`) → `VALIDATION` ("No fields to update") — hamun pattern-e `companies/update.ts`. Agar `companyId` jadid amade bashad, hamun check-e "vojood + active" tekrar mishavad. Partial update dar `$transaction` ba hamun P2002-catch baraye `code`-e tekrari. Audit `PROJECT_UPDATED` ba `metadata.fields`.

**Tabe va export haye asli:**
`updateProject(actor, id, raw)` — success → proje-e be-ruz-shode; `NOT_FOUND`, `VALIDATION`, `CONFLICT` (inactive company, duplicate code).

**Kojaha estefade mishe va che asari dare:**
`updateProjectAction` va `ProjectForm` (mode="edit") dar `projects/[id]/page.tsx`. Agar `companyId` be `null` taghir kone (jodakardan-e proje az sherkat), hich ghaydi vojood nadarad — proje mitune hamishe "orphan" (bedune sherkat) she.

**Vabastegi ha:**
`projectUpdateSchema`, `assertCrmAdminAccess`, `appendGapAuditEvent`, `findProjectById`/`projectDetailSelect` az `./repository`.

**Noktee mohem:**
`code` ra mishavad be `null` taghir dad (`optionalNullableString`) — agar proje ghablan `code` dasht va hazf beshe, hich radif-e digar-i digar in kod ra ehteraz nemikone chon unique constraint dar Postgres/Prisma ejaze midahad chand `null` dashte bashim (NULL != NULL dar unique index).

---

## `lib/services/crm-admin/projects/deactivate.ts`

**Kar chie:**
`deactivateProject(actor, id)` proje ra soft-ghair-fa'al mikone ba do ghayd-e mostaghel: `countAssignmentsForProject` bayad `0` bashad (`CONFLICT` — "Cannot deactivate project with active assignments") va `countActiveSiteVisitsForProject` bayad `0` bashad (`CONFLICT` — "Cannot deactivate project with active site visits", status-haye `SCHEDULED`/`IN_PROGRESS`/`REPORTED`). In do check ba `Promise.all` movazi anjam mishavand. Bar khalaf-e `Company.deactivate` ke faghat "active projects" check mikone, inja proje bayad ham bedune tikhsis-e karmand ham bedune bazdid-e baz bashad — sakht-gir-tar. `$transaction` update + audit `PROJECT_DEACTIVATED`.

**Tabe va export haye asli:**
`deactivateProject(actor, id)` — success → proje ba `isActive: false`; `NOT_FOUND`, `CONFLICT` (already-inactive, active-assignments, active-site-visits).

**Kojaha estefade mishe va che asari dare:**
`deactivateProjectAction` va dokme-ye "غیرفعال‌سازی پروژه" dar `project-header.tsx`. Chon "assignments" ham block mikone, admin bayad avval hame-ye karmand-ha ra az proje unassign kone (`ProjectAssignmentPanel`) ghabl az deactivate — in ye tafavot-e UX-e mohem nesbat be Company (ke ejaze midad projects deactivate shavand bedune touch-e digar chizi, faghat bayad khodeshan active nabashand).

**Vabastegi ha:**
`assertCrmAdminAccess`, `findProjectById`/`countActiveSiteVisitsForProject`/`countAssignmentsForProject`/`projectDetailSelect` az `./repository`, `appendGapAuditEvent`.

**Noktee mohem:**
`ACTIVE_SITE_VISIT_STATUSES` (`SCHEDULED`, `IN_PROGRESS`, `REPORTED`) dar `repository.ts` tarif shode va tanha ja-i ast ke tasmim migirad "che statusi az bazdid hanooz active hesab mishavad" — agar Operations module status-e jadid-i ezafe kone (masalan `CANCELLED` ya `ON_HOLD`) va in list update nashavad, mahasebat-e deactivate-e proje ghalat mishe (ya khyli sakht-gir ya khyli asangir).

---

## `lib/services/crm-admin/projects/queries.ts`

**Kar chie:**
`listProjects(actor, raw)` mosahabe-ye `listCompanies` ast: `assertCrmAdminAccess`, parse-e `projectListQuerySchema` (`page`/`pageSize`/`q`/`companyId`/`isActive`), where dynamic (`companyId` exact, `isActive` string-comparison, `q` yek `OR` rooye `name`/`code`/`caseNumber`/`zone` — chahar field, bishtar az Company ke faghat `name`/`nameEn` dasht). Do query dar `$transaction` array (findMany + count). `getProject(actor, id)` sade — `findProjectById` ya `NOT_FOUND`.

**Tabe va export haye asli:**
`listProjects(actor, raw)` → `{ items, total, page, pageSize }`. `getProject(actor, id)` → proje ya throw.

**Kojaha estefade mishe va che asari dare:**
`projects/page.tsx` (list), `projects/[id]/page.tsx` (`getProject`), API routes-e mortabet, va `companies/[id]/page.tsx` ghair-mostaghim (list-e "پروژه‌های مرتبط" az `company.projects` miad, na az in tabe — az `companyDetailSelect`).

**Vabastegi ha:**
`projectListQuerySchema`, `assertCrmAdminAccess`, `projectListSelect`/`findProjectById` az `./repository`.

**Noktee mohem:**
Jost-o-ju (`q`) rooye chahar field-e mokhtalef hamzaman OR mishavad — agar user donbal-e "zone: تهران" begarde vali proje-i ba an nam ham vojood dashte bashe, natije-ha mikhand ba ham. Hich full-text search ya ranking vojood nadarad, sade-tarin `contains` ast.

---

## `lib/services/crm-admin/projects/repository.ts`

**Kar chie:**
Data-access layer-e `Project`. `ACTIVE_SITE_VISIT_STATUSES` (const array, `as const`) inja tarif mishavad — yagane manba-e "che status-i active hesab mishe". `projectListSelect` field-haye asasi + `company` (nested, `id`/`name`/`kind`/`isActive`) + `_count` (`assignments`, `siteVisits`, `transactions`). `projectDetailSelect` = list-select + `assignments` (list-e mokhtasar ba `user` nested, sorted by `createdAt`). Se helper: `findProjectById`, `countAssignmentsForProject`, `countActiveSiteVisitsForProject` (query rooye `SiteVisit` mostaghim, na az Operations module import shode).

**Tabe va export haye asli:**
`ACTIVE_SITE_VISIT_STATUSES`, `projectListSelect`, `projectDetailSelect`, `findProjectById(db, id)`, `countAssignmentsForProject(db, projectId)`, `countActiveSiteVisitsForProject(db, projectId)`.

**Kojaha estefade mishe va che asari dare:**
Tamam-e file-haye `projects/*` in select-ha ra import mikonand. `deactivate.ts` az do count-e akhar. Agar `_count.siteVisits`/`_count.assignments` az select hazf beshe, `ProjectHeader` component digar in a'dad ra neshan nemide.

**Vabastegi ha:**
`type DbClient` az `@/lib/services/recruitment/repository` (hamun cross-module reuse). `db.siteVisit.count` — direct query rooye model-e Operations, bedune import kardan az `lib/services/operations/*`.

**Noktee mohem:**
CRM Admin mostaghiman be `SiteVisit` (model-e Operations) query mizane bedune vasete-ye service-e Operations — in coupling-e implicit ast: agar schema-ye `SiteVisit.status` taghir kone (masalan enum-e jadid), in file bayad hamzaman ba'd taghir kone, vali hich import-e mostaghim az Operations code nist ke in vabastegi ra ashkar kone joz hamin query.

---

## `lib/services/crm-admin/assignments/assign.ts`

**Kar chie:**
`assignProjectMember(actor, projectId, raw)` yek karmand ra be proje tikhsis midahad. Se query movazi: `project`, `employee` (user + `employeeProfile`), `existing` (already assigned). Check-ha: proje vojood dashte bashe (`NOT_FOUND`), proje active bashe (`CONFLICT`), `employee.employeeProfile` vojood dashte bashe (`NOT_FOUND` — "Employee not found", yani user-e bedune profile-e karmandi nemitune tikhsis begire), va se sharte "employee active": `employee.isActive` (User), `employee.employeeProfile.isPayrollActive`, va agar `terminationDate` set bashe bayad dar ayande bashad (na gozashte) — har se sharte bayad barghrar bashand vagarna `CONFLICT` ("Employee is inactive"). Already-assigned → `CONFLICT`. Dar `try/catch`, P2002 (race condition) → hamun payam-e "already assigned". Movafaghiyat-amiz: `{ ...assignment, id: assignment.userId }` barmigardune — chon `ProjectAssignment` standalone `id` nadarad, `userId` be onvan `id` expose mishavad baraye rahati-e caller-ha (UI/API).

**Tabe va export haye asli:**
`assignProjectMember(actor, projectId, raw)` — success → `{ ...assignmentSelect-shape, id: userId }`; `NOT_FOUND` (project, employee), `CONFLICT` (inactive project, inactive employee, already assigned).

**Kojaha estefade mishe va che asari dare:**
`assignProjectMemberAction`, `POST /api/admin/organizations/projects/[id]/assignments`, va `ProjectAssignmentPanel` form-e "افزودن کارمند". Agar check-e `terminationDate` ghalat bashe (masalan `<` be jaye `<=`), karmand-i ke emrooz termination-esh shorou' mishe momken ast hanooz assignable bashe ya bar aks.

**Vabastegi ha:**
`projectAssignmentCreateSchema`, `assertCrmAdminAccess`, `assignmentSelect`/`findEmployeeUserForAssignment`/`findProjectAssignment`/`findProjectForAssignment` az `./repository`, `appendGapAuditEvent`.

**Noktee mohem:**
Se sharte-ye jodagane baraye "employee active" (`isActive`, `isPayrollActive`, `terminationDate`) neshan mide ke "active" dar in system chand ma'na-ye mokhtalef dare — User-level active, Payroll-level active, va tarikh-e paayan-e hamkari — agar faghat yeki check beshe, karmand-e feshorde/termination-shode momken ast be eshtebah tikhsis begire.

---

## `lib/services/crm-admin/assignments/unassign.ts`

**Kar chie:**
`unassignProjectMember(actor, projectId, assignmentId)` — comment-e bala-ye file sarih mige ke `assignmentId` dar vaghe hamun `userId`-e karmand ast, chon `ProjectAssignment` composite key darad. Kolle logic dar `$transaction`: `project` va `assignment` movazi migiran, agar nabashand `NOT_FOUND`. Ghayd-e vijeh: `countInProgressVisitsForAssignment(tx, projectId, assignmentId)` — agar in karmand dar yek `SiteVisit` ba status `IN_PROGRESS` (na SCHEDULED/REPORTED, faghat IN_PROGRESS) be onvan participant hozur dashte bashad, `CONFLICT` ("Cannot remove assignment with in-progress site visit"). Bar khalaf-e `Company`/`Project` deactivate ke `Serializable` isolation nemikhad, inja transaction-e mamoli kafi ast chon hich "last item" logic-e mananad `unassign.ts`-e operators vojood nadarad. Bad az `delete`, audit `ASSIGNMENT_REMOVED`, va natije `{ ...assignment, id: assignment.userId }` barmigarde.

**Tabe va export haye asli:**
`unassignProjectMember(actor, projectId, assignmentId)` — success → assignment-e hazf-shode (ba `id`); `NOT_FOUND` (project, assignment), `CONFLICT` (in-progress site visit).

**Kojaha estefade mishe va che asari dare:**
`unassignProjectMemberAction`, `DELETE /api/admin/organizations/projects/[id]/assignments/[assignmentId]`, `ProjectAssignmentPanel` dokme-ye "حذف". Agar `countInProgressVisitsForAssignment` hazf beshe, karmand-i ke alan dar yek bazdid-e "IN_PROGRESS" hast mitune bedune hoshdar az proje hazf beshe — safhe-ye bazdid-e Operations momken ast be participant-e digar reference-e "orphan" negah dare.

**Vabastegi ha:**
`assertCrmAdminAccess`, `findProjectAssignment`/`findProjectForAssignment`/`countInProgressVisitsForAssignment` az `./repository`, `appendGapAuditEvent`.

**Noktee mohem:**
Bar khalaf-e `operators/unassign.ts`, inja hich retry-loop ya `Serializable` isolation nist — chon hich shomaresh-e "last N" vojood nadarad ke race-sensitive bashad; faghat yek check-e boolean-e sade ("aya in visit IN_PROGRESS ast").

---

## `lib/services/crm-admin/assignments/queries.ts`

**Kar chie:**
Se tabe: `listAssignmentsByProject(actor, projectId)` — check-e vojood-e proje, ba'd hame-ye `ProjectAssignment` radif-haye an proje ra sorted by `createdAt` then `userId`, va har radif ra az tarigh-e helper-e local `withAssignmentId` az `{userId}` be `{id: userId}` map mikone (hamun pattern-e "assignmentId = userId"). `listAssignmentsByEmployee(actor, userId)` — aks-e ghabli: hame-ye proje-hayi ke in karmand dar anha assign shode, sorted by `project.name`. `listAssignableEmployees(actor, projectId)` karmand-haye ghabel-e ezafe-shodan ra peida mikone — `isPayrollActive: true`, `user.isActive: true`, `projectAssigns: { none: { projectId } }` (hanooz assign nashode be hamin proje), va `terminationDate` null ya dar ayande.

**Tabe va export haye asli:**
`listAssignmentsByProject(actor, projectId)` → `{ items, total }`. `listAssignmentsByEmployee(actor, userId)` → `{ items, total }`. `listAssignableEmployees(actor, projectId)` → array-e `EmployeeProfile` ba `user`/`department` nested.

**Kojaha estefade mishe va che asari dare:**
`listAssignmentsByProject` dar `projects/[id]/page.tsx` va `GET /api/admin/organizations/projects/[id]/assignments`. `listAssignableEmployees` ham dar hamun safhe baraye dropdown-e `ProjectAssignmentPanel`. `listAssignmentsByEmployee` hich caller-i dar in 66-file inventory nadarad — momken ast baraye safhe-ye "profile-e karmand" ya Payroll dar ja-ye digar-i az codebase estefade beshe (khareje az CRM Admin TODO), ya dead code bashad.

**Vabastegi ha:**
`assertCrmAdminAccess`, `assignmentSelect`/`findEmployeeUserForAssignment`/`findProjectForAssignment` az `./repository`.

**Noktee mohem:**
`listAssignableEmployees` az model-e `EmployeeProfile` mostaghim query mizane (`prisma.employeeProfile.findMany`), na az `User` — in yani in tabe be Payroll module (jaee ke `EmployeeProfile` tarif shode) vabaste ast, bedune inke import-e mostaghim az an module vojood dashte bashad (faghat Prisma model-e moshtarak).

---

## `lib/services/crm-admin/assignments/repository.ts`

**Kar chie:**
Data-access layer-e `ProjectAssignment`. Comment-e bala tozih mide chera `id` nadare va `userId` be onvan "assignment id" estefade mishe. `assignmentSelect` field-haye join-table + `project` (nested, shamel `companyId`) + `user` (nested, shamel `employeeProfile.department`). `findProjectForAssignment(db, projectId)` — select-e mahdud (`id`/`name`/`companyId`/`isActive`), jodagane az `findProjectById` dar `projects/repository.ts` (mesle Company, do select-e mokhtalef baraye hamun model dar do zir-module). `findEmployeeUserForAssignment(db, userId)` — User + `employeeProfile` (`isPayrollActive`, `terminationDate`, `departmentId`). `findProjectAssignment(db, projectId, userId)` — composite key lookup. `countInProgressVisitsForAssignment(db, projectId, userId)` — query rooye `SiteVisit` ba `status: "IN_PROGRESS"` va `participants: { some: { userId } }`.

**Tabe va export haye asli:**
`assignmentSelect`, `findProjectForAssignment`, `findEmployeeUserForAssignment`, `findProjectAssignment`, `countInProgressVisitsForAssignment`.

**Kojaha estefade mishe va che asari dare:**
Char file-e `assignments/*` in-ha ra import mikonand. `unassign.ts` az `countInProgressVisitsForAssignment` baraye ghayd-e business.

**Vabastegi ha:**
`type DbClient` az `@/lib/services/recruitment/repository`. `db.siteVisit` mostaghim (hamun coupling-e implicit be Operations ke dar `projects/repository.ts` ham did).

**Noktee mohem:**
`findProjectForAssignment` va `findProjectById` (dar `projects/repository.ts`) do tabe-ye mostaghel-e ba shekl-e mokhtalef hastand baraye hamun model — agar developer-i faghat yeki ra peyda kone va farz kone hamun-e vaghei ast, momken ast field-e mored-niaz (masalan `code` ya `_count`) ra napayda kone chon dar select-e digar hast.
