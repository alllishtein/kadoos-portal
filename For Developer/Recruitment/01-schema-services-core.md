# Recruitment — schema + Sub-group A core (services / actions / validations / constants)

In file schema-e Prisma-e module-e Recruitment ra be hamrah-e core-e lib-layer-e Sub-group A (public intake) tozih midahad: draft/submit/files/queries service-ha, repository-e moshtarek, error type, notify helper, license-matrix helper, actions, validations, constants, va API-auth helper. API route-ha, public page-ha va component-haye wizard dar `02-public-intake-api-ui.md` hastand. Review pipeline-e admin (Sub-group B) dar `03-review-services-core.md` va `04-admin-api-ui.md` hast. Handoff be Tickets va onboard-on-approve be User Admin dar in do file-e akhar tozih dade shodand.

## `prisma/schema.prisma` — model-haye Recruitment / Cooperation

**Kar chie:**
In ghesmat az schema soorat-e domain-e Recruitment ra ta'rif mikonad — form-e omumi-e "hamkari" (cooperate) ta pipeline-e admin-e review. `CooperationSubmission` model-e markazi ast: yek darkhast-e hamkari ba `discipline` (enum `Discipline`), `status` (enum `CooperationSubmissionStatus`: DRAFT → SUBMITTED → UNDER_REVIEW → INTERVIEW → APPROVED/REJECTED → ARCHIVED), field-haye profile (`fullName`, `mobile`, `email`, `cityArea`, `tehranDistrict`, `officeDistance`, `yearsExperience`), `licenseCompetence`/`licenseGrade` (legacy scalar-e deprecated, hanooz sync mishavad baraye backward-compat), `proposedRateToman`, `portfolioUrl`/`portfolioFilePath`, va se relation-e User-e joda: `userId` (applicant), `assignedReviewerId` (reviewer, onDelete SetNull), `promotedUserId` (agar approve shod va be user tabdil shod, onDelete SetNull). Join-table-ha (`CooperationSubmissionType`, `CooperationSubmissionLicense`, `CooperationSubmissionSpecialty`, `CooperationSoftwareSkill`) hame composite-id daran (`@@id([submissionId, ...])`) chon ye submission mitune chand type/specialty/software dashte bashad bedune ID-e mostaghel. `CooperationSubmissionLicense` khodesh yek "matrix" ast: har radif ye `competence` (DESIGN ya SUPERVISION) ba `grade`-e joda darad — in jaygozin-e scalar-e legacy-e tak-radifi ast ta hamzaman DESIGN va SUPERVISION-e mokhtalef momken bashad. `CooperationSubmissionFile` file-haye resume/certificate ra negahdari mikonad (path-e storage, na binary). `RecruitmentEvent` audit-trail-e domain ast (enum `RecruitmentEventType`: STATUS_CHANGED, REVIEWER_ASSIGNED, NOTE_ADDED/UPDATED, INTERVIEW_SCHEDULED/UPDATED/CANCELLED, TICKET_LINKED, PROMOTED_TO_USER). `RecruitmentNote` yaddasht-e dakheli-e review-cycle ast, `RecruitmentInterview` mosahebe-haye zaman-bandi-shode ra negah midarad (`cancelledAt` baraye soft-cancel, na hard-delete). Index-ha rooye `(status, createdAt)`, `(status, assignedReviewerId)`, `mobile`, `tehranDistrict` baraye list/filter-e admin sari' hastand.

**Tabe va export haye asli:**
Model-ha: `CooperationSubmission`, `CooperationSubmissionFile`, `CooperationSubmissionType`, `CooperationSubmissionLicense`, `CooperationSubmissionSpecialty`, `CooperationSoftwareSkill`, `RecruitmentEvent`, `RecruitmentNote`, `RecruitmentInterview`.
Enum-ha: `CooperationType` (FULL_TIME, PART_TIME, PROJECT_BASED, ONSITE, REMOTE), `LicenseCompetence` (DESIGN, SUPERVISION, BOTH), `LicenseGrade` (SENIOR, GRADE_1, GRADE_2, GRADE_3, NONE_ORG_MEMBER), `SpecialtyCode` (16 value, gruh-bandi-shode bar hasab-e 4 discipline), `SoftwareTool` (MAX_3DS, REVIT, SKETCHUP, RHINO, LUMION, VRAY, CORONA), `Proficiency` (WEAK, AVERAGE, GOOD, PROFESSIONAL), `CooperationSubmissionStatus`, `CooperationSubmissionFileType` (RESUME, CERTIFICATE), `RecruitmentEventType`, `OfficeDistance` (UNDER_30, MIN_30_60, OVER_60).

**Kojaha estefade mishe va che asari dare:**
Tamam-e service-haye `lib/services/recruitment/*` va `lib/services/recruitment/review/*` mostaghim rooye in model-ha kar mikonand. `Ticket.cooperationSubmissionId` (module-e Tickets) inverse-e relation-e `CooperationSubmission.tickets` ast — vaghti submit mishavad, ye ticket-e handoff sakhte mishavad. Agar `@@index([status, assignedReviewerId])` hazf beshavad, `getRecruitmentCounters` (Sub-group B) kond mishavad. Agar composite-id-haye join-table taghir konand, `replaceJoinTables` (in doc) bayad ham-gam beshavad chon delete-then-createMany rooye hamin composite key takye darad.

**Vabastegi ha:**
`User` baraye se relation-e joda (`CooperationApplicant`, `RecruitmentReviewer`, `RecruitmentPromotedUser`) va actor-e event/note/interview. `Discipline` (enum-e moshtarek, jaye digar-e system ham estefade mishavad, masalan User profile). `Ticket` baraye handoff.

**Noktee mohem:**
`licenseCompetence`/`licenseGrade` (scalar-e ruye khod-e `CooperationSubmission`) deprecated hastand vali hanooz por mishavand — `deriveLegacyLicenseScalars` (dar `lib/recruitment/license-entries.ts`) har bar sync mikonad ta UI-haye ghadimi-tar ke shayad hanooz scalar ra mikhanand kharab nashavand. `assignedReviewerId`/`promotedUserId` amdan `onDelete: SetNull` hastand — hazf-e yek User submission ra pak nemikonad, faghat link-e reviewer/promoted ra null mikonad.

---

## `lib/services/recruitment/drafts.ts`

**Kar chie:**
In service cherkhe-ye "draft" (pish-nevis)-e form-e hamkari ra piade mikonad — az sakht ta save-e patch. `getOrCreateDraft` aval donbal-e ye draft-e mojud-e user (`status: DRAFT`) migardad; agar peida shod vali `discipline` farq dashte bashad (masalan user az ARCHITECTURE be STRUCTURE avaz karde), discipline-e draft update mishavad va join-table-haye `specialties`/`softwareSkills` (ke discipline-specific hastand) khali mishavand chon digar ma'na nadaran — in "switch discipline" behavior amdan ast ta user majbur be sakht-e draft-e jadid nashavad. Agar draft-i nabashad, `createDraft` seda mishavad ba `fullName`/`mobile` az actor-e login-shode (fallback ye default-name-string agar name khali bashad); agar race-condition P2002 (unique constraint) bioftad, `DRAFT_EXISTS` throw mishavad — in yani database-level guarantee ke har user faghat ye draft-e active dashte bashad, na faghat application-level check. `getOwnedDraft` ownership ra check mikonad (`assertOwner`: submission bayad `userId` dashte bashad va barabar actor.id bashad) ghabl az bargardundan-e submission. `saveDraft` autosave-e wizard ra handle mikonad: Zod-parse-e patch, ownership check, check-e `status === "DRAFT"` (agar submit shode bashad, `IMMUTABLE` throw mishavad chon digar nemishavad taghirash dad), sepas dar yek `$transaction` scalar-ha update va join-table-ha replace mishavand.

**Tabe va export haye asli:**
`getOrCreateDraft(actor, discipline)` — success: submission (draft, ba include-e kamel). Failure: `DRAFT_EXISTS` (race), rethrow baraye khataha-ye digar-e Prisma.
`getOwnedDraft(actor, submissionId)` — success: submission. Failure: `NOT_FOUND`, `FORBIDDEN` (ownership).
`saveDraft(actor, submissionId, raw)` — success: submission-e be-roz-shode (dobare fetch-shode). Failure: `VALIDATION` (Zod), `NOT_FOUND`, `FORBIDDEN`, `IMMUTABLE` (digar draft nist).
`canAccessAdminRecruitment(role)` — `boolean`; SUPER_ADMIN ya CRM_SUPPORT_AGENT.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/recruitment.ts` (`ensureDraftAction`, `saveDraftAction`) mostaghim in tabe-ha ra seda mizanad baraye Server Action-e client-facing. `app/api/recruitment/drafts/route.ts` (POST) va `[id]/route.ts` (GET/PATCH) hamin logic ra az tarigh-e API estefade mikonand (do masir-e movazi baraye hamun kar: Server Action baraye component-e "use client", API route baraye fetch-e mostaghim). `app/(public)/cooperate/[discipline]/page.tsx` `getOrCreateDraft` ra dar Server Component seda mizanad ta draft-e avvalie ra baraye wizard biarad. Agar `assertOwner` hazf beshavad, ye user mitavanad draft-e user-e digar ra bekhanad ya taghir dahad — in critical security boundary ast.

**Vabastegi ha:**
`prisma` baraye database. `Actor` (az `crm/visibility`) baraye shape-e `{id, role}`. `RecruitmentServiceError` az `./errors`. `createDraft`/`findSubmissionById`/`findUserDraft`/`replaceJoinTables`/`scalarPatchFromInput`/`updateDraftScalars` az `./repository`. `draftPatchSchema` az `lib/validations/recruitment.ts`.

**Noktee mohem:**
Draft-uniqueness DB-level ast (P2002 catch), na faghat "check-then-create" — race-condition (masalan do tab-e browser hamzaman submit) safe handle mishavad. Discipline-switch ye design decision ast ke amdan specialties/softwareSkills ra pak mikonad vali baghiye field-ha (fullName, license, va gheyre) ra hefz mikonad chon anha discipline-agnostic hastand.

---

## `lib/services/recruitment/submit.ts`

**Kar chie:**
In service marhale-ye akhar-e wizard — "submit"-e draft ra be `SUBMITTED` piade mikonad, ba do garanti-e mohem: idempotency va exactly-one-ticket. Hamechiz dakhel-e ye `$transaction` ast. Aval submission ra mikhanad va ownership check mikonad; agar `status !== "DRAFT"` bashad, be jaye error-e mostaghim, aval donbal-e ticket-e mojud migardad — agar peida shod (yani ghablan submit shode), be soorat-e idempotent hamun submission+ticket ra bar migardune (`notifySubmitted: false`) — in behavior baraye jelogiri az double-submit-e network retry ast. Agar draft vaghean draft bashad, payload-e kamel az submission (ba `normalizeLicenseMatrix` baraye tabdil-e license rows be shape-e ghabl-e ghabul-e Zod) sakhte mishavad va `submitDraftSchema` (Zod, ba superRefine baraye specialty/software validation) check mikonad. Ba'd `markSubmitted` (status → SUBMITTED, `submittedAt` set) va agar ticket-e mojud nabashad, `createTicketInTransaction` (az module-e Tickets) ye ticket-e jadid misazad ba `source: RECRUITMENT` va `subject`/`body`-e Farsi-e generate-shode az field-haye submission. Notify-ha (`notifyRecruitmentSubmitted`, `notifyTicketCreated`) amdan biroon az transaction seda zade mishavand — agar dakhel-e transaction bashand va rollback bokhorad, notification-e ghalat ersal mishe.

**Tabe va export haye asli:**
`submitDraft(actor, submissionId)` — success: `{submission, ticket}`. Failure: `NOT_FOUND`, `FORBIDDEN` (ownership), `IMMUTABLE` (agar submit-shode bashad vali ticket nadashte bashad — halat-e ghayr-e-motevaghe), `VALIDATION` (Zod-e payload).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/recruitment.ts` (`submitDraftAction`) in ra seda mizanad va ba'd `redirect` be `/cooperate/thanks` mikonad (ba `ticketId` dar query agar mojud bashad). `app/api/recruitment/drafts/[id]/submit/route.ts` hamin ra az tarigh-e API expose mikonad. Agar exactly-one-ticket guarantee shekaste beshavad (masalan check-e `findTicketBySubmissionId` hazf beshavad), user mitavane chand bar "back to form + resubmit" ra anjam dahad va chand ticket-e tekrari baraye yek darkhast sakhte shavad.

**Vabastegi ha:**
`prisma`, `DEPARTMENT_SLUGS`, `DISCIPLINE_LABELS_FA` (baraye subject-e ticket). `RecruitmentServiceError`. `notifyRecruitmentSubmitted` az `./notify`. `findSubmissionById`/`findTicketBySubmissionId`/`markSubmitted` az `./repository`. `notifyTicketCreated`/`createTicketInTransaction` az module-e Tickets. `submitDraftSchema` az validations. `normalizeLicenseMatrix` az `lib/recruitment/license-entries.ts`.

**Noktee mohem:**
Ticket-e sakhte-shode `source: TicketSource.RECRUITMENT` darad va `cooperationSubmissionId` ra vasl mikonad — in link-e do-tarafe baes mishavad admin bad-an betavanad az safhe-ye ticket be submission bargarde ya bar-aks. Agar in transaction fail beshavad (masalan Tickets service throw kone), hich submit-e partial (submission SUBMITTED bedune ticket) nemimanad chon hameye kar-ha atomically ru midahad.

---

## `lib/services/recruitment/files.ts`

**Kar chie:**
In service upload/delete/download-e file-haye submission (resume, certificate) ra ba layer-e storage-e abstract (`getStorageProvider`) piade mikonad. `uploadSubmissionFile` chandin check-e daramad darad: ownership, `status === "DRAFT"` (ba'd az submit digar upload mamnu'), `FILE_LIMITS[type]` (RESUME: 10MB/1 file, CERTIFICATE: 5MB/10 file — check-e size va count-e mojud az tarigh-e `countFilesOfType`), va extension/mime whitelist (`ALLOWED_UPLOAD_EXTENSIONS`/`ALLOWED_UPLOAD_MIMES`). Path-e storage random ast (`randomBytes(8).toString("hex")`) ta pish-bini-pazir nabashad, structure-e `recruitment/{submissionId}/{type}-{token}.{ext}`. Agar create-e DB-record fail beshavad ba'd az save-e file, storage cleanup mishavad (`storage.delete`) — in "compensating action" jelogiri mikonad az orphan file rooye disk. `deleteSubmissionFile` hamun check-ha (ownership, DRAFT-only) ra darad, DB-record ra pak mikonad va ba'd file-e vaghei ra az storage. `getDownloadableFile` mokhtalef ast: `canDownload` ejaze midahad ham owner-e submission ham admin-role (SUPER_ADMIN/CRM_SUPPORT_AGENT) file ra bebinand, hatta ba'd az submit — check-e `storage.exists` ghabl az bargardundan jelogiri mikonad az 404-e Prisma-level (file record hast vali disk-e vaghei nist).

**Tabe va export haye asli:**
`uploadSubmissionFile(actor, submissionId, input)` — success: `CooperationSubmissionFile` record. Failure: `NOT_FOUND`, `FORBIDDEN`, `IMMUTABLE`, `FILE_LIMIT` (size/count), `FILE_TYPE` (extension/mime).
`deleteSubmissionFile(actor, submissionId, fileId)` — success: `void`. Failure: `NOT_FOUND`, `FORBIDDEN`, `IMMUTABLE`.
`getDownloadableFile(actor, fileId)` — success: `{relativePath, absolutePath, fileName, mimeType, sizeBytes}`. Failure: `NOT_FOUND` (record ya disk-e vaghei), `FORBIDDEN`.
`contentHash(buffer)` — helper-e sha256 (comment mige "unused for now", baraye document/test negah dashte shode).
`isAdminRecruitmentRole(role)` — boolean helper.

**Kojaha estefade mishe va che asari dare:**
`app/api/recruitment/drafts/[id]/files/route.ts` (POST) va `[fileId]/route.ts` (DELETE) az tarigh-e API multipart in tabe-ha ra seda mizanand. `app/api/recruitment/files/[fileId]/route.ts` `getDownloadableFile` ra baraye download-e mahafuz seda mizanad. `lib/actions/recruitment.ts` (`deleteFileAction`, `uploadFileAction`-e komaki) ham hamin ra estefade mikonand. Agar `canDownload` role-check hazf beshavad, harkasi login-karde betavanad file-e mahramane-ye darkhast-e digaran ra download konad.

**Vabastegi ha:**
`getStorageProvider` az `lib/providers/storage` — abstraction-e disk/S3, in service khodesh nemidone kojast. `RecruitmentServiceError`. `countFilesOfType`/`createFileRecord`/`deleteFileRecord`/`findFileById`/`findSubmissionById` az `./repository`. `ALLOWED_UPLOAD_EXTENSIONS`/`ALLOWED_UPLOAD_MIMES`/`FILE_LIMITS` az validations.

**Noktee mohem:**
Compensating-delete (rollback-e storage agar DB fail beshavad) yani in operation "almost atomic" ast bedune niaz be distributed transaction — agar DB-write movafagh nashavad, file-e save-shode pak mishavad ta storage/DB out-of-sync nashavand. `contentHash` export shode vali dar hich ja seda zade nemishavad — comment sarih mige "for tests/documentation" pas nabayad hazf shavad faghat chon "estefade nemishe".

---

## `lib/services/recruitment/queries.ts`

**Kar chie:**
In service query-haye khandan-e admin (list + get-e tak) ra piade mikonad, joda az write-path-haye review. `buildRecruitmentWhere` yek pure function ast ke `AdminRecruitmentFilters` (Zod-parsed) ra be `Prisma.CooperationSubmissionWhereInput` tabdil mikonad — default-e mohem: agar `filters.status` dade nashode, `where.status = { not: "DRAFT" }` — yani list-e admin be soorat-e pish-farz draft-ha ra nemibinad (chon hanooz submit nashodan va monaseb-e "review" nistand), magar inke sarih filter-e `status=DRAFT` bekhad. Filter-haye specialty/software/proficiency composite hastand (agar ham software ham proficiency bashad, do-tarafe dakhel-e ye `some` mishavand). `ticketStatus` filter jaleb ast: agar `hasTicket` ham dade shode bashad, do `where.tickets` ra merge mikonad ba'd az type-guard-e dasti (chon TypeScript nemitavane union-e Prisma.WhereInput ra safe narrow konad). `q` (jostoju) rooye `fullName`/`mobile`/`email` OR mikonad ba `mode: insensitive`. `listSubmissions` admin-check mikonad, filters ra parse mikonad, va `Promise.all` baraye items+count movazi mizanad (pagination-e `skip`/`take`, default 50/0). `getSubmissionAdmin` yek submission-e tak-e kamel bar migardune (istifade-ye `submissionDetailInclude` az repository).

**Tabe va export haye asli:**
`buildRecruitmentWhere(filters)` — pure function, `Prisma.CooperationSubmissionWhereInput`. Export shode ta test-pazir bashad joda az query-e vaghei.
`listSubmissions(actor, rawFilters)` — success: `{items, total, skip, take}`. Failure: `FORBIDDEN` (non-admin), `VALIDATION` (Zod).
`getSubmissionAdmin(actor, id)` — success: submission-e kamel. Failure: `FORBIDDEN`, `NOT_FOUND`.
`canAccessAdminRecruitment(role)` — boolean (duplicate-e mostaghim-e hamun tabe dar `drafts.ts` — do-ja negahdari mishavad amdan chon service-ha mostaghel hastand).

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/recruitment/route.ts` (GET) va `[id]/route.ts` (GET) mostaghim `listSubmissions`/`getSubmissionAdmin` ra seda mizanand. `app/(app)/admin/recruitment/page.tsx` `listSubmissions` ra dar Server Component seda mizanad baraye jadval. `app/(app)/admin/recruitment/[id]/page.tsx` `canAccessAdminRecruitment`+`getSubmissionAdmin` ra seda mizanad. Agar default-e "exclude DRAFT" hazf beshavad, admin-list por az pish-nevis-haye nim-kare mishavad ke hanooz baraye review amade nistand.

**Vabastegi ha:**
`Prisma`/`Role` types. `prisma`. `Actor`. `RecruitmentServiceError`. `findSubmissionById` az `./repository`. `adminRecruitmentFilterSchema`/`AdminRecruitmentFilters` az validations.

**Noktee mohem:**
`canAccessAdminRecruitment` in-ja ham dar `drafts.ts` ham inja export shode — hardo defensive copy-e hamun logic-e role-check hastand, na import-e mostaghim az yekdigar; in duplication amdan konde chon yek circular-import-e ehtemali beyn `drafts.ts` va `queries.ts` ra avoid mikonad.

---

## `lib/services/recruitment/repository.ts`

**Kar chie:**
In file "single source of truth"-e query-shape va low-level DB-op-haye Recruitment ast — hich business-rule ya permission dar inja nist, faghat Prisma-call-haye khales. `submissionDetailInclude` (satisfies `Prisma.CooperationSubmissionInclude`) shape-e "kamel"-e ye submission ra tarif mikonad — hame relation-ha (cooperationTypes, licenses, specialties, softwareSkills, files, tickets-e 5-taye-akhar, user, assignedReviewer, events-e ordered, reviewNotes-e ordered, interviews-e ordered) — in be tanhaei dar chand ja (`findSubmissionById`, `findUserDraft`, `createDraft`, `markSubmitted`) reuse mishavad ta shape-e response consistent bemanad dar sarasar-e API/actions. `replaceJoinTables` yek "delete-then-createMany" pattern ast baraye har join-table (cooperationTypes, licenses, specialties, softwareSkills) — har kodam faghat agar dar `patch` mojud bashand (`if (patch.X)`) avaz mishavand, digaran dast-nakhorde mimanand — in yani caller mitavane faghat ye zir-majmu'e az join-table-ha ra update konad. Vaghti `licenseEntries` avaz mishavad, hamzaman `deriveLegacyLicenseScalars` seda zade mishavad ta scalar-e legacy sync bemanad. `scalarPatchFromInput` DraftPatchInput-e Zod ra be `Prisma.CooperationSubmissionUpdateInput` tabdil mikonad, ba tavajjoh-e khas be `""` → `null` baraye email/portfolioUrl (chon Zod `.optional().nullable().or(z.literal(""))` ejaze midahad string-e khali biad, vali dar DB bayad null zakhire shavad).

**Tabe va export haye asli:**
`DbClient` — type-union-e `Prisma.TransactionClient | prisma` baraye tabe-hai ke ham dakhel ham biroon-e transaction kar mikonand.
`submissionDetailInclude` — Prisma include object, export baraye reuse dar type-annotation-haye digar file-ha.
`findSubmissionById`, `findUserDraft`, `createDraft`, `replaceJoinTables`, `scalarPatchFromInput`, `updateDraftScalars`, `countFilesOfType`, `createFileRecord`, `findFileById`, `deleteFileRecord`, `findTicketBySubmissionId`, `markSubmitted` — hame low-level, bedune permission-check.

**Kojaha estefade mishe va che asari dare:**
Tamam-e service-haye Sub-group A (`drafts.ts`, `submit.ts`, `files.ts`, `queries.ts`) va Sub-group B (`review/*`, `handoff.ts`) az in file import mikonand — in "shared data-access layer" ast. `lib/services/tickets/repository.ts` (`findCooperationSubmissionById`) joda ast, baraye read-e Tickets-side. Agar `submissionDetailInclude` yek field jadid begire (masalan relation-e jadid), tamam-e in call-site-ha automatically field-e jadid ra migirand chon hamgi az hamin include estefade mikonand — vali agar payload bozorg-tar beshe, performance-e list-endpoint-ha (ke behtar bud lighter-select dashte bashand) ham asar mibinad.

**Vabastegi ha:**
`Prisma` types az `@prisma/client`. `DraftPatchInput` az validations. `deriveLegacyLicenseScalars`/`LicenseEntry` az `lib/recruitment/license-entries.ts`.

**Noktee mohem:**
In file amdan hich `Actor`/permission import nadarad — kamelan "dumb data layer" ast. Har check-e ownership/role bayad dar service-e bala-dast (drafts.ts, queries.ts, review/*) anjam shavad; agar kesi mostaghim az in repository dar ye route seda bezanad bedune service-e vasat, hich security check anjam nemishavad.

---

## `lib/services/recruitment/errors.ts`

**Kar chie:**
In file yek class-e error-e sabek-e domain-e Recruitment (ghesmat-e "public intake") ta'rif mikonad — `RecruitmentServiceError extends Error` ba ye `code` az union-e mahdud (`"FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "IMMUTABLE" | "DRAFT_EXISTS" | "FILE_LIMIT" | "FILE_TYPE" | "UNAUTHORIZED"`). Chon `code` type-e literal-union ast (na `string`-e azad), TypeScript compile-time majbur mikonad har jaee ke error throw mishavad, code-ash az in list bashad — in jelogiri mikonad az typo (masalan `"FORBIDEN"`) ke run-time silently error-mapping ra kharab mikone. `name` sarih `"RecruitmentServiceError"` set mishavad ta `instanceof` check-ha (dar mapError-haye action/API) drost kar konand hatta agar error az layer-haye digar (masalan minified build) bogzarad.

**Tabe va export haye asli:**
`RecruitmentServiceError` — class, constructor `(message: string, code: ErrorCode)`. `code` ba'd az `throw` az tarigh-e `error.code` khandeh mishavad dar `mapError`/`recruitmentErrorResponse` (`lib/api/recruitment.ts`) baraye tabdil be HTTP status + payam-e Farsi.

**Kojaha estefade mishe va che asari dare:**
Har service-e Sub-group A (`drafts.ts`, `submit.ts`, `files.ts`, `queries.ts`) in class ra throw mikonad baraye har halat-e "expected failure" (na bug). `lib/actions/recruitment.ts` (`mapError`) va `lib/api/recruitment.ts` (`recruitmentErrorResponse`) `instanceof RecruitmentServiceError` check mikonand ta status-code/payam-e monaseb barghardanand. Agar kesi ye `throw new Error("...")`-e mamuli be jaye in class estefade konad, caller-ha error ra be onvan `INTERNAL`/500 migirand na code-e sarih.

**Vabastegi ha:**
Hich — pure TypeScript, hich import nadarad. In amdan ast ta error-type dar har layer (client/server) safe bashad estefade shavad.

**Noktee mohem:**
Sub-group B (review pipeline) error-e mostaghel-e khodesh ra darad (`RecruitmentReviewError` dar `review/errors.ts`) ba code-set-e motefavet (masalan `LIFECYCLE`, `ARCHIVED`) — in do class amdan joda hastand chon domain-e "public intake" va "admin review" failure-mode-haye motefavet daran (masalan review, mafhum-e "wrong lifecycle transition" darad ke intake nadarad).

---

## `lib/services/recruitment/notify.ts`

**Kar chie:**
In file notification-haye in-app-e domain-e Recruitment ra misazad, ba safe-emit pattern (khataha silently log mishavand, hargez caller ra fail nemikonand). `notifyRecruitmentSubmitted` fire-and-forget ast (`void (async () => {...})()`) — list-e admin-haye active (SUPER_ADMIN/CRM_SUPPORT_AGENT) ra mikhanad va be hamegi (be joz khod-e actor, az tarigh-e `recipientIds`) notify mifereste. Se tabe-ye digar (`notifyRecruitmentAssigned`, `notifyRecruitmentStatusChanged`, `notifyRecruitmentInterviewScheduled`) synchronous hastand chon recipient-hashan az ghabl (submission.userId, assignedReviewerId, reviewerId) mojud hastand — niazi be query-e ezafe nist. `statusLabel` az `REVIEW_STATUS_LABELS_FA` (Sub-group B constants) estefade mikonad, yani in file-e Sub-group A be constants-e Sub-group B vabaste ast. `formatWhen` tarikh ra ba `Intl.DateTimeFormat("fa-IR")` format mikonad, ba try/catch fallback be ISO string agar formatting fail beshavad (masalan environment-e bedune locale-e fa-IR).

**Tabe va export haye asli:**
`notifyRecruitmentSubmitted(submissionId, actor)` — fire-and-forget, hich return-e ma'nadar nadarad; khataha `.catch(console.error)` mishavand.
`notifyRecruitmentAssigned(submission, reviewerId, actor)` — synchronous call be `safeEmitNotification`.
`notifyRecruitmentStatusChanged(submission, from, to, actor)` — synchronous, payload-e `{from, to}` hamrah mifereste.
`notifyRecruitmentInterviewScheduled(submission, scheduledAt, actor)` — synchronous, `when` (formatted) dar vars.

**Kojaha estefade mishe va che asari dare:**
`submit.ts` (`notifyRecruitmentSubmitted`), `review/reviewer.ts` (`notifyRecruitmentAssigned`), `review/status.ts` va `review/interviews.ts` (`notifyRecruitmentStatusChanged`), `review/interviews.ts` (`notifyRecruitmentInterviewScheduled`) — hame biroon az `$transaction` seda zade mishavand ta agar transaction rollback bokhorad, notification-e ghalat ersal nashavad. Agar `recipientIds` filter-e "exclude actor" nadashte bashad, actor khodesh notification-e amal-e khodash ra migirad.

**Vabastegi ha:**
`REVIEW_STATUS_LABELS_FA` az `lib/constants/recruitment-review.ts` (Sub-group B). `prisma`. `Actor`. `recipientIds`/`safeEmitNotification` az `lib/services/notifications/safe-emit.ts` — abstraction-e module-e Notifications baraye jelogiri az failure-e notification ke amaliyat-e asli ra bshkanad.

**Noktee mohem:**
`notifyRecruitmentSubmitted` tanha tabe-ye in file ast ke query-e ezafe (`listReviewAdminUserIds`) mizanad va async ast; baghiye synchronous-e mahz hastand chon recipient-hashan ghablan az DB khoonde shodand tavassot-e caller. In tafavot amdan ast ta notify-call-ha dar review-services (ke ghablan submission-e kamel daran) nyaz be query-e ezafe nadashte bashand.

---

## `lib/recruitment/license-entries.ts`

**Kar chie:**
In file "translation layer" beyn se namayesh-e mokhtalef-e license-e Recruitment ast: (1) `LicenseEntry[]` — shape-e jadid-e per-competence (DESIGN/SUPERVISION, har kodam grade-e joda), estefade-shode dar wizard/UI/API; (2) rows-e `CooperationSubmissionLicense` (join-table-e DB); (3) legacy scalar-e `licenseCompetence`+`licenseGrade` rooye khod-e `CooperationSubmission`. `emptyLicenseMatrix` do-radif (DESIGN, SUPERVISION) ba grade `null` misaze — starting state-e form. `normalizeLicenseMatrix` rows-e DB ra be shape-e matrix-e kamel (hamishe do-radif, hatta agar DB faghat yeki dashte bashad) tabdil mikonad. `licenseMatrixFromLegacy` masir-e ma'kus ast: az scalar-e legacy (`competence`+`grade`) matrix misaze — agar `competence === "BOTH"` bashad, hardo radif hamun grade ra migirand; agar `DESIGN` ya `SUPERVISION` bashad, faghat hamun radif por mishavad va digari null mimanad; in baraye khandan-e submission-haye ghadimi ast ke faghat scalar daran, na join-table. `deriveLegacyLicenseScalars` masir-e aks: az `LicenseEntry[]` scalar misaze — agar hich grade-i active nabashad, hardo null; agar faghat yeki active bashad, hamun scalar mishavad; agar hardo active va grade-hashan yeksan bashad, `competence: "BOTH"` va hamun grade; agar grade-ha motefavet bashand, `competence: "BOTH"` vali `grade: null` (chon ye scalar-e tak nemitavane do grade-e motefavet ra namayesh dahad).

**Tabe va export haye asli:**
`LicenseEntry` — type `{competence: LicenseMatrixCompetence, grade: LicenseGrade | null}`.
`emptyLicenseMatrix()` — `LicenseEntry[]` (do radif, grade null).
`normalizeLicenseMatrix(entries)` — `LicenseEntry[]` (hamishe kamel, az DB-rows).
`licenseMatrixFromLegacy(competence, grade)` — `LicenseEntry[]` (az scalar-e legacy).
`deriveLegacyLicenseScalars(entries)` — `{licenseCompetence, licenseGrade}` (baraye sync-e scalar).

**Kojaha estefade mishe va che asari dare:**
`lib/services/recruitment/repository.ts` (`replaceJoinTables`) `deriveLegacyLicenseScalars` ra seda mizanad har bar ke `licenseEntries` update mishavad. `lib/services/recruitment/submit.ts` `normalizeLicenseMatrix` ra baraye sakhtan-e payload-e submit seda mizanad. `app/(public)/cooperate/[discipline]/page.tsx` hardo `normalizeLicenseMatrix`/`licenseMatrixFromLegacy` ra seda mizanad ta initial-state-e wizard ra az DB besazad — agar `licenses` (join-table) khali bashad, fallback be legacy scalar mikonad; in fallback-chain baraye backward-compat-e submission-haye ghabl-e migration-e matrix ast. `components/recruitment/admin/submission-detail.tsx` hamun fallback-chain ra baraye namayesh-e admin takrar mikonad.

**Vabastegi ha:**
`LICENSE_MATRIX_COMPETENCES` az `lib/constants/recruitment.ts` — array-e sabet `["DESIGN", "SUPERVISION"]` ke tamam-e in file rooyash iterate mikonad.

**Noktee mohem:**
In file khodesh hich DB-call nadarad — kamelan pure/testable ast. Fallback-chain (`licenses.length > 0 ? normalizeLicenseMatrix : licenseMatrixFromLegacy`) dar do ja (page va submission-detail) copy-paste shode, na abstract-shode dar ye tabe-ye moshtarek — agar in logic taghir kone, bayad har do ja sync beshavand.

---

## `lib/actions/recruitment.ts`

**Kar chie:**
In file Server Action-haye "use server" baraye wizard-e public-e hamkari ast — pol-e beyn component-e client (`cooperation-wizard.tsx`) va service-layer. `mapError` markazi ast: `UnauthorizedError` → code `UNAUTHORIZED`; `RecruitmentServiceError`/`TicketServiceError` (submit ham az Tickets error mikhad) → code+message-e Farsi az `FA` map; har error-e digar log mishavad (`console.error`) va be `INTERNAL` tabdil mishavad ta detail-e internal be client leak nashavad. `actor()` helper `requireAuth()` ra seda mizanad va shape-e mahdud (`id, role, name, mobile`) barmigardune. `submitDraftAction` khas ast: agar movafagh bashe, `redirect()` mikone (na return-e ok:true) — in Next.js pattern-e "Server Action ke khodesh navigate mikone" ast; `ticketId` ghabl az `redirect` az result-e submit gerefte mishavad ta query-string-e `/cooperate/thanks?ticketId=...` besazad. `uploadFileAction` comment darad "Multipart uploads go through the API route; action retained for FormData if needed later" — yani masir-e asli-e upload dar production az API route ast (`onUpload` dar wizard mostaghim `uploadFileAction` ra seda mizanad, pas dar vaghe' hardo masir active hastand).

**Tabe va export haye asli:**
`RecruitmentActionResult` — union-type `{ok: true, data?} | {ok: false, code, message}`, pattern-e moshtarek-e tamam-e action-haye in file.
`ensureDraftAction(discipline)`, `saveDraftAction(submissionId, patch)`, `submitDraftAction(submissionId)` (redirect-e khodkar), `deleteFileAction(submissionId, fileId)`, `openTicketAction(submissionId)`, `listSubmissionsAction(filters)`, `getSubmissionAdminAction(id)`, `uploadFileAction(submissionId, formData)` — hame async, hame `mapError` estefade mikonand.

**Kojaha estefade mishe va che asari dare:**
`components/recruitment/cooperation-wizard.tsx` (`saveDraftAction` baraye autosave-e 2.5-second-interval, `submitDraftAction`, `uploadFileAction`, `deleteFileAction`), `components/recruitment/admin/open-ticket-button.tsx` (`openTicketAction`, gharche in az Sub-group B ast, az action-e Sub-group A estefade mikone — cross-group dependency). Agar `mapError` digar `RecruitmentServiceError`/`TicketServiceError` ra tashkhis nadahad, client ye generic-e "server error" (INTERNAL) mibinad be jaye payam-e daghigh-e "in submission is no longer editable".

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az `lib/auth/session.ts`. `getOrCreateDraft`/`saveDraft` az `./drafts`. `RecruitmentServiceError`. `deleteSubmissionFile`/`uploadSubmissionFile` az `./files`. `openTicketFromSubmission` az `./handoff` (Sub-group B). `getSubmissionAdmin`/`listSubmissions` az `./queries`. `submitDraft` az `./submit`. `TicketServiceError` az Tickets.

**Noktee mohem:**
`openTicketAction` dar in file (Sub-group A) hast vali service-e zir-bana-yash (`handoff.ts`) dar Sub-group B tozih dade shode — in cross-reference amdan ast chon action-layer-e client-facing ba layer-e sazman-dehi-e internal (Sub-group A/B split) hamsan nist.

---

## `lib/validations/recruitment.ts`

**Kar chie:**
In file tamam-e Zod-schema-haye Sub-group A (public intake) va bakhshi az constants-e file/discipline-slug ra dashte — markazi-tarin file baraye "che input-i mojaz ast". `tehranDistrictCodeSchema` enum-e string-haye "1" ta "22" ast (na number, chon az query-string/form miad). `disciplineSlugSchema`+`DISCIPLINE_FROM_SLUG`/`SLUG_FROM_DISCIPLINE` do-tarafe URL-slug ("architecture") ra be Prisma-enum (`ARCHITECTURE`) tabdil mikonand — barangikhte az niaz-e URL-haye khansa (`/cooperate/architecture`) dar barabar enum-e Prisma. `mobileSchema` az `normalizeMobile`+`isValidIranMobile` estefade mikonad. `draftPatchSchema` hameye field-ha optional/nullable hastand chon patch-e partial ast (autosave mitavane har lahze ba subset-e field-ha biad). `submitDraftSchema` sakht-gir-tar ast: `fullName`/`mobile` required, `cooperationTypes`/`specialties` `.min(1)` (hatman yeki), va yek `superRefine` do rule-e cross-field darad: (1) specialty-ha bayad motelegh be `SPECIALTIES_BY_DISCIPLINE[discipline]` bashand, (2) agar `ARCH_3D_RENDER` entekhab shode, `softwareSkills` bayad gheyr-khali bashad, va agar entekhab nashode, bayad khali bashad — in coupling-e biznesi (3D-render niaz be software-skill darad) dar validation-layer enforce mishavad, na service-layer.

**Tabe va export haye asli:**
`tehranDistrictCodeSchema`, `disciplineSlugSchema` (+`DisciplineSlug` type), `DISCIPLINE_FROM_SLUG`, `SLUG_FROM_DISCIPLINE`, `draftPatchSchema` (+`DraftPatchInput` type), `submitDraftSchema` (+`SubmitDraftInput` type), `adminRecruitmentFilterSchema` (+`AdminRecruitmentFilters` type), `ALLOWED_UPLOAD_EXTENSIONS`, `ALLOWED_UPLOAD_MIMES`, `FILE_LIMITS`.

**Kojaha estefade mishe va che asari dare:**
`repository.ts` (`scalarPatchFromInput` migire `DraftPatchInput`), `drafts.ts`/`submit.ts` (parse), `files.ts` (`FILE_LIMITS`/`ALLOWED_*`), `app/api/recruitment/drafts/route.ts` (`DISCIPLINE_FROM_SLUG`/`disciplineSlugSchema` baraye POST-e avvalie), `components/recruitment/discipline-hub.tsx`/`cooperation-wizard.tsx` (`DisciplineSlug` type, `DISCIPLINE_FROM_SLUG`), `queries.ts` (`adminRecruitmentFilterSchema`). Agar `FILE_LIMITS` avaz beshavad, bayad message-e Farsi-e client-e wizard (matn-e "max size" near the upload input) ham dasti sync beshavad chon hardcoded dar JSX ast.

**Vabastegi ha:**
`SPECIALTIES_BY_DISCIPLINE` az `lib/constants/recruitment.ts` (baraye superRefine). `normalizeMobile`/`isValidIranMobile` az `lib/utils/mobile.ts`. Prisma enum types (`CooperationType`, `Discipline`, va gheyre).

**Noktee mohem:**
`submitDraftSchema` va `draftPatchSchema` amdan do schema-ye joda hastand (na yeki optional-vs-required) chon superRefine-haye cross-field (specialty-per-discipline, software-required) faghat baraye submit ma'na darand — dar halat-e draft, user mitavane nim-kare bemanad bedune in constraint-ha.

---

## `lib/constants/recruitment.ts`

**Kar chie:**
In file label-haye Farsi va lookup-table-haye "public intake" ra negahdari mikonad — labeling-e discipline, office-distance, cooperation-type, license-competence/grade, specialty (16-ta), software, proficiency, va list-e 22 mantaghe-ye Tehran. Har label-map `Record<EnumType, string>` ast ta TypeScript majbur kone hameye value-haye enum posh-tibani shavand (agar enum-e Prisma ye value-e jadid begire, in file compile-error midahad ta developer yad nabare label-e Farsi ezafe kone). `SPECIALTIES_BY_DISCIPLINE` moshakhas mikonad har discipline (ARCHITECTURE/STRUCTURE/MECHANICAL/ELECTRICAL) chand specialty-ye mojaz darad — in table hamun list-i ast ke `submitDraftSchema` (validations) baraye superRefine-e "specialty motelegh be discipline" estefade mikonad. `LICENSE_MATRIX_COMPETENCES` (`["DESIGN", "SUPERVISION"]`) sabet-e markazi-e matrix-e license ast ke `license-entries.ts` va component-e `LicenseCompetenceMatrix` hardo rooyash iterate mikonand. `LICENSE_GRADE_FORM_OPTIONS` zir-majmu'e-i az `LicenseGrade` ast ke dar form-e checkbox namayesh dade mishavad (na hameye enum, masalan `NONE_ORG_MEMBER` ehtemalan implicit az tarigh-e option-e "none" pushesh dade mishavad).

**Tabe va export haye asli:**
`DISCIPLINE_LABELS_FA`, `OFFICE_DISTANCE_LABELS_FA`, `COOPERATION_TYPE_LABELS_FA`, `LICENSE_COMPETENCE_LABELS_FA`, `LICENSE_GRADE_LABELS_FA`, `LICENSE_GRADE_FORM_OPTIONS`, `LICENSE_MATRIX_COMPETENCES` (+`LicenseMatrixCompetence` type), `SPECIALTY_LABELS_FA`, `SPECIALTIES_BY_DISCIPLINE`, `SOFTWARE_LABELS`, `PROFICIENCY_LABELS_FA`, `TEHRAN_DISTRICTS` (array-e `{code, labelFa}`).

**Kojaha estefade mishe va che asari dare:**
Hame-ja dar UI-e public (wizard, discipline-hub) va admin (submission-table, submission-filters, submission-detail) baraye namayesh-e label-e Farsi az ruye enum-e Prisma. `validations/recruitment.ts` (`SPECIALTIES_BY_DISCIPLINE`) baraye superRefine. `license-entries.ts` (`LICENSE_MATRIX_COMPETENCES`). Agar ye label az `Record<Enum, string>` hazf beshavad, TypeScript compile fail mishavad (chon Record majbur mikonad hameye key-ha bashand) — in ye positive-safety ast, na risk.

**Vabastegi ha:**
Faghat Prisma enum types (`CooperationType`, `Discipline`, va gheyre) — hich runtime dependency nadarad.

**Noktee mohem:**
Farq-e in file ba `lib/constants/cooperation.ts`: in file "form/domain data" ast (discipline, specialty, license, software — chizhaee ke dar wizard entekhab mishavand), an file "status/file-type label" ast (`COOPERATION_STATUS_LABELS_FA` — chizhaee ke system generate mikone, na user). In separation-e concern amdan ast, gharche do-tash "cooperation"-related hastand.

---

## `lib/constants/cooperation.ts`

**Kar chie:**
In file kamelan kuchak ast — faghat do label-map: `COOPERATION_STATUS_LABELS_FA` (baraye `CooperationSubmissionStatus`: DRAFT ta ARCHIVED) va `COOPERATION_FILE_TYPE_LABELS_FA` (RESUME/CERTIFICATE). Vojood-e in file-e joda az `recruitment.ts` va `recruitment-review.ts` (Sub-group B, ke `REVIEW_STATUS_LABELS_FA` darad — ba hamun value-ha!) neshan midahad ye duplication-e amdan-e label beyn Sub-group A va B: `COOPERATION_STATUS_LABELS_FA` (in file) va `REVIEW_STATUS_LABELS_FA` (`recruitment-review.ts`) literally hamun object hastand, faghat esm-e mokhtalef daran baraye do UI-context-e mokhtalef (public-facing file-list vs admin-review).

**Tabe va export haye asli:**
`COOPERATION_STATUS_LABELS_FA` — `Record<CooperationSubmissionStatus, string>`.
`COOPERATION_FILE_TYPE_LABELS_FA` — `Record<CooperationSubmissionFileType, string>`.

**Kojaha estefade mishe va che asari dare:**
`components/recruitment/cooperation-wizard.tsx` (`COOPERATION_FILE_TYPE_LABELS_FA` baraye label-e bakhsh-e upload). `components/recruitment/admin/submission-table.tsx`/`submission-filters.tsx`/`submission-detail.tsx` (`COOPERATION_STATUS_LABELS_FA`). Agar in do label-map az `recruitment-review.ts` be-taghir dar-nayand hamzaman, UI-e public va UI-e admin momken ast label-e mokhtalef baraye hamun status neshan dahand.

**Vabastegi ha:**
Faghat Prisma enum types.

**Noktee mohem:**
In duplication-e label (ba `REVIEW_STATUS_LABELS_FA`) ye "code smell"-e khafif ast — agar ye moment biad ye label-e status taghir kone, developer bayad har do file (`cooperation.ts` va `recruitment-review.ts`) ra sync konad, vagarna do UI-e mokhtalef-e system label-e mokhtalef-i az ham neshan midahand.

---

## `lib/api/recruitment.ts`

**Kar chie:**
In file "shared API layer" baraye tamam-e route.ts-haye `app/api/recruitment/*` va `app/api/admin/recruitment/*` ast — auth-check-e moshtarek + error-mapping-e moshtarek, ta har route majbur nabashe in logic ra takrar konad. `requireRecruitmentActor` khodesh `auth()` (session-e Edge-JWT) ra mikhanad, agar `session?.user?.id` nabashad 401 barmigardune; agar bashad, `loadActiveSessionUser` (fresh-check-e DB) seda mizanad — agar user digar active nabashad, baz 401. In pattern hamun "Edge JWT + Node freshness" az Auth doc ast, vali inja manually piade shode (na `requireAuth()`-e session.ts) chon in API route-ha bayad `NextResponse` bargardanand na throw konand — `requireRecruitmentActor` ye discriminated-union (`{ok: true, actor} | {ok: false, response}`) bar migardune ta caller (route) faghat `if (!authResult.ok) return authResult.response;` benevisad. `recruitmentErrorResponse` markazi-e error-mapping ast: `RecruitmentServiceError`/`TicketServiceError` → status bar hasab-e code (`NOT_FOUND`→404, `FORBIDDEN`/`UNAUTHORIZED`→403, `IMMUTABLE`→409, baghiye→400) + payam-e Farsi az `FA` map; har error-e digar log mishavad va `INTERNAL`/500 barmigardune.

**Tabe va export haye asli:**
`requireRecruitmentActor()` — success: `{ok: true, actor: Actor & {name?, mobile}}`. Failure: `{ok: false, response: NextResponse}` (401).
`recruitmentErrorResponse(error)` — `NextResponse` hamishe, status bar hasab-e error-type.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 16 route.ts-e Recruitment (6-ta public-facing `app/api/recruitment/*` dar in doc, 10-ta admin dar `04-admin-api-ui.md`) `requireRecruitmentActor`+`recruitmentErrorResponse` ra import mikonand — in yani ye taghir dar in file rooye tamam-e API surface-e Recruitment asar migozarad. Agar `requireRecruitmentActor` digar `loadActiveSessionUser` seda nakone (faghat be JWT-e Edge etemad kone), user-e deactive-shode hanooz betavanad az API-e Recruitment estefade konad ta vaghti session-e JWT expire beshavad.

**Vabastegi ha:**
`auth` az `@/auth` (Node-side, session-e kamel). `loadActiveSessionUser` az `lib/auth/active-user.ts` — hamun freshness-check-e Auth module. `Actor` type. `RecruitmentServiceError`/`TicketServiceError` baraye error-mapping.

**Noktee mohem:**
`FA` (map-e payam-e Farsi) dar in file va dar `lib/actions/recruitment.ts` do bar be soorat-e mostaghel neveshte shode (hardo hamun key-ha, hamun string-ha) — chon action-layer va API-layer joda hastand va yeki `redirect`/action-result migardune, digari `NextResponse`. Agar payam-e error avaz beshavad, bayad har do ja sync beshavad.
