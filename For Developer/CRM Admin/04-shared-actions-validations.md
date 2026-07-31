# CRM Admin — shared helpers, actions, validations, constants (ghesmat 4)

In file-ha "glue layer"-e CRM Admin hastand: RBAC gate-e moshtarak, error type, `Actor` type-e moshtarak (ke ghair-montazere dar Tickets module zendegi mikone), Server Actions, Zod schema-ha, constant-haye label-e Farsi, va helper-e mostaghim baraye API route-ha. Cross-link: hame-ye service-haye `01`/`02`/`03` az `permissions.ts`/`errors.ts` estefade mikonand; API route-ha (`05-api-routes.md`) az `lib/api/organizations.ts` estefade mikonand. Label-ha kamelan Finglish-an.

## `lib/services/crm-admin/permissions.ts`

**Kar chie:**
In file yagane nokte-ye vorodi-e RBAC baraye tamam-e CRM Admin ast. `hasCrmAdminAccess(actor)` az `hasAnyPermission` (permission matrix-e ADR-037) check mikone actor se permission-e `org.companies`, `org.projects`, ya `org.departments` az anha ra dashte bashad — agar hich-kodum nabashe, dastresi rad mishavad; hich tafavot-e granular bein-e "faghat companies" va "faghat projects" dar tabe-haye service vojood nadarad, ba'zi az anha (masalan `createCompany`) az hamin tabe-ye vahed estefade mikonand hata agar mantaghan bayad faghat `org.companies` check konand — in yani agar user `org.projects` dashte bashad vali `org.companies` nadashte bashad, hanooz mitune company besaze. `assertCrmAdminAccess(actor)` wrapper-e throw-konande ast: agar `hasCrmAdminAccess` false bede, `CrmAdminServiceError("Forbidden", "FORBIDDEN")` throw mikone — in tabe dar avval-e hame-ye 20+ tabe-ye service (`01`/`02`/`03`) seda zade mishavad. Hamchenin `canAccessCrmAdmin(role)` (sync, deprecated) vojood dare ke faghat `role === "SUPER_ADMIN" || role === "HR_MANAGER"` check mikone — bazmande-ye pish az RBAC matrix-e ADR-037, hich caller-i dar in inventory anra seda nemizane.

**Tabe va export haye asli:**
`canAccessCrmAdmin(role)` — `@deprecated`, sync, boolean. `hasCrmAdminAccess(actor)` — async, boolean, check-e `org.companies`/`org.projects`/`org.departments`. `assertCrmAdminAccess(actor)` — async, `void` ya throw `CrmAdminServiceError("FORBIDDEN")`.

**Kojaha estefade mishe va che asari dare:**
`assertCrmAdminAccess` dar tamam-e 15+ service-e `companies/*`, `departments/*`, `operators/*`, `projects/*`, `assignments/*` seda zade mishavad — in tanha layer-e authorization-e vaghei baraye CRM Admin ast. `hasCrmAdminAccess` dar UI (`organizations/page.tsx` va zir-safhat) baraye redirect-e page-level, va dar `department-operator-panel`/`project-assignment-panel` (be onvan `canManage`) baraye neshan/pinhan-e dokme-haye modiriyat. Agar in tabe eshtebah `true` bargardune, kolle CRM Admin (companies + departments + projects) baz mishavad hata agar actor faghat bayad be yeki dastresi dashte bashe.

**Vabastegi ha:**
`hasAnyPermission` az `lib/auth/permissions/resolve` (RBAC matrix-e ADR-037). `Actor` type az `lib/services/crm/visibility` (jaee gheir-montazere baraye in module). `CrmAdminServiceError` az `./errors`.

**Noktee mohem:**
Hich tafkik-e granular-e "companies vs departments vs projects" dar sath-e service vojood nadarad — se permission dar `hasAnyPermission` OR mishavand, na AND ya per-domain check. Agar dar ayande niaz beshe ke masalan yek naghsh faghat `org.departments` dashte bashad va nemitune company besaze, kolle module bayad refactor beshe ta har service-e mahsus permission-e mahsus-e khodesh ra check kone, na yek `assertCrmAdminAccess`-e vahed.

---

## `lib/services/crm-admin/errors.ts`

**Kar chie:**
Yek class-e error-e sabet, `CrmAdminServiceError extends Error`, ba do field: `message` (payam-e Engelisi, baraye developer/log) va `code` (union-e sabet: `FORBIDDEN`/`NOT_FOUND`/`VALIDATION`/`CONFLICT`/`UNAUTHORIZED`). Kolle module-e CRM Admin (ghair az throw-haye khaam-e Prisma) az hamin yek class estefade mikone — in yani caller-ha (action-ha, API route-ha) mitavanand ba `instanceof CrmAdminServiceError` check konand va `error.code` ra be HTTP status ya payam-e Farsi map konand, be jaye parse-e string-e message. `message` inja Engelisi ast va tarjome-ye Farsi jodagane dar `lib/actions/organizations.ts` (`FA`/`conflictFa`) va `lib/api/organizations.ts` (`FA`) anjam mishavad — do copy-ye jodagane-e mapping.

**Tabe va export haye asli:**
`class CrmAdminServiceError extends Error` — constructor `(message: string, code: "FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "CONFLICT" | "UNAUTHORIZED")`, `this.name = "CrmAdminServiceError"`.

**Kojaha estefade mishe va che asari dare:**
Har 15+ service-e `01`/`02`/`03` in class ra throw mikone. `lib/actions/organizations.ts` (`mapError`) va `lib/api/organizations.ts` (`organizationsErrorResponse`) hardo `instanceof CrmAdminServiceError` check mikonand — agar service-e jadid-i ye `Error` mamoli (na `CrmAdminServiceError`) throw kone, be jaye payam-e monaseb, user "خطای سرور" (INTERNAL/500) mibinad.

**Vabastegi ha:**
Hich — pure TypeScript, hich import az Prisma ya Next.js.

**Noktee mohem:**
`message` (Engelisi) dar `conflictFa()` (action-ha) ba `.includes("...")` (substring match) barresi mishavad baraye entekhab-e payam-e Farsi-e monaseb — agar text-e `message` dar yek service taghir kone (masalan "already inactive" be "is already inactive" avaz beshe), `conflictFa` digar match nemikone va fallback-e generic-e "تعارض داده" neshan dade mishavad be jaye payam-e daghigh. In coupling-e string-based-e shekanande ast bein-e service-error-message va UI-error-message.

---

## `lib/services/crm/visibility.ts`

**Kar chie:**
In file (dar `lib/services/crm/`, na `crm-admin/`) asasan mahal-e tarif-e type `Actor` (`{ id, role, appRoleId? }`) ast ke tamam-e CRM Admin (va Tickets) az an estefade mikonand — ba vojood-e in ke mohtava-ye asli-e in file mostaghiman marbut be Tickets ast (`ticketWhereForRole`, `canViewTicket`, `canReassignTicket`, `canMutateTicketStatus`, `canCreateTicket`, `hasTicketListAccess`) na be Company/Department/Project. Baraye CRM Admin, tanha chizi ke vaghean estefade mishavad export-e `Actor` ast. `ticketWhereForRole` khodesh az `DEPARTMENT_SLUGS` (constant-e CRM Admin, dar `04` hamin doc) estefade mikone baraye fallback-e "general inbox" — pas ye vabastegi-ye do-tarafe-ye zaeef bein-e Tickets visibility va CRM Admin constants vojood dare.

**Tabe va export haye asli:**
`type Actor` — `{ id: string; role: Role; appRoleId?: string | null }` — in shape dar hame-ye tabe-haye CRM Admin (`createCompany(actor, ...)` va gheyre) be onvan parameter-e avval estefade mishavad. `ticketWhereForRole`, `canViewTicket`, `canReassignTicket`, `canMutateTicketStatus`, `canCreateTicket`, `canCreateTicketSync` (`@deprecated`), `hasTicketListAccess` — hame marbut be Tickets, na CRM Admin.

**Kojaha estefade mishe va che asari dare:**
Har file-e in inventory ke `import type { Actor } from "@/lib/services/crm/visibility"` mizane (taghriban tamam-e service-ha) — agar shape-e `Actor` taghir kone (masalan `appRoleId` hazf beshe), tamam-e CRM Admin va Tickets hamzaman shekast mikhorand chon type-e moshtarak ast.

**Vabastegi ha:**
`hasPermission`/`hasAnyPermission` az RBAC resolve, `DEPARTMENT_SLUGS` az `lib/constants/departments` (yeki az panj file-e "Actions/API" dar hamin doc), `findUserDepartmentIds` az Tickets repository.

**Noktee mohem:**
Nam-gozari-ye in file ("crm/visibility") va mahal-esh ("`lib/services/crm/`", jodagane az "`lib/services/crm-admin/`") momken ast gomrah-konande bashad — developer-i ke donbal-e "visibility rule-haye Company/Project" migarde momken ast in file ra peida kone va farz kone marbut be Company/Project ast, dar hali ke faghat `Actor` type-esh baraye CRM Admin karbord dare va baghiye-ye mohtava faghat baraye Tickets ast.

---

## `lib/actions/organizations.ts`

**Kar chie:**
"use server" Server Actions-e CRM Admin — 12 action (`createCompanyAction`, `updateCompanyAction`, `deactivateCompanyAction`, `reactivateCompanyAction`, `createProjectAction`, `updateProjectAction`, `deactivateProjectAction`, `assignProjectMemberAction`, `unassignProjectMemberAction`, `createDepartmentAction`, `updateDepartmentAction`, `deactivateDepartmentAction`, `assignDepartmentOperatorAction`, `removeDepartmentOperatorAction`). Har action pattern-e sabet dare: (1) `actor()` helper `requireAuth()` seda mizane va `{ id, role, appRoleId }` misaze, (2) service-e mortabet (az `03`/`02`/`01`) seda mishavad, (3) `revalidateOrganizations(opts)` — chahar path-e sabet (`/admin/organizations`, `/companies`, `/projects`, `/departments`) hamishe revalidate mishavand + path-e detail-e mahsus agar id amade bashad + `revalidateDashboardCache()` (dashboard KPI-ha ham dobare mahasebe mishavand). Se action-e `create*` bad az movafaghiyat `redirect()` be safhe-ye jozeiat mikonand (na return-e ok — Next.js `redirect` throw mikone internally); baghiye `{ ok: true, data }` barmigardanand. `mapError` markazi hame-ye khata-ha ra be `OrganizationsActionResult` (`{ok:false, code, message}`) tabdil mikone: `UnauthorizedError` → 401-mananad, `CrmAdminServiceError` → code-e khodesh + `conflictFa(message)` agar CONFLICT bashe (substring-matching-e tafsili baraye ~15 no' payam-e mokhtalef), digar khataha → log + "INTERNAL".

**Tabe va export haye asli:**
`OrganizationsActionResult` — union type `{ok:true, data?}` ya `{ok:false, code, message}`. 12 action-e bala. `conflictFa(message)` (private) — mapping-e mofassal-e substring→Farsi baraye anva'-e CONFLICT. `mapError(error)` (private) — markazi.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 15 component-e client (`CompanyForm`, `CompanyHeader`, `DepartmentForm`, `DepartmentOperatorPanel`, `DepartmentDeactivateButton`, `ProjectForm`, `ProjectHeader`, `ProjectAssignmentPanel`) mostaghiman in action-ha ra `await` mikonand — hich fetch/API-call-e client-side vojood nadarad baraye mutation-ha, faghat Server Actions. Agar `revalidateOrganizations` yek path ra faramoosh kone, safhe-ye an path bad az mutation cache-e ghadimi neshan midahad ta refresh-e dasti.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az `lib/auth/session`, hame-ye 15 service-e `01`/`02`/`03`, `CrmAdminServiceError` az `../services/crm-admin/errors`, `revalidateDashboardCache` az `lib/services/dashboard/cache` (cross-module — CRM Admin mutations rooye Dashboard KPI ham asar migozarand).

**Noktee mohem:**
`conflictFa` yek dictionary-e ~15-radif-i az substring-match ast — agar service-e jadid-i CONFLICT-e jadid-i throw kone ke dar in list nabashad, user faghat "تعارض داده — امکان انجام عملیات نیست." (generic) mibine na payam-e daghigh; in file bayad manual sync beshe ba har CONFLICT-e jadid-e har kodum az 15 service. `createCompanyAction`/`createProjectAction`/`createDepartmentAction` agar error dashte bashand, `id` set nemishe pas be jaye redirect, `{ok:false, code:"INTERNAL"}` bargardanande mishavad — masir-e "success vali id undefined" dar amal gheyr-momken ast chon service hamishe `id` midahad ya throw mikone, vali code-e defensive baraye an halat vojood dare.

---

## `lib/validations/organizations.ts`

**Kar chie:**
Tamam-e Zod schema-haye CRM Admin dar yek file — `companyCreateSchema`/`companyUpdateSchema`/`companyListQuerySchema`, `projectCreateSchema`/`projectUpdateSchema`/`projectListQuerySchema`, `projectAssignmentCreateSchema`, `departmentOperatorCreateSchema`, `departmentCreateSchema`/`departmentUpdateSchema`. Do helper-e local: `optional(schema)` — preprocess ke `""`/`null`/`undefined` ra be `undefined` tabdil mikone ghabl az `.optional()` (baraye query-string-ha ke empty-string mifrestand), va `optionalNullableString` — mosahabe vali natije `null` (na `undefined`) baraye field-haye database-e nullable (masalan `nameEn`, `code`). `departmentSlugSchema` yek regex-e sakht-gir darad: `^[a-z][a-z0-9_-]{1,62}$` (bayad ba harf-e kucik shorou' beshe, 2 ta 63 karakter, faghat lowercase/digit/dash/underscore) — in ta'min mikone slug-e URL-safe va predictable bashad. `departmentUpdateSchema` yek `.refine()` darad ke "hich chiz set nashode" ra dar sath-e Zod (na faghat sath-e service) rad mikone.

**Tabe va export haye asli:**
9 schema-ye bala + type-haye estekhraj-shode (`CompanyCreateInput`, `CompanyUpdateInput`, `ProjectCreateInput`, `ProjectUpdateInput`, `DepartmentCreateInput`, `DepartmentUpdateInput`) via `z.infer`.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 15 service dar `01`/`02`/`03` in schema-ha ra `safeParse` mikonand. Type-haye estekhraj-shode dar component-haye form (`CompanyForm`, `DepartmentForm`, `ProjectForm`) baraye shape-e state estefade nemishavand mostaghim (component-ha type-e local-e khodeshan darand), balke faghat dar service-ha.

**Vabastegi ha:**
`CompanyKind` az `@prisma/client` (enum-e generated), `z` az zod.

**Noktee mohem:**
`sortOrder` (Company) va `defaultSlaHours` (Department) hardo az `z.coerce.number()` estefade mikonand — in ma'ni mide vorodi-haye string ("5") khodkar be number tabdil mishavand, khoob baraye form-data ama momken ast vorodi-haye ghalat (masalan `"abc"`) ra be `NaN` tabdil kone ghabl az check-e `.int()` — Zod in ra ba khataye validation migire, vali agar kasi in pattern ra ba `.coerce` bedune `.int()`/`.min()` copy kone, `NaN` mitune sakit az validation obur kone.

---

## `lib/constants/organizations.ts`

**Kar chie:**
Faghat yek export: `COMPANY_KIND_LABELS_FA` — `Record<CompanyKind, string>` ke `CONSULTANT` ra be "مشاور" va `CONTRACTOR` ra be "پیمانکار" map mikone. In yagane manba-e label-e Farsi baraye enum-e `CompanyKind` dar tamam-e UI ast — hich component-i hargez kalame-ye "مشاور"/"پیمانکار" ra hardcode nemikone, hame az in `Record` mikhanand. Chon nam-esh (`lib/constants/organizations.ts`) ba `lib/constants/company.ts` va `lib/constants/departments.ts` shabih ast, in file be eshtebah momken ast mahal-e "hame-ye constant-haye CRM Admin" farz beshe, dar hali ke faghat hamin yek `Record`-e kuchak ra darad va baghiye-ye constant-ha (`DEPARTMENT_SLUGS`, `COMPANY_NAME`) dar file-haye jodagane hastand.

**Tabe va export haye asli:**
`COMPANY_KIND_LABELS_FA: Record<CompanyKind, string>`.

**Kojaha estefade mishe va che asari dare:**
`CompanyTable`, `CompanyForm`, `CompanyHeader`, `CompanyFilters` (4 component) hame in ra baraye namayesh/dropdown-e "نوع" estefade mikonand. Agar `CompanyKind` enum-e jadid-i (masalan `SUBCONTRACTOR`) be schema ezafe beshe vali be in `Record` ezafe nashavad, TypeScript compile-error mide (`Record` bayad hame-ye key-haye enum ra dashte bashad) — pas in file khodkar force mikone label-e jadid ham tarif beshe.

**Vabastegi ha:**
`CompanyKind` type az `@prisma/client`.

**Noktee mohem:**
Nam-e file (`organizations.ts`) shabih-e `lib/validations/organizations.ts` va `lib/actions/organizations.ts` ast vali mohtava-ye in yeki faghat yek constant-e kuchak ast — agar developer-i entezar dashte bashad hame-ye "organizations constants" (masalan `DEPARTMENT_SLUGS`) inja bashad, ghalat mikone: `DEPARTMENT_SLUGS` dar `lib/constants/departments.ts`-e jodagane ast (zir).

---

## `lib/constants/company.ts`

**Kar chie:**
In file — bar khalaf-e nam-e mostaghim-esh — hich rabete-i be model-e Prisma `Company` (client-ha-ye CRM) nadarad. Balke ettelaat-e sabet-e "sherkat-e khodemun" (Kadoos Engineering Group) ra negah midare: `COMPANY_NAME`, `COMPANY_OFFICE_NAME`, `COMPANY_ADDRESS_FA`, `COMPANY_CITY_FA`, `COMPANY_PHONES` (array-e 3 khat-e telefon ba `id`/`label`/`display`/`tel`), `COMPANY_PRIMARY_PHONE` (avalin), `COMPANY_MAPS_URL` (Google Maps search link az address), va `COMPANY_CONTACT_INFO_SETTING` (object-e sade baraye zakhire dar CMS settings). Ye'ni "company" inja be ma'ni-ye "khode sazman" ast, na "client-e CRM".

**Tabe va export haye asli:**
`COMPANY_NAME`, `COMPANY_OFFICE_NAME`, `COMPANY_ADDRESS_FA`, `COMPANY_CITY_FA`, `type CompanyPhone`, `COMPANY_PHONES: CompanyPhone[]`, `COMPANY_PRIMARY_PHONE`, `COMPANY_MAPS_URL`, `COMPANY_CONTACT_INFO_SETTING`.

**Kojaha estefade mishe va che asari dare:**
`lib/services/website/sync-company-contact.ts` — cross-link-e in TODO — `COMPANY_CONTACT_INFO_SETTING` ra be `WebsiteSetting` (key: `"contactInfo"`) upsert mikone ta safhe-ye tamas-e sayt hamishe hamin ettelaat-e sabet ra neshan dahad. Website footer/contact page-ha ham momken ast mostaghim az in constant-ha estefade konand.

**Vabastegi ha:**
Hich — pure constants, hich Prisma/Zod.

**Noktee mohem:**
Ehtemal-e ashtebah-e mafhoomi bala ast: developer-i ke donbal-e "Company model" (CRM client-ha) migarde momken ast in file ra bebine va fekr kone marbut be model-e `Company`-e Prisma ast — dar hali ke in module heech ertebati ba `Company`, `CompanyKind`, ya `lib/services/crm-admin/companies/*` nadarad, faghat ham-nam ast.

---

## `lib/constants/departments.ts`

**Kar chie:**
`DEPARTMENT_SLUGS` — object-e sabet-e `{ GENERAL: "general", LEGAL: "legal" }` — in do slug-e "well-known" hastand ke rooye anha code-e biroon-e CRM Admin ham hardcode-shode reference darad (masalan `ticketWhereForRole` dar `visibility.ts` fallback be `DEPARTMENT_SLUGS.GENERAL` mikone). `DEPARTMENT_LABELS_FA` label-e Farsi baraye in do slug. `SEED_DEPARTMENTS` array-e `{slug, nameFa}` baraye seed-e database (masalan `prisma/seed.ts` ya script-haye setup) — in do dept ehtemalan hamishe dar system vojood darand az rooz-e avval.

**Tabe va export haye asli:**
`DEPARTMENT_SLUGS`, `type DepartmentSlug`, `DEPARTMENT_LABELS_FA: Record<DepartmentSlug, string>`, `SEED_DEPARTMENTS`.

**Kojaha estefade mishe va che asari dare:**
`lib/services/crm/visibility.ts` (`ticketWhereForRole`) az `DEPARTMENT_SLUGS.GENERAL` estefade mikone baraye fallback-e "general inbox" vaghti user hich `departmentOps` nadarad. Seed script-ha az `SEED_DEPARTMENTS` baraye bootstrap-e avvaliye. Hich-yek az service-haye CRM Admin dar `01`/`02`/`03` mostaghiman in constant-ha ra estefade nemikonand — dept-haye jadid az tarigh-e `createDepartment` (form-e admin) sakhte mishavand, na az in seed list, pas in file faghat baraye do dept-e "well-known"-e avvaliye ast.

**Vabastegi ha:**
Hich.

**Noktee mohem:**
Agar `slug` "general" dar database taghir kone ya hazf beshe (masalan admin dept-e "general" ra deactivate kone), `ticketWhereForRole` digar an ra peida nemikone va fallback-e list-e tiket baraye ba'zi naghsh-ha khali barmigarde — in do slug dar amal "magic string"-e cross-module hastand ke hich foreign-key ya validation-e DB anha ra hefz nemikone.

---

## `lib/api/organizations.ts`

**Kar chie:**
Do helper-e moshtarak baraye 11 API route-e `app/api/admin/organizations/**`. `requireOrganizationsActor()` — bar khalaf-e Server Actions (ke `requireAuth()`-e cached az `lib/auth/session` estefade mikonand), inja mostaghim `auth()` (raw session) + `loadActiveSessionUser(session.user.id)` seda zade mishavand — do-marhale-i, mosahabe-ye hamun pattern-e jwt-callback dar Auth module baraye ta'min-e "freshness". Agar session nabashad ya user digar active nabashad, `{ ok: false, response: NextResponse.json({error:"UNAUTHORIZED"}, {status:401}) }` barmigardune (na throw) — pattern-e "discriminated union return" baraye API route-ha ke nemitavanand `redirect()` konand mesle Server Actions. `organizationsErrorResponse(error)` — mosahabe-ye `mapError` dar action-ha vali baraye HTTP: `CrmAdminServiceError` → status-code (`NOT_FOUND`→404, `FORBIDDEN`/`UNAUTHORIZED`→403, `CONFLICT`→409, digar→400), digar khataha → log + 500. Bar khalaf-e action-ha, inja `conflictFa`-ye mofassal vojood nadarad — faghat `FA[error.code]` (payam-e generic-e Farsi, bedune tafkik-e substring).

**Tabe va export haye asli:**
`requireOrganizationsActor()` — async, `{ok:true, actor}` ya `{ok:false, response}`. `organizationsErrorResponse(error)` — sync, `NextResponse`.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 11 API route dar `05-api-routes.md` in do tabe ra dar avval-e har handler seda mizanand (`const gate = await requireOrganizationsActor(); if (!gate.ok) return gate.response;`) va dar `catch` (`return organizationsErrorResponse(error)`). Agar `requireOrganizationsActor` be eshtebah `ok:true` bede baraye session-e invalid, tamam-e 11 route hamzaman bi-ejaze mishavand.

**Vabastegi ha:**
`auth` az `@/auth`, `loadActiveSessionUser` az `lib/auth/active-user`, `Actor` az `lib/services/crm/visibility`, `CrmAdminServiceError`.

**Noktee mohem:**
API route-ha payam-e Farsi-e generic-tar az Server Actions midahand (bedune `conflictFa`) — agar client-e API (masalan mobile app ya integration-e biroon-e portal) az in endpoint-ha estefade kone, payam-haye error-e daryafti kam-daghigh-tar az UI-e web hastand ke Server Actions estefade mikone; in do masir-e error-handling hamisan nistand.
