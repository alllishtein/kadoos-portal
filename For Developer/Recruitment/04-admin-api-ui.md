# Recruitment — Sub-group B UI (admin review API routes + pages + components)

In file API route-haye admin-e `app/api/admin/recruitment/*`, safhe-haye admin-e `/admin/recruitment/*`, va component-haye review ra tozih midahad. Lib-layer-e zir-bana (service-haye review, permissions, lifecycle, actions, validations, constants) dar `03-review-services-core.md` document shode. Public-intake (Sub-group A) dar `01-schema-services-core.md` va `02-public-intake-api-ui.md` hastand. `open-ticket-button.tsx` (in file) action-e khodesh (`openTicketAction`) ra az Sub-group A migirad — service-e zirbana-yash (`handoff.ts`) dar `03-review-services-core.md` ast.

## `app/api/admin/recruitment/route.ts`

**Kar chie:**
In route (`GET`) masir-e list-e admin ast — query-string (masalan `?discipline=...&status=...`) az `URL(request.url).searchParams` be object tabdil mishavad (`Object.fromEntries`) va mostaghim be `listSubmissions` dade mishavad ke khodesh Zod-validation, permission-check, va query-building ra anjam midahad. In route hich business-logic khodesh nadarad — kamelan thin ast, faghat auth+dispatch. `requireRecruitmentActor()` aval seda zade mishavad (401 agar session nabashad); ba'd az an, natije-ye khaam-e `searchParams` (hame-shan string, chon `URLSearchParams` hamishe string bar migardune) bedune pre-processing be `listSubmissions` pass mishavad — tabdil-e type (masalan `skip`/`take` be number) mostaghim dakhel-e Zod-schema-ye service (`adminRecruitmentFilterSchema`, Sub-group A) anjam mishavad, na inja dar route.

**Tabe va export haye asli:**
`GET(request)` — success: `{items, total, skip, take}`. Failure: 403 `FORBIDDEN` (non-admin), 400 `VALIDATION` (filter-e na-motabar).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/recruitment/page.tsx` (Server Component) mostaghim `listSubmissions` ra seda mizanad (na in API-route) baraye render-e avvalie — in route baraye client-side refetch (masalan agar UI-e client bekhad filter-e jadid bedune full-page-reload apply konad) ya caller-haye khareji ast.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse` az `lib/api/recruitment.ts`. `listSubmissions` az `lib/services/recruitment/queries.ts`.

**Noktee mohem:**
`Object.fromEntries(searchParams.entries())` tamam-e query-param-ha ra be soorat-e `string` migirad (URLSearchParams hamishe string ast) — Zod-schema (`adminRecruitmentFilterSchema`) khodesh `z.coerce.number()` baraye `skip`/`take` darad ta in string-ha be number tabdil shavand.

---

## `app/api/admin/recruitment/counters/route.ts`

**Kar chie:**
In route (`GET`) counters-e dashboard-e admin ra expose mikonad. Khas-tar az baghiye route-ha: `catch` block-esh mostaghim `RecruitmentReviewError` ra be 403 tabdil mikonad (na estefade az `recruitmentErrorResponse`-e moshtarek ke code-base-e status-mapping-e digar-i darad), va faghat baraye error-e digar be `recruitmentErrorResponse` fallback mikonad — in inconsistency (do masir-e error-handling dar hamun file) ehtemalan chon `getRecruitmentCounters` faghat `FORBIDDEN` mitavane bedahad (na `NOT_FOUND`/`VALIDATION`), pas developer-e route khaste sarih-tar bashad.

**Tabe va export haye asli:**
`GET()` — success: `{counters}`. Failure: 403 (error-e sarih-e dasti, na az helper-e moshtarek).

**Kojaha estefade mishe va che asari dare:**
`lib/actions/recruitment-review.ts` (`getCountersAction`) masir-e digar-e hamun data ast baraye Server Action-context. `app/(app)/admin/recruitment/page.tsx` mostaghim `getRecruitmentCounters` ra seda mizanad, na in API — in route baraye client-side polling/refresh-e counters ast.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `getRecruitmentCounters` az `lib/services/recruitment/review/counters.ts`. `RecruitmentReviewError`.

**Noktee mohem:**
Status-code-e 403 baraye `RecruitmentReviewError` dar in file hardcode ast (na az `error.code`-based-mapping) — chon tanha error-e mumken az in service `FORBIDDEN` ast, in simplification amn ast, vali agar `getRecruitmentCounters` rooz-i error-e digar-i bedahad, in route hamchenan 403 midahad (ghalat).

---

## `app/api/admin/recruitment/[id]/route.ts`

**Kar chie:**
In route (`GET`) submission-e tak-e kamel (ba hame relation-ha, az `submissionDetailInclude`) ra baraye admin bar migardune — masir-e API-e mo'adel-e `app/(app)/admin/recruitment/[id]/page.tsx` (ke mostaghim service ra seda mizanad, na in route). Ba'd az `requireRecruitmentActor()`, `context.params` (Promise-e Next.js) `await` mishavad ta `id` estekhraj shavad, sepas `getSubmissionAdmin(actor, id)` seda zade mishavad — hamun service-i ke Server Component-e safhe-ye detail estefade mikonad, pas do masir (API va Server Component) az nazar-e natije-ye vaghei kamelan hamsan hastand, faghat error-handling-eshan motefavet ast (API JSON-e error bar migardune, Server Component `notFound()`/throw mikonad).

**Tabe va export haye asli:**
`GET(_request, context)` — success: `{submission}`. Failure: 403 `FORBIDDEN`, 404 `NOT_FOUND`.

**Kojaha estefade mishe va che asari dare:**
Estefade-e mostaghim-e in route dar UI-e fe'li dide nashode (page-e Server Component mostaghim `getSubmissionAdmin` ra seda mizanad) — in route baraye caller-e khareji ya client-side-refetch negah dashte shode.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `getSubmissionAdmin` az `queries.ts`.

**Noktee mohem:**
Hich `PATCH`/`DELETE` dar in route nist — tamam-e mutation-ha (status, reviewer, notes, interviews) route-haye zir-mahal-e khodeshan daran (`[id]/status`, `[id]/reviewer`, va gheyre), na in top-level `[id]` route — separation-e "read-e kamel" az "write-e mozzi".

---

## `app/api/admin/recruitment/[id]/status/route.ts`

**Kar chie:**
In route (`PATCH`) tanha masir-e API-e taghir-e status ast, ba ye `reviewError` helper-e local (na `recruitmentErrorResponse`-e moshtarek) ke khas-e `RecruitmentReviewError` ast — status-mapping-e daghigh-tar: `NOT_FOUND`→404, `FORBIDDEN`/`UNAUTHORIZED`→403, `ARCHIVED`/`LIFECYCLE`→409 (Conflict, chon in do halat "state-e feli ejaze nemide" hastand, na "input ghalat"), baghiye→400. Har code payam-e Farsi-e khodesh dar ye map-e mahali darad (duplicate-e amdan-e hamun payam-ha ke dar `lib/actions/recruitment-review.ts` ham hast).

**Tabe va export haye asli:**
`PATCH(request, context)` — success: `{submission}`. Failure: 400/403/404/409 bar hasab-e `reviewError`.

**Kojaha estefade mishe va che asari dare:**
`components/recruitment/admin/review-status-form.tsx` masir-e asli-e UI-esh `changeStatusAction` (Server Action) ast, na in route mostaghim — in route baraye caller-e API-e khareji. Agar `reviewError` code-e `409` ra be `400` avaz konad, client-haye ke rooye status-code takye mikonand (masalan retry-logic-e "409 yani conflict, retry nakon") raftar-e ghalat migirand.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse` (fallback). `RecruitmentReviewError`. `changeSubmissionStatus` az `review/status.ts`.

**Noktee mohem:**
In route `reviewError` ra be soorat-e mahali (private function dar hamun file) ta'rif mikonad, na az ye shared-helper import mikonad — agar route-haye digar-e review (masalan `[id]/reviewer/route.ts`) niaz be hamun mapping dashte bashand, bayad khodeshan copy-paste konand (ke dar amal in ru dade — har route-e review mapping-e khodesh ra dasti darad).

---

## `app/api/admin/recruitment/[id]/reviewer/route.ts`

**Kar chie:**
In route (`PATCH`) assign/unassign-e reviewer ra piade mikonad. Error-mapping-esh sade-tar az `status/route.ts` ast — faghat `FORBIDDEN` be 403, baghiye be 400 (na 409 baraye conflict, chon assign-e reviewer lifecycle-conflict nadarad, faghat validation-e reviewer-e na-mojaz). Body-e request `assignReviewerSchema.safeParse` mishavad (`{assignedReviewerId: string | null}`) ghabl az seda-zadan-e `assignReviewer` — agar Zod fail shavad, 400-e route-level bar migarde bedune resid-be-service; agar movafagh bashad, `assignReviewer(actor, id, assignedReviewerId)` seda zade mishavad ke khodesh check mikonad reviewer-e dade-shode aya vaghean role-e mojaz-e reviewer dashte bashad.

**Tabe va export haye asli:**
`PATCH(request, context)` — success: `{submission}`. Failure: 403 `FORBIDDEN`, 400 (baghiye, shamel `VALIDATION`/`NOT_FOUND`/`ARCHIVED`).

**Kojaha estefade mishe va che asari dare:**
`components/recruitment/admin/reviewer-assign-form.tsx` masir-e asli-esh `assignReviewerAction` ast. Agar body `{assignedReviewerId: null}` bashad, in ye "unassign" mojaz ast (Zod-schema `.nullable()` darad).

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `RecruitmentReviewError`. `assignReviewer` az `review/reviewer.ts`.

**Noktee mohem:**
`NOT_FOUND` (submission-e nist) va `ARCHIVED` hardo be 400 map mishavand inja (na 404/409 mesle `status/route.ts`) — in inconsistency-e status-code beyn route-haye mokhtalef-e hamun module ye nokte-ye mohem baraye har client-e API-e khareji ast ke bekhad rooye status-code-ha takye kone.

---

## `app/api/admin/recruitment/[id]/notes/route.ts`

**Kar chie:**
In route do method darad: `GET` (list-e note-ha, mostaghim az `getSubmissionAdmin(...).reviewNotes` — na ye query-e mostaghil-e `RecruitmentNote`) va `POST` (add-e note-e jadid). `GET` sade ast (bedune error-mapping-e khas). `POST` `RecruitmentReviewError` ra be 400 map mikonad (bedune tafkik-e code, bar-khalaf-e `status/route.ts`). `POST` body-e `{body: string}` ra `noteBodySchema.safeParse` mikonad ghabl az seda-zadan-e `addNote(actor, submissionId, body)` — service khodesh `canMutateReviewContent` (permission-e review) va status-e submission (na ARCHIVED) ra check mikonad, sepas `RecruitmentNote`-e jadid misaze va `submissionDetailInclude`-e kamel ra dobare fetch mikonad ta response shamel-e `reviewNotes`-e be-roz-shode bashad.

**Tabe va export haye asli:**
`GET(_request, context)` — success: `{notes}` (array). Failure: az `recruitmentErrorResponse`.
`POST(request, context)` — success: `{submission}` (201, ba `reviewNotes` be-roz-shode — na `{note}` mostaghim). Failure: 400 (RecruitmentReviewError, sade), ya az `recruitmentErrorResponse`.

**Kojaha estefade mishe va che asari dare:**
`components/recruitment/admin/notes-panel.tsx` `addNoteAction` (Server Action) ra seda mizanad, na in route mostaghim. Agar caller entezar dashte bashad `POST` faghat note-e jadid (`{note}`) bargarde, taajob mikone chon vaghean `{submission}`-e kamel bar migarde.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `RecruitmentReviewError`. `addNote` az `review/notes.ts`. `getSubmissionAdmin` az `queries.ts`.

**Noktee mohem:**
`GET` in route ye "shortcut" ast — mostaghim `submission.reviewNotes` az submission-e kamel migirad, na ye query-e joda-ye `prisma.recruitmentNote.findMany`; in yani hamun overhead-e "submissionDetailInclude"-e kamel (hame relation-ha) baraye faghat khandan-e note-ha anjam mishavad — behine nist baraye in use-case-e khas, vali sade-tar ast az nazar-e code.

---

## `app/api/admin/recruitment/[id]/notes/[noteId]/route.ts`

**Kar chie:**
In route (`PATCH`) tanha edit-e ye note-e mojud ast — hich `DELETE` nist (hamahang ba tasmim-e `notes.ts` service ke hich delete-e note nadarad, faghat add/update). `context.params` (`await`-shode) `id` (submissionId) va `noteId` ra midahad; body-e `{body: string}` `noteBodySchema.safeParse` mishavad, sepas `updateNote(actor, id, noteId, body)` seda zade mishavad ke khodesh check mikonad `noteId` vaghean motelegh be hamun submission bashad (jelogiri az cross-submission note-edit az tarigh-e ID-e ghalat).

**Tabe va export haye asli:**
`PATCH(request, context)` — success: `{submission}`. Failure: 400 (RecruitmentReviewError, sade), ya `recruitmentErrorResponse`.

**Kojaha estefade mishe va che asari dare:**
`notes-panel.tsx` `updateNoteAction` (Server Action) ra seda mizanad, na in route mostaghim.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `RecruitmentReviewError`. `updateNote` az `review/notes.ts`.

**Noktee mohem:**
Hich ownership-e "note bayad az khod-e actor bashad" check nemishavad (na route na service) — har admin-e vajed-e `canMutateReviewContent` mitavane note-e har admin-e digar ra edit konad, mohtava-ye "shared internal notes" ast.

---

## `app/api/admin/recruitment/[id]/interviews/route.ts`

**Kar chie:**
In route (`POST`) mosahebe-ye jadid zaman-bandi mikonad. Response 201 ast (create-e movafagh). `RecruitmentReviewError` be 403 (`FORBIDDEN`) ya 400 (baghiye) map mishavad — moshabeh-e `reviewer/route.ts` az nazar-e sadegi-e mapping. Body-e `{scheduledAt, location}` (ISO-string + text-e azad) `scheduleInterviewSchema.safeParse` mishavad ghabl az seda-zadan-e `scheduleInterview(actor, id, input)` — service khodesh transaction-e create-e `RecruitmentInterview` + (agar status feli `SUBMITTED`/`UNDER_REVIEW` bashad) auto-transition be `INTERVIEW` ra anjam midahad, pas response-e `{submission}` mumken ast status-e taghir-yafte ra ham dar bar dashte bashad.

**Tabe va export haye asli:**
`POST(request, context)` — success: `{submission}` (201). Failure: 403 `FORBIDDEN`, 400 (baghiye: `VALIDATION`, `NOT_FOUND`, `ARCHIVED`).

**Kojaha estefade mishe va che asari dare:**
`components/recruitment/admin/interview-panel.tsx` `scheduleInterviewAction` ra seda mizanad. Agar in avvalin mosahebe bashad va status `UNDER_REVIEW` bashad, response-e `{submission}` khodesh status-e be-roz-shode (INTERVIEW) ra dar barmigirad (chon `scheduleInterview` service khodesh auto-transition ra anjam mide).

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `RecruitmentReviewError`. `scheduleInterview` az `review/interviews.ts`.

**Noktee mohem:**
Status 201 (na 200) baraye "create"-e mosahebe estefade shode, gharche response `{submission}` ast na `{interview}` — REST-convention-e "201 baraye resource-e jadid" inja rooye submission (parent) apply nashode, balke rooye interview (child) ke dar meta-e submission munted hast.

---

## `app/api/admin/recruitment/[id]/interviews/[interviewId]/route.ts`

**Kar chie:**
In route do method darad: `PATCH` (update-e mosahebe-ye mojud) va `DELETE` (ke vaghean `cancelInterview` — soft-cancel, na hard-delete — seda mizanad). In naming-mismatch (`DELETE` HTTP-method vali service-e underlying `cancelInterview` ast) baraye REST-convention amdan ast — client-e API entezar-e "DELETE = remove" darad, vali natije-ye vaghei "mark cancelled" ast. `PATCH` body-e `updateInterviewSchema` (partial: `scheduledAt`/`location`) ra parse mikonad ghabl az `updateInterview(actor, id, interviewId, input)`. `DELETE` hich body nadarad — faghat `cancelInterview(actor, id, interviewId)` ra seda mizanad ke `cancelledAt` ra set mikonad va record-e `RecruitmentInterview` ra khodesh hazf nemikonad (baraye audit-trail hefz mishavad, faghat digar "active" mahsub nemishavad).

**Tabe va export haye asli:**
`PATCH(request, context)` — success: `{submission}`. Failure: 400 (RecruitmentReviewError, sade).
`DELETE(_request, context)` — success: `{submission}` (ba interview-e cancel-shode dar meta). Failure: 400.

**Kojaha estefade mishe va che asari dare:**
`interview-panel.tsx` hardo `updateInterviewAction`/`cancelInterviewAction` ra az tarigh-e Server Action seda mizanad, na in route-ha mostaghim.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `RecruitmentReviewError`. `cancelInterview`/`updateInterview` az `review/interviews.ts`.

**Noktee mohem:**
Agar client-e API-e khareji (na Server Action) `DELETE` ra literally "remove permanently" tafsir konad, momken ast entezar-e ghalat dashte bashad — response `{submission}` (na 204 No Content) khodesh signal midahad ke in "update" ast na "remove", chon agar vaghean hazf shode bud, hich data-i baraye bargardandan nabud.

---

## `app/api/admin/recruitment/[id]/open-ticket/route.ts`

**Kar chie:**
In route (`POST`) masir-e API-e dasti-e admin baraye create/ensure-e ticket az submission ast — `openTicketFromSubmission` (Sub-group B service, `handoff.ts`) seda zade mishavad ke idempotent ast (agar ticket mojud bashad, hamun bar migarde). Hich body-e vorodi lazem nist — tanha `context.params` (`await`-shode) `id`-e submission ra midahad. Service dakheli aval check mikonad submission-e movafaghi (`APPROVED`) bashad ya na (bar hasab-e implementation-e `handoff.ts`), sepas ya ticket-e mojud-e submission ra bar migardune ya ye ticket-e jadid dar module-e Tickets misaze (transaction-e cross-module).

**Tabe va export haye asli:**
`POST(_request, context)` — success: `{ticket}`. Failure: az `recruitmentErrorResponse` (`FORBIDDEN` agar role-e mojaz nabashad, `NOT_FOUND` agar submission nabashad).

**Kojaha estefade mishe va che asari dare:**
`components/recruitment/admin/open-ticket-button.tsx` `openTicketAction` (Server Action, Sub-group A) ra seda mizanad, na in route mostaghim — in route baraye caller-e khareji negah dashte shode.

**Vabastegi ha:**
`requireRecruitmentActor`/`recruitmentErrorResponse`. `openTicketFromSubmission` az `../handoff.ts` (Sub-group B).

**Noktee mohem:**
In tanha route-e in file ast ke `recruitmentErrorResponse`-e moshtarek ra mostaghim estefade mikonad (bedune `reviewError`-e mahali), chon `openTicketFromSubmission` `TicketServiceError` ham mitavane bedahad (na faghat `RecruitmentReviewError`), pas mapper-e omumi-tar monaseb-tar ast.

---

## `app/(app)/admin/recruitment/page.tsx`

**Kar chie:**
In safhe list-e filter-pazir-e admin ast — landing-page-e `/admin/recruitment`. `requireAuth()` (throw-based, na `auth()`-e boolean-check mesle Sub-group A) va `canAccessAdminRecruitment` (legacy role-check) ra check mikonad; agar mojaz nabashad, `redirect("/dashboard")`. `searchParams` (Promise-e Next.js) be `filters` tabdil mishavad ba filter-e value-haye khali/null (`Object.entries(...).filter(...)`). `Promise.all` do query-e movazi mizanad: `listSubmissions` (jadval) va `getRecruitmentCounters` (chip-ha) — hardo dar Server Component, bedune client-side fetch-e ezafe.

**Tabe va export haye asli:**
`metadata` — title.
Default export — `AdminRecruitmentPage({searchParams})`, async Server Component.

**Kojaha estefade mishe va che asari dare:**
`PipelineCounters`, `SubmissionFilters`, `SubmissionTable` (hame in file) render mishavand. Link be `/admin/recruitment/pipeline` (view-e alternative) dar bala-ye safhe hast. Agar `canAccessAdminRecruitment` (legacy) az `hasPermission`-e RBAC estefade konad be jaye role-hardcode, in safhe bedune taghir-e digar RBAC-aware mishe.

**Vabastegi ha:**
`PipelineCounters`/`SubmissionFilters`/`SubmissionTable` (in file). `requireAuth`. `canAccessAdminRecruitment`/`listSubmissions` az `queries.ts` (Sub-group A). `getRecruitmentCounters` az `review/counters.ts` (Sub-group B).

**Noktee mohem:**
`actor` dar in safhe faghat `{id, role}` ast (bedune `appRoleId`) — kafi ast chon `canAccessAdminRecruitment`/`listSubmissions` faghat rooye `role` (legacy) takye mikonand, na `hasPermission`-e RBAC (ke `appRoleId` mikhad).

---

## `app/(app)/admin/recruitment/pipeline/page.tsx`

**Kar chie:**
In safhe ye view-e kanban-mananode ast — submission-ha dar 6 column (bar hasab-e `PIPELINE_STATUSES`) group mishavand. Bar-khalaf-e `page.tsx` (ke `listSubmissions` service-e kamel ra seda mizanad), in safhe mostaghim `prisma.cooperationSubmission.findMany` (bedune tavassot-e service-layer) seda mizanad — ye `select`-e mahdud (id, fullName, status, discipline, assignedReviewerId, assignedReviewer-e mokhtasar), `take: 200` (hard-limit, bedune pagination-e vaghei). In direct-Prisma-call (bedune permission-check dar khod-e query, faghat `requireAuth`+`canAccessAdminRecruitment` dar safhe) inconsistency-i ast nesbat be baghiye codebase ke hamishe az service-layer migozarad.

**Tabe va export haye asli:**
`metadata` — title.
Default export — `RecruitmentPipelinePage()`, async Server Component.

**Kojaha estefade mishe va che asari dare:**
Faghat in safhe khodesh render mishavad, hich component-e khareji in query ra reuse nemikonad. Agar tedad-e submission-haye active az 200 bishtar beshavad, column-ha silently submission-haye ghadimi-tar ra namayesh nemidahand (hich UI-e "load more" ya pagination).

**Vabastegi ha:**
`SectionHeader`. `PIPELINE_STATUSES`/`REVIEW_STATUS_LABELS_FA` az `lib/constants/recruitment-review.ts`. `DISCIPLINE_LABELS_FA` az Sub-group A constants. `requireAuth`. `prisma` (mostaghim, na service). `canAccessAdminRecruitment` az `queries.ts`.

**Noktee mohem:**
In tanha ja-ye kolle module-e Recruitment ast ke `prisma` mostaghim dar ye Server Component (na dar ye `lib/services/*`) seda zade mishavad — deviation-e amdan ya ghair-amdan az pattern-e "service-layer barrasi mikone" ast; agar permission-model taghir konad (masalan RBAC-e granular jaygozin-e `canAccessAdminRecruitment` shavad), in query-e direct hich control-e ezafe nadarad joz hamun check-e safhe.

---

## `app/(app)/admin/recruitment/[id]/page.tsx`

**Kar chie:**
In safhe detail-e kamel-e ye submission ast. `requireAuth`+`canAccessAdminRecruitment` check mishavad. `getSubmissionAdmin` dar ye `try/catch` seda zade mishavad ta agar `RecruitmentServiceError` (Sub-group A error, na Sub-group B!) code `NOT_FOUND` bedahad, `notFound()` (404-e Next.js) seda zade shavad; error-haye digar rethrow mishavand (500). `listEligibleReviewers` (bedune permission-check-e ezafe, chon safhe khodesh admin-gated ast) baraye por-kardan-e dropdown-e `ReviewerAssignForm` seda zade mishavad.

**Tabe va export haye asli:**
`generateMetadata({params})` — title bar hasab-e `id.slice(0, 8)` (kutah-shode baraye khanaei).
Default export — `AdminRecruitmentDetailPage({params})`, async Server Component.

**Kojaha estefade mishe va che asari dare:**
`SubmissionDetail` (component-e bozorg-e in file-e doc) render mishavad ba `actor`, `reviewers`, `submission`. Agar `getSubmissionAdmin` error-e digar-i (masalan `FORBIDDEN` — gharche in safhe khodesh ghablan role-check karde, pas na-motevaghe) bedahad, `throw error` mikonad — Next.js in ra be error-boundary/500-page midahad.

**Vabastegi ha:**
`SubmissionDetail` az `components/recruitment/admin/submission-detail.tsx`. `requireAuth`. `RecruitmentServiceError` (Sub-group A, baraye `NOT_FOUND` check). `canAccessAdminRecruitment`/`getSubmissionAdmin` az `queries.ts`. `listEligibleReviewers` az `review/reviewer.ts`.

**Noktee mohem:**
In safhe `RecruitmentServiceError` (Sub-group A) ra check mikonad, na `RecruitmentReviewError` (Sub-group B) — chon `getSubmissionAdmin` (Sub-group A service) hamishe `RecruitmentServiceError` throw mikonad, hatta agar dar context-e "admin review" seda zade shavad; in ye cross-boundary-dependency-e ashkar ast beyn do sub-group.

---

## `components/recruitment/admin/submission-table.tsx`

**Kar chie:**
In component jadval-e list-e submission-ha ast — Server Component-e mahz (hich "use client", hich state). Agar `items.length === 0`, ye `Alert`-e "no results" namayesh dade mishavad be jaye jadval-e khali. Har radif: name+mobile (LTR), discipline-label, status-label, ticket-status (agar ticket-e avval mojud bashad, vagarna "—"), va created-date (formatted ba `Intl.DateTimeFormat("fa-IR")`). Faghat cell-e name (`fullName`) ye `<Link>` be `/admin/recruitment/{id}` ast (na kolle radif) — baghiye cell-ha (discipline, status, ticket, date) matn-e sadeh hastand, pas user bayad daghighan rooye name click konad ta be safhe-ye detail bere, na rooye har ja-ye digar-e radif.

**Tabe va export haye asli:**
`SubmissionRow` — type, shape-e minimal-e har radif.
`SubmissionTable({items})` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/recruitment/page.tsx` in ra render mikonad ba `items` az `listSubmissions`. Agar `tickets[0]` (fresh-terin ticket, order-shode desc dar query) taghir konad be "avvalin" (asc), UI ghalat ticket-e ghadimi ra neshan midahad be jaye jadid-tarin.

**Vabastegi ha:**
`Alert` az UI. `COOPERATION_STATUS_LABELS_FA` (Sub-group A, `cooperation.ts`), `DISCIPLINE_LABELS_FA` (Sub-group A, `recruitment.ts`), `TICKET_STATUS_LABELS_FA` (module-e Tickets).

**Noktee mohem:**
In component se module-e mokhtalef-e constants ra import mikonad (Recruitment-e do-file + Tickets) — namune-i az coupling-e UI-e Recruitment ba domain-e Tickets baraye namayesh-e status-e ticket-e link-shode.

---

## `components/recruitment/admin/submission-filters.tsx`

**Kar chie:**
In component ye `<form method="get">` (native HTML form-submit, na JS-fetch) ast — sade-tarin masir-e filter-e URL-driven: submit → browser navigate be `?discipline=...&status=...` → Server Component-e `page.tsx` filter-e jadid ra az `searchParams` mikhonad va query-e jadid mizanad. Hich `useState`/`onChange`-e JS nist — kamelan native. Field-ha: q (search), discipline, specialty, software, district (Tehran), status, ticketStatus, hasTicket, createdFrom/createdTo (`DatePickerInput`).

**Tabe va export haye asli:**
`SubmissionFilters({values})` — component, `values` (defaultValue-haye field-ha az query-string-e feli).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/recruitment/page.tsx` in ra render mikonad ba `filters` (az `searchParams`, filter-shode az value-haye khali). Link-e "clear filters" mostaghim be `/admin/recruitment` (bedune query) mire — reset-e kamel.

**Vabastegi ha:**
`DatePickerInput` az UI. Constants-e discipline/software/specialty/district (Sub-group A), status (Sub-group A `cooperation.ts`), ticket-status (Tickets module).

**Noktee mohem:**
Chon `method="get"` (na JS submit-handler), in component nemitavane "use client" bashad — kamelan Server Component ast, va tamam-e interactivity (submit) az native browser form-behavior miad, na React state — ye pattern-e "progressive enhancement" sade dar dakhel-e ye Next.js App Router codebase.

---

## `components/recruitment/admin/submission-detail.tsx`

**Kar chie:**
In component bozorg-tarin UI-e admin-e Sub-group B ast — safhe-ye kamel-e "profile+files+notes+interviews+timeline" (soton-e chap) + "status+reviewer+ticket" (soton-e rast/sidebar) baraye ye submission. Khodesh async ast (`export async function`, gharche "use client" nist va Server Component mimanad) chon `canChangeStatus(actor, submission.assignedReviewerId)` ra `await` mikonad ghabl az render — in yani permission-check-e mahsub-shode-e server-side mostaghim be `ReviewStatusForm` (`canChange` prop) migozare, na tavassot-e client-side re-fetch. License-rows ba hamun fallback-chain-e `normalizeLicenseMatrix`/`licenseMatrixFromLegacy` (moshabeh-e Sub-group A) mohasebe mishavand vali be soorat-e read-only (ye list-e `<li>`, na `LicenseCompetenceMatrix`-e editable). `readOnly = submission.status === "ARCHIVED"` — in flag be tamam-e sub-component-ha (`NotesPanel`, `InterviewPanel`, `ReviewStatusForm`, `ReviewerAssignForm`) pass mishavad ta form-haye edit-e mokhtalef hamzaman disable shavand.

**Tabe va export haye asli:**
`SubmissionDetail({actor, reviewers, submission})` — async Server Component, tak export.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/admin/recruitment/[id]/page.tsx` in ra render mikonad. Composes: `InterviewPanel`, `NotesPanel`, `OpenTicketButton`, `ReviewStatusForm`, `ReviewTimeline`, `ReviewerAssignForm`, `TicketStatusBadge` (Tickets module). Agar `readOnly` computation (`status === "ARCHIVED"`) taghir konad, hame sub-panel-ha hamzaman raftar-eshan avaz mishe — ye single-source-of-truth baraye "in submission edit-pazir ast ya na".

**Vabastegi ha:**
Constants-e Sub-group A (`cooperation.ts`, `recruitment.ts`), `license-entries.ts`. `canChangeStatus` az `review/permissions.ts`. Tamam-e sub-component-haye in file. `TicketStatusBadge` az Tickets module.

**Noktee mohem:**
`readOnly` faghat rooye `ARCHIVED` takye mikonad — status-haye `APPROVED`/`REJECTED` (ke ham dar `lifecycle.ts` "terminal-e soft" hastand, faghat mitavanand be ARCHIVED bravand) hanooz edit-pazir hastand (masalan mishavad note ezafe kard ya reviewer avaz kard hatta ba'd az APPROVED, ta vaghti ARCHIVED beshavad) — in ye tasmim-e amdan ast ta housekeeping-e ba'd az decision hanooz mojaz bashad.

---

## `components/recruitment/admin/pipeline-counters.tsx`

**Kar chie:**
In component ye "chip-row" ast baraye counters-e dashboard-e list-e admin — Server Component (bedune state). 5 status-chip (SUBMITTED, UNDER_REVIEW, INTERVIEW, APPROVED, REJECTED — ARCHIVED amdan hazf-shode az in row, ehtemalan chon ARCHIVED "interesting" nist baraye triage-e roozane) + 2 chip-e ezafe (myReviews, unassigned) ke `Link`-e filter-e motanazer daran (masalan `?status=SUBMITTED`). Har chip label+adad (`counters.byStatus[status] ?? 0`) ra namayesh midahad — agar status-i dar `counters.byStatus` mojud nabashad (masalan hich submission-i dar an status nist), fallback-e `?? 0` jelogiri az `undefined` mikonad. Chip-haye `myReviews`/`unassigned` az field-haye jodagane-ye `counters` (na `byStatus`) miayand, chon in do ye "cross-cutting filter" hastand (na status-e khas), pas mahsube-shan dar service (`review/counters.ts`) mostaghil az `byStatus` anjam mishavad.

**Tabe va export haye asli:**
`PipelineCounters({counters})` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/recruitment/page.tsx` in ra render mikonad ba `counters` az `getRecruitmentCounters`. Agar `chips` (array-e hardcoded-e 5-ta) status-e jadid-i az `PIPELINE_STATUSES` nadashte bashad, chip-e motanazer namayesh dade nemishavad hatta agar `counters.byStatus` value dashte bashad.

**Vabastegi ha:**
`REVIEW_STATUS_LABELS_FA` az Sub-group B constants. `RecruitmentCounters` type az `review/counters.ts`.

**Noktee mohem:**
`chips` list-e hardcoded ast (na az `PIPELINE_STATUSES` iterate-shode) — agar ye status-e jadid ezafe shavad be enum, in component bayad dasti be-roz shavad, bar-khalaf-e `pipeline/page.tsx` (Kanban-view) ke automatically az `PIPELINE_STATUSES` iterate mikonad va column-e jadid misaze.

---

## `components/recruitment/admin/review-status-form.tsx`

**Kar chie:**
In component (`use client`) form-e taghir-e status ast. `options` mostaghim `ALLOWED_REVIEW_TRANSITIONS[currentStatus]` ast (az `lifecycle.ts`, Sub-group B) — agar `readOnly || !canChange`, faghat status-e feli (text) namayesh dade mishavad, ba ye payam-e ezafe agar `!canChange && !readOnly` (matn-e "only the assigned reviewer or a super-admin can change this"). Agar `options.length === 0` (status-e terminal-e vaghei), faghat matn-e "final status: ..." namayesh dade mishavad. Vagarna, dropdown+submit-button. `onSubmit` `changeStatusAction` (Server Action) ra seda mizanad va `router.refresh()` mikonad agar movafagh bashad.

**Tabe va export haye asli:**
`ReviewStatusForm({submissionId, currentStatus, canChange, readOnly})` — "use client" component.

**Kojaha estefade mishe va che asari dare:**
`submission-detail.tsx` in ra render mikonad ba `canChange` (az `await canChangeStatus(...)` server-side) va `readOnly` (az `status === ARCHIVED`). Agar `ALLOWED_REVIEW_TRANSITIONS` taghir konad (masalan transition-e jadid ezafe shavad), dropdown-e in form automatically options-e jadid ra neshan midahad bedune taghir-e in component.

**Vabastegi ha:**
`changeStatusAction` az `lib/actions/recruitment-review.ts`. `ALLOWED_REVIEW_TRANSITIONS` az `review/lifecycle.ts`. `COOPERATION_STATUS_LABELS_FA` az Sub-group A constants.

**Noktee mohem:**
`canChange` (prop, computed server-side) va `options.length === 0` (computed client-side az `ALLOWED_REVIEW_TRANSITIONS`) do check-e mostaghel-e joda hastand ke hardo bayad true bashand ta form-e vaghei namayesh dade shavad — agar faghat yeki check shavad, UI mumken ast dropdown-e khali (agar `options.length === 0` vali `canChange` true) ya form-e ghalat neshan dahad.

---

## `components/recruitment/admin/reviewer-assign-form.tsx`

**Kar chie:**
In component (`use client`) dropdown-e ye-select ast baraye assign/unassign-e reviewer. Agar `readOnly`, faghat name/mobile-e reviewer-e feli (ya "—") namayesh dade mishavad. Vagarna, `<select>` ba option-e "no reviewer" (unassign, value="") + list-e `reviewers` (prop, az `listEligibleReviewers`). `onSubmit` `assignReviewerAction(submissionId, value === "" ? null : value)` seda mizanad — tabdil-e "" (HTML select-e khali) be `null` (Prisma-null) inja anjam mishavad, na dar service.

**Tabe va export haye asli:**
`ReviewerAssignForm({submissionId, currentReviewerId, reviewers, readOnly})` — "use client" component.

**Kojaha estefade mishe va che asari dare:**
`submission-detail.tsx` in ra render mikonad. Bar-khalaf-e `ReviewStatusForm`, in component hich `canChange`-e mostaghel nadarad — faghat `readOnly` (yani agar mojaz nist, saber az sarasar `assertReviewAdmin` dar service-level enforce mishavad, UI-level faghat `readOnly` az ARCHIVED-check miad).

**Vabastegi ha:**
`assignReviewerAction` az `lib/actions/recruitment-review.ts`.

**Noktee mohem:**
In component permission-e "aya in admin ejaze-ye assign darad" ra khodesh check nemikonad (bar-khalaf-e `ReviewStatusForm` ke `canChange` migire) — agar ye CRM_SUPPORT_AGENT-e bedune `recruitment.review` permission safhe ra bebine, form hanooz namayesh dade mishavad vali submit-e vaghei `FORBIDDEN` az service migire (UI "optimistic" ast, service "authoritative").

---

## `components/recruitment/admin/notes-panel.tsx`

**Kar chie:**
In component (`use client`) list+add+edit-e yaddasht-haye dakheli ast. List-e note-ha render mishavad ba author+timestamp; agar `editingId === note.id`, ye `<textarea>`-e inline-edit namayesh dade mishavad (na modal/safhe-e joda) ba dokme-haye "save"/"cancel". Hich delete-button nist (hamahang ba service). `onAdd`/`onSaveEdit` hardo `router.refresh()` mikonand ba'd az movafaghiat ta list-e note-ha (az Server Component-e parent) be-roz shavad — in component khodesh state-e note-list ra optimistically update nemikonad, kamelan be `router.refresh()` (full re-fetch-e Server Component) takye mikonad.

**Tabe va export haye asli:**
`NotesPanel({submissionId, notes, readOnly})` — "use client" component.

**Kojaha estefade mishe va che asari dare:**
`submission-detail.tsx` in ra render mikonad ba `submission.reviewNotes`. Agar `router.refresh()` az network-latency ranj bebare, user momken ast fekr kone note-e ezafe-shode gom shode (chon UI ta refresh-e Server Component note-e jadid ra nemibine, bar-khalaf-e optimistic-update).

**Vabastegi ha:**
`addNoteAction`/`updateNoteAction` az `lib/actions/recruitment-review.ts`.

**Noktee mohem:**
Bar-khalaf-e `cooperation-wizard.tsx` (Sub-group A, ke optimistic local-state-update mikonad baraye file-list), in component amdan simple-tar ast (faghat `router.refresh()`) — tafavot-e in do UI ehtemalan az sath-e tavaje'-e UX (wizard-e public niaz be responsiveness-e bishtar darad) miad, na az mahdudiyat-e technical.

---

## `components/recruitment/admin/interview-panel.tsx`

**Kar chie:**
In component (`use client`) list+schedule+cancel-e mosahebe-ha ast. `DateTimePickerInput` (custom, na native `<input type="datetime-local">`) baraye entekhab-e zaman-e mosahebe estefade mishavad; `localDateTimeToIso` value-e local ra be ISO tabdil mikonad ghabl az ersal (chon `scheduleInterviewSchema.scheduledAt` ISO-string mikhad). List-e mosahebe-ha namayesh-e opacity-e kamtar darad agar `cancelledAt` mojud bashad (visual "cancelled" bedune hazf az list). `onCancel` faghat agar `!readOnly` va `!cancelledAt` mojud ast (dokme-e "cancel interview" faghat baraye mosahebe-haye active).

**Tabe va export haye asli:**
`InterviewPanel({submissionId, interviews, readOnly})` — "use client" component.

**Kojaha estefade mishe va che asari dare:**
`submission-detail.tsx` in ra render mikonad ba `submission.interviews`. Agar avvalin mosahebe be status `UNDER_REVIEW` schedule shavad, `router.refresh()` (ba'd az movafaghiat) hamchenin status-e be-roz-shode (INTERVIEW) ra az Server Component migire — in component khodesh az auto-transition khabar nadarad, faghat natije-ye final ra (az tarigh-e refresh) mibine.

**Vabastegi ha:**
`scheduleInterviewAction`/`cancelInterviewAction` az `lib/actions/recruitment-review.ts`. `DateTimePickerInput` az UI. `localDateTimeToIso` az `lib/utils/date-input.ts`.

**Noktee mohem:**
`updateInterviewAction` (mojud dar action-layer) dar in component hich UI-e motanazer nadarad — hich form-e "edit-e mosahebe-ye mojud" dar in component nist, faghat schedule (create) va cancel; agar edit-e mosahebe niaz bashad, UI-esh hanooz sakhte nashode gharche action-e zirbana ash amade ast.

---

## `components/recruitment/admin/review-timeline.tsx`

**Kar chie:**
In component (Server Component, hich "use client") list-e `RecruitmentEvent`-ha ra be soorat-e ye "ordered-list" (ba shomare-ye "E-01", "E-02", ...) namayesh midahad. `RECRUITMENT_EVENT_LABELS_FA[event.type]` label-e Farsi-e har event-type ra migire. `meta` (JSON-e arbitrary) agar mojud bashad, mostaghim `JSON.stringify(event.meta)` namayesh dade mishavad (raw JSON, na formatted/human-readable per-type) — in "debug-friendly" ast vali "user-friendly" nist baraye admin-e gheyr-fani.

**Tabe va export haye asli:**
`ReviewTimeline({events})` — component.

**Kojaha estefade mishe va che asari dare:**
`submission-detail.tsx` in ra render mikonad ba `submission.events` (ordered az `submissionDetailInclude`, Sub-group A repository). Agar `RecruitmentEventType`-e jadid ezafe shavad bedune label dar `RECRUITMENT_EVENT_LABELS_FA`, TypeScript compile-error mide (Record-e kamel), pas in edge-case dar amal nemioftad.

**Vabastegi ha:**
`RECRUITMENT_EVENT_LABELS_FA` az `lib/constants/recruitment-review.ts`.

**Noktee mohem:**
`JSON.stringify(event.meta)` raw namayesh dade mishavad — agar `meta` shamel-e ID-haye internal (masalan `previousReviewerId`) bashad, admin bedune context-e ezafe (name-e reviewer, na ID) mibine; in ye trade-off-e "sade-tar baraye implement" dar barabar-e "khana-tar baraye admin" ast.

---

## `components/recruitment/admin/open-ticket-button.tsx`

**Kar chie:**
In component (`use client`) dokme-ye "create/ensure ticket" ast. Agar `existingTicketId` mojud bashad (prop), khodesh render-e digar-i darad: dokme-ye "view ticket" ke mostaghim `router.push` be `/tickets/{id}` mikone (hich API-call, chon ticket az ghabl vojood darad). Agar nabashad, dokme-ye "create/ensure ticket" ke `openTicketAction` (Sub-group A action, service-e zirbana dar Sub-group B `handoff.ts`) ra seda mizanad; agar movafagh, `router.refresh()` (ta submission-e parent ticket-e jadid ra bebine) va `router.push` be `/tickets/{ticketId}` (agar ID mojud bashad dar result).

**Tabe va export haye asli:**
`OpenTicketButton({submissionId, existingTicketId})` — "use client" component, do render-mode bar hasab-e `existingTicketId`.

**Kojaha estefade mishe va che asari dare:**
`submission-detail.tsx` in ra render mikonad dar bakhsh-e "// TICKET" (sidebar) ba `ticket?.id` (avvalin ticket-e submission, agar mojud). Agar `openTicketAction` fail beshavad (masalan role-e mojaz nist), error dar in component namayesh dade mishavad (`Alert`), na crash.

**Vabastegi ha:**
`openTicketAction` az `lib/actions/recruitment.ts` (Sub-group A). `Alert`/`Button` az UI.

**Noktee mohem:**
In component esm-esh "open ticket" ast vali dar vaghe' "ensure ticket" ast (idempotent, az `handoff.ts`) — agar do bar click shavad (masalan network-lag ghabl az disable-shodan-e dokme), natije hamun ye ticket khahad bud, na do ticket-e mojaza, chon service-e zirbana idempotency-check darad.
