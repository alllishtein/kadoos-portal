# Recruitment — Sub-group A (public intake API + UI)

In file API route-haye public-e `app/api/recruitment/*`, safhe-haye public-e `/cooperate/*`, va component-haye wizard-e Recruitment ra tozih midahad. Lib-layer-e zir-bana (service-ha, actions, validations, constants) dar `01-schema-services-core.md` document shode. Handoff-e ticket va admin review dar `03-review-services-core.md` va `04-admin-api-ui.md` hastand — masalan action `openTicketAction` ke `open-ticket-button.tsx` (admin, file-e 04) seda mizanad, khodesh dar `lib/actions/recruitment.ts` (file-e 01) tarif shode.

## `app/api/recruitment/drafts/route.ts`

**Kar chie:**
In route (`POST`) noghte-ye vorood-e avvalie-ye ye user be wizard-e hamkari ast — vaghti user az `discipline-hub.tsx` ye discipline entekhab mikonad va be `/cooperate/[discipline]` mire, in API (ya server-side call-e mostaghim-e mo'adel) draft-e avvalie ra misaze. Aval `requireRecruitmentActor()` auth-check mikonad (401 agar fail beshavad). Body-e request mitavane ya `discipline` (raw Prisma-enum string) ya `slug` (URL-friendly, masalan "architecture") dashte bashad — in do masir baraye flexibility-e caller-haye mokhtalef ast (client-e jadid mitavane slug befreste, client-e ghadimi-tar enum-e kham). Agar `discipline` dade shode va jozve-ye `Object.values(Discipline)` bashad, mostaghim estefade mishavad; vagarna agar `slug` dade shode, `disciplineSlugSchema.safeParse` check mikonad va `DISCIPLINE_FROM_SLUG` tabdil mikonad. Agar hich kodam motabar nabashand, 400-e `VALIDATION` bar migardad ghabl az inke be service beresad. Movafaghiat-amiz `getOrCreateDraft` seda zade mishavad va draft-e (jadid ya mojud) ba status 201 bar migarde.

**Tabe va export haye asli:**
`POST(request)` — success: `{draft}` (201). Failure: 400 `VALIDATION` (discipline/slug-e namotabar), 401 (auth), ya har code-e digar az `recruitmentErrorResponse` (masalan `DRAFT_EXISTS` agar race-condition-e P2002 bioftad — gharche in dar amal nadide chon `getOrCreateDraft` khodesh idempotent ast baraye hamun user).

**Kojaha estefade mishe va che asari dare:**
Masir-e asli-e sakht-e draft dar production `getOrCreateDraft` dar Server Component-e `[discipline]/page.tsx` ast (mostaghim, na az tarigh-e in API); in route baraye caller-haye client-side/khareji (masalan agar client-e mobile ya widget-e jadid befrestad) negah dashte shode. Agar validation-e discipline/slug hazf beshavad, ye discipline-e na-motabar mitavane ta layer-e service beresad va error-e Prisma-level (na error-e user-friendly) bedahad.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse` az `lib/api/recruitment.ts`. `getOrCreateDraft` az `lib/services/recruitment/drafts.ts`. `DISCIPLINE_FROM_SLUG`/`disciplineSlugSchema` az validations.

**Noktee mohem:**
Do masir-e vorood (raw enum vs slug) amdan hastand — dar amal, `[discipline]/page.tsx` (Server Component) mostaghim `getOrCreateDraft` ra seda mizanad va in API-route baraye in masir seda zade nemishavad; pas in route ye "public contract" ast baraye estefade-haye ayande/khareji, na masir-e asli-ye hala-hazer-e UI.

---

## `app/api/recruitment/drafts/[id]/route.ts`

**Kar chie:**
In route do amaliyat-e asasi-e wizard ra piade mikonad: `GET` (khandan-e draft baraye pre-fill) va `PATCH` (autosave). `GET` ba'd az auth-check, `getOwnedDraft` seda mizanad ke ham `NOT_FOUND` ham `FORBIDDEN` (ownership) ra handle mikonad — agar draft-e user-e digar bashad, `recruitmentErrorResponse` code-e `FORBIDDEN` ra be 403 tabdil mikonad. `PATCH` body-e JSON ra `draftPatchSchema.safeParse` mikonad *ghabl* az seda-zadan-e `saveDraft` — in ye double-validation ast (schema hamun-i ast ke `saveDraft` khodesh dobare check mikonad), amdan baraye inke agar Zod fail shod, route betavane khodesh ye 400-e sarih-tar (payam-e "invalid input") bedahad bedune inke be layer-e service beresad. Agar Zod movafagh bashad vali service-level check (ownership, status !== DRAFT) fail shavad, `saveDraft` khodesh `RecruitmentServiceError` throw mikonad ke `recruitmentErrorResponse` handle mikonad.

**Tabe va export haye asli:**
`GET(_request, context)` — success: `{draft}`. Failure: 404 `NOT_FOUND`, 403 `FORBIDDEN`.
`PATCH(request, context)` — success: `{draft}` (be-roz-shode). Failure: 400 `VALIDATION` (route-level ya service-level), 403 `FORBIDDEN`, 409 `IMMUTABLE` (agar digar DRAFT nabashad).

**Kojaha estefade mishe va che asari dare:**
In masir-e API baraye caller-haye khareji-e wizard ast (moshabeh-e `route.ts` bala) — masir-e asli-e autosave dar `cooperation-wizard.tsx` az tarigh-e Server Action-e `saveDraftAction` (na in API) mire. Agar `[id]` params bedune `await context.params` khoonde shavad (Next.js-e in codebase params ra be soorat-e Promise midahad), route runtime-error mide.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `getOwnedDraft`/`saveDraft` az `./drafts`. `draftPatchSchema`.

**Noktee mohem:**
Zod-validation dar route va dar service (`saveDraft`) do bar anjam mishavad — ye kam-e "double-check" hast vali harmless ast (Zod pure/deterministic), va route-level check ejaze midahad response-e 400 zud-tar (bedune resid-be-DB) bargarde agar body kolan bad-shape bashad.

---

## `app/api/recruitment/drafts/[id]/files/route.ts`

**Kar chie:**
In route `POST` multipart/form-data ra baraye upload-e file-e submission handle mikonad — `request.formData()` (na `request.json()`) chon file-e binary hamrah-e type-e string (RESUME/CERTIFICATE) miad. Type-check-e daghigh ruye `typeRaw` anjam mishavad: bayad daghighan barabar `CooperationSubmissionFileType.RESUME` ya `.CERTIFICATE` bashad, vagarna 400. Agar `file` `instanceof File` nabashad (masalan client field-e "file" ra napure ferestad), 400-e "file is required" bar migarde. Buffer az `file.arrayBuffer()` sakhte mishavad va be `uploadSubmissionFile` (service) dade mishavad ke khodesh size/count/extension/mime ra check mikonad.

**Tabe va export haye asli:**
`POST(request, context)` — success: `{file}` (201, `CooperationSubmissionFile` record). Failure: 400 `VALIDATION` (file/type-e nadorost dar route-level, ya `FILE_LIMIT`/`FILE_TYPE` az service-level), 403 `FORBIDDEN`, 409 `IMMUTABLE`.

**Kojaha estefade mishe va che asari dare:**
`cooperation-wizard.tsx` mostaghim in masir-e API-e mostaghim ra seda nemizane — dar avaz, `uploadFileAction` (Server Action) az `lib/actions/recruitment.ts` ra seda mizanad ke hamun `uploadSubmissionFile` service ra biroon az API-route farakhani mikonad. In route baraye caller-haye direct-fetch (masalan agar UI-e client-side khastesh fetch-e mostaghim bashad bedune Server Action).

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `uploadSubmissionFile` az `./files`. `CooperationSubmissionFileType` enum.

**Noktee mohem:**
Route-level type-check (`RESUME`/`CERTIFICATE`) va service-level extension/mime-check (dar `uploadSubmissionFile`) do layer-e joda hastand — route faghat "kodum enum-e file-type" ra check mikonad, service "aya vaghean in file-e mojaz ast" (extension/size/count) ra check mikonad.

---

## `app/api/recruitment/drafts/[id]/files/[fileId]/route.ts`

**Kar chie:**
In route (`DELETE`) tak-masir-e hazf-e ye file-e submission ast — ba'd az `requireRecruitmentActor()`, `deleteSubmissionFile(actor, id, fileId)` seda zade mishavad ke khodesh ownership+DRAFT-only check mikonad va DB-record+storage-file ra hardo pak mikonad. Route khodesh hich business-logic nadarad — faghat `context.params` (Promise-e Next.js, `await` mishavad baraye `id`+`fileId`) ra estekhraj mikonad va result ra be service pass midahad, sepas `NextResponse.json({ok: true})` bar migardune agar movafagh bashad. Chon `id` (submissionId) va `fileId` hardo az URL miayand (na az body), service bayad check konad ke `fileId` vaghean motelegh be `id` ast — in check dakhel-e `deleteSubmissionFile` (Sub-group A `lib/services/recruitment/files.ts`) anjam mishavad, na dar in route.

**Tabe va export haye asli:**
`DELETE(_request, context)` — success: `{ok: true}`. Failure: 404 `NOT_FOUND` (file ya submission-mismatch), 403 `FORBIDDEN`, 409 `IMMUTABLE`.

**Kojaha estefade mishe va che asari dare:**
Masir-e asli-e hazf-e file dar UI az `deleteFileAction` (Server Action) mire, na mostaghim in API. Agar `submissionId !== file.submissionId` check (dakhel-e `deleteSubmissionFile`) hazf beshavad, ye user-e movafagh mitavane file-e submission-e digar-e khodesh ra az tarigh-e ID-e ghalat pak konad (gharche hamchenan ownership check mishavad).

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `deleteSubmissionFile` az `./files`.

**Noktee mohem:**
Ye `DELETE`-e idempotent nist — agar do bar seda zade shavad, bar-e dovom `NOT_FOUND` mide (chon record digar vojood nadarad) — in dar UI amdan ba disable-kardan-e button-e delete pas az click-e avval jelogiri mishavad (gharche khod-e route in ra enforce nemikonad).

---

## `app/api/recruitment/drafts/[id]/submit/route.ts`

**Kar chie:**
In route (`POST`) masir-e API-e "finalize" ast — `submitDraft(actor, id)` seda zade mishavad ke transaction-e kamel-e status→SUBMITTED + create/find-ticket ra anjam midahad. Natije (`{submission, ticket}`) mostaghim JSON bar migarde, bar-khalaf-e Server Action-e mo'adel (`submitDraftAction`) ke ba'd az submit `redirect()` mikonad — in tafavot-e mohem chon in API-route baraye caller-e non-browser (masalan mobile client) taraahi shode ke redirect ma'na nadarad.

**Tabe va export haye asli:**
`POST(_request, context)` — success: `{submission, ticket}`. Failure: 404 `NOT_FOUND`, 403 `FORBIDDEN`, 409 `IMMUTABLE`, 400 `VALIDATION` (Zod-e payload-e submit).

**Kojaha estefade mishe va che asari dare:**
`cooperation-wizard.tsx` (`onSubmit`) `submitDraftAction` (Server Action) ra seda mizanad, na in route. Agar in route hazf beshavad, hich UI-e mojud kar nemikonad chon hich ja seda zade nemishavad — vali contract-e API baraye estefade-haye biroon-e wizard-e fe'li hefz shode.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `submitDraft` az `./submit`.

**Noktee mohem:**
Response-e in route JSON-e kham ast (`NextResponse.json(result)`) bedune wrap kardan-e `{submission, ticket}` dar object-e digar — caller bayad bedoone shape-e daghigh.

---

## `app/api/recruitment/files/[fileId]/route.ts`

**Kar chie:**
In route (`GET`) masir-e download-e mahfuz-e file-e submission ast — bar-khalaf-e route-haye digar (ke zir-e `drafts/[id]/files/...` hastand va faghat owner mitavane bebine), in masir top-level ast (`/api/recruitment/files/[fileId]`) chon `getDownloadableFile` ejaze midahad ham owner ham admin-role file ra bebinand, bedune niaz be dastresi be submission-e madar. Ba'd az auth, `getDownloadableFile` file-e metadata (path, filename, mimeType) ra migirad va `privateFileDownloadResponse` (helper-e mostaghel-e storage) response-e stream/download misaze — in yani in route mostaghim buffer ra dar memory nemikhonad, balke masir-e file-e ru-ye disk ra be helper-e download-e amn midahad.

**Tabe va export haye asli:**
`GET(_request, context)` — success: response-e file (stream/download-headers). Failure: 404 `NOT_FOUND` (record ya file-e vaghei ru-ye disk nist), 403 `FORBIDDEN` (na owner na admin).

**Kojaha estefade mishe va che asari dare:**
`components/recruitment/admin/submission-detail.tsx` mostaghim link-e `<a href="/api/recruitment/files/{fileId}">` misaze baraye download-e admin — in yani in API-route (na Server Action) masir-e vaghei-e download dar UI-e fe'li ast, chon file-download niaz be `<a href>`/browser-navigation darad na fetch-e JS.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `privateFileDownloadResponse` az `lib/providers/storage/download.ts`. `getDownloadableFile` az `./files`.

**Noktee mohem:**
In tanha masir-e download-e Recruitment ast ke top-level (na zir-e `drafts/[id]/`) taraahi shode, daghighan chon admin bayad betavanad file ra bebinad bedune inke lazem bashad "draft-e khodesh" bashad — separation-e in route az `drafts/[id]/files/*` amdan security-boundary-e mokhtalef ra montaghel mikonad.

---

## `app/(public)/cooperate/layout.tsx`

**Kar chie:**
In layout kamelan presentation ast — hich data-fetch, hich auth-check nadarad. Comment-e dakhel-e file sarih mige "Header/footer come from the parent (public) WebsiteShell" — yani in layout faghat framing-e physical (`SheetFrame` — ye ui-primitive-e "sheet"-mananode-e site) ra ezafe mikonad, plus ye logo dar bala. `SheetFrame` ba `sheetNo="PUB"` va `projectCode="KDS-COOP"` — in code-haye "drawing sheet" hamun theme-e blueprint/engineering-e sarasar-e site hastand (ke dar tamam-e admin/public page-ha dide mishavad, masalan `dwgNo` dar `SectionHeader`).

**Tabe va export haye asli:**
Default export — `CooperateLayout({children})`, React Server Component-e mahz, hich state/logic.

**Kojaha estefade mishe va che asari dare:**
Automatically tavassot-e Next.js App Router rooye tamam-e route-haye zir-e `app/(public)/cooperate/*` (page, [discipline]/page, thanks/page) apply mishavad. Agar in layout hazf beshavad, safhe-haye cooperate diagram-e sheet-frame ra az dast midehand va bedune header-e logo namayesh dade mishavand.

**Vabastegi ha:**
`SheetFrame` az `components/ui/sheet-frame.tsx`. `CompanyLogo` az `components/brand/company-logo.tsx`.

**Noktee mohem:**
Comment-e dakhel-e file sarih mige "Wizard pages and recruitment services are untouched" — in ye signal ast baraye developer-e ayande ke in layout ghablan refactor shode (masalan taghir-e theme-e site) va bayad amdan az taghir-e logic-e recruitment door negah dashte shavad.

---

## `app/(public)/cooperate/page.tsx`

**Kar chie:**
In safhe hub-e entekhab-e discipline ast — landing-page-e `/cooperate`. Server Component ast ke `auth()` (session-e Edge-JWT, na `requireAuth`) ra mikhanad faghat baraye tashkhis-e `isLoggedIn` (boolean), na baraye gereftan-e user-e kamel — chon in safhe khodesh niaz be login-e majburi nadarad (mitavane biroon az login ham dide shavad, faghat card-ha link-e "login va shoru'" neshan midehand). `DisciplineHub` component ba in `isLoggedIn` flag render mishavad ta decide kone har card be `/cooperate/{slug}` (agar login) ya `/login?callbackUrl=...` (agar na) link bedahad.

**Tabe va export haye asli:**
`metadata` — title-e safhe (Next.js Metadata API).
Default export — `CooperateHubPage()`, async Server Component.

**Kojaha estefade mishe va che asari dare:**
In safhe entry-point-e asli-e kolle jarayan-e Recruitment az didgah-e public ast — link mikhorad az website-e marketing (masalan safhe-ye careers, mohtamalan tavassot-e Website CMS). Agar `auth()` be `requireAuth()` avaz beshavad, safhe-ye hub khodesh niaz be login peida mikonad va ghablaz didane discipline-ha user majbur be login mishavad — in bar-khalaf-e UX-e fe'li ast ke ejaze midahad discipline-ha ra bedune login bebinad.

**Vabastegi ha:**
`DisciplineHub` az `components/recruitment/discipline-hub.tsx`. `auth` az `@/auth`.

**Noktee mohem:**
In tanha safhe-ye Recruitment ast ke `auth()` ra faghat baraye boolean (na user-e kamel) mikhanad — tafavot-e amdan ba baghiye safhe-ha ke `requireAuth()` (throw-agar-nist) estefade mikonand, chon in safhe bayad baraye anonymous ham accessible bashad.

---

## `app/(public)/cooperate/[discipline]/page.tsx`

**Kar chie:**
In safhe qalb-e wizard-e hamkari ast — dynamic route bar hasab-e `discipline` slug (masalan "architecture"). Aval `disciplineSlugSchema.safeParse` mikonad; agar slug na-motabar bashad, `notFound()` (404-e Next.js). Ba'd `requireAuth()` seda zade mishavad dakhel-e try/catch — agar throw kone (user login nist), `redirect()` be `/login?callbackUrl=...` mikonad ba callback-e daghigh-e hamun safhe (ta ba'd az login mostaghim bargarde be jaye discipline-e sahih). Movafaghiat-amiz, `getOrCreateDraft` draft-e user ra migirad (ya misaze), va ye object-e bozorg-e `WizardDraft` az submission-e Prisma sakhte mishavad — in mapping shamel-e `normalizeLicenseMatrix`/`licenseMatrixFromLegacy` (fallback-chain-e license) va map-kardan-e join-table-ha (`cooperationTypes`, `specialties`, `softwareSkills`, `files`) be array-haye sadeh-tar ast, chon `CooperationWizard` (client component) niaz be shape-e flat, na Prisma-relation-shape, darad.

**Tabe va export haye asli:**
`generateMetadata({params})` — title-e dynamic bar hasab-e discipline (raw slug, na label-e Farsi).
Default export — `CooperateDisciplinePage({params})`, async Server Component.

**Kojaha estefade mishe va che asari dare:**
In tanha masir ast ke `CooperationWizard` render mikonad — hich safhe-ye digar in component ra estefade nemikonad. Agar `licenseMatrixFromLegacy`/`normalizeLicenseMatrix` fallback-chain avaz beshavad (masalan hazf-e fallback-e legacy), submission-haye ghadimi-tar (ghabl az migration-e license-matrix) mitavanand dar wizard "khali" namayesh dade shavand hatta agar scalar-e legacy por bashad.

**Vabastegi ha:**
`CooperationWizard`/`WizardDraft` az `components/recruitment/cooperation-wizard.tsx`. `requireAuth` az session. `licenseMatrixFromLegacy`/`normalizeLicenseMatrix` az `lib/recruitment/license-entries.ts`. `getOrCreateDraft` az drafts-service. `DISCIPLINE_FROM_SLUG`/`disciplineSlugSchema` az validations.

**Noktee mohem:**
`redirect()` dar `catch` (na `if (!user)`) ast chon `requireAuth()` throw mikonad na null bar migardune — in pattern-e "throw-then-catch-then-redirect" motefavet az baghiye admin-page-ha ast ke mostaghim `redirect("/dashboard")` ba'd az check-e role mikonand (na try/catch).

---

## `app/(public)/cooperate/thanks/page.tsx`

**Kar chie:**
In safhe-ye "confirmation" ba'd az submit-e movafagh ast. Kamelan static/presentational — hich DB-query, hich auth-check. `ticketId` (optional) az `searchParams` khoonde mishavad (Next.js-e in codebase searchParams ra be soorat-e Promise midahad, pas `await searchParams`) va agar mojud bashad, a "view ticket" link be `/tickets/{ticketId}` namayesh dade mishavad; agar nabashad (masalan idempotent-resubmit-e bedune ticket-e jadid, ya edge-case-e nadar), faghat link-e "dashboard" va "back to cooperate" mimanand.

**Tabe va export haye asli:**
`metadata` — title-e safhe.
Default export — `CooperateThanksPage({searchParams})`, async Server Component.

**Kojaha estefade mishe va che asari dare:**
`submitDraftAction` (Server Action, dar `lib/actions/recruitment.ts`) `redirect()` mikonad be daghighan in safhe, ba ya bedune `?ticketId=`. Agar in safhe hazf ya URL-e redirect-e action avaz beshavad, user ba'd az submit-e movafagh ye 404 mibine be jaye confirmation.

**Vabastegi ha:**
`Alert`/`SectionHeader` az `components/ui`.

**Noktee mohem:**
`ticketId` az query-string miad, na az session/DB — yani agar user URL ra dasti taghir dahad (masalan ticketId-e digar), link-e "view ticket" be ticket-e ghalat eshare mikone; chon in link faghat ye `<Link>` ast (na fetch-e data), khod-e safhe-ye tiket (agar mojud bashad) bayad access-control-e khodesh ra dashte bashad — in safhe hich validation-e ownership rooye `ticketId` anjam nemidahad.

---

## `components/recruitment/discipline-hub.tsx`

**Kar chie:**
In component grid-e 4 card-e discipline (architecture/structure/mechanical/electrical) ra namayesh midahad, har kodam ba code-e "drawing sheet"-mananode (R-01 ta R-04) va label-e Farsi az `DISCIPLINE_LABELS_FA`. Prop-e `isLoggedIn` (az server-component-e parent) tey mikonad ke har card be `/cooperate/{slug}` (agar login) ya be `/login?callbackUrl=/cooperate/{slug}` (agar na) link mikhorad — encode-shode ba `encodeURIComponent` ta callback-URL-e daghigh baz-yabi shavad ba'd az login. Kamelan Server Component ast (hich "use client", hich state) chon faghat render-e static-e link-ha ast — interactivity (form-e wizard) dar `CooperationWizard` (page-e ba'di) ast, na inja.

**Tabe va export haye asli:**
`DisciplineHub({isLoggedIn})` — component, prop-e vorodi tanha `isLoggedIn: boolean`.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(public)/cooperate/page.tsx` in component ra render mikonad. Agar `DISCIPLINE_FROM_SLUG`/`DISCIPLINE_LABELS_FA` sync az ham beeftand (masalan slug-e jadid ezafe beshavad bedune label), card-e jadid label-e "undefined" neshan midahad.

**Vabastegi ha:**
`SectionHeader` az UI. `DISCIPLINE_LABELS_FA` az constants. `DisciplineSlug`/`DISCIPLINE_FROM_SLUG` az validations.

**Noktee mohem:**
List-e `CARDS` (4-ta, hardcoded) manba-ye vaghei-e "che discipline-hai mojaz hastand" nist — manba-ye vaghei enum-e `Discipline`-e Prisma ast; in list faghat order+code-e namayesh ra moshakhas mikonad, pas agar discipline-e jadid be Prisma ezafe shavad, in list ham bayad dasti be-roz shavad vagarna discipline-e jadid dar hub namayesh dade nemishavad (gharche database/validation hanooz posh-tibani mikonad).

---

## `components/recruitment/cooperation-wizard.tsx`

**Kar chie:**
In component bozorg-tarin va complex-tarin UI-e Sub-group A ast — ye wizard-e 5-marhale-i (personal-info, license-and-cooperation, specialties, files, review) ba autosave-e khodkar har 2.5 sanie (`setInterval`) agar `dirtyRef.current` true bashad. State-e kamel-e draft dar `useState` negahdari mishavad; `draftRef` (via `useEffect`) hamishe akharin state ra dar dastres-e closure-haye async (`autosave`) negah midarad ta stale-closure bug nabashad. `patchPayload` (memoized ba `useCallback`) shape-e ersal-shode be `saveDraftAction` ra misaze — `needsSoftware` (aya `ARCH_3D_RENDER` entekhab shode) tey mikonad `softwareSkills` ersal shavad ya array-e khali (hamahang ba superRefine-e Zod dar `submitDraftSchema`). `toggleSpecialty` vaghti specialty-e `ARCH_3D_RENDER` bardashte mishavad, `softwareSkills` ra ham khali mikonad — client-side mirror-e hamun business-rule-e server. `onUpload`/`onDeleteFile` mostaghim `uploadFileAction`/`deleteFileAction` (Server Action-haye FormData/multipart) ra seda mizanand va state-e `files` ra optimistically be-roz mikonand, ba'd `router.refresh()` (baraye sync-e Server Component-e parent). `onSubmit` aval `autosave()` mikone (ta akharin taghirat az dast naravad) ba'd `submitDraftAction` ra seda mizanad ke khodesh `redirect()` mikonad — chon Server Action-e redirect throw-e khas (`NEXT_REDIRECT`) mikonad, `catch` block-e in component `router.refresh()` mikonad be jaye namayesh-e error (chon "error" dar in mored vaghean success-e redirect ast).

**Tabe va export haye asli:**
`WizardFile`, `WizardDraft` — type-haye flat baraye state-e client (na Prisma-shape).
`CooperationWizard({initialDraft})` — component-e "use client" asli, tak export-e default-mananode (named export, na `export default`).

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(public)/cooperate/[discipline]/page.tsx` in component ra render mikonad, ba `initialDraft` az mapping-e submission-e Prisma. Agar `patchPayload` field-i az `WizardDraft` ra farāmush konad (masalan field-e jadid ezafe shavad be schema vali inja ezafe nashavad), autosave hamishe hamun field ra be `undefined` (ya value-e ghadimi) ersal mikonad va taghirat-e user gom mishavand bedune error-e sarih (chon `draftPatchSchema` field-e undefined ra "no-op" migire).

**Vabastegi ha:**
`saveDraftAction`/`submitDraftAction`/`uploadFileAction`/`deleteFileAction` az `lib/actions/recruitment.ts`. Constants-e Farsi az `lib/constants/recruitment.ts`+`cooperation.ts`. `LicenseCompetenceMatrix` az component-e khahar. UI-primitives (`Alert`, `Button`, `FormField`, `Input`, `SectionHeader`).

**Noktee mohem:**
`setInterval`-e autosave (2500ms) hamishe active ast vaghti component mounted ast, hatta agar user rooye hich field-i type nakonad (chon `dirtyRef.current` check mishavad dakhel-e `autosave`, na dakhel-e `setInterval` khodesh) — yani interval har 2.5 sanie run mishavad vali agar `dirty` false bashad, zud return mikonad bedune network call; in poll-e sabok ast, na waste-e vaghei-e bandwidth.

---

## `components/recruitment/license-checkbox-group.tsx`

**Kar chie:**
In component ye "single-select checkbox group" generic (`<T extends string>`) ast — ye radif-e checkbox-haye ke faghat yeki mitavane hamzaman entekhab shavad (behavior-e radio, vali visual-e checkbox), be ezafe-ye ye option-e "none" sarih ke `null` ra namayandegi mikonad. Chera checkbox be jaye radio: control-e kamel-e visual/click-behavior (masalan click-e mojadad rooye hamun option deselect mikonad, ke radio-haye native in ra nadarand). `onChange(selected === option.value ? null : option.value)` in "toggle-off" ra piade mikonad.

**Tabe va export haye asli:**
`LicenseCheckboxOption<T>` — type `{value: T, label: string}`.
`LicenseCheckboxGroup<T extends string>({legend, options, noneLabel, selected, onChange, className})` — generic component, "use client".

**Kojaha estefade mishe va che asari dare:**
Faghat `LicenseCompetenceMatrix` in component ra estefade mikonad (do bar, yeki baraye DESIGN yeki baraye SUPERVISION). Agar `onChange` logic-e toggle-off hazf beshavad, user digar nemitavane grade-e entekhab-shode ra "unset" konad bedune entekhab-e grade-e digar avval.

**Vabastegi ha:**
`cn` az `lib/utils/cn.ts` (className merge helper). Hich domain-dependency (Prisma, service) nadarad — component-e generic/reusable-e UI mahz.

**Noktee mohem:**
Generic-e `<T extends string>` amdan ast ta in component baraye har enum-e string (na faghat `LicenseGrade`) reuse-pazir bashad — dar amal faghat baraye `LicenseGrade` estefade mishavad, vali type-signature ejaze midahad har `string`-enum-e digar ham az in estefade konad bedune taghir.

---

## `components/recruitment/license-competence-matrix.tsx`

**Kar chie:**
In component "matrix"-e license (do radif: DESIGN, SUPERVISION, har kodam ba `LicenseCheckboxGroup`-e khodesh baraye entekhab-e grade) ra misaze. Agar `entries` (prop) tedad-e motefavet az `LICENSE_MATRIX_COMPETENCES.length` (2) dashte bashad — masalan array-e khali ya corrupt — fallback be `emptyLicenseMatrix()` mikonad ta component crash nakonad. `setGrade` immutably (`.map`) radif-e motelegh ra update mikonad va `onChange` (prop, az parent-e `CooperationWizard`) ra seda mizanad — in component khodesh state nadarad, kamelan controlled ast.

**Tabe va export haye asli:**
`LicenseCompetenceMatrix({entries, onChange})` — "use client" component, controlled (bedune internal state).

**Kojaha estefade mishe va che asari dare:**
`cooperation-wizard.tsx` (marhale-e license-and-cooperation) in component ra render mikonad ba `draft.licenseEntries`/`markDirty("licenseEntries", ...)`. `submission-detail.tsx` (admin, file-e 04) in component ra render *nemikone* — dar avaz, mostaghim `normalizeLicenseMatrix`/`licenseMatrixFromLegacy` ra baraye read-only display seda mizanad (chon admin faghat mikhast bebine, na edit).

**Vabastegi ha:**
`LicenseCheckboxGroup` (khahar-component). Constants az `lib/constants/recruitment.ts` (`LICENSE_COMPETENCE_LABELS_FA`, `LICENSE_GRADE_FORM_OPTIONS`, `LICENSE_GRADE_LABELS_FA`, `LICENSE_MATRIX_COMPETENCES`). `LicenseEntry`/`emptyLicenseMatrix` az `lib/recruitment/license-entries.ts`.

**Noktee mohem:**
In component faghat "write path" ast (edit-e matrix dar wizard); "read path" (namayesh-e read-only dar admin-detail) mostaghim JSX-e digar (list-e `<li>`) estefade mikonad, na in component — pas agar UI-e matrix taghir kone (masalan layout-e jadid), bayad har do ja (wizard va admin-detail) dasti sync shavand.
