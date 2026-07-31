# CRM Admin — UI pages (ghesmat 6)

In 7 Server Component-e safhe (`page.tsx`) zir-e `app/(app)/admin/organizations/` UI-e asli-e CRM Admin ra misazand. Hame-shan yek pattern-e sabet darand: `requireAuth()` → sakht-e `actor` az `user` → `hasCrmAdminAccess(actor)` check + `redirect("/dashboard")` agar false → khandan-e data (bevasete-ye service-haye `01`/`02`/`03`) → render-e component-haye `07-ui-components.md`. Cross-link: hich safhe mostaghim az API route-ha (`05`) estefade nemikone, tamam-e khandan-ha mostaghiman az service-ha ast (Server Component pattern-e Next.js). Label-ha kamelan Finglish-an.

## `app/(app)/admin/organizations/page.tsx`

**Kar chie:**
Safhe-ye "hub" — sade-tarin safhe-ye in module. Ba `requireAuth()` shorou' mishavad, `actor` az `{id, role, appRoleId}`-e user misaze, ba'd `hasCrmAdminAccess(actor)` check mikone va agar false bashad `redirect("/dashboard")` mizane ghabl az render-e har chiz — pas in gate ghabl az hame-ye rendering ejra mishavad, na be soorat-e conditional dar JSX. Bad az obur az gate, faghat `SectionHeader` (unvan "سازمان‌ها", `dwgNo="ORG-00"`) va component `OrganizationLinks` (se card-e link be companies/projects/departments) render mikone. Hich data-fetch-e digar-i (query-e DB) anjam nemide — sarf-navigation-hub ast, na dashboard-e data-dar; a'dad/count-ha faghat dar zir-safhat (companies/projects/departments) mibinim.

**Tabe va export haye asli:**
`metadata: Metadata` — `{ title: "سازمان‌ها" }`. `OrganizationsHubPage()` — default export, async Server Component.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/organizations`. Nokte-ye vorod baraye admin-haee ke mikhahand be Companies/Projects/Departments beravand. Agar `hasCrmAdminAccess` inja false bede, user mostaghiman be `/dashboard` redirect mishavad ghabl az inke `OrganizationLinks` render beshe — pas link-haye bala hich-vaght baraye user-e bi-ejaze qabel-mosahede nistand.

**Vabastegi ha:**
`OrganizationLinks` (component), `SectionHeader` (UI-e moshtarak), `requireAuth`, `hasCrmAdminAccess`.

**Noktee mohem:**
Permission check-e in safhe (`hasCrmAdminAccess`) hamun se-permission-e OR-shode-ye `04-shared-actions-validations.md` ast — agar user faghat `org.departments` dashte bashad (na `org.companies`/`org.projects`), baz ham hame-ye se card ra mibine, hata age nemitune vared-e do-taye digar beshe (chon safhat-e dakheli-e Companies/Projects khodeshan dobare hamin check-e vahed ra anjam midahand, na check-e mojaza).

---

## `app/(app)/admin/organizations/companies/page.tsx`

**Kar chie:**
Safhe-ye list+filter+create-e Company. Bad az gate-e amn, `searchParams` (Promise, bayad `await` beshe — Next.js-e in nasl) khande mishavad, `createMode = params.create === "1"` (query-param-e sade baraye toggle-e form-e create, na state-e client). `listCompanies(actor, {page, pageSize, q, kind, isActive})` seda mishavad ba hamun raw-e query-string (bedune parse-e ghabli — parse dar khod-e service ba Zod anjam mishavad). Layout: header ba dokme-ye "بازگشت" va "شرکت جدید" (ya "لغو ایجاد" agar dar createMode bashim), form-e create (conditional), `CompanyFilters`, `CompanyTable`, `OrganizationsPagination`.

**Tabe va export haye asli:**
`metadata` — `{ title: "شرکت‌ها" }`. `CompaniesPage({ searchParams })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/organizations/companies`. Query-string (`?create=1&page=2&q=...`) hamechizi ast — hich client-state baraye filter/pagination/create-mode vojood nadarad, kolan URL-driven (SSR-friendly, back-button-friendly). Agar `listCompanies` throw kone (masalan query-e ghalat), Next.js error boundary migire chon in safhe hich try/catch nadarad — safhe be error-page-e generic mire.

**Vabastegi ha:**
`CompanyFilters`, `CompanyForm`, `CompanyTable`, `OrganizationsPagination` (component-ha), `requireAuth`, `listCompanies`, `hasCrmAdminAccess`.

**Noktee mohem:**
Safhe hich try/catch nadarad rooye `listCompanies` — agar Zod validation dar service fail beshe (masalan `pageSize` bishtar az 100 dar URL), `CrmAdminServiceError("VALIDATION")` throw mishavad va Server Component-e Next.js in ra be onvan un-caught error migire (error boundary/500), na payam-e monaseb-e Farsi — barkhalaf-e Server Action-ha ke `mapError` daran.

---

## `app/(app)/admin/organizations/companies/[id]/page.tsx`

**Kar chie:**
Safhe-ye jozeiat+edit-e yek Company. `getCompany({ id: user.id, role: user.role }, id)` seda mishavad — inja `actor` be jaye `{id, role, appRoleId}`-e kamel, faghat `{id, role}` sakhte mishavad (bedune `appRoleId`) — in ye inconsistency-e local-e in safhe ast, chon baghiye-ye safhat hamishe se-field-e kamel misazand. Render: `SectionHeader` ba `company.name` be onvan title, `CompanyHeader` (namayesh + deactivate/reactivate button), `CompanyForm` (mode="edit"), va agar `company.projects.length > 0`, list-e link-haye proje-haye mortabet (mostaghim az `company.projects`, na az `listProjects` jodagane — chon `companyDetailSelect` ghablan in-ha ra include karde).

**Tabe va export haye asli:**
`metadata` — `{ title: "جزئیات شرکت" }`. `CompanyDetailPage({ params })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/organizations/companies/[id]`. Link-haye "پروژه‌های مرتبط" karbar ra be `projects/[id]/page.tsx` mibarand. Agar `getCompany` `NOT_FOUND` throw kone (id-e nadorost dar URL), safhe crash mikone (error boundary), na 404-e monaseb — hich `notFound()`-e Next.js seda zade nemishavad.

**Vabastegi ha:**
`CompanyForm`, `CompanyHeader`, `getCompany`, `hasCrmAdminAccess`.

**Noktee mohem:**
`actor` inja `{ id: user.id, role: user.role }` ast bedune `appRoleId` — chon `getCompany` dakhelesh `assertCrmAdminAccess(actor)` seda mizane va an be `hasAnyPermission` mide ke agar RBAC matrix-e ADR-037 az `appRoleId` estefade kone, in safhe (barkhalaf-e baghiye) momken ast fallback-e ghalat-tar-e "legacy role" begire be jaye "AppRole matrix"-e daghigh — ye bug-e ehtemali-e latent (behtar ast `appRoleId: user.appRoleId` ham ezafe beshe, mesle safhat-e digar).

---

## `app/(app)/admin/organizations/departments/page.tsx`

**Kar chie:**
Safhe-ye list+create-e Department — hich filter/pagination nadarad (barkhalaf-e Companies/Projects) chon `listDepartments` khodesh hich param nemigire. `createMode` mosahabe-ye companies. `Promise.all([listDepartments(actor), createMode ? listAssignableManagers(actor) : Promise.resolve([])])` — behine-sazi: `listAssignableManagers` (query-e digar-e DB) faghat vaghti createMode active ast seda zade mishavad, na hamishe — jelogiri az query-e bihoode vaghti user faghat list ra mibinad.

**Tabe va export haye asli:**
`metadata` — `{ title: "دپارتمان‌ها" }`. `DepartmentsPage({ searchParams })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/organizations/departments`. `DepartmentTable` list ra render mikone, `DepartmentForm` (create mode) form-e sakht-e dept-e jadid.

**Vabastegi ha:**
`DepartmentForm`, `DepartmentTable`, `listAssignableManagers`, `listDepartments` (in do az do file-e mokhtalef miayand: `departments/queries.ts` va `operators/queries.ts`), `hasCrmAdminAccess`.

**Noktee mohem:**
`listDepartments` mostaghim az `operators/queries.ts` import mishavad (na az `departments/queries.ts` — chon an file faghat `listAssignableManagers` darad) — in namune-ye digar-i az sakhtar-e ghayr-motasel-e folder-haye `departments/` va `operators/` ke dar `02-departments-operators.md` ham eshare shode.

---

## `app/(app)/admin/organizations/departments/[id]/page.tsx`

**Kar chie:**
Pichide-tarin safhe-ye detail — `Promise.all` char query-e movazi: `getDepartment`, `listDepartmentOperators`, `listAssignableOperatorUsers`, `listAssignableManagers`. Render: header ba `nameFa` va `slug` (monospace, `data-latin-nums`), `Badge` (فعال/غیرفعال), `DepartmentDeactivateButton`, va agar `department.isActive`, `DepartmentForm` (edit — chon dept-haye ghair-fa'al edit-napazir hastand az UI). Dar akhar `DepartmentOperatorPanel` ba `canManage={await hasCrmAdminAccess(actor)}` — in bar-resi-ye dovom-e permission (dobare check-e hamun chizi ke bala redirect kard) faghat baraye pass-kardan-e boolean be component-e client ast, na security-relevant (agar bala redirect nashode, hamishe true khahad bood inja).

**Tabe va export haye asli:**
`metadata` — `{ title: "دپارتمان" }`. `DepartmentDetailPage({ params })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/organizations/departments/[id]`. `DepartmentOperatorPanel` mostaghiman az in safhe operator-ha ra migire va action-haye assign/remove seda mizane.

**Vabastegi ha:**
`DepartmentDeactivateButton`, `DepartmentForm`, `DepartmentOperatorPanel`, `Badge`, `getDepartment`+`listAssignableOperatorUsers`+`listDepartmentOperators` (az `operators/queries.ts`), `listAssignableManagers` (az `departments/queries.ts`), `hasCrmAdminAccess`.

**Noktee mohem:**
`await hasCrmAdminAccess(actor)` dakhel-e JSX (`canManage={await hasCrmAdminAccess(actor)}`) — in call-e dovom-e hamun tabe-i ast ke bala baraye redirect check shode; dar Server Component-e async in mojaz ast vali means do bar RBAC resolve dar yek request ejra mishavad (na cached mesle `getCurrentUser`), latency-e kam-e ezafi.

---

## `app/(app)/admin/organizations/projects/page.tsx`

**Kar chie:**
Mosahabe-ye `companies/page.tsx` baraye Project — list+filter+create, ba hamun `createMode = params.create === "1"` (query-param-e URL-driven). `Promise.all([listProjects(actor, {page, pageSize, q, companyId, isActive}), listCompanies(actor, {page:1, pageSize:100})])` — list-e Company (ta 100 ta) hamishe (na faghat dar createMode) khande mishavad chon ham `ProjectForm` (create) ham `ProjectFilters` be an niaz darand baraye dropdown-e "select company"; in bar khalaf-e `departments/page.tsx` ast ke `listAssignableManagers` ra faghat dar `createMode` migire, chon dar Departments faghat form-e create be an list niaz dare, na filter-ha. Layout mosahabe: header ba dokme-haye "بازگشت"/"پروژه جدید"/"لغو ایجاد"، form-e create-e conditional, `ProjectFilters`, `ProjectTable`, `OrganizationsPagination`.

**Tabe va export haye asli:**
`metadata` — `{ title: "پروژه‌ها" }`. `ProjectsPage({ searchParams })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/organizations/projects`. Agar shomare-ye Company-haye active az 100 bishtar beshe, dropdown-e select-company dar in safhe truncate mishavad (hamun mahdudiyat-e `pageSize` max ke dar `01` eshare shode).

**Vabastegi ha:**
`ProjectFilters`, `ProjectForm`, `ProjectTable`, `OrganizationsPagination`, `listCompanies`, `listProjects`, `hasCrmAdminAccess`.

**Noktee mohem:**
Bar khalaf-e `departments/page.tsx` ke `listAssignableManagers` ra faghat dar `createMode` migire, in safhe `listCompanies` ra hamishe migire (chon `ProjectFilters` — na faghat form — be an niaz dare baraye dropdown-e filter). Behine-sazi-e "faghat vaghti create mode" inja sadegh nist.

---

## `app/(app)/admin/organizations/projects/[id]/page.tsx`

**Kar chie:**
Safhe-ye detail-e Project. `Promise.all` chahar query: `getProject`, `listCompanies` (100 ta, baraye dropdown-e edit), `listAssignmentsByProject`, `listAssignableEmployees`. Render: `ProjectHeader` (namayesh + deactivate), `ProjectAssignmentPanel` (assign/unassign karmand, `canManage={await hasCrmAdminAccess(actor)}`), va dar akhar `ProjectForm` (mode="edit" — hamishe namayesh dade mishavad, bar khalaf-e Department ke edit form faghat vaghti active ast neshan dade mishe; proje-haye ghair-fa'al ham hanooz form-e edit daran).

**Tabe va export haye asli:**
`metadata` — `{ title: "جزئیات پروژه" }`. `ProjectDetailPage({ params })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/organizations/projects/[id]`. `ProjectAssignmentPanel` mostaghiman az in safhe assignment-ha va employee-haye ghabel-e ezafe ra migire.

**Vabastegi ha:**
`ProjectAssignmentPanel`, `ProjectForm`, `ProjectHeader`, `listAssignableEmployees`+`listAssignmentsByProject` (az `assignments/queries.ts`), `listCompanies`, `getProject`, `hasCrmAdminAccess`.

**Noktee mohem:**
Bar khalaf-e Department-detail-page (form-e edit faghat vaghti `isActive`), inja `ProjectForm` (edit) bedune sharte-ye `project.isActive` render mishavad — yani proje-ye ghair-fa'al ra mishavad az UI edit kard (name/code/zone/company), dar hali ke `updateProject` (service) hich check-e "must be active" nadarad — in consistent ast ba service, vali inconsistent ba UX-e Department (ke edit-e dept-e ghair-fa'al ra pinhan mikone).
