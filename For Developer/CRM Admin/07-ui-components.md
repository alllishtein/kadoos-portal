# CRM Admin — UI components (ghesmat 7)

In 15 file (`components/organizations/*`) building block-haye UI-e safhat-e `06-ui-pages.md` hastand: table-ha (Server-safe, bedune "use client"), form-ha va panel-ha (client component-ha ke Server Actions-e `04-shared-actions-validations.md` ra seda mizanand). Ghalb-e in bakhsh optimistic-UI nist — hame-ye action-ha `await` mishavand va bad `router.refresh()` ya `redirect` seda zade mishavad ta safhe dobare az server data begire. Label-ha kamelan Finglish-an.

## `components/organizations/organization-links.tsx`

**Kar chie:**
Sade-tarin component-e in module: yek array-e sabet-e local (`LINKS`, se radif ba `href`/`label`/`code`/`description`) ra map mikone be se `Link` card ba layout-e grid (`md:grid-cols-3`). Hich prop nemigire, hich state, hich data-fetch — hame-ye ettelaat (matn-e Farsi, path-e URL, code-e drawing) mostaghiman dar khod-e component hardcode shode-and, na az DB ya CMS. Faghat namayesh-e navigation-e static ast baraye hub-e `organizations/page.tsx`; har card ba `hover:bg-paper-dim` highlight mishavad va shamel-e yek label-e Farsi (masalan "شرکت‌ها"), yek code-e monospace-e Latin (masalan "ORG-01"), va yek jomle-ye tozihi-e kootah ast.

**Tabe va export haye asli:**
`OrganizationLinks()` — component-e bedune prop, default-export nist (`export function`), render mikone se card ba code-haye `ORG-01`/`ORG-02`/`ORG-03`.

**Kojaha estefade mishe va che asari dare:**
Faghat dar `app/(app)/admin/organizations/page.tsx`. Agar route-e Companies/Projects/Departments taghir kone, in `href`-ha bayad dasti sync shavand — hich single-source-of-truth-e route-path dar in codebase baraye in URL-ha vojood nadarad.

**Vabastegi ha:**
`Link` az `next/link` faghat.

**Noktee mohem:**
`code` (`ORG-01` va gheyre) hamin code-ha hastand ke dar `SectionHeader` (`dwgNo` prop) dar safhat-e mortabet tekrar mishavand — masalan `ORG-01` inja va dar `companies/page.tsx` (`dwgNo="ORG-01"`) — in ye "drawing number" convention-e UI-e in system ast (mesle nemoodar-e mohandesi), na ID-e database-i.

---

## `components/organizations/organizations-pagination.tsx`

**Kar chie:**
Component-e moshtarak-e pagination baraye Companies va Projects (Departments pagination nadarad). `hrefFor(basePath, params, page)` yek helper-e local ast ke `URLSearchParams` az `params`-e mojood misaze, `page`/`pageSize` az an hazf mikone (ta khodesh dasti ezafe kone), va faghat agar `page > 1` an ra dobare set mikone (URL-e safhe-ye avval hich `?page=1` nadarad, tamiz-tar). Agar `total <= pageSize && page <= 1` (hame-ye radif-ha dar yek safhe jaa mishavand), component `null` barmigardune — hich UI-e pagination-e bihoode neshan dade nemishavad.

**Tabe va export haye asli:**
`OrganizationsPagination({ basePath, total, page, pageSize, params })` — render mikone shomaresh "N–M از T" va dokme-haye قبلی/بعدی (ya `span`-e disabled agar dar lebe bashi).

**Kojaha estefade mishe va che asari dare:**
`companies/page.tsx` va `projects/page.tsx` (do ja). Chon `Link` (na `<button onClick>`) ast, kolan server-rendered/SEO-friendly ast — hich JavaScript-e client-side baraye pagination lazm nist.

**Vabastegi ha:**
`Link` az `next/link` faghat — hich state, hich "use client".

**Noktee mohem:**
`hrefFor` `pageSize` ra faghat agar dar `params` mojood bashad (`if (params.pageSize)`) ezafe mikone — agar user `pageSize`-e default ra estefade kone (URL-e bedune `pageSize`), safhe-haye ba'di ham bedune `pageSize` khahand bood, va service (`companyListQuerySchema`) default-e `20` ra khodkar apply mikone — pas raftar sahih ast, faghat implicit.

---

## `components/organizations/company-table.tsx`

**Kar chie:**
Server-safe (na "use client") table-e list-e Company. Agar `items.length === 0`, `Alert` ba payam "شرکتی نیست" barmigardune. Vagarna table-e chahar-sotuni (نام، نوع، تعداد پروژه، وضعیت) render mikone — sotun-e "نام" shamel `nameEn` (agar mojood) dar zir-e nam-e Farsi be soorat-e monospace. `_count.projects` az select-e `companyListSelect` (`repository.ts` dar `01`) miad — bedune query-ye jodagane.

**Tabe va export haye asli:**
`type CompanyRow` — shape-e mored-niaz baraye render (subset-e `companyListSelect`). `CompanyTable({ items })`.

**Kojaha estefade mishe va che asari dare:**
`companies/page.tsx` faghat. Agar `companyListSelect` dar repository taghir kone (masalan `_count.projects` hazf beshe), TypeScript compile-error mide chon `CompanyRow` type digar match nemikone — in ye safety-net-e khodkar ast.

**Vabastegi ha:**
`Alert`, `Badge` (UI-e moshtarak), `COMPANY_KIND_LABELS_FA` az `lib/constants/organizations`.

**Noktee mohem:**
Type `CompanyRow` dar in file dobare tarif shode (na import az `companyListSelect`-e generated type) — agar shape-e vaghei-e `listCompanies` taghir kone bedune inke in type dasti sync beshe, TypeScript momken ast error bede ya (bishtar khatarnak) agar field-e ezafe bashe faghat sakit nadide gerefte mishavad (structural typing-e TS ejaze mide field-e ezafe dashte bashi).

---

## `components/organizations/company-form.tsx`

**Kar chie:**
"use client" form-e create/edit-e Company. State-e local baraye char field (`name`, `nameEn`, `kind`, `sortOrder`) + `error`/`success`/`loading`. `onSubmit` payload misaze (`nameEn: nameEn.trim() || null` — empty string be `null` tabdil mishavad ghabl az ersal, chon service `optionalNullableString` entezar dare), ba'd bar asas-e `mode`, `createCompanyAction` ya `updateCompanyAction(initial!.id!, payload)` ra seda mizane — `!` (non-null assertion) rooye `initial.id` farz mikone agar `mode === "edit"` bashe, `initial` hamishe mojood ast (contract-e implicit, na enforce-shode az TypeScript). Agar `result.ok === false`, `error` set mishavad. Dar `mode === "edit"` movafaghiyat-amiz, `success` set mishavad ("ذخیره شد.") — dar `mode === "create"`, hich success-message-i neshan dade nemishavad chon `createCompanyAction` khodesh `redirect()` mikone (safhe avaz mishavad ghabl az inke success state be chashm biad).

**Tabe va export haye asli:**
`CompanyForm({ mode, initial })` — `mode: "create" | "edit"`, `initial?: CompanyValues`.

**Kojaha estefade mishe va che asari dare:**
`companies/page.tsx` (create) va `companies/[id]/page.tsx` (edit). Agar `initial` dar `mode="edit"` napass shavad (bug-e caller), `initial!.id!` runtime-error mide (`Cannot read property 'id' of undefined`) — TypeScript in ra jelogiri nemikone chon `!` assertion majbur karde.

**Vabastegi ha:**
`Alert`, `Button`, `FormField`, `Input` (UI-e moshtarak), `createCompanyAction`/`updateCompanyAction`, `COMPANY_KIND_LABELS_FA`.

**Noktee mohem:**
`redirect()` dar Server Action (Next.js) az tarigh-e throw-e khas kar mikone — form-e client faghat `result` ra `await` mikone va agar `redirect` etefagh oftade bashe, `result` hargez be code-e ba'd az `await` nemireses (throw dar server, Next.js router in ra handle mikone) — pas check-e `if (result && !result.ok)` dar amal faghat baraye halat-e fail ejra mishavad, na baraye success-e create.

---

## `components/organizations/company-filters.tsx`

**Kar chie:**
Server-safe `<form method="get">` (na "use client", na `onSubmit` — submit-e mamoli-e HTML ke browser khodesh URL-e safhe ra ba query-string-e jadid avaz mikone va Next.js Server Component ra dobare bar asas-e `searchParams`-e jadid render mikone). Se filter: `q` (text input, `defaultValue` az `values.q`), `kind` (select az `COMPANY_KIND_LABELS_FA`, option-e "همه" baraye khali), `isActive` (select-e sabet true/false/hame). Hich state-e React vojood nadarad — `defaultValue` (na `value`) estefade shode ta form-e uncontrolled bemoone, chon safhe har submit dobare az server ba `values`-e jadid render mishavad. Dokme-ye "پاک کردن" ye `Link` sade be base-path (bedune query) ast, na reset-e form ya JavaScript.

**Tabe va export haye asli:**
`CompanyFilters({ values })` — `values: Record<string, string | undefined>` (mostaghim az `searchParams`).

**Kojaha estefade mishe va che asari dare:**
`companies/page.tsx`. Chon `method="get"` ast, submit safhe ra full-reload mikone (Next.js in ra be soorat-e client-navigation optimize mikone agar mojaz bashe) va `listCompanies` dobare bar asas-e query-e jadid seda mishavad.

**Vabastegi ha:**
`Link`, `COMPANY_KIND_LABELS_FA`.

**Noktee mohem:**
Hich JavaScript client-side baraye in form lazm nist — kolan HTML-native GET form ast, pas hata agar JS ghair-fa'al bashe, filter kar mikone (progressive enhancement-e khodkar-e Next.js/HTML).

---

## `components/organizations/company-header.tsx`

**Kar chie:**
"use client" — header-e safhe-ye detail ba dokme-ye deactivate/reactivate. `window.confirm(...)` ghabl az har do action (matn-e Farsi-ye motafavet baraye har kodum, matn-e deactivate hoshdar mide "faghat dar soorat-e nabud-e proje-ye fa'al mojaz ast"). Bad az movafaghiyat, `router.refresh()` (na re-fetch-e manual-e state) — in Next.js App Router ra majbur mikone Server Component-e parent ra dobare render kone ba data-ye taze az DB.

**Tabe va export haye asli:**
`CompanyHeader({ company })` — `company` shamel `id`/`name`/`nameEn`/`kind`/`sortOrder`/`isActive`/`_count.projects`.

**Kojaha estefade mishe va che asari dare:**
`companies/[id]/page.tsx` faghat. Agar `deactivateCompanyAction` `CONFLICT` bede (chon proje-ye active dare), `error` state neshan dade mishavad ba matn-e Farsi-e daghigh (az `conflictFa`), na generic.

**Vabastegi ha:**
`Alert`, `Badge`, `Button`, `deactivateCompanyAction`/`reactivateCompanyAction`, `COMPANY_KIND_LABELS_FA`.

**Noktee mohem:**
`window.confirm` (browser-native, blocking) estefade shode be jaye modal-e custom — sade-tarin rah, vali UX-e ghadimi/gheir-qabel-e style-dehi; in pattern dar tamam-e 15 component ke action-e destructive daran (deactivate, remove operator, unassign) tekrar shode.

---

## `components/organizations/department-table.tsx`

**Kar chie:**
Server-safe (bedune "use client") table-e list-e Department, shesh sotun (نام، شناسه، مدیر، اپراتورها، تیکت‌ها، وضعیت). Sotun-e "نام" yek `Link` be `departments/[id]` ast. `manager` nullable — agar `null` (dept bedune manager), "—" neshan dade mishavad, vagarna `manager.name ?? manager.mobile` (fallback-chain-e mo'mool-e in codebase baraye namayesh-e user). `slug` monospace ba `data-latin-nums="true"` (chon lahjaye latini/lowercase ast, na Farsi, va bayad hamishe be soorat-e a'dad/harf-e Latin render beshe, na Farsi/Arabic-indic digits). Agar `departments.length === 0`, `Alert` sade (bedune `title` prop, barkhalaf-e `CompanyTable`/`ProjectTable` ke `title` daran) — "دپارتمانی تعریف نشده است." neshan dade mishavad.

**Tabe va export haye asli:**
`type DepartmentRow` — subset-e `departmentListSelect`. `DepartmentTable({ departments })`.

**Kojaha estefade mishe va che asari dare:**
`departments/page.tsx` faghat. Hich pagination-e mortabet nist chon `departments/page.tsx` hame-ye dept-ha ra yekja migire (bedune limit).

**Vabastegi ha:**
`Alert`, `Badge` (UI-e moshtarak). Hich constant-e Farsi-e vijeh (chon Department hich enum-e label-dar mesle `CompanyKind` nadare).

**Noktee mohem:**
Sotun-e "تیکت‌ها" (`_count.tickets`) tedad-e KOLLE tiket-haye an dept ra neshan mide, na faghat tiket-haye BAZ — in momken ast gomrah-konande bashad chon `deactivateDepartment` faghat rooye tiket-haye ghair-CLOSED check mikone, dar hali ke adad-e in sotun shamel-e tiket-haye CLOSED ham hast.

---

## `components/organizations/department-form.tsx`

**Kar chie:**
"use client" — pichide-tarin form-e in module chon SLA-parsing-e local darad. `parseSlaHoursInput(raw)` string ra be `number | null | undefined` tabdil mikone: empty-string → `null` (hich SLA), non-integer ya khaarej-e range (1-8760) → `undefined` (ma'ni-ye "invalid", na "khali") — in tafavot bein-e `null` va `undefined` dar `onSubmit` check mishavad: agar `slaHours === undefined`, error-e Farsi-e local ("ساعات SLA باید عدد صحیح بین ۱ تا ۸۷۶۰ باشد، یا خالی.") neshan dade mishavad *ghabl* az inke request be server beravad — validation-e client-side-e ezafi rooy-e hamun rule-i ke server (`departmentUpdateSchema`) ham dare, baraye UX-e sari'-tar. `slug` field dar `mode="edit"` `disabled` ast (immutable bad az create — service ham in ra enforce mikone). `managerId` dropdown az `managers` prop (baraye har option, `ROLE_LABELS_FA[user.role]` kenar-e nam neshan dade mishavad).

**Tabe va export haye asli:**
`DepartmentForm({ mode, initial, managers })`.

**Kojaha estefade mishe va che asari dare:**
`departments/page.tsx` (create) va `departments/[id]/page.tsx` (edit, faghat vaghti `department.isActive`).

**Vabastegi ha:**
`Alert`, `Button`, `FormField`, `Input`, `createDepartmentAction`/`updateDepartmentAction`, `ROLE_LABELS_FA` az `lib/constants/roles`.

**Noktee mohem:**
Validation-e SLA (1-8760) dar in-ja copy-paste shode az schema-ye Zod-e server (`departmentCreateSchema`/`departmentUpdateSchema`) — do manba-e jodagane-ye "truth" baraye hamun rule; agar range dar server taghir kone (masalan max be 17520 — 2 sal), in file bayad dasti sync beshe vagarna client error-e ghalat mide dar hali ke server ghabul mikard.

---

## `components/organizations/department-operator-panel.tsx`

**Kar chie:**
"use client" — panel-e assign/remove-e operator-e dept, pichide-tarin panel-e in module. Do bakhsh-e conditional: form-e "افزودن اپراتور" (faghat agar `canManage && departmentIsActive && users.length > 0`, vagarna payam-haye motafavet baraye har halat: "دپارتمان غیرفعال" ya "کاربر باقی نمانده") va table-e operator-haye mojood (hamishe neshan dade mishavad, hata age khali — payam-e Alert-e تond/error "این دپارتمان اپراتور ندارد و تخصیص خودکار تیکت انجام نمی‌شود" — in tone-e `error` (na `info`) ast chon nabud-e operator dar amal baes-e mishkel-e amaliyati mishe (routing-e khodkar-e tiket kar nemikone)). Har radif-e table dokme-ye "حذف" darad (faghat agar `canManage`), ba `disabled={removingId === operator.userId || !departmentIsActive}` — yani hazf-e operator hata dar dept-e ghair-fa'al ham ghadaghan ast az UI (bar khalaf-e service ke in check ra ham dare — layer-e dovom-e defense).

**Tabe va export haye asli:**
`DepartmentOperatorPanel({ departmentId, departmentIsActive, canManage, operators, users })`.

**Kojaha estefade mishe va che asari dare:**
`departments/[id]/page.tsx` faghat. `formatPersianDate` baraye namayesh-e `createdAt` (tarikh-e Shamsi).

**Vabastegi ha:**
`Alert`, `Button`, `FormField`, `assignDepartmentOperatorAction`/`removeDepartmentOperatorAction`, `ROLE_LABELS_FA`, `formatPersianDate` az `lib/utils/persian-date`.

**Noktee mohem:**
Alert-e "operator ندارد" ba tone `error` render mishavad hata age `departmentIsActive === false` (dept-e deactivate-shode-i ke digar tiket-e baz nadare pas nabud-e operator moshkel-i nist) — in ye edge-case-e UI-e kuchak ke tone-e ghalat (hoshdar-e bihoode) neshan mide baraye dept-haye archived.

---

## `components/organizations/department-deactivate-button.tsx`

**Kar chie:**
"use client" — component-e sade-tarin baraye action-e destructive: agar `!isActive`, `null` barmigardune (hich chiz render nemikone — dept-e ghair-fa'al hich dokme-ye deactivate nemikhad, chon digar chizi baraye deactivate-kardan nist). Vagarna dokme-ye "غیرفعال‌سازی دپارتمان" render mishavad ba `window.confirm("دپارتمان غیرفعال شود؟ در صورت وجود تیکت باز، عملیات رد می‌شود.")` — payam-e sabet, na dynamic ba nam-e dept (bar khalaf-e `CompanyHeader`/`ProjectHeader` ke nam-e entity ra dar matn-e confirm migozarand). Agar user ta'yid kone, `deactivateDepartmentAction(departmentId)` seda mishavad, `error` state agar fail beshe set mishavad, va bad az movafaghiyat `router.refresh()` — hich `router.push`/redirect nist chon hamun safhe (detail) faghat state-esh avaz mishavad.

**Tabe va export haye asli:**
`DepartmentDeactivateButton({ departmentId, isActive })`.

**Kojaha estefade mishe va che asari dare:**
`departments/[id]/page.tsx` faghat, kenar-e `Badge`-e wazi'yat.

**Vabastegi ha:**
`Alert`, `Button`, `deactivateDepartmentAction`.

**Noktee mohem:**
Bar khalaf-e `CompanyHeader` va `ProjectHeader` ke deactivate/reactivate ra dakhel-e khodeshan darand, in yek component-e mostaghel-e jodagane ast faghat baraye deactivate — chon Department hich `reactivateDepartmentAction`-i nadarad (nabud-e reactivate dar sath-e service, chek `02`), in component ham natavaneste "toggle" bashe, faghat "one-way action".

---

## `components/organizations/project-table.tsx`

**Kar chie:**
Server-safe (bedune "use client") table-e list-e Project, mosahabe-ye sakhtari-e `CompanyTable` ama ba chahar sotun-e mokhtalef (نام، کد، شرکت، وضعیت). Sotun-e "نام" `Link` be `projects/[id]` ast. `code` nullable ast (proje-i ke code nadare) → "—" ba `font-mono`+`data-latin-nums` (chon code-e Latin ast). `company` nullable ast (proje-e bedune sherkat, mostaghim) → "—", vagarna `company.name` (matn-e Farsi). Agar `items.length === 0`, `Alert` ba `title="پروژه‌ای نیست"` va matn "با این فیلتر موردی یافت نشد." — hamun payam-e `CompanyTable` faghat ba "پروژه" be jaye "شرکت".

**Tabe va export haye asli:**
`type ProjectRow`, `ProjectTable({ items })`.

**Kojaha estefade mishe va che asari dare:**
`projects/page.tsx` faghat.

**Vabastegi ha:**
`Alert`, `Badge`.

**Noktee mohem:**
Bar khalaf-e `CompanyTable` (ke `_count.projects` neshan mide), in table hich `_count` (assignments, site visits) neshan nemidahad — in a'dad faghat dar `ProjectHeader` (safhe-ye detail) mojoodand, na dar list-e safhe-ye avval.

---

## `components/organizations/project-form.tsx`

**Kar chie:**
"use client" — form-e create/edit-e Project. Nokte-ye khas: `companyOptions` logic — dropdown-e "شرکت" be tore pish-farz faghat sherkat-haye `isActive` ra neshan mide (`activeCompanies`), VALI agar `mode === "edit"` va `initial.companyId` be yek sherkat-e ghair-fa'al eshare kone (proje ghablan be sherkat-i vasl bood ke ba'dan deactivate shode), an sherkat-e khas ham be list ezafe mishavad (label-esh "(غیرفعال)" migire) — in UX ta'min mikone edit-form crash nakone ya sherkat-e feli-e proje ra naposhune, dar hali ke sherkat-haye ghair-fa'al-e digar (ke rabeti be in proje nadarand) hamchenan az dropdown pinhan-and.

**Tabe va export haye asli:**
`ProjectForm({ mode, companies, initial })` — `companies: CompanyOption[]` (natije-ye `listCompanies`, map-shode be shekl-e sade-tar dar safhe-ye parent).

**Kojaha estefade mishe va che asari dare:**
`projects/page.tsx` (create) va `projects/[id]/page.tsx` (edit).

**Vabastegi ha:**
`Alert`, `Button`, `FormField`, `Input`, `createProjectAction`/`updateProjectAction`.

**Noktee mohem:**
`code`/`caseNumber` field-ha `data-latin-nums="true"` darand (attribute-e UI-e in codebase baraye force-kardan-e namayesh-e a'dad-e Latin be jaye Farsi/Arabic-indic) — in ye convention-e sarasari-e in system ast baraye ID/code-haye technical, na baraye label-haye ensani.

---

## `components/organizations/project-filters.tsx`

**Kar chie:**
Mosahabe-ye `CompanyFilters`, GET-form-e sade (Server-safe, hich "use client") ba se filter: `q` (text input, jost-o-ju rooye chahar field-e `name`/`code`/`caseNumber`/`zone` dar khod-e service `listProjects`, na inja), `companyId` (select az `companies` prop — list-e sherkat-haye active baraye filter-kardan-e proje-ha bar asas-e sherkat), va `isActive` (select-e sabet true/false/hame). Hamun mekanizm-e `defaultValue`-e uncontrolled va submit-e native-e HTML (`method="get"`) ke dar `CompanyFilters` didim, bedune JavaScript-e ezafe baraye khod-e filter-kardan.

**Tabe va export haye asli:**
`ProjectFilters({ values, companies })`.

**Kojaha estefade mishe va che asari dare:**
`projects/page.tsx` faghat.

**Vabastegi ha:**
`Link` faghat — hich constant-e enum (Project hich `kind`-e mananad Company nadare).

**Noktee mohem:**
`companies` (baraye dropdown-e filter) hamun list-e `listCompanies({pageSize:100})` ast ke bara-ye `ProjectForm` ham estefade mishavad — do component-e mokhtalef hamun data-ye vahed-e "100 sherkat-e avval" ra migirand, pas agar sherkat-e bishtar-i vojood dashte bashad, ham filter ham form-e create hamzaman mahdud mishavand.

---

## `components/organizations/project-header.tsx`

**Kar chie:**
"use client" — mosahabe-ye `CompanyHeader` — namayesh-e ettelaat-e sar-safhe + dokme-ye deactivate (faghat deactivate, chon Project hich `reactivate` action-i nadare — barkhalaf-e Company ke hardo dare). `dl`-e ettelaat 5-radif-i (شرکت، شماره پرونده، منطقه، تخصیص‌ها، بازدیدها) — do adad-e akhar `_count.assignments`/`_count.siteVisits` hastand ke az `projectDetailSelect` miayand, bedune query-e jodagane. `onDeactivate` `window.confirm` ba matn-e dynamic (shamel-e `project.name`) neshan midahad va hoshdar mide ke agar tikhsis ya bazdid-e fa'al vojood dashte bashad, amaliyat rad mishavad — in payam pishapish do ghayd-e service-e `deactivateProject` ra be user migoyad. Bad az movafaghiyat `router.refresh()`.

**Tabe va export haye asli:**
`ProjectHeader({ project })`.

**Kojaha estefade mishe va che asari dare:**
`projects/[id]/page.tsx` faghat.

**Vabastegi ha:**
`Alert`, `Badge`, `Button`, `deactivateProjectAction`.

**Noktee mohem:**
Payam-e confirm ("در صورت وجود تخصیص یا بازدید فعال، عملیات رد می‌شود") sarih har do ghayd-e service (`deactivateProject` — assignments AND site visits) ra pishapish be user migoyad, jelogiri az talash-e bihoode.

---

## `components/organizations/project-assignment-panel.tsx`

**Kar chie:**
Mosahabe-ye `DepartmentOperatorPanel` baraye Project — form-e "افزودن کارمند" (faghat agar `canManage && projectIsActive && employees.length > 0`) va table-e assignment-haye mojood (شماره پرسنلی، واحد/dept az `employeeProfile`, تاریخ). Har radif dokme-ye "حذف" (`removingId === assignment.id` — in `id` hamun `userId` ast, chon `assignment.id` az `unassignProjectMemberAction(projectId, assignment.id)` bar migardune). Payam-e confirm-e hazf az `assignment.user.name ?? employeeProfile?.employeeNumber ?? mobile` (fallback chain-e se-marhale-i baraye "behtarin label-e mojood").

**Tabe va export haye asli:**
`ProjectAssignmentPanel({ projectId, projectIsActive, canManage, assignments, employees })`.

**Kojaha estefade mishe va che asari dare:**
`projects/[id]/page.tsx` faghat.

**Vabastegi ha:**
`Alert`, `Button`, `FormField`, `assignProjectMemberAction`/`unassignProjectMemberAction`, `formatPersianDate`.

**Noktee mohem:**
Dropdown-e "افزودن کارمند" (bar khalaf-e `DepartmentOperatorPanel` ke option-e disabled-e "انتخاب کاربر" darad) hich placeholder-e disabled nadarad — `useState(employees[0]?.userId ?? "")` avalin karmand ra be soorat-e pish-farz select mikone, pas agar user faramoosh kone dropdown ra avaz kone, be eshtebah avalin karmand-e list assign mishavad be jaye "hich intekhab nashode".
