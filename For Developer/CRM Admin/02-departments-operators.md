# CRM Admin — departments va operators (ghesmat 2)

In file-ha `Department` (vahed-e sazmani baraye masiryabi-e tiket) va `DepartmentOperator` (join-table-e "ki mitune in dept ra kar kone") ra modiriyat mikonand. Cross-link: model-ha dar `01-schema-companies.md` tarif shode-and; ravabet ba Tickets module (round-robin, SLA) dar `visibility.ts` (`04-shared-actions-validations.md`) va Messenger (`ensureDepartmentChatRoomBestEffort`) mostaghiman dar zir amade. Label-ha kamelan Finglish-an.

## `lib/services/crm-admin/departments/create.ts`

**Kar chie:**
`createDepartment(actor, raw)` yek dept jadid misaze. Ba'd az `assertCrmAdminAccess` va parse-e `departmentCreateSchema`, tabe-ye dakheli `assertAssignableManager(userId)` seda mishavad agar `managerId` amade bashad: user bayad vojood dashte bashad (`NOT_FOUND`), active bashad (`CONFLICT`), va `isStaffRole(user.role)` true bashad (`VALIDATION` — "Manager must be a staff user"), yani user-e biroon-e sazman (mesalan client-e external portal) hargez nemitune manager-e dept beshe. Ba'd check mishavad `slug` (masalan "finance") ghablan estefade nashode — agar bashe, `CONFLICT` ("Department slug already exists"). Dar `$transaction`: `department.create` ba `isActive: true` sabet va `defaultSlaHours` optional; agar `managerId` amade bashad, hamzaman `departmentOperator.upsert` mishavad ta manager khodkar be list-e operator-ha ham ezafe beshe (na faghat manager-e "esmi" bashad, balke vaghean tavanad tiket bebinad/kar kone). Audit event `DEPARTMENT_CREATED`. Bad az transaction (biroon az an, "best effort"), `ensureDepartmentChatRoomBestEffort(department.id)` seda mishavad — in fire-and-forget ast, yani agar chat room sync fail beshe, create-e dept khodesh fail nemishavad, faghat error-esh log mishavad.

**Tabe va export haye asli:**
`createDepartment(actor, raw)` — success → radif-e dept ba `departmentDetailSelect`; fail → `CrmAdminServiceError` (`VALIDATION`/`NOT_FOUND`/`CONFLICT`). Tabe-ye dakheli `assertAssignableManager` export nemishavad (private helper), dar `update.ts` ham copy-paste-mananad tekrar shode.

**Kojaha estefade mishe va che asari dare:**
`createDepartmentAction` va `DepartmentForm` (mode="create") dar `components/organizations/department-form.tsx`. Bad az create, dept-e jadid hanooz hich Ticket-i nadarad, pas SLA-ye `defaultSlaHours` faghat rooye tiket-haye ba'di asar migozarad. Agar `ensureDepartmentChatRoomBestEffort` hazf beshe, dept-haye jadid hich chat room-i dar Messenger nakhahand dasht ta vaghti kasi manual sync script ra run kone.

**Vabastegi ha:**
`isStaffRole` az `lib/constants/roles` — tafavot-e "staff" (dakheli) az "external portal" (moshtari/karfarma). `ensureDepartmentChatRoomBestEffort` az Messenger module — vabastegi-ye cross-module-e amdi baraye sync-e khodkar. `departmentCreateSchema` az validations. `departmentDetailSelect` az `../operators/repository` (na az yek `departments/repository.ts` jodagane — CRM Admin in do zir-bakhsh select-e moshtarak ra dar `operators/repository.ts` negah midarad).

**Noktee mohem:**
`departmentDetailSelect` dar `operators/repository.ts` zendegi mikone, na dar `departments/`. In sakhtar-e ghayr-motasel momken ast gomrah-konande bashad — agar kasi bekhad select-e department ra peida kone, bayad be `operators/repository.ts` negah kone, na `departments/repository.ts` (ke aslan vojood nadarad — in module hich `repository.ts` mostaghel-e khodesh nadarad).

---

## `lib/services/crm-admin/departments/update.ts`

**Kar chie:**
`updateDepartment(actor, id, raw)` mosahabe-ye create ast baraye edit. Hamin `assertAssignableManager` (copy-e mostaghel, na import-e moshtarak) baraye `managerId`-e jadid check mishavad, faghat agar `data.managerId !== undefined` (yani caller khواsteh in field ra taghir dahad). Farghe kolidi ba create: `slug` inja hich-vaght update nemishavad (chon dar schema-ye Zod `departmentUpdateSchema` aslan `slug` vojood nadarad) — slug bad az create ghabl-e taghir nist. Dar `$transaction`, partial update (`nameFa`/`managerId`/`defaultSlaHours` be soorat-e conditional spread) va agar `managerId` jadid amade bashad, hamun upsert-e `departmentOperator` (manager khodkar operator ham mishavad). Audit `DEPARTMENT_UPDATED` ba `metadata.fields`. Bad az transaction, agar `managerId` taghir karde bashad, `ensureDepartmentChatRoomBestEffort` dobare seda mishavad (chon avaz shodan-e manager rooye ejaze-haye chat room asar dare).

**Tabe va export haye asli:**
`updateDepartment(actor, id, raw)` — success → dept-e be-ruz-shode; `NOT_FOUND` agar dept nabashad; `VALIDATION`/`CONFLICT` az manager check.

**Kojaha estefade mishe va che asari dare:**
`updateDepartmentAction` va `DepartmentForm` (mode="edit") dar safhe-ye `departments/[id]/page.tsx` — UI in form ra faghat vaghti `department.isActive` true bashe neshan midahad (dept-haye ghair-fa'al edit-napazir hastand az tarigh-e in form). Agar manager avaz beshe amma `ensureDepartmentChatRoomBestEffort` seda nashavad, room-e Messenger ba ejaze-haye ghadimi bemoone.

**Vabastegi ha:**
`isStaffRole`, `ensureDepartmentChatRoomBestEffort`, `departmentUpdateSchema`, `departmentDetailSelect`+`findDepartmentForOperators` az `../operators/repository`.

**Noktee mohem:**
`slug` immutable ast bad az create — UI (`department-form.tsx`) in ra ba `disabled={mode === "edit"}` ejra mikone, vali hifazat-e vaghei dar in service ast: schema-ye update aslan field-e `slug` nadarad, pas hata agar UI dast-kari beshe, backend ghabul nemikone.

---

## `lib/services/crm-admin/departments/deactivate.ts`

**Kar chie:**
`deactivateDepartment(actor, id)` dept ra soft-ghair-fa'al mikone. Check-ha: `assertCrmAdminAccess`, `findDepartmentForOperators` (`NOT_FOUND`), `existing.isActive` bayad true bashad (`CONFLICT` — already inactive). Mohem-tarin ghayd: `prisma.ticket.count({ where: { departmentId: id, status: { not: "CLOSED" } } })` bayad `0` bashad — agar dept tiket-e baz (har chizi joz `CLOSED`) dashte bashad, `CONFLICT` ("Cannot deactivate department with open tickets"). In yani deactivate faghat vaghti mojaz ast ke hame-ye tiket-haye an dept CLOSED bashand (hatta RESOLVED kafi nist agar an status jodagane az CLOSED bashe). `$transaction` update + audit `DEPARTMENT_DEACTIVATED`.

**Tabe va export haye asli:**
`deactivateDepartment(actor, id)` — success → dept ba `isActive: false`; `NOT_FOUND`/`CONFLICT` (already-inactive ya open-tickets).

**Kojaha estefade mishe va che asari dare:**
`deactivateDepartmentAction` va dokme-ye "غیرفعال‌سازی دپارتمان" dar `department-deactivate-button.tsx`. Bar khalaf-e Company/Project, hich `reactivateDepartment` dar in codebase vojood nadarad — vaghti dept deactivate shod, hich rah-e rasmi-i baraye bargardan-esh nist ghair az taghir-e mostaghim-e DB.

**Vabastegi ha:**
`assertCrmAdminAccess`, `findDepartmentForOperators` az `../operators/repository`, `appendGapAuditEvent`, va mostaghiman `prisma.ticket.count` (na az repository-ye jodagane — in yeki az kam-tarin ja-hayi ast ke Ticket mostaghim az CRM Admin service query mishavad).

**Noktee mohem:**
Nabud-e `reactivateDepartment` amdi be nazar miresad — bar khalaf-e Company/Project ke mitavanand bedune asar-e janbi dobare fa'al shavand, ye dept-e deactivate-shode momken ast round-robin/SLA-ye an dobare active shodan-esh niaz be barresi-ye dasti dashte bashad (masalan aya operator-ha hanooz sahih hastand).

---

## `lib/services/crm-admin/departments/queries.ts`

**Kar chie:**
Faghat yek tabe: `listAssignableManagers(actor)`. Bad az `assertCrmAdminAccess`, hame-ye user-haye `isActive: true` ba `role: { in: STAFF_ROLES }` ra migirad, sorted by `name` then `mobile`. Hich pagination nadarad — farz mishavad tedad-e staff mahdud ast (dropdown baraye entekhab-e manager). In tabe faghat baraye "candidate list" estefade mishavad — khodesh hich validation-i rooye entekhab-e vaghei anjam nemidahad; validation-e vaghei (aya user-e entekhab-shode active/staff ast) dobare dar `assertAssignableManager` (dakhel-e `create.ts`/`update.ts`) tekrar mishavad, chon UI mitune data-ye ghadimi dashte bashad (masalan user bein-e load-e safhe va submit-e form deactivate shode bashad) va server hamishe bayad dobare check kone, na be client e'temad kone.

**Tabe va export haye asli:**
`listAssignableManagers(actor)` → array-e `{ id, name, mobile, role }`.

**Kojaha estefade mishe va che asari dare:**
`departments/page.tsx` (faghat vaghti `createMode` true ast, baraye jelogiri az query-e bihoode) va `departments/[id]/page.tsx` (hamishe, baraye dropdown-e edit-e manager). `DepartmentForm` in list ra be onvan prop `managers` migirad.

**Vabastegi ha:**
`STAFF_ROLES` az `lib/constants/roles`, `assertCrmAdminAccess`.

**Noktee mohem:**
In query hich filter-i rooye "already a manager of another department" nadarad — yek staff user mitune hamzaman manager-e chand dept bashad; hich mahdudiyat-e "yek manager, yek dept" dar in codebase vojood nadarad.

---

## `lib/services/crm-admin/operators/assign.ts`

**Kar chie:**
`assignDepartmentOperator(actor, departmentId, raw)` yek user ra be onvan operator be dept ezafe mikone. Ba'd az `assertCrmAdminAccess` va parse (`departmentOperatorCreateSchema` — faghat `userId`), se query movazi (`Promise.all`) baraye `department`, `user`, va `existing` (aya already assigned) anjam mishavad — behine-sazi-e latency nesbat be sequential. Check-haye business be tartib: dept bayad vojood dashte bashe (`NOT_FOUND`), dept bayad active bashe (`CONFLICT` — "Cannot assign operator to inactive department"), user bayad vojood dashte bashe (`NOT_FOUND`), user bayad active bashe (`CONFLICT`), user bayad staff role bashe (`VALIDATION` — "External user cannot be a department operator"), va already-assigned nabashad (`CONFLICT`). Dar `try/catch` dakhel-e transaction, agar hanoz P2002 (unique violation — masalan race condition-e do request-e hamzaman) bokhore, be jaye 500, hamun payam-e "already assigned" barmigarde — race-safe error handling. Bad az movafaghiyat, `ensureDepartmentChatRoomBestEffort` seda mishavad.

**Tabe va export haye asli:**
`assignDepartmentOperator(actor, departmentId, raw)` — success → radif-e `DepartmentOperator` ba `departmentOperatorSelect`; anva'-e error: `NOT_FOUND` (dept/user), `CONFLICT` (inactive dept/user, already assigned — do bar, ham az pre-check ham az catch-e P2002), `VALIDATION` (external user).

**Kojaha estefade mishe va che asari dare:**
`assignDepartmentOperatorAction` va `POST /api/admin/organizations/departments/[id]/operators`. `DepartmentOperatorPanel` (component) form-e "افزودن اپراتور" in ra seda mizane. Agar check-e `isStaffRole` hazf beshe, user-haye external (masalan client-haye portal) mitavanand operator-e masiryabi-e tiket-e dakheli beshavand — nofuz-e dastresi-e khatarnak.

**Vabastegi ha:**
`isStaffRole`, `ensureDepartmentChatRoomBestEffort`, `departmentOperatorCreateSchema`, `departmentOperatorSelect`/`findDepartmentForOperators`/`findDepartmentOperator`/`findOperatorUser` az `./repository`.

**Noktee mohem:**
`isUniqueViolation` (check-e `error.code === "P2002"`) yek helper-e local-e tekrari ast — hamin pattern dar `projects/create.ts` va `projects/update.ts` ham copy shode; hich shared utility-e moshtarak baraye "P2002 detection" dar CRM Admin vojood nadarad.

---

## `lib/services/crm-admin/operators/unassign.ts`

**Kar chie:**
`removeDepartmentOperator(actor, departmentId, userId)` pichide-tarin tabe-ye in module ast chon do ghayd-e "last operator" darad va retry-loop baraye race condition. Kolle logic dakhel-e yek `$transaction` ba `isolationLevel: Serializable` ejra mishavad — sakht-tarin sath-e isolation-e Postgres, baraye jelogiri az "do operator hamzaman remove mishavand va dept bi-operator mimune". Dakhel-e transaction: 4 query movazi (department, operator, `operatorCount` — tedad-e kolle operator-ha, `activeOperatorCount` — tedad-e operator-haye ba user-e active). Check-ha: dept bayad vojood dashte bashe va active bashe, operator bayad vojood dashte bashe, `operatorCount <= 1` → `CONFLICT` ("Cannot remove yourself as the last department operator" agar `actor.id === userId`, vagarna "Cannot remove the last department operator") — in yani hata agar operator-e digar-i vojood dashte bashe vali inactive bashe, in check faghat rooye tedad-e kolle ast. Check-e dovom: agar operator-e hazf-shavande khodesh active bood va `activeOperatorCount <= 1`, `CONFLICT` ("last active operator") — in mane' mishavad az inke akharin operator-e "vaghean kar-konande" hazf beshe hata agar operator-haye inactive-e digar-i (ke faydei nadarand) hanooz dar list bashand. Agar transaction P2034 (Prisma serialization conflict) bede, ta 3 bar retry mishavad (loop `for attempt 0..2`).

**Tabe va export haye asli:**
`removeDepartmentOperator(actor, departmentId, userId)` — success → operator-e hazf-shode; `NOT_FOUND`, `CONFLICT` (inactive dept, last operator, last active operator, ya "Operator update conflict" agar 3 retry ham fail beshe).

**Kojaha estefade mishe va che asari dare:**
`removeDepartmentOperatorAction` va `DELETE /api/admin/organizations/departments/[id]/operators/[userId]`. `DepartmentOperatorPanel` dokme-ye "حذف" in ra seda mizane. Agar in do ghayd hazf shavand, dept-i bedune hich operator-e active mimoone va round-robin-e tiket digar hich-kas-i ra peida nemikone — tiket-ha bi-saheb mimanand.

**Vabastegi ha:**
`Prisma.TransactionIsolationLevel.Serializable`, `countDepartmentOperators`/`countActiveDepartmentOperators`/`findDepartmentForOperators`/`findDepartmentOperator` az `./repository`, `ensureDepartmentChatRoomBestEffort`.

**Noktee mohem:**
Payam-e error taghir mikone bar asas-e `actor.id === userId` (aya khodet daari khodet ra hazf mikoni ya kas-e digar ra) — in UX-e ziad-tar ast, na security-relevant, vali agar tabe-i in comparison ra eshtebah kone, payam-e gomrah-konande be user neshan dade mishe.

---

## `lib/services/crm-admin/operators/queries.ts`

**Kar chie:**
Se tabe-ye khandani: `listDepartments(actor)` hame dept-ha ra ba `departmentListSelect` (sorted `nameFa` then `slug`) barmigardune — pagination nadarad chon tedad-e dept-ha kam ast (design assumption). `getDepartment(actor, departmentId)` yek dept ra migire ya `NOT_FOUND`. `listDepartmentOperators(actor, departmentId)` avval dept ra check mikone (`NOT_FOUND` agar nabashad), ba'd hame-ye `DepartmentOperator` radif-ha ra ba `departmentOperatorSelect` (sorted `createdAt` then `userId`) barmigardune, wrapped dar `{ items, total }`. `listAssignableOperatorUsers(actor, departmentId)` staff-e active-i ke hanooz operator-e in dept nistand ra peida mikone — `where: { departmentOps: { none: { departmentId } } }` yek Prisma relation filter ast ke "hich radif-e DepartmentOperator ba in departmentId nadare" ra check mikone.

**Tabe va export haye asli:**
`listDepartments(actor)` → array. `getDepartment(actor, departmentId)` → dept ya throw. `listDepartmentOperators(actor, departmentId)` → `{ items, total }`. `listAssignableOperatorUsers(actor, departmentId)` → array-e user-haye ghabel-e ezafe-shodan.

**Kojaha estefade mishe va che asari dare:**
`departments/page.tsx` (`listDepartments`), `departments/[id]/page.tsx` (hame-ye char tabe hamzaman ba `Promise.all`). `DepartmentTable` va `DepartmentOperatorPanel` in data-ha ra render mikonand. Agar `listAssignableOperatorUsers` filter-e `departmentOps: none` ghalat bashe, user-haye ghabl-an assigned dobare dar dropdown-e "افزودن اپراتور" zaher mishavand va assign-e dobare P2002 mikhorad (ke `assign.ts` handle mikone, vali UX bad mishe).

**Vabastegi ha:**
`STAFF_ROLES`, `departmentListSelect`/`departmentOperatorSelect`/`findDepartmentForOperators` az `./repository`, `assertCrmAdminAccess`.

**Noktee mohem:**
`listDepartments` khodesh hich `total`/pagination barnamigardune (bar khalaf-e `listCompanies`/`listProjects`) — in module farz mikone tedad-e dept-ha hamishe kam ast; agar sazman ba dah-ha dept bozorg beshe, in safhe hich UI-e pagination-i nakhahad dasht.

---

## `lib/services/crm-admin/operators/repository.ts`

**Kar chie:**
Layer-e data access baraye `Department` va `DepartmentOperator` — jaee ke `departmentListSelect`/`departmentDetailSelect` (alias-e ham-digar, chon in module select-e jodagane baraye list vs detail nadare) tarif mishavand, shamel-e `manager` (nested select) va `_count` (`operators`, `tickets`, `employeeProfiles`). `departmentOperatorSelect` field-haye join-table + `user` nested (name/mobile/role/isActive). Char helper-e khandani: `findDepartmentForOperators`, `findOperatorUser`, `findDepartmentOperator` (composite key lookup), `countDepartmentOperators`, `countActiveDepartmentOperators` (filter `user: { isActive: true }`) — in do count-e akhar dar `unassign.ts` baraye ghayd-haye "last operator" estefade mishavand.

**Tabe va export haye asli:**
`departmentListSelect` / `departmentDetailSelect` (== hamun object), `departmentOperatorSelect` — Prisma select-ha. `findDepartmentForOperators(db, departmentId)`, `findOperatorUser(db, userId)`, `findDepartmentOperator(db, departmentId, userId)`, `countDepartmentOperators(db, departmentId)`, `countActiveDepartmentOperators(db, departmentId)`.

**Kojaha estefade mishe va che asari dare:**
Tamam-e file-haye `departments/*` va `operators/*` (7 file-e digar dar in doc) in select-ha/helper-ha ra import mikonand — in ye "shared repository" ast baraye do zir-domain-e mortabet. Agar `_count.operators` az select hazf beshe, `DepartmentTable` component digar tedad-e operator-ha ra neshan nemide.

**Vabastegi ha:**
`type DbClient` az `@/lib/services/recruitment/repository` (hamun cross-module type-reuse-e didim dar companies/repository.ts).

**Noktee mohem:**
Nam-gozari-ye file gomrah-konande ast: in file dar `operators/` zendegi mikone vali select-e `Department` (na faghat `DepartmentOperator`) ra ham darad va tavassot-e `departments/*.ts` import mishavad — sakhtar-e folder-e in do zir-module (`departments/` va `operators/`) kamelan mostaghel nistand, balke `operators/repository.ts` be onvan repository-ye moshtarak-e hardo amal mikone.
