# Operations — site-visits UI (ghesmat 4)

In file paivast-e sub-group B ast: se page-e App Router (`admin/site-visits/page.tsx`, `new/page.tsx`, `[id]/page.tsx`) va chahar component-e UI (`site-visit-table`, `site-visit-form`, `site-visit-filters`, `site-visit-panels`). Tafavot-e asli-e in page-ha nesbat be mo'adel-e mission-eshan, laye-ye ezafi-e "scoping-e project baraye inspector" ast ke dar chand ja tekrar mishavad. Label-ha kamelan Finglish-an.

## `app/(app)/admin/site-visits/page.tsx`

**Kar chie:**
In file Server Component-e list-e site-visit-ha ast, sangin-tar az mo'adel-e mission chon do sath-e dastresi-e mokhtalef darad: `hasSiteVisitAccess` (gate-e vorood, agar nabashad redirect) va `canBypassAssignment` (`hasMissionAccess` — agar actor OPERATIONS_MANAGER/SUPER_ADMIN bashad hameh project-ha ra mibinad, dar gheyr in soorat faghat pooroje-haye assign-shode). In do check jodagane hastand chon FIELD_INSPECTOR site-visit-access darad vali mission-access nadarad — pas `canBypassAssignment=false` baraeshan mishavad va `projectWhere` be `id: { in: ids }` mahdud mishavad (az `listAssignedProjectIds`) ta dropdown-e filter-e project ham faghat pooroje-haye mojaz ra neshan dahad. `OperationsCountersStrip` ba `showMissions={canBypassAssignment}` seda zade mishavad — yani inspector faghat counter-e "بازدیدهای پیش‌رو" ra mibinad, na counter-haye mission ke barayesh irrelevant hastand.

**Tabe va export haye asli:**
`metadata` — `{ title: "بازدید کارگاه" }`. `SiteVisitsListPage({ searchParams })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/site-visits`. `OperationsCountersStrip`, `SiteVisitFilters`, `SiteVisitTable`, `ListPagination` ra compose mikonad. Agar `canBypassAssignment` check hazf shavad va hamishe hameh project-ha neshan dade shavand, inspector dropdown-e project ra por az pooroje-haye khareji az scope-e khodesh mibinad — hata age service khodesh dobare filter konad, in ye information-leak-e UI-level ast (esm-e pooroje-haye ke nabayad bebinad).

**Vabastegi ha:**
`requireAuth`, `prisma`, `getOperationsCounters`, `hasSiteVisitAccess`/`hasMissionAccess`/`listAssignedProjectIds`, `listSiteVisits`.

---

## `app/(app)/admin/site-visits/new/page.tsx`

**Kar chie:**
In file safheh-ye create ast, mosha-e mantegh-e scoping-e list-page: agar actor mission-access nadashte bashad (yani faghat FIELD_INSPECTOR ast), `projectWhere` be `listAssignedProjectIds` mahdud mishavad ta dropdown-e project-e form faghat pooroje-haye mojaz ra neshan dahad — in UX-e monaseb-tari ast az inke inspector betavanad har projectId-i ra entekhab konad va service dar backend rad konad; in ja jelogiri-ye zoodhengam anjam mishavad. Matn-e description-e `SectionHeader` sarih migoyad "فقط پروژه‌های مجاز برای نقش شما نمایش داده می‌شوند." ta karbar-e ghyr-motehayer nashavad chera list-e project kootah ast.

**Tabe va export haye asli:**
`metadata` — `{ title: "بازدید جدید" }`. `NewSiteVisitPage()` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/site-visits/new`, link-shode az list-page. `SiteVisitForm` ba `mode="create"` va `projects` render mikonad.

**Vabastegi ha:**
`SiteVisitForm`, `requireAuth`, `prisma`, `hasSiteVisitAccess`/`hasMissionAccess`/`listAssignedProjectIds`.

---

## `app/(app)/admin/site-visits/[id]/page.tsx`

**Kar chie:**
In file safheh-ye detail ast, sangin-tarin az se page. `getSiteVisit` dakhel-e `try/catch` seda zade mishavad ba do halate-e error-e mota'faveti-e mission-page: `NOT_FOUND` → `notFound()`, VALI ham `FORBIDDEN` → `redirect("/dashboard")` (in halat dar mission-page vojood nadasht — chon mission ID-e ghalat rarely FORBIDDEN mide, vali site-visit *mitavanad* FORBIDDEN bede agar inspector be projectId-e visit assign nabashad, pas in page bayad in case-e ezafi ra sarih handle konad, na inke error rethrow konad va safheh-ye 500 bebine). Ba'd az peida shodan-e visit, se query-e movazi (`Promise.all`): list-e project-ha (scoped mesle bala), `assignedInspectors` (`ProjectAssignment` az hamun `projectId`-e in visit — baraye peida kardan-e "che kesani be in pooroje assign hastand"), va `opsUsers` (SUPER_ADMIN/OPERATIONS_MANAGER-e active). `candidateUsers` in do list ra ba ham merge mikonad va dedupe mikonad (`findIndex` check) — natije list-e nahaee-ye kasani ast ke mitavanand be onvan-e participant-e in bazdid ezafe shavand (hamun mantegh-e `assertEligibleParticipant` dar service, vali inja baraye UI precompute shode).

**Tabe va export haye asli:**
`generateMetadata({ params })` — title dynamic. `SiteVisitDetailPage({ params })` — default export.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/site-visits/[id]`. `SiteVisitForm` (edit) va `SiteVisitPanels` compose mishavand. Agar `candidateUsers` az `assignedInspectors` (bejaee opsUsers) mahroom shavad, dropdown-e "add participant" khali ya natamam mishavad baraye inspector-add.

**Vabastegi ha:**
`requireAuth`, `SITE_VISIT_STATUS_LABELS_FA`/`VISIT_DISCIPLINE_LABELS_FA`, `prisma`, `OperationsServiceError`, `hasSiteVisitAccess`/`hasMissionAccess`/`listAssignedProjectIds`, `isSiteVisitTerminal`, `getSiteVisit`.

---

## `components/operations/site-visits/site-visit-table.tsx`

**Kar chie:**
In file jadval-e Server-renderable-e (bedun `"use client"`) site-visit-ha ast, mosha-e sakhtar-e `mission-table.tsx` vali ba panj sotoon-e motefavet: پروژه (ba `code` zir-e nam-e project namayesh dade mishavad agar mojud bashad, dar font-e mono va `data-latin-nums`), رشته (discipline, label-e Farsi az constants), وضعیت (badge-e status), زمان‌بندی (`scheduledAt` format-shode ba `Intl.DateTimeFormat("fa-IR")`, ya "—" agar null), va گزارش (faghat "دارد"/"—" bar asas-e vojood-e `row.report` — na khod-e matn-e report, faghat indicator-e boolean baraye inke user zoud bebinad kodam bazdid hanooz gozaresh nadarad bedune baz kardan-e safheh-ye detail). Agar `items` khali bashad, `Alert` ba tone info matn-e "بازدیدی نیست" neshan midahad — bejaee jadval-e khali-ye bi-ma'na.

**Tabe va export haye asli:**
Type `SiteVisitRow`. `SiteVisitTable({ items })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/site-visits/page.tsx` ba natije-ye `listSiteVisits` render mikonad.

**Vabastegi ha:**
`Alert`, `Badge` az `components/ui`. `SITE_VISIT_STATUS_LABELS_FA`, `VISIT_DISCIPLINE_LABELS_FA` az constants.

---

## `components/operations/site-visits/site-visit-form.tsx`

**Kar chie:**
In file client-e do-manzore-ye create/edit ast, mosha-e `mission-form.tsx`. Tafavot-e kelidi: dropdown-e `projectId` dar `mode==="edit"` sarih `disabled={readOnly || mode === "edit"}` ast — yani ba'd az create, projectId-e site-visit digar az UI ghabel-e taghir nist (bar khalaf-e service ke fanni ejaze midahad agar sarih dar payload ferestade shavad — in ye tafavot-e "UI mahdodtar az service" ast, ehtemalan baraye sadegi-e UX chon taghir-e project-e bazdid nadaran ma'ani-e ma'muli dashte bashad). `visitedAt` faghat dar `mode==="edit"` neshan dade mishavad (mosha-e `departedAt` dar mission-form), chon dar create hanooz bazdidi anjam nashode.

**Tabe va export haye asli:**
Type `Option`. `SiteVisitForm({ mode, siteVisitId?, projects, readOnly?, initial? })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/site-visits/new/page.tsx` va `admin/site-visits/[id]/page.tsx`. Vasl be `createSiteVisitAction`/`updateSiteVisitAction`.

**Vabastegi ha:**
`createSiteVisitAction`, `updateSiteVisitAction`. `Alert`, `Button`, `DateTimePickerInput`, `FormField`. `VISIT_DISCIPLINE_LABELS_FA`. `isoToLocalDateTime`/`localDateTimeToIso`.

---

## `components/operations/site-visits/site-visit-filters.tsx`

**Kar chie:**
In file ye form-e Server-renderable-e sadeh (bedun `"use client"`) ast ke ba `method="get"` kar mikonad, mosha-e `mission-filters.tsx`: submit-e form mostaghim URL-e safheh ra ba query-string-e jadid taghir midahad va Next.js safheh ra dobare server-side render mikonad, bedune niaz be state-management-e client. Field-ha: `q` (jostojoo-ye azad dar `summary`), `status` (dropdown az `SITE_VISIT_STATUS_LABELS_FA`), `discipline` (dropdown az `VISIT_DISCIPLINE_LABELS_FA`), `projectId` (dropdown az prop-e `projects` — hamun list-e *scoped*-e ke az page miayad, yani agar actor FIELD_INSPECTOR bashad in dropdown faghat pooroje-haye assign-shode-ash ra darad), va `dateFrom`/`dateTo` (`DatePickerInput`). Hameh `defaultValue`-ha az `values` (query-string-e fe'li) por mishavand ta filter-e ghabli ba'd az reload hefz shavad. Dokme-ye "پاک کردن" link-e sadeh be `/admin/site-visits` (bedun query) ast.

**Tabe va export haye asli:**
`SiteVisitFilters({ values, projects })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/site-visits/page.tsx` ba `filters` va `projects`-e scoped render mikonad.

**Vabastegi ha:**
`DatePickerInput`. `SITE_VISIT_STATUS_LABELS_FA`, `VISIT_DISCIPLINE_LABELS_FA`.

---

## `components/operations/site-visits/site-visit-panels.tsx`

**Kar chie:**
In file panj panel darad (STATUS, PARTICIPANTS, REPORT, FILES, TIMELINE) — yeki bishtar az mission-panels chon site-visit yek panel-e ekhtesasi-e REPORT+FILES darad ke mission nadarad. Panel-e REPORT ye `textarea`-ye sadeh ast ba dokme-ye "ذخیره گزارش" (`upsertSiteVisitReportAction`) — hich do-halate-e "add vs edit" dar UI nist chon `upsertSiteVisitReportAction` khodesh transparent-an ham create ham update ra handle mikonad. Panel-e FILES `<input type="file">` darad ba `accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"` (mahdodiyat-e UI-level, tekrar-e hamun list-e `SITE_VISIT_ALLOWED_EXTENSIONS` — agar an list avaz shavad, in `accept` attribute ham bayad dasti sync shavad chon inja mostaghim import nashode); `onChange` file-e entekhab-shode ra be `FormData` mirizad va `uploadSiteVisitFileAction` ra seda mizanad, ba'd `e.target.value = ""` ra pak mikonad ta hamun file dobare select-pذیر bashe. Ye note-e UX zir-e panel-e FILES sarih migoyad "ابتدا گزارش را ذخیره کنید، سپس فایل بارگذاری کنید." — chon service `uploadSiteVisitFile` khodesh check mikonad `visit.report` vojood dashte bashad, in note user-ra az ghabl agah mikonad ta error-e VALIDATION-e ghyr-montazere nagirad. Link-e download-e file mostaghim `<a href="/api/admin/site-visits/files/{id}">` ast (na fetch-e JS), chon download-e binary niaz be navigation-e browser darad.

**Tabe va export haye asli:**
Type-ha: `UserOpt`, `Participant`, `FileItem`, `EventItem`. `SiteVisitPanels({ siteVisitId, status, terminal, participants, reportNotes, files, events, candidateUsers })` — component.

**Kojaha estefade mishe va che asari dare:**
`admin/site-visits/[id]/page.tsx` in ra ba data-ye kamel render mikonad. Vasl be shesh action az `lib/actions/site-visits.ts`.

**Vabastegi ha:**
Shesh action az `lib/actions/site-visits.ts`. `Alert`, `Button`. `SITE_VISIT_EVENT_LABELS_FA`, `SITE_VISIT_STATUS_LABELS_FA`. `nextSiteVisitStatuses` az `lib/services/operations/transitions`.
