# Recruitment — Sub-group B core (admin review services / actions / validations / constants)

In file lib-layer-e core-e pipeline-e review-e admin ra tozih midahad: permission/lifecycle rule-ha, status/reviewer/notes/interviews service-ha, event-log, counters, onboard-on-approve (tabdil-e applicant be user-e system), ticket-handoff, actions, validations, va constants. API route-ha va UI-e admin dar `04-admin-api-ui.md` hastand. Lib-layer-e public-intake (Sub-group A) dar `01-schema-services-core.md` va `02-public-intake-api-ui.md` tozih dade shode. Onboard-on-approve masir-e User Admin ra tahrik mikonad (role-e user ra taghir midahad); handoff masir-e Tickets ra tahrik mikonad (ticket-e jadid misaze ya link mikonad).

## `lib/services/recruitment/review/permissions.ts`

**Kar chie:**
In file tamam-e permission-check-haye pipeline-e review ra markazi mikonad — hich service-e digar-e review mostaghim role-check nemikonad, hame az inja migozarand. `isReviewAdmin` deprecated ast (comment `@deprecated`) va faghat role-e legacy (SUPER_ADMIN/CRM_SUPPORT_AGENT) check mikonad; `hasReviewAdminAccess` masir-e jadid ast ke az RBAC-e configurable (`hasPermission(actor, "recruitment.review")`) estefade mikonad — in do-masir-budan neshan midahad system dar hal-e migration az role-hardcode be RBAC-e granular ast. `canChangeStatus` ye rule-e ezafe darad: agar actor `CRM_SUPPORT_AGENT` bashad, faghat agar `assignedReviewerId === actor.id` bashad ejaze darad status ra avaz konad (yani faghat submission-haye khodesh); SUPER_ADMIN (ya har role-e digar ba permission) mahdudiyat nadarad. `assertNotArchived` guard-e moshtarek ast — hich taghir-i rooye submission-e ARCHIVED mojaz nist (read-only terminal state). `assertCanChangeStatus`/`assertReviewAdmin` versions-e "throw" hastand baraye estefade dar service-haye ke niaz be exception daran, dar barabar-e `canChangeStatus`/`canAssignReviewer`/`canMutateReviewContent` ke boolean-e sadeh baraye estefade dar UI (masalan `canChangeStatus` dar `submission-detail.tsx` baraye tasmim-giri-e namayesh-e form) hastand.

**Tabe va export haye asli:**
`isReviewAdmin(role)` — `@deprecated`, boolean sync.
`hasReviewAdminAccess(actor)` — async boolean, az `hasPermission`.
`assertNotArchived(status)` — throw `RecruitmentReviewError("ARCHIVED")` agar status ARCHIVED bashad.
`canChangeStatus(actor, assignedReviewerId)` — async boolean, permission + CRM-agent-ownership rule.
`canAssignReviewer(actor)` — async boolean (alias-e `hasReviewAdminAccess`).
`canMutateReviewContent(actor)` — async boolean (alias-e `hasReviewAdminAccess`).
`assertCanChangeStatus(actor, assignedReviewerId)` — throw `FORBIDDEN` agar `canChangeStatus` false bashad.
`assertReviewAdmin(actor)` — throw `FORBIDDEN` agar `hasReviewAdminAccess` false bashad.

**Kojaha estefade mishe va che asari dare:**
Har tabe-ye mutation dar `status.ts`, `reviewer.ts`, `notes.ts`, `interviews.ts` avval `assertReviewAdmin` seda mizanad, ba'd (baraye status) `assertCanChangeStatus`-e ezafe. `components/recruitment/admin/submission-detail.tsx` (Server Component) `canChangeStatus` ra await mikonad ta be `ReviewStatusForm` befreste (`canChange` prop) — in yani UI khodesh permission ra dobare check mikonad baraye render-e conditional, jodagane az enforcement-e vaghei-e service. Agar `canChangeStatus`-e CRM-agent-restriction hazf beshavad, har CRM_SUPPORT_AGENT betavane status-e har submission (na faghat mal-e khodesh) ra taghir dahad.

**Vabastegi ha:**
`hasPermission` az `lib/auth/permissions/resolve.ts` — RBAC engine-e markazi-e system (documented dar module-e RBAC). `Actor`. `RecruitmentReviewError` az `./errors`.

**Noktee mohem:**
`isReviewAdmin` (sync, deprecated) va `hasReviewAdminAccess` (async, RBAC) hamzaman vojood daran — comment-e `@deprecated` sarih migue "Prefer async hasReviewAdminAccess(actor)" vali `isReviewAdmin` hanooz hazf nashode, ehtemalan chon jaee (masalan safhe-e Server Component-e sync) hanooz be an vabaste ast. In "dual permission model" (legacy role-check + RBAC) yek pattern-e takrari dar sarasar-e codebase ast (masalan `canAccessAdminRecruitment` dar Sub-group A ham hamin legacy-check ra darad, na RBAC).

---

## `lib/services/recruitment/review/lifecycle.ts`

**Kar chie:**
In file state-machine-e status-e `CooperationSubmission` ra be soorat-e ye lookup-table-e sadeh ta'rif mikonad: `ALLOWED_REVIEW_TRANSITIONS`, ye `Record<Status, Status[]>` ke moshakhas mikonad az har status be kodum status-ha mishavad raft. DRAFT va ARCHIVED hardo array-e khali daran (terminal ya khārej-e pipeline-e review — DRAFT chon hanooz submit nashode, ARCHIVED chon terminal-e vaghei ast). SUBMITTED faghat be UNDER_REVIEW mitavane bere; UNDER_REVIEW be se masir (INTERVIEW, APPROVED, REJECTED); INTERVIEW be do masir (APPROVED, REJECTED — na bargasht be UNDER_REVIEW); APPROVED va REJECTED hardo faghat be ARCHIVED mitavanand bravand (terminal-e "soft" — hanooz mishe archive kard baraye housekeeping). `assertReviewTransition` in table ra enforce mikonad: agar `from === to`, error-e "Status unchanged" (LIFECYCLE); agar `to` dar `ALLOWED_REVIEW_TRANSITIONS[from]` nabashad, error-e "Cannot transition" (LIFECYCLE).

**Tabe va export haye asli:**
`ALLOWED_REVIEW_TRANSITIONS` — object-e sabet, export-e mostaghim (na faghat estefade-e dakheli) ta UI (masalan dropdown-e status) betavane options-e mojaz ra mostaghim az inja bekhanad bedune duplicate-kardan-e table.
`assertReviewTransition(from, to)` — throw `RecruitmentReviewError("LIFECYCLE")` agar transition ghalat bashad; be soorat-e digar `void`.

**Kojaha estefade mishe va che asari dare:**
`status.ts` (`changeSubmissionStatus`) va `interviews.ts` (`scheduleInterview`, baraye auto-transition-e UNDER_REVIEW→INTERVIEW) mostaghim `assertReviewTransition` ra seda mizanand. `components/recruitment/admin/review-status-form.tsx` mostaghim `ALLOWED_REVIEW_TRANSITIONS[currentStatus]` ra mikhanad ta dropdown-e "options-e mojaz-e badi" besaze — agar in table taghir kone, UI khodkar sync mimane (chon hamun object ra import mikonad, na copy). Agar `assertReviewTransition` hazf ya bypass beshavad, submission mitavane az DRAFT mostaghim be APPROVED bere ya az ARCHIVED bargarde — behavior-e ghayr-e-motevaghe.

**Vabastegi ha:**
`RecruitmentReviewError` az `./errors`. Hich Prisma/DB call — pure function.

**Noktee mohem:**
In file pure ast (bedune side-effect, bedune DB) — kamelan unit-testable bedune mock. `INTERVIEW` nemitavane bargarde be `UNDER_REVIEW` — ye tasmim-e amdan ke "once interviewing, must resolve forward" (APPROVED/REJECTED), na bargasht be review.

---

## `lib/services/recruitment/review/status.ts`

**Kar chie:**
In service tanha masir-e taghir-e status-e ye submission ast — hamechiz dakhel-e ye `$transaction`. Aval `assertReviewAdmin` (bedune ownership-check, chon ownership dar `assertCanChangeStatus` jodagane check mishavad). Zod-parse-e `changeStatusSchema`. Dakhel-e transaction: submission ra mikhanad, `assertNotArchived`, `assertCanChangeStatus` (CRM-agent-ownership rule), `assertReviewTransition` (lifecycle-check). Ba'd status update mishavad va `appendRecruitmentEvent` (type STATUS_CHANGED, meta shamel-e ticket-e link-shode agar mojud bashad) sabt mishavad. Ye special-case-e mohem: agar `to === "APPROVED"`, `onboardApplicantOnApprove` seda zade mishavad — in yani "approve" faghat taghir-e status nist, balke side-effect-e cross-module (User Admin) darad ke dakhel-e hamun transaction anjam mishavad (atomicity: agar onboard fail beshavad, taghir-e status ham rollback mishavad). Notify (`notifyRecruitmentStatusChanged`) biroon az transaction, faghat agar `from !== to` (yani vaghean taghir karde, na no-op).

**Tabe va export haye asli:**
`changeSubmissionStatus(actor, submissionId, raw)` — success: submission-e be-roz-shode. Failure: `FORBIDDEN` (permission ya ownership), `VALIDATION` (Zod), `NOT_FOUND`, `ARCHIVED`, `LIFECYCLE` (transition-e mamnu').

**Kojaha estefade mishe va che asari dare:**
`lib/actions/recruitment-review.ts` (`changeStatusAction`), `app/api/admin/recruitment/[id]/status/route.ts` (PATCH). `interviews.ts` (`scheduleInterview`) mostaghim in service ra seda nemizanad vali logic-e mosahebe-e movazi (assertReviewTransition + status-update dasti) ra takrar mikonad baraye auto-transition — agar rule-e `changeSubmissionStatus` avaz beshavad (masalan check-e ezafe), `interviews.ts` bayad dasti ham-gam beshavad chon copy-paste ast na reuse. Agar `onboardApplicantOnApprove` az dakhel-e transaction biroon berizad, mitavane submission-e APPROVED bedune user-e system-e motanazer (agar onboard fail beshavad) beja bemanad.

**Vabastegi ha:**
`prisma`. `notifyRecruitmentStatusChanged` az `../notify` (Sub-group A). `findSubmissionById`/`findTicketBySubmissionId` az `../repository` (Sub-group A). `appendRecruitmentEvent` az `./events`. `assertReviewTransition` az `./lifecycle`. `onboardApplicantOnApprove` az `./onboard-on-approve`. `assertCanChangeStatus`/`assertNotArchived`/`assertReviewAdmin` az `./permissions`. `changeStatusSchema` az validations.

**Noktee mohem:**
Onboard-on-approve-e cross-module dakhel-e hamun `$transaction`-e status-change anjam mishavad, na dar ye job-e joda ya event-driven-e async — in tasmim-e amdan ast ta "APPROVED" hamishe ba'd az onboard-e movafagh guaranteed bashad (na eventual-consistency), be gheymat-e ye transaction-e bozorg-tar va coupling-e beynr-module-e mostaghim (Recruitment→User Admin).

---

## `lib/services/recruitment/review/reviewer.ts`

**Kar chie:**
In service ta'in/taghir-e reviewer (masool-e barresi) ra piade mikonad. `assignReviewer` do bar permission check mikonad (`assertReviewAdmin` throw-based, ba'd `canAssignReviewer` boolean-check-e ezafe — redundant vali harmless chon hardo be `hasReviewAdminAccess` mikeshand). Agar `newReviewerId` dade shode (na null), validate mikonad ke user vojood dashte bashad, `isActive` bashad, va role-ash SUPER_ADMIN ya CRM_SUPPORT_AGENT bashad — jelogiri az assign-kardan-e reviewer be user-e gheyr-e-mojaz ya deactivate-shode. Agar `previousReviewerId === newReviewerId` (no-op), zud return mikonad bedune DB-write ya notify (idempotency-e explicit). Vagarna update+event(`REVIEWER_ASSIGNED`, meta `{previousReviewerId, newReviewerId}`)+notify (biroon az transaction, faghat agar `newReviewerId` truthy — yani unassign notify nemishavad). `listEligibleReviewers` query-e sadeh-e list-e user-haye vajed-e sharayet (active + role-e monaseb), sort-shode bar hasab-e name, baraye por-kardan-e dropdown-e UI.

**Tabe va export haye asli:**
`assignReviewer(actor, submissionId, raw)` — success: submission-e be-roz-shode. Failure: `FORBIDDEN`, `VALIDATION` (Zod ya reviewer-e na-mojaz/inactive), `NOT_FOUND`, `ARCHIVED`.
`listEligibleReviewers()` — array-e `{id, name, mobile, role}`, bedune permission-check (public-e dakheli, chon faghat metadata-e user hast na data-e hassas).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/recruitment-review.ts` (`assignReviewerAction`), `app/api/admin/recruitment/[id]/reviewer/route.ts` (PATCH). `app/(app)/admin/recruitment/[id]/page.tsx` `listEligibleReviewers` ra dar Server Component seda mizanad baraye por-kardan-e `ReviewerAssignForm`. Agar validation-e "role-e monaseb" hazf beshavad, mishavad ye applicant-e mamuli (role EXTERNAL_USER) ra be onvan-e reviewer assign kard.

**Vabastegi ha:**
`prisma`. `notifyRecruitmentAssigned` az `../notify`. `findSubmissionById` az `../repository`. `appendRecruitmentEvent` az `./events`. `assertNotArchived`/`assertReviewAdmin`/`canAssignReviewer` az `./permissions`. `assignReviewerSchema` az validations.

**Noktee mohem:**
`listEligibleReviewers` hich permission-check nadarad (bar-khalaf-e baghiye tabe-haye in file) — chon list-e "kian mitavanand reviewer bashand" khodesh sensitive nist, faghat action-e "assign" sensitive ast va an dar `assignReviewer` check mishavad. Idempotency-e `previousReviewerId === newReviewerId` amdan ast ta re-assign-e hamun nafar spam-e event/notification nasazad.

---

## `lib/services/recruitment/review/notes.ts`

**Kar chie:**
In service yaddasht-haye dakheli-e review (`RecruitmentNote`) ra CRUD (faghat add+update, hich delete) mikonad. `addNote` va `updateNote` hardo hamun pattern-e "permission → Zod → transaction (submission-check → archived-check → mutation → event)" ra darand. `updateNote` ye check-e ezafe darad: `note` bayad `id` va `submissionId`-e motabegh dashte bashad (`findFirst({where: {id: noteId, submissionId}})`) — in jelogiri mikonad az update-e note-e ye submission-e digar agar `noteId` motabegh-e URL-e ghalat bashad. Hich check-e "author-e note bayad hamun actor bashad" nist — yani har admin-e vajed-e `canMutateReviewContent` mitavane note-e ye admin-e digar ra edit konad (na faghat note-e khodesh) — in ye tasmim-e amdan-e "shared internal notes", na "private notes".

**Tabe va export haye asli:**
`addNote(actor, submissionId, raw)` — success: submission-e be-roz-shode (ba `reviewNotes` update-shode). Failure: `FORBIDDEN`, `VALIDATION`, `NOT_FOUND`, `ARCHIVED`.
`updateNote(actor, submissionId, noteId, raw)` — hamun failure-modes, be ezafe-ye `NOT_FOUND` agar note motabegh nabashad.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/recruitment-review.ts` (`addNoteAction`, `updateNoteAction`), `app/api/admin/recruitment/[id]/notes/route.ts` (POST) va `[noteId]/route.ts` (PATCH). `components/recruitment/admin/notes-panel.tsx` mostaghim in do action ra seda mizanad. Agar `assertNotArchived` hazf beshavad, mishavad rooye submission-haye ARCHIVED (ke ghavaed migue "read-only") ham note ezafe/edit kard.

**Vabastegi ha:**
`prisma`. `findSubmissionById` az `../repository`. `appendRecruitmentEvent` az `./events`. `assertNotArchived`/`assertReviewAdmin`/`canMutateReviewContent` az `./permissions`. `noteBodySchema`/`updateNoteSchema` az validations (do schema-ye joda gharche identical hastand — baraye clarity-e semantic).

**Noktee mohem:**
Hich `deleteNote` vojood nadarad — note-ha faghat add/edit mishavand, hargez pak nemishavand; in "append-only history" behavior amdan ast baraye audit-trail-e review (masalan agar ye note-e ghalat neveshte beshe, edit mishavad na delete, ta history-e taghir hefz shavad az tarigh-e `NOTE_UPDATED` event).

---

## `lib/services/recruitment/review/interviews.ts`

**Kar chie:**
In service pichide-tarin service-e Sub-group B ast chon ba `status.ts` coupling darad. `scheduleInterview` aval permission+Zod, ba'd dakhel-e transaction: `activeCount` (mosahebe-haye gheyr-cancel-shode) migirad ta bebine aya in "avvalin mosahebe" ast (`isFirst = activeCount === 0`). Interview jadid create mishavad va event `INTERVIEW_SCHEDULED` sabt mishavad. Agar `isFirst` bashad *va* status-e feli `UNDER_REVIEW` bashad, ye auto-transition ru midahad: `assertCanChangeStatus` (permission-e status, na permission-e content) check mishavad, `assertReviewTransition("UNDER_REVIEW", "INTERVIEW")` (hamishe true chon in transition dar `lifecycle.ts` mojaz ast), status update mishavad, va ye event-e dovom (`STATUS_CHANGED`, meta shamel `reason: "first_interview_scheduled"`) sabt mishavad — do event baraye ye action-e user (schedule-interview) sabt mishavad, chon do chiz vaghean ru dade (interview + status). Biroon az transaction, do notify mumken ast beravad: hamishe `notifyRecruitmentInterviewScheduled`, va agar auto-status ru dade, ham `notifyRecruitmentStatusChanged`. `updateInterview` faghat field-haye dade-shode (`!== undefined`) ra patch mikonad va check mikonad interview cancel-nashode bashad. `cancelInterview` soft-cancel ast (`cancelledAt: new Date()`), na hard-delete.

**Tabe va export haye asli:**
`scheduleInterview(actor, submissionId, raw)` — success: submission-e be-roz-shode. Failure: `FORBIDDEN`, `VALIDATION` (Zod ya date-e na-motabar), `NOT_FOUND`, `ARCHIVED`.
`updateInterview(actor, submissionId, interviewId, raw)` — hamun-ha, be ezafe `NOT_FOUND` agar interview cancel-shode ya motabegh nabashad.
`cancelInterview(actor, submissionId, interviewId)` — hamun-ha.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/recruitment-review.ts` (se action-e motanazer), `app/api/admin/recruitment/[id]/interviews/route.ts` (POST) va `[interviewId]/route.ts` (PATCH/DELETE — DELETE dar vaghe' `cancelInterview` seda mizanad, na hazf-e vaghei). `components/recruitment/admin/interview-panel.tsx` hardo `scheduleInterviewAction`/`cancelInterviewAction` ra seda mizanad. Agar `isFirst`-check hazf beshavad, har mosahebe (na faghat avvali) sabab-e talash-e auto-transition mishavad ke `assertReviewTransition` bayad (dorost) fail konad agar status digar UNDER_REVIEW nabashad — vali agar submission dobare be UNDER_REVIEW bargarde (ke lifecycle ejaze nemidahad), in edge-case dar amal nemioftad.

**Vabastegi ha:**
`prisma`. `notifyRecruitmentInterviewScheduled`/`notifyRecruitmentStatusChanged` az `../notify`. `findSubmissionById` az `../repository`. `appendRecruitmentEvent` az `./events`. `assertReviewTransition` az `./lifecycle`. `assertNotArchived`/`assertReviewAdmin`/`assertCanChangeStatus`/`canMutateReviewContent` az `./permissions`. `scheduleInterviewSchema`/`updateInterviewSchema` az validations.

**Noktee mohem:**
Auto-transition-e "avvalin mosahebe → status INTERVIEW" logic-e biznesi-e coupled-e beyn do concern (mosahebe-scheduling va status-lifecycle) ast ke amdan dar hamin service (na `status.ts`) piade shode — chon trigger-e transition "schedule-e mosahebe" ast, na ye API-e mostaghil-e "change status". Agar admin bekhad mostaghim status ra be INTERVIEW bebarad bedune schedule-kardan-e mosahebe, in mojaz ast az tarigh-e `changeSubmissionStatus` (`status.ts`) — do masir-e mostaghel be hamun natije.

---

## `lib/services/recruitment/review/events.ts`

**Kar chie:**
In file "write+read layer"-e `RecruitmentEvent` (domain-event, na system-audit) ast, ba ye twist-e mohem: har `RecruitmentEvent` hamzaman ye `AuditEvent`-e global (`appendAuditEvent`, module-e Audit) ham misaze. `writeRecruitmentEvent` (private) hardo create ra dakhel-e hamun `Prisma.TransactionClient` anjam midahad — yani domain-event va audit-event atomically together sabt mishavand, hargez yeki bedune digari. `appendRecruitmentEvent` (public, exported) ye twist-e ezafe darad: agar `db === prisma` (yani caller *biroon*-e ye transaction-e mojud seda zade, na dakhel-e yeki) bashad, khodesh ye `$transaction`-e jadid misaze; agar `db` yek `TransactionClient` bashad (yani caller *dakhel*-e ye transaction-e mojud ast), mostaghim `writeRecruitmentEvent` ra seda mizanad (bedune transaction-e nested, chon Prisma nested-transaction ra native posh-tibani nemikonad be soorat-e sadeh). In pattern ejaze midahad hamun tabe (`appendRecruitmentEvent`) ham dakhel ham biroon-e transaction-haye mojud amn seda zade shavad.

**Tabe va export haye asli:**
`appendRecruitmentEvent(db, input)` — success: `RecruitmentEvent`-e sakhte-shode. In "smart wrapper" ast ke transaction-context ra khodesh tashkhis midahad.
`listRecruitmentEvents(db, submissionId)` — read-only, ordered `[createdAt asc, id asc]` (do-field baraye tie-breaking-e event-haye ham-zaman), ba `actor` populated.

**Kojaha estefade mishe va che asari dare:**
Tamam-e mutation-haye Sub-group B (`status.ts`, `reviewer.ts`, `notes.ts`, `interviews.ts`, `onboard-on-approve.ts`) `appendRecruitmentEvent` ra dakhel-e transaction-e khodeshan seda mizanand — pas `db` hamishe `TransactionClient` ast dar amal-e vaghei, na `prisma` mostaghim (masir-e `$transaction`-e jadid ehtemalan faghat baraye test ya call-e mostaghil estefade mishe). `submissionDetailInclude` (Sub-group A repository) `events` ra be soorat-e mostaghim include mikonad (na az `listRecruitmentEvents`), pas `listRecruitmentEvents` ehtemalan faghat baraye endpoint-e joda-ye "list-e events" (agar mojud bashad) ya test estefade mishe. Agar `appendAuditEvent` fail beshavad (masalan module-e Audit down), tamam-e transaction (masalan status-change) rollback mishavad — coupling-e sakht beyn Recruitment-event va global-audit.

**Vabastegi ha:**
`appendAuditEvent` az `lib/services/audit/events.ts` (module-e Audit). `DbClient` type az `../repository`. `prisma` (baraye tashkhis-e `db === prisma`).

**Noktee mohem:**
`sensitivity: "INTERNAL"` hamishe hardcode ast baraye tamam-e Recruitment-event-ha vaghti be Audit-log miravand — hich event-e Recruitment be onvan `PUBLIC` ya `SENSITIVE` classify nemishavad; agar in policy taghir kone (masalan PROMOTED_TO_USER bayad sensitivity-e balatar dashte bashad), bayad in file taghir konad.

---

## `lib/services/recruitment/review/counters.ts`

**Kar chie:**
In service KPI-haye dashboard-e admin-e Recruitment (chip-haye counter-e bala-ye list) ra hesab mikonad. `getRecruitmentCounters` se query-e movazi (`Promise.all`) mizanad: (1) `groupBy` bar hasab-e status (bedune DRAFT) baraye distribution-e kolli, (2) count-e submission-haye assign-shode be khod-e actor (bedune DRAFT/ARCHIVED — "my active reviews"), (3) count-e submission-haye bedune reviewer dar status-haye active (SUBMITTED/UNDER_REVIEW/INTERVIEW — "unassigned queue"). `byStatus` initialize mishavad ba tamam-e `PIPELINE_STATUSES` (hamechi 0), ba'd az groupBy por mishavad — in ta'min mikonad hame status hamishe key dashte bashand dar response, hatta agar count-eshan 0 bashad (UI nemikhad `undefined`-check konad). `newSubmissions` mostaghim alias-e `byStatus.SUBMITTED` ast (readable-tar baraye UI).

**Tabe va export haye asli:**
`RecruitmentCounters` — type `{byStatus, myReviews, unassigned, newSubmissions}`.
`getRecruitmentCounters(actor)` — success: `RecruitmentCounters`. Failure: `FORBIDDEN` (az `assertReviewAdmin`).
`getCountersOrThrow(actor)` — wrapper-e nazdik-be-identical (comment-e code mostaghim rethrow mikonad chi `RecruitmentReviewError` bashe chi na — dar amal hich taghir-e behavior nesbat be `getRecruitmentCounters` nemide).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/recruitment/page.tsx` (Server Component) mostaghim `getRecruitmentCounters` ra seda mizanad baraye render-e `PipelineCounters`. `app/api/admin/recruitment/counters/route.ts` (GET) va `lib/actions/recruitment-review.ts` (`getCountersAction`) hamun ra expose mikonand baraye client-side refresh (masalan ba'd az taghir-e status, UI mitavane counters ra refetch konad bedune reload-e kamel-e safhe). Agar `PIPELINE_STATUSES` (constants) update beshavad (status-e jadid ezafe shavad), in file automatically an ra dar `byStatus` initialize mikonad.

**Vabastegi ha:**
`prisma`. `PIPELINE_STATUSES` az `lib/constants/recruitment-review.ts`. `RecruitmentReviewError` az `./errors`. `assertReviewAdmin` az `./permissions`.

**Noktee mohem:**
`getCountersOrThrow` dar hich ja-ye digar-e codebase seda zade nemishavad (faghat export shode) — momken ast dead-code ya baraye estefade-ye ayande negah dashte shode bashad; behavior-ash amali hamun `getRecruitmentCounters` ast.

---

## `lib/services/recruitment/review/onboard-on-approve.ts`

**Kar chie:**
In file mohem-tarin cross-module-side-effect-e Recruitment ast — vaghti submission APPROVED mishavad, applicant ra be ye "COLLABORATING_ENGINEER" (mohandes-e hamkar) dar system-e User Admin tabdil/sync mikonad. Manteq-e pichide: agar `submission.userId` mojud bashad, user-e mojud khoonde mishavad; vagarna, mobile-e submission validate mishavad (`assertIranMobile`) — agar na-motabar bashad, event-e `PROMOTED_TO_USER` (ba `skipped: true, reason: "INVALID_MOBILE"`) sabt mishavad va `{ok: false, reason: "INVALID_MOBILE"}` bar migarde bedune throw (in "soft failure" ast, na hard error — chon status-e APPROVED khodesh bayad commit shavad hatta agar onboard natavanad anjam shavad). Agar mobile motabar bashad, donbal-e user-e mojud-e ba hamun mobile migarde (dobare-check baraye jelogiri az duplicate); agar nabashad, user-e jadid misaze (role COLLABORATING_ENGINEER, accountKind ENGINEER). Agar user peida shod/sakhte shod vali `!isActive`, hamun "soft failure" pattern (`reason: "INACTIVE"`). Role-promotion rule: faghat agar role-e feli `EXTERNAL_USER` ya `COLLABORATING_ENGINEER` bashad be `COLLABORATING_ENGINEER` tabdil mishavad — staff-e mojud (masalan SUPER_ADMIN) hargez demote nemishavad. Profile (name, email, accountKind) hamishe sync mishavad az form (agar form-value mojud bashad, vagarna value-e mojud-e user hefz mishavad). Do `appendGapAuditEvent` (USER_ADMIN module) ezafe sabt mishavand: `USER_UPDATED` hamishe, va `USER_ROLE_CHANGED` faghat agar role vaghean avaz shode bashad.

**Tabe va export haye asli:**
`OnboardOnApproveResult` — union `{ok: true, userId, fromRole, toRole} | {ok: false, reason: "INACTIVE" | "INVALID_MOBILE"}`.
`onboardApplicantOnApprove(tx, actor, submission)` — hamishe dakhel-e ye `Prisma.TransactionClient`-e mojud seda zade mishavad (na mostaghil), pas hich "failure" vaghei (throw) nadarad — tamam-e halat-haye bad be `{ok: false, reason}` map mishavand, na exception.

**Kojaha estefade mishe va che asari dare:**
Faghat `status.ts` (`changeSubmissionStatus`, vaghti `to === "APPROVED"`) in tabe ra seda mizanad, dakhel-e hamun transaction. Agar in tabe throw konad (masalan bug-e ghayr-e-motevaghe), tamam-e "APPROVED"-transaction rollback mishavad — chon design amdan hame khataye "motevaghe" (mobile/inactive) ra be `{ok: false}` tabdil mikonad, na throw, in rollback faghat baraye bug-e vaghei ru midahad.

**Vabastegi ha:**
`appendGapAuditEvent` az `lib/services/audit/gap.ts` (audit-e module-e User Admin — "gap" ehtemalan yani audit-e "cross-module" ke module-e asli natavaneste khodesh sabt kone). `Actor`. `assertIranMobile`/`normalizeMobile` az `lib/utils/mobile.ts`. `appendRecruitmentEvent` az `./events`.

**Noktee mohem:**
In tabe hargez role-e ye user-e mojud-e ghavi-tar (masalan SUPER_ADMIN) ra demote nemikonad — check-e `fromRole === "EXTERNAL_USER" || fromRole === "COLLABORATING_ENGINEER"` ye "allow-list" ast baraye promotion, na "deny-list" baraye demotion; agar submission be mobile-e ye SUPER_ADMIN-e mojud match shavad, hich role-change ru nemidahad (faghat profile-sync). In safety-net jelogiri mikonad az ye applicant-e Recruitment ke tasadofan mobile-e ye admin-e mojud ra dashte bashad, admin ra be COLLABORATING_ENGINEER degrade konad.

---

## `lib/services/recruitment/review/errors.ts`

**Kar chie:**
In file `RecruitmentReviewError extends Error` ra ta'rif mikonad, moshabeh-e `RecruitmentServiceError` (Sub-group A) vali ba code-set-e joda: `"FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "LIFECYCLE" | "ARCHIVED" | "UNAUTHORIZED"`. Do code-e khas-e in domain (`LIFECYCLE`, `ARCHIVED`) dar Sub-group A vojood nadarand chon concept-e "state-transition-e mamnu'" va "read-only chon archived" faghat dar pipeline-e review ma'na darand (Sub-group A faghat `IMMUTABLE`/`DRAFT_EXISTS` darad ke concept-e motefavet hastand).

**Tabe va export haye asli:**
`RecruitmentReviewError` — class, constructor `(message, code)`, `name: "RecruitmentReviewError"`.

**Kojaha estefade mishe va che asari dare:**
Tamam-e service-haye `review/*` in class ra throw mikonand. `lib/actions/recruitment-review.ts` (`mapError`) va route-haye `app/api/admin/recruitment/**` (masalan `reviewError` helper dar `[id]/status/route.ts`) `instanceof RecruitmentReviewError` check mikonand baraye status-code-mapping (`LIFECYCLE`/`ARCHIVED` → 409, `FORBIDDEN`/`UNAUTHORIZED` → 403, `NOT_FOUND` → 404, baghiye → 400).

**Vabastegi ha:**
Hich — pure TypeScript.

**Noktee mohem:**
Vojood-e do class-e joda (`RecruitmentServiceError` dar Sub-group A, `RecruitmentReviewError` dar Sub-group B) yani `instanceof`-check-ha dar mapper-haye Sub-group A hich vaght `RecruitmentReviewError` ra tashkhis nemidahand va bar-aks — agar ye service-e Sub-group B beh eshtebah `RecruitmentServiceError` throw konad, mapper-e Sub-group B (`mapError` dar `recruitment-review.ts`) an ra be `INTERNAL`/500 tabdil mikonad, na code-e daghigh.

---

## `lib/services/recruitment/handoff.ts`

**Kar chie:**
In file masir-e admin-driven baraye "ye ticket az ye submission besazad ya link kone" ast — moshabeh-e `submit.ts` (Sub-group A) az nazar-e natije (ticket-e RECRUITMENT-source), vali trigger-e mokhtalef darad: `submit.ts` khodkar vaghti applicant submit mikonad ru midahad; `handoff.ts` vaghti admin dasti dokme-ye "create/ensure ticket" ra click mikonad (masalan agar submission bedune ticket ijad shode bashad, ya submission-i ke az masir-e digar-i ghayr-e wizard-e omumi amade). Permission-check sadeh ast (SUPER_ADMIN ya CRM_SUPPORT_AGENT, na RBAC-e `hasPermission`). Idempotent ast: agar ticket-e mojud peida shavad (`findTicketBySubmissionId`), hamun bar migarde bedune create-e jadid. Agar nabashad, submission (az `findCooperationSubmissionById`, ke query-e Tickets-side ast na Recruitment-repository) khoonde mishavad, subject/body-e Farsi generate mishavad, va `createTicketInTransaction` (Tickets-service) seda zade mishavad ba `options?.departmentSlug`/`options?.companyId` (ejaze-ye override, gharche caller-haye fe'li hich kodam ra pass nemikonand).

**Tabe va export haye asli:**
`openTicketFromSubmission(actor, submissionId, options?)` — success: `Ticket` (mojud ya jadid). Failure: `FORBIDDEN` (role), `NOT_FOUND` (submission).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/recruitment.ts` (`openTicketAction` — Sub-group A action, gharche service dar Sub-group B ast), `app/api/admin/recruitment/[id]/open-ticket/route.ts` (POST). `components/recruitment/admin/open-ticket-button.tsx` mostaghim `openTicketAction` ra seda mizanad. Agar `findTicketBySubmissionId` (idempotency-check) hazf beshavad, har click-e in dokme ye ticket-e jadid-e tekrari misaze.

**Vabastegi ha:**
`DEPARTMENT_SLUGS`, `DISCIPLINE_LABELS_FA` (Sub-group A constants). `prisma`. `Actor`. `findTicketBySubmissionId` az `../repository` (Sub-group A). `TicketServiceError`/`notifyTicketCreated`/`findCooperationSubmissionById`/`createTicketInTransaction` az module-e Tickets.

**Noktee mohem:**
Permission-check-e in file (`role !== SUPER_ADMIN && role !== CRM_SUPPORT_AGENT`) legacy-role-check ast, na `hasPermission`-e RBAC (bar-khalaf-e `review/permissions.ts` ke masir-e RBAC ra tarjih midahad) — in inconsistency neshan midahad in file ghabl az migration-e RBAC neveshte shode va hanooz update nashode.

---

## `lib/actions/recruitment-review.ts`

**Kar chie:**
In file Server Action-haye "use server" baraye UI-e admin-e review ast — hamun pattern-e `lib/actions/recruitment.ts` (Sub-group A) vali baraye pipeline-e review. `mapError` faghat `RecruitmentReviewError` ra tashkhis midahad (na `RecruitmentServiceError`, chon in domain-e joda ast). `actor()` shape-e `{id, role, appRoleId}` bar migardune (appRoleId ezafe nesbat be `recruitment.ts` chon RBAC-e granular-e review niaz be an darad baraye `hasPermission`). `revalidateSubmission(id)` helper-e moshtarek ast ke har action ba'd az mutation seda mizanad — se path-e Next.js cache (`/admin/recruitment/{id}`, `/admin/recruitment`, `/admin/recruitment/pipeline`) revalidate mishavand, be ezafe `revalidateDashboardCache()` (chon dashboard-e ERP mumken ast widget-e recruitment-counters dashte bashad). Har action (`changeStatusAction`, `assignReviewerAction`, `addNoteAction`, `updateNoteAction`, `scheduleInterviewAction`, `updateInterviewAction`, `cancelInterviewAction`, `getCountersAction`) hamun try/catch/mapError pattern ra darad.

**Tabe va export haye asli:**
`ReviewActionResult` — union-type, moshabeh-e `RecruitmentActionResult`-e Sub-group A.
8 action: `changeStatusAction`, `assignReviewerAction`, `addNoteAction`, `updateNoteAction`, `scheduleInterviewAction`, `updateInterviewAction`, `cancelInterviewAction`, `getCountersAction` — hame async, hame `{ok, data}` ya `{ok: false, code, message}` bar migardanand.

**Kojaha estefade mishe va che asari dare:**
Tamam-e component-haye admin-e Sub-group B (`review-status-form.tsx`, `reviewer-assign-form.tsx`, `notes-panel.tsx`, `interview-panel.tsx`) mostaghim in action-ha ra seda mizanand — in masir-e asli-e mutation dar UI-e admin ast (na API route-ha, ke baraye caller-e mostaghim/khareji hastand, moshabeh-e Sub-group A). Agar `revalidateSubmission` yeki az se path ra farāmush konad, ye view-e stale mumken ast baghi bemanad ba'd az mutation (masalan safhe-ye pipeline counter be-roz nashavad).

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` az session. `revalidateDashboardCache` az `lib/services/dashboard/cache.ts`. `RecruitmentReviewError` az `./review/errors`. `getRecruitmentCounters`, `cancelInterview`/`scheduleInterview`/`updateInterview`, `addNote`/`updateNote`, `assignReviewer`, `changeSubmissionStatus` — tamam-e service-haye in doc.

**Noktee mohem:**
`revalidatePath`/`revalidateDashboardCache` hamishe seda zade mishavand hatta agar mutation "no-op" bashe (masalan `assignReviewerAction` ba hamun reviewer-e feli) — ye kam-e "over-invalidation" ast vali harmless az nazar-e correctness, faghat cache-hit-rate ra kam mikonad.

---

## `lib/validations/recruitment-review.ts`

**Kar chie:**
In file Zod-schema-haye kuchak-e Sub-group B ast — har schema mostaghim be ye action-e review map mishavad. `changeStatusSchema` faghat `status: z.nativeEnum(CooperationSubmissionStatus)` darad (lifecycle-check dar `lifecycle.ts` ast, na inja — separation-e "shape-e input motabar ast" az "in transition mojaz ast"). `assignReviewerSchema` `assignedReviewerId: z.string().cuid().nullable()` — `nullable` (na `optional`) chon unassign (null-e sarih) ye action-e mojaz ast. `noteBodySchema`/`updateNoteSchema` identical hastand (`body: min(1).max(10000)`) — do esm-e joda baraye clarity-e semantic dar call-site-ha, na tafavot-e vaghei. `scheduleInterviewSchema.scheduledAt` do format ghabul mikonad: `z.string().datetime()` (ISO-e sakht-gir) `.or(z.string().min(1))` (fallback-e azad-tar) — in flexibility ehtemalan baraye sazegari ba format-haye mokhtalef-e datetime-picker (masalan `localDateTimeToIso` dar client mumken ast format-e kamelan ISO-standard nadahad).

**Tabe va export haye asli:**
`changeStatusSchema`, `assignReviewerSchema`, `noteBodySchema`, `updateNoteSchema`, `scheduleInterviewSchema`, `updateInterviewSchema` — hame ba type-export-e motanazer (`ChangeStatusInput`, va gheyre).

**Kojaha estefade mishe va che asari dare:**
Har service-e `review/*` mostaghim schema-ye motanazer-e khodesh ra `.safeParse` mikonad. Agar `scheduleInterviewSchema.scheduledAt` sakht-gir-tar beshavad (faghat `.datetime()` bedune fallback), format-e ersal-shode az `localDateTimeToIso` (component-e `interview-panel.tsx`) mumken ast reject shavad agar exact-ISO nabashad.

**Vabastegi ha:**
`CooperationSubmissionStatus` (Prisma enum).

**Noktee mohem:**
`updateInterviewSchema` tamam-e field-ha (`scheduledAt`, `location`, `notes`) optional darad (bar-khalaf-e `scheduleInterviewSchema` ke `scheduledAt` required ast) — chon update ye PATCH-e partial ast, create ye POST-e kamel.

---

## `lib/constants/recruitment-review.ts`

**Kar chie:**
In file label-haye Farsi va lookup-list-haye khas-e pipeline-e review negahdari mikonad. `REVIEW_STATUS_LABELS_FA` — hamun value-ha-ye `COOPERATION_STATUS_LABELS_FA` (Sub-group A, `cooperation.ts`) vali dar file-e joda (duplicate-e amdan, comment-e `01-schema-services-core.md` in ra sarih mikonad). `RECRUITMENT_EVENT_LABELS_FA` label-e har `RecruitmentEventType` (9 value) ra baraye namayesh-e timeline-e event dar UI midahad. `PIPELINE_STATUSES` array-e status-haye "in pipeline" (hameye status be joz DRAFT) ast, ba tartib-e sabet — in tartib mostaghim tartib-e column-haye `RecruitmentPipelinePage` (Sub-group B UI) ra ta'in mikonad.

**Tabe va export haye asli:**
`REVIEW_STATUS_LABELS_FA` — `Record<CooperationSubmissionStatus, string>`.
`RECRUITMENT_EVENT_LABELS_FA` — `Record<RecruitmentEventType, string>`.
`PIPELINE_STATUSES` — `CooperationSubmissionStatus[]` (6 value, DRAFT hazf-shode).

**Kojaha estefade mishe va che asari dare:**
`counters.ts` (`PIPELINE_STATUSES` baraye initialize-e `byStatus`), `notify.ts` (Sub-group A, `REVIEW_STATUS_LABELS_FA` — cross-group dependency-e amdan chon notify niaz be label-e status darad va Sub-group A hich label-e mostaghel-e status baraye notify-text nadarad), `review-timeline.tsx` (`RECRUITMENT_EVENT_LABELS_FA`), `pipeline-counters.tsx`/`review-status-form.tsx` (`REVIEW_STATUS_LABELS_FA`), `app/(app)/admin/recruitment/pipeline/page.tsx` (`PIPELINE_STATUSES` baraye column-order). Agar `RecruitmentEventType`-e jadid ezafe shavad be Prisma bedune label-e motanazer inja, `Record<..., string>` compile-error mide (TypeScript safety).

**Vabastegi ha:**
`CooperationSubmissionStatus`, `RecruitmentEventType` (Prisma enum types).

**Noktee mohem:**
Duplication-e `REVIEW_STATUS_LABELS_FA`/`COOPERATION_STATUS_LABELS_FA` (identical values, do file-e joda) yani agar ye label-e status taghir konad, developer bayad har do file (`cooperation.ts` Sub-group A, `recruitment-review.ts` Sub-group B) ra dasti sync konad — hich single-source-of-truth baraye in label vojud nadarad.
