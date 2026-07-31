# CRM Admin — API routes (ghesmat 5)

In 11 file Next.js route handler-hayi hastand ke zir-e `app/api/admin/organizations/` bedune UI mostaghim REST-mananad be service-haye `01`/`02`/`03` dastresi midahand — hame-shan mosahabe-ye Server Actions-e `04-shared-actions-validations.md` hastand vali baraye caller-haye ghair-Server-Component (masalan mobile client, integration, ya fetch-e client-side). Har 11 file hamun pattern-e sabet ra tekrar mikonand: `requireOrganizationsActor()` → `try { service call } catch { organizationsErrorResponse }`. Label-ha kamelan Finglish-an.

## `app/api/admin/organizations/companies/route.ts`

**Kar chie:**
Do handler: `GET` va `POST` baraye collection-e Company. `GET` gate-e auth ra check mikone, ba'd `searchParams` (query-string) ra ba `Object.fromEntries(new URL(request.url).searchParams.entries())` be object tabdil mikone (chon `listCompanies` object mikhad na `URLSearchParams`) va be `listCompanies(gate.actor, filters)` mide — natije mostaghim `NextResponse.json(...)` mishavad, bedune wrap-e ezafeh mesle `{items, total, page, pageSize}` chon `listCompanies` khodesh in shape ra midahad. `POST` body-e JSON ra parse mikone (`await request.json()`, type `unknown` — hich validation-e sath-e route, hame dar service ba Zod) va be `createCompany` mide; movafaghiyat-amiz `{ company }` (wrapped) ba status 201 barmigardune.

**Tabe va export haye asli:**
`GET(request: Request)` — 200 ba list, ya error-status az `organizationsErrorResponse`. `POST(request: Request)` — 201 ba `{ company }`, ya error.

**Kojaha estefade mishe va che asari dare:**
Hich UI-e in inventory mostaghim `fetch("/api/admin/organizations/companies")` nemizane — hame-ye UI az Server Component/Server Action estefade mikonand. In endpoint baraye caller-e biroon-e Next.js render (masalan script, mobile, ya postman/manual testing) ast. Agar `request.json()` throw kone (body-e ghalat/JSON-e nagholat), catch block an ra be `organizationsErrorResponse` mide ke chon `CrmAdminServiceError` nist, be 500 ("INTERNAL") tabdil mishavad — na 400.

**Vabastegi ha:**
`requireOrganizationsActor`/`organizationsErrorResponse` az `lib/api/organizations`, `createCompany`, `listCompanies`.

**Noktee mohem:**
`GET` khoroji-esh mostaghim `{items, total, page, pageSize}` ast (bedune wrapper) dar hali ke `POST` khoroji-esh `{ company }` (ba wrapper) ast — in ye inconsistency-e API shape ast ke consumer bayad be khater dashte bashad; hamin pattern dar `projects/route.ts` ham tekrar shode.

---

## `app/api/admin/organizations/companies/[id]/route.ts`

**Kar chie:**
`GET` va `PATCH` baraye yek Company-e mahsus. `Ctx` type `{ params: Promise<{id: string}> }` — Next.js-e in nasl-e route-ha `params` ra be soorat-e Promise midahad (bayad `await` beshe), na object-e mostaghim. `GET` id ra migire va `getCompany(gate.actor, id)` seda mizane, `{ company }` barmigardune. `PATCH` body-e JSON ra migire va `updateCompany(gate.actor, id, body)` seda mizane. Hich `DELETE` handler-i in-ja nist — Company hich-vaght hard-delete nemishavad (faghat deactivate, dar route-e jodagane).

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{ company }`. `PATCH(request, ctx)` → `{ company }`.

**Kojaha estefade mishe va che asari dare:**
Mostaghiman az `companies/[id]/page.tsx` estefade nemishavad (an safhe mostaghiman `getCompany` seda mizane az Server Component, na fetch az in route) — in route baraye caller-e biroon-e Next render ast, mosahabe-ye `route.ts` bala.

**Vabastegi ha:**
`getCompany` az `queries.ts`, `updateCompany` az `update.ts`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
Underscore-prefix (`_request`) dar `GET` neshan mide parameter-e avval estefade nemishe — pattern-e TypeScript/ESLint-e sabet dar tamam-e in 11 route baraye `GET`/`POST`/`DELETE`-haiy ke body-e request nemikhanand.

---

## `app/api/admin/organizations/companies/[id]/deactivate/route.ts`

**Kar chie:**
Yek `POST` handler-e tanha, hich `GET`/`PATCH`. Path-e jodagane (`/deactivate`) be jaye `PATCH` ba body `{isActive: false}` amdi ast — chon deactivate ghavaed-e business-e khodesh dare (check-e "active projects") ke faghat toggle-e flag nist, ye action-e explicit ba nam-e khodesh behtar az PATCH-e generic ast. Body-e request kholan khande nemishavad — faghat `id` az params. Gate-e `requireOrganizationsActor()` ghabl az har chiz check mishavad, ba'd `deactivateCompany` mostaghiman seda mishavad va tamam-e ghavaed-e business (isActive check, active-projects count) dar khod-e service ejra mishavand — route-e API hich logic-e ezafe joz `try/catch`+`NextResponse.json` nadarad, kolan yek "thin wrapper" ast.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ company }` ba `isActive: false`, ya `CONFLICT` (active projects / already inactive) az `deactivateCompany`.

**Kojaha estefade mishe va che asari dare:**
Hich caller-e mostaghim dar in inventory (UI az Server Action estefade mikone, na az in route) — baraye API client-haye khareji.

**Vabastegi ha:**
`deactivateCompany` az `deactivate.ts`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
Hich `reactivate` counterpart dar hamin sath-e URL-e mostaghim vojood nadarad ke inja bashad — vali dar `route.ts`-e jodagane-ye zir hast, chon symmetric tarahi shode (deactivate va reactivate hardo route-e jodagane darand, na yeki dar `[id]/route.ts`).

---

## `app/api/admin/organizations/companies/[id]/reactivate/route.ts`

**Kar chie:**
Mosahabe-ye `deactivate/route.ts` bala, faghat `POST`, seda mizane `reactivateCompany(gate.actor, id)`. Hich body-e vaghei ra nemikhoone — faghat `id` az `ctx.params` (Promise, bayad `await` beshe) estekhraj mishavad. Kolle logic-e business (check-e `isActive === false` ghabl az reactivate) dar `reactivateCompany` (service) ast; in route faghat gate-e auth (`requireOrganizationsActor`) va error-mapping (`organizationsErrorResponse`) ra ezafe mikone. Hamun path-e URL-e "action-e explicit" (`/reactivate`, na `PATCH`) ke dar `deactivate/route.ts` didim, inja ham tekrar shode baraye consistency-e API.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ company }` ba `isActive: true`, ya `CONFLICT` (already active) / `NOT_FOUND`.

**Kojaha estefade mishe va che asari dare:**
Hich caller-e mostaghim dar in inventory. Interesting-e: `Department` va `Project` in-mananad "reactivate route"-e jodagane nadarand chon `Department` hich `reactivateDepartment` service-i nadarad va `Project` ham hamintor (chek `02`/`03` — nabud-e reactivate baraye in do).

**Vabastegi ha:**
`reactivateCompany`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
Company yagane entity dar CRM Admin ast ke ham `deactivate` ham `reactivate` route-e REST-e mostaghil darad — Project faghat `deactivate` darad (bedune reactivate route ya service), Department hich-kodum-e in do-ra be soorat-e route-e mostaghil nadarad (deactivate faghat az tarigh-e Server Action).

---

## `app/api/admin/organizations/departments/[id]/operators/route.ts`

**Kar chie:**
`GET` va `POST` baraye collection-e operator-haye yek dept-e mahsus. `GET` id-e dept ra az params migire, `listDepartmentOperators(gate.actor, id)` seda mizane, natije ra mostaghim `NextResponse.json(result)` mikone (`result` khodesh `{items, total}` ast). `POST` body-e JSON (bayad `{userId}` bashe) ra migire, `assignDepartmentOperator(gate.actor, id, body)` seda mizane, natije ra `{ operator }` (wrapped) ba status 201 barmigardune.

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{items, total}`. `POST(request, ctx)` → `{ operator }` (201).

**Kojaha estefade mishe va che asari dare:**
`DepartmentOperatorPanel` component mostaghiman az in route estefade nemikone (az Server Action `assignDepartmentOperatorAction` estefade mikone) — bazham in route baraye caller-e API-e biroon ast.

**Vabastegi ha:**
`assignDepartmentOperator`, `listDepartmentOperators`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
Bar khalaf-e `companies/route.ts` (ke `GET` bedune wrapper va `POST` ba wrapper mide), inja ham hamun asymmetry tekrar shode — in ye pattern-e consistent-e "list bedune wrapper, mutation ba wrapper" ast dar sarasar-e in 11 route, na ye khata-ye tasadofi.

---

## `app/api/admin/organizations/departments/[id]/operators/[userId]/route.ts`

**Kar chie:**
Faghat `DELETE`, ba `Ctx` shamel do param (`id`, `userId`). `removeDepartmentOperator(gate.actor, id, userId)` seda mishavad — in yek-e do route-i ast (ba `assignments/[assignmentId]/route.ts`) ke `Ctx` do-parametri darad be jaye yeki. Natije `{ operator }` (radif-e hazf-shode) barmigarde. Chon `params` inja `Promise<{id, userId}>` ast, `await ctx.params` bayad seda beshe ghabl az estekhraj-e do field — hardo id-e path-e URL (`/departments/[id]/operators/[userId]`) mostaghiman be argument-haye service map mishavand bedune tabdil ya validation-e ezafe dar sath-e route, chon `removeDepartmentOperator` khodesh hame-ye check-haye "vojood dashtan"/"last operator" ra dakhel-e transaction anjam midahad.

**Tabe va export haye asli:**
`DELETE(_request, ctx)` → `{ operator }`, ya `NOT_FOUND`/`CONFLICT` (last operator, last active operator, transaction conflict) az `removeDepartmentOperator`.

**Kojaha estefade mishe va che asari dare:**
`DepartmentOperatorPanel` dokme-ye "حذف" az Server Action `removeDepartmentOperatorAction` estefade mikone, na mostaghim az in route.

**Vabastegi ha:**
`removeDepartmentOperator` az `unassign.ts`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
`removeDepartmentOperator` (service) khodesh `Serializable` isolation + retry-loop darad (chek `02-departments-operators.md`) — agar do API client-e mostaghel hamzaman `DELETE` bezanand rooye do operator-e mokhtalef-e hamun dept, retry-logic-e dakhel-e service ta'min mikone hardo be dorosti "last operator" ra hesab konand, na race condition.

---

## `app/api/admin/organizations/projects/route.ts`

**Kar chie:**
Mosahabe-ye `companies/route.ts` baraye Project. `GET` filters az query-string (`Object.fromEntries(new URL(request.url).searchParams.entries())`) migire va `listProjects(gate.actor, filters)` seda mizane, natije mostaghim (bedune wrapper) `NextResponse.json` mishavad chon `listProjects` khodesh shape-e `{items,total,page,pageSize}` ra midahad. `POST` body-e JSON-e khaam (`unknown`) ra migire va `createProject(gate.actor, body)` seda mizane — hich validation-e sath-e route nist, Zod-e dakhel-e service (`projectCreateSchema`) tanha manba-e validation ast; movafaghiyat `{ project }` (wrapped) ba status 201 barmigarde.

**Tabe va export haye asli:**
`GET(request)` → list-e `{items, total, page, pageSize}`. `POST(request)` → `{ project }` (201).

**Kojaha estefade mishe va che asari dare:**
Hich UI mostaghim (Server Action estefade mishavad). Baraye API biroon.

**Vabastegi ha:**
`createProject`, `listProjects`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
`createProject` momken ast `CONFLICT` ("Project code already exists" ya "inactive company") throw kone — in route hich mapping-e mofassal-e Farsi-ye in errors ra nadarad (bar khalaf-e Server Action-e `04`), faghat `FA.CONFLICT` (generic) barmigardune.

---

## `app/api/admin/organizations/projects/[id]/route.ts`

**Kar chie:**
`GET` va `PATCH` baraye yek Project-e mahsus, mosahabe-ye `companies/[id]/route.ts`. `GET` (`_request` — parameter-e avval estefade nemishe) id ra az `ctx.params` migire va `getProject(gate.actor, id)` seda mizane, `{ project }` barmigardune, `NOT_FOUND` agar nabashe. `PATCH` body-e JSON ra migire va `updateProject(gate.actor, id, body)` seda mizane — partial update, faghat field-haye amade taghir mikonand. Hich `DELETE` handler nist chon Project hich-vaght hard-delete nemishavad, faghat soft-deactivate (route-e jodagane, zir).

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{ project }`. `PATCH(request, ctx)` → `{ project }`.

**Kojaha estefade mishe va che asari dare:**
Baraye API biroon, na UI-e dakheli.

**Vabastegi ha:**
`getProject`, `updateProject`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
Hich `DELETE` — Project hard-delete nemishavad, faghat deactivate az route-e jodagane.

---

## `app/api/admin/organizations/projects/[id]/deactivate/route.ts`

**Kar chie:**
Mosahabe-ye `companies/[id]/deactivate/route.ts`, faghat `POST`, seda mizane `deactivateProject(gate.actor, id)`. Body khande nemishavad — faghat `id` az `ctx.params`. Kolle logic-e ghayd-e business (count-e `assignments` bayad 0 bashe, count-e `siteVisits`-e active bayad 0 bashe) dar `deactivateProject` (service) ejra mishavad, na inja; in route faghat gate-e auth va tabdil-e error-e service be `NextResponse`-e monaseb ra anjam midahad, hamintor ke dar hame-ye 11 route-e in doc did shode.

**Tabe va export haye asli:**
`POST(_request, ctx)` → `{ project }` ba `isActive: false`, ya `CONFLICT` (active assignments, active site visits, already inactive) / `NOT_FOUND`.

**Kojaha estefade mishe va che asari dare:**
Baraye API biroon; UI az `ProjectHeader`→`deactivateProjectAction` estefade mikone.

**Vabastegi ha:**
`deactivateProject` az `deactivate.ts`.

**Noktee mohem:**
Bar khalaf-e Company, in-ja hich `reactivate/route.ts` mojaved nist chon `Project` hich service-e `reactivateProject`-i nadarad — agar niaz beshe proje-i dobare fa'al shavad, faghat az tarigh-e `updateProject`/DB-e mostaghim mishavad, na yek endpoint-e rasmi.

---

## `app/api/admin/organizations/projects/[id]/assignments/route.ts`

**Kar chie:**
`GET` va `POST` baraye collection-e tikhsis-haye yek proje. `GET` id-e proje ra az params migire va `listAssignmentsByProject(gate.actor, id)` seda mizane, natije bedune wrapper (`{items, total}`) barmigarde — `NOT_FOUND` agar proje vojood nadashte bashe. `POST` body-e JSON (bayad `{userId}` bashe) migire va `assignProjectMember(gate.actor, id, body)` seda mizane — hame-ye check-haye business (proje active, karmand active/payroll-active/gheyr-terminated, already-assigned) dakhel-e service anjam mishavand; movafaghiyat `{ assignment }` (ba `id` synthetic = `userId`) ba status 201 barmigarde.

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{items, total}`. `POST(request, ctx)` → `{ assignment }` (201).

**Kojaha estefade mishe va che asari dare:**
`ProjectAssignmentPanel` az Server Action `assignProjectMemberAction` estefade mikone, na mostaghim az in route.

**Vabastegi ha:**
`assignProjectMember`, `listAssignmentsByProject`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
`assignment` dar khoroji shamel `{ ...assignment, id: assignment.userId }` ast (chek `assign.ts`) — client-e API bayad in "synthetic id" ra bedanad ke vaghean `userId` ast, na ye ID-e mostaghel dar database.

---

## `app/api/admin/organizations/projects/[id]/assignments/[assignmentId]/route.ts`

**Kar chie:**
Faghat `DELETE`, `Ctx` do-parametri (`id`, `assignmentId`). `unassignProjectMember(gate.actor, id, assignmentId)` seda mishavad — comment-e service yadavari mikone `assignmentId` dar vaghe `userId` ast, chon `ProjectAssignment` composite-key darad va standalone id nadarad. Natije `{ assignment }` (radif-e hazf-shode) barmigarde. Hame-ye ghayd-haye business (check-e "in-progress site visit" ke mane' az hazf mishavad) dakhel-e `unassignProjectMember` (service) ejra mishavand, na dar in route — pattern-e "thin API wrapper" ke dar sarasar-e in 11 route tekrar shode: gate-e auth, seda zadan-e service, va tabdil-e natije/error be `NextResponse`.

**Tabe va export haye asli:**
`DELETE(_request, ctx)` → `{ assignment }`, ya `NOT_FOUND`/`CONFLICT` (in-progress site visit) az `unassignProjectMember`.

**Kojaha estefade mishe va che asari dare:**
`ProjectAssignmentPanel` dokme-ye "حذف" az Server Action `unassignProjectMemberAction`, na mostaghim.

**Vabastegi ha:**
`unassignProjectMember` az `unassign.ts`, `requireOrganizationsActor`/`organizationsErrorResponse`.

**Noktee mohem:**
Hardo route-e `[id]/assignments/[assignmentId]` va `departments/[id]/operators/[userId]` az yek sakhtar-e URL-e do-segment-i (`entity/[id]/sub-collection/[subId]`) peyravi mikonand — vali `[assignmentId]` dar vaghe hamun `[userId]` ast faghat esm-e param dar route-e path motafavet nam-gozari shode (barkhalaf-e operator-route ke sarih az `[userId]` estefade mikone) — in inconsistency-e nam-gozari mitune baraye developer-e jadid gomrah-konande bashad.
