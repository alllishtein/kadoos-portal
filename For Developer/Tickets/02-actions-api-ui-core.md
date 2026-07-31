# Tickets — actions, API, validation, constants, UI-e hasteh-i (ghesmat 2)

In file layer-e application (Server Actions, route-haye REST, Zod schema-ha, label-haye Farsi) va UI-e Sub-group A ra mipoushanad. Label-ha kamelan Finglish-an.

## `lib/validations/tickets.ts`

**Kar chie:**
Tamam-e Zod schema-haye vorodi-e module-e Tickets inja motemarkez shodan ta service-ha (`tickets.ts`, `replies.ts`, `bulk.ts`) va route-haye API az yek manba-e vahed-e validation estefade konand. `createTicketSchema` `subject` (3 ta 200 harf, trim-shode) va `body` (1 ta 10000 harf) ra required mikonad; `departmentId` (cuid) ya `departmentSlug` (regex-e lowercase-e mahdood) ha do gozine-ye optional hastand — service (`tickets.ts`) tasmim migire kodum ro estefade kone (agar hich kodum nabashad, fallback be `GENERAL`). `source` default `MANUAL` migirad agar pass nashavad. `dueAt` yek string-e khali-pazir ast (`optional().nullable()`) — in se-halati boodan (undefined / null / string) mohem ast chon service (`resolveDueFields`) az `hasOwnProperty` estefade mikonad ta "field pass nashode" ra az "field explicit null" tafkik kone. `updateTicketMetaSchema` faghat `priority` va `dueAt` ro migirad, har do optional — agar HICH kodum pass nashavad, service khodesh `VALIDATION` error mide (chon "hichi baraye update nist"). `updateTicketStatusSchema` `status` (enum) required va `markResolvedEvent` optional boolean dare — comment-e dakhel-e schema sarih mige in flag faghat vaghti be PENDING/CLOSED miravad ma'na dare. `reassignTicketSchema` do field-e optional dare (`departmentId`, `assignedToId`) — service check mikonad agar har do `undefined` bashand, error mide. `bulkTicketIdsSchema` array-e cuid ast ba minimum 1 va maximum 50 (guard-e amniyati bar zedd-e bulk-operation-haye bi-hesab-bozorg). `bulkTicketActionSchema` yek `discriminatedUnion` rooye field `action` ast — se shakl-e mokhtalef-e payload (`SET_STATUS`, `REASSIGN`, `CLOSE`) ba TypeScript narrowing dorost tarif shodand, yani agar `action: "CLOSE"` bashad, TypeScript nemizarad `status` ya `departmentId` pass beshe. `addTicketReplySchema` body-e reply (1 ta 10000 harf) va attachment-e optional (path + name, har do bayad hamzaman ya hich-kodam bashand — vali in ham-zamani inja enforce nemishavad, faghat dar `replies.ts` service, agar dashte bashad).

**Tabe va export haye asli:**
`createTicketSchema`, `updateTicketMetaSchema`, `updateTicketStatusSchema`, `reassignTicketSchema`, `bulkTicketActionSchema`, `addTicketReplySchema` — hameh Zod object/union hastand; `safeParse` movafagh → `{ success: true, data }`, na-movafagh → `{ success: false, error }` (service-ha faghat `success` ra check mikonand, `error.issues` be user namayesh dade nemishavad — payam-e generic-e Farsi jayash minshinad).
Type-haye motanazer (`CreateTicketInput`, `UpdateTicketMetaInput`, `UpdateTicketStatusInput`, `ReassignTicketInput`, `BulkTicketActionInput`, `AddTicketReplyInput`) — az `z.infer` sakhte shodand ta service va UI hamzaman az yek shape estefade konand.

**Kojaha estefade mishe va che asari dare:**
`tickets.ts`, `replies.ts`, `bulk.ts` (service-ha) `safeParse` seda mizanand. `app/api/tickets/route.ts`, `.../status/route.ts`, `.../reassign/route.ts` mostaghiman schema-ha ro import mikonand baraye validation-e sath-e API (ghabl az seda zadan-e service — do-laye validation: API + service, redundant-e amdi baraye defense-in-depth). `lib/actions/tickets.ts` type-ha ro migirad vali khodesh `safeParse` nemizanad (chon service dakhelesh in kar ro mikonad). Agar `bulkTicketIdsSchema` max ro bardarand, bulk-operation mitoone hezaran ticket ra dar yek request bezanad va DB ra bar bala tar konad.

**Vabastegi ha:**
`zod` baraye schema-sazi type-safe. `TicketSource`, `TicketStatus`, `TicketPriority` az `@prisma/client` — chon enum-ha bayad daghigh ba schema-e database yeki bashand.

**Noktee mohem:**
`dueAt` dar do schema (`create`, `updateMeta`) hamun shekl (`string().trim().optional().nullable()`) ra dare — in ghasdi ast chon do-jaii (create + update) bayad "clear = explicit null" ro yeksan tafsir konand. Agar in do schema az ham joda beshan, mesalan create bekhad `dueAt` ro required kone, service (`resolveDueFields`) niaz be recheck dare chon `Object.prototype.hasOwnProperty` faraz mikone shape-e raw sabet mimoone.

---

## `lib/constants/tickets.ts`

**Kar chie:**
Chahar `Record` sabet baraye tarjome-ye enum-haye Prisma be label-e Farsi tarif mikonad — hich mantiq nadare, faghat data. `TICKET_STATUS_LABELS_FA`, `TICKET_PRIORITY_LABELS_FA`, `TICKET_SOURCE_LABELS_FA`, `TICKET_EVENT_TYPE_LABELS_FA`. Chon type-e `Record<Enum, string>` ast, TypeScript khodesh majbur mikonad har mored-e enum yek label dashte bashad — agar enum-e jadid be schema ezafe beshe vali inja label ezafe nashe, compile error mide (behtar az runtime undefined).

**Tabe va export haye asli:**
`TICKET_STATUS_LABELS_FA` — se kelid (OPEN/PENDING/CLOSED); estefade dar badge, filter, notify.
`TICKET_PRIORITY_LABELS_FA` — chahar kelid; estefade dar badge, form, filter.
`TICKET_SOURCE_LABELS_FA` — shesh kelid; estefade dar list/detail baraye neshoon dadan-e manba.
`TICKET_EVENT_TYPE_LABELS_FA` — davazdah kelid (hameh-e `TicketEventType`); estefade dar timeline.

**Kojaha estefade mishe va che asari dare:**
`ticket-status-badge.tsx`, `ticket-priority-badge.tsx`, `ticket-list.tsx`, `ticket-list-bulk.tsx`, `ticket-list-filters.tsx`, `ticket-timeline.tsx`, `status-form.tsx`, `create-ticket-form.tsx`, `[id]/page.tsx`, va `notify.ts` (nuskhe-ye khodesh-e `TICKET_STATUS_LABELS_FA` ra dobare tarif karde, be jaye import az inja — bebin Noktee mohem). Agar label-e enum-e jadid ezafe nashe, TypeScript error mide dar build-time, pas risk-e "undefined dar UI" kam ast.

**Vabastegi ha:**
Faghat type-haye enum az `@prisma/client` — hich mantiq ya DB call.

**Noktee mohem:**
`niaz be barrasi bishtar`: `lib/services/tickets/notify.ts` yek `TICKET_STATUS_LABELS_FA` MOSTAGHEL VA JODAGANE (khatot 11 ta 15 hamun file) tarif karde ba MAHTAVA-YE YEKSAN, be jaye import kardan az `lib/constants/tickets.ts`. In duplicate-e sarih ast — agar yeki az in do copy ba'dan avaz beshe (masalan label-e Farsi-e status taghir kone), copy-e digar out-of-sync mimoone va notification-e user ba badge-e UI mote-fावet mishavad.

---

## `lib/api/tickets.ts`

**Kar chie:**
Layer-e moshtarak baraye route-haye REST-e `app/api/tickets/**` ast — do vazife dare: (1) authentication-e sath-e API, (2) tarjome-ye `TicketServiceError` be `NextResponse`. `requireApiActor` (bar khalaf-e `requireAuth` az `lib/auth/session.ts`) mostaghiman `auth()` ra seda mizanad va ba'd `loadActiveSessionUser` — yani do-bar check-e mostaghim (na az cached `getCurrentUser`), chon in file mostaghel az session-helper-e asli piade shode. Agar session nabashad ya user digar active nabashad, `401` ba payam-e Farsi barmigardune bedoon-e throw (route-ha in ra be soorat-e `{ ok: false, response }` migirand va mostaghiman `return authResult.response` mikonand). `ticketErrorResponse` yek `switch`-e mantiqi (be soorat-e nested ternary) dare ke code-e `TicketServiceError` ra be HTTP status map mikonad: `NOT_FOUND` → 404, `FORBIDDEN` → 403, `VALIDATION`/`LIFECYCLE`/`INVALID_ASSIGNEE`/`DEPARTMENT_NOT_FOUND` → 400, har chizi digar (masalan Prisma error-e kham) → 500 ba console.error.

**Tabe va export haye asli:**
`requireApiActor()` — success → `{ ok: true, actor: Actor }`; failure (na-login ya inactive) → `{ ok: false, response: NextResponse(401) }`.
`ticketErrorResponse(error)` — hamishe yek `NextResponse` barmigardune; agar `TicketServiceError` bashad status-e monaseb, dar gheyr in soorat 500-e generic.

**Kojaha estefade mishe va che asari dare:**
Chahar route (`route.ts`, `[id]/route.ts`, `[id]/status/route.ts`, `[id]/reassign/route.ts`) va (ehtemalan) `[id]/replies/route.ts` (Sub-group B) hameh in do tabe ro import mikonand. Agar `ERROR_MESSAGES_FA` inja avaz beshe vali `lib/actions/tickets.ts` (ke yek copy-e mostaghel-e HAMIN object ro dare — bebin Noktee mohem) update nashe, API va Server Action payam-e mokhtalef be user midahand baraye hamun error-code.

**Vabastegi ha:**
`auth` az `@/auth` va `loadActiveSessionUser` az `active-user.ts` — mostaghim, na az `lib/auth/session.ts`, chon API route-ha niaz-e response-e JSON daran na redirect/throw (`requireAuth` dar session.ts throw mikonad ke baraye Server Action monaseb-tar ast, na baraye API JSON).

**Noktee mohem:**
`niaz be barrasi bishtar`: `ERROR_MESSAGES_FA` dar in file va dar `lib/actions/tickets.ts` DO COPY-E JODAGANE hastand ba MAHTAVA-YE YEKSAN (har do hamun hesht kelid: FORBIDDEN, NOT_FOUND, VALIDATION, DEPARTMENT_NOT_FOUND, INVALID_ASSIGNEE, LIFECYCLE, UNAUTHORIZED, INTERNAL). In duplicate-e sarih-e digar ast (jam'an se copy dar sarasar-e module agar `notify.ts` label-haro hesab konim, gar-che oon jodagane baraye status-e enum ast na error-code) — agar payam-e Farsi-e yek error-code dar yeki avaz beshe, API va UI (Server Action) natije-ye mote-fावet be user neshoon midahand.

---

## `lib/actions/tickets.ts`

**Kar chie:**
Layer-e Server Action baraye UI-e `"use client"` ast (`"use server"` dar bala-ye file) — form-ha mostaghiman in tabe-ha ro seda mizanand be jaye fetch kardan-e API REST. `ERROR_MESSAGES_FA` (copy-e mostaghel, bebin bala) va `faMessage` helper baraye tarjome-ye code be Farsi. `getActor` har bar `requireAuth()` (az `lib/auth/session.ts`, cached) seda mizanad va `Actor` misaze. `mapError` markazi-e error-handling ast: `UnauthorizedError` → code `UNAUTHORIZED`; `TicketServiceError` → code-e khodesh; har chiz-e digar → console.error + `INTERNAL`. `revalidateTicketPaths` se cache ro invalidate mikonad: list `/tickets`, dashboard cache (chon dashboard widget-ha az ticket data estefade mikonand), va agar `ticketId` dade beshe, detail page-e hamun ticket. `createTicketAction` fargh-e mohemi ba baghiye dare: agar movafagh bashe, be jaye `{ ok: true }` barmigardundan, `redirect()` seda mizanad (throw-e khas-e Next.js) — pas type-e bargashti-esh dar amal hich vaght `{ ok: true }` nist, faghat `{ ok: false }` (agar khata bashe) ya throw (agar movafagh bashe). `bulkTicketActionAction` mapping-e error-e khodesh ro DOBARE piade karde (be jaye seda zadan-e `mapError`) — copy-paste-e mantiq-e moshabeh.

**Tabe va export haye asli:**
Type `TicketActionResult` — union-e se shekl: `{ ok: true }` (bi-ticketId), `{ ok: true; ticketId }`, `{ ok: false; code; message }` — dar amal `createTicketAction` az `redirect` estefade mikonad pas shekl-e dovom (`ticketId`) faghat internal-e tabe estefade mishavad na be caller barmigarde.
Type `BulkTicketActionResult` — movafaghiat ba amar (`total`, `succeeded`, `failed`, `failures[]`) ya shekast-e koli.
`createTicketAction(raw)` — movafagh → `redirect("/tickets/{id}")` (hich bargasht-e normal nadare, UI bayad `try/catch` kone chon redirect throw mikonad — `create-ticket-form.tsx` dar `catch` faghat `router.refresh()` mikonad ke shayad hamzaman ba redirect race dashte bashe); shekast → `{ ok: false, code, message }`.
`addTicketReplyAction(ticketId, raw)` — movafagh → `{ ok: true }`; shekast → error object.
`updateTicketStatusAction(ticketId, raw)` — hamishe aval `canMutateTicketStatus` check mikonad (RBAC dobare, chon service ham dobare check mikonad — defense-in-depth); movafagh → `{ ok: true }`.
`reassignTicketAction(ticketId, raw)` — moshabeh, `canReassignTicket` check.
`updateTicketMetaAction(ticketId, raw)` — moshabeh, HAMUN `canReassignTicket` ro check mikonad (na permission-e jodagane baraye meta) — yani har ki ejaze-ye reassign dare, ejaze-ye taghir-e priority/dueAt ham dare.
`bulkTicketActionAction(raw)` — `total`/`succeeded`/`failed`/`failures[]` az natije-ye `bulkTicketAction` service migirad, error-mapping-e khodesh ro dare.

**Kojaha estefade mishe va che asari dare:**
`create-ticket-form.tsx`, `reply-form.tsx` (Sub-group B), `status-form.tsx`, `reassign-form.tsx`, `ticket-meta-form.tsx`, `ticket-list-bulk.tsx` hameh mostaghiman in action-ha ro import mikonand. Agar `revalidateTicketPaths` dashboard cache ro invalidate nakone, dashboard widget-haye ticket (`lib/services/dashboard/tickets.ts`) data-ye kohne neshoon midahand ta cache-e khodkar expire beshe.

**Vabastegi ha:**
`requireAuth`, `UnauthorizedError` az `lib/auth/session.ts` — chon Server Action bayad throw-e amn dashte bashad agar login nabashad. `revalidateDashboardCache` az `dashboard/cache` — cross-module dependency chon Dashboard module az data-ye Tickets estefade mikonad.

**Noktee mohem:**
`niaz be barrasi bishtar`: `bulkTicketActionAction` mantiq-e `mapError` ra copy-paste karde be jaye seda zadanesh (khatot 186-195 dar barabar-e tabe-e `mapError` dar khatot 67-76) — do ja bayad hamzaman sync bemoonand agar error-code-e jadid ezafe beshe. Ham-chenin `updateTicketMetaAction` az `canReassignTicket` estefade mikonad na permission-e mostaghel — agar dar ayande "taghir-e priority" bayad az "reassign" joda beshe (masalan CRM agent mikhad priority avaz kone vali dasterasi-e reassign nadashte bashad), in coupling bayad shekaste beshe.

---

## `app/api/tickets/route.ts`

**Kar chie:**
Do endpoint-e collection-level: `GET` (list) va `POST` (create). `GET` aval `requireApiActor` check mikonad, ba'd query-param-ha ro dast-i parse mikonad (na Zod) — `take` max 100 (clamp-e amn bar zedd-e over-fetch), `skip` min 0, `q` trim-shode, `status` faghat agar daghigh yeki az se meghdar-e majaz bashad vagarna `undefined` (validation-e dast-i sadeh, na enum check-e Zod — agar enum-e chaharomi (`TicketStatus`) ezafe beshe, in list-e dast-i bayad hamzaman update beshe). Ba'd `listTickets` seda mizanad ba in option-ha va JSON barmigardune. `POST` aval `requireApiActor`, ba'd `canCreateTicket` (RBAC) check-e ezafi ghabl az seda zadan-e service (chon service ham khodesh in check ro dare — defense-in-depth-e sarih), ba'd body-e JSON ro migirad va `createTicketSchema.safeParse` mikonad ghabl az seda zadan-e `createTicket`.

**Tabe va export haye asli:**
`GET(request)` — success → `{ tickets: [...] }` (200); auth fail → 401; service error (masalan Forbidden az `ticketWhereForRole` — dar amal in gheyr-momken ast chon service khodesh empty-where barmigardune na error) → mapped status.
`POST(request)` — success → `{ ticket }` (201); RBAC fail → 403 (dast-i, na az `ticketErrorResponse`); validation fail → 400 (dast-i, payam-e sabet "اطلاعات واردشده نامعتبر است." na az `ERROR_MESSAGES_FA`); service error digar → `ticketErrorResponse`.

**Kojaha estefade mishe va che asari dare:**
Ehtemalan mobile app ya integration-e khareji az in API estefade mikonand (UI-e asli-e web az Server Action `createTicketAction` estefade mikonad, na in route mostaghiman baraye create — vali `GET` mitoone tavassot-e client-side fetch dar UI-haye digar (masalan widget) seda zade beshe). Agar `status` parsing-e dast-i enum-e jadid ro handle nakone, filter-e status-e jadid dar API silently ignore mishavad (na error).

**Vabastegi ha:**
`requireApiActor`, `ticketErrorResponse` az `lib/api/tickets.ts`. `canCreateTicket` az `crm/visibility.ts` baraye RBAC dast-i. `createTicket`, `listTickets` az service.

**Noktee mohem:**
`POST` payam-haye 403/400 ro DAST-I (literal string, na az `ERROR_MESSAGES_FA`) neveshte — masalan `"دسترسی مجاز نیست."` be jaye `ERROR_MESSAGES_FA.FORBIDDEN`. Agar payam dar `lib/api/tickets.ts` avaz beshe, in route sync nemishavad chon hardcode ast.

---

## `app/api/tickets/[id]/route.ts`

**Kar chie:**
Faghat yek `GET` sadeh baraye detail-e yek ticket-e mojazi ast, bedoon hich param-e query. Aval `requireApiActor()` seda zade mishe — agar login nabashe ya session inactive bashe, response-e 401-e amade az hamun tabe mostaghiman return mishavad (`if (!authResult.ok) return authResult.response`) va handler edame peida nemikone. Agar auth movafagh bashe, dakhel-e yek `try/catch` aval `context.params` (ke Promise ast dar in nuskhe-ye Next.js) `await` mishavad ta `id` ro biroon bekeshe, ba'd `getTicket(actor, id)` seda zade mishavad. `getTicket` khodesh ham `NOT_FOUND` (ticket vojood nadare) ham `FORBIDDEN` (agar `canViewTicket` baraye in actor false bashe) throw mikone — route hich RBAC-e ezafi ya check-e dast-i nadare chon tamam-e mantiq-e dasterasi dakhel-e service handle mishavad. Agar `getTicket` movafagh bargarde, natije mostaghiman dar `NextResponse.json({ ticket })` (200) pichide mishe; agar throw kone, `catch` block error ro migire va be `ticketErrorResponse(error)` pass midahad ta status-e HTTP-e monaseb tolid beshe.

**Tabe va export haye asli:**
`GET(_request, context)` — success → `{ ticket }` (200, ba `ticketDetailInclude` kamel: replies + events + department + createdBy + assignedTo, chon `getTicket` az hamun include-e sangin-e detail estefade mikone); auth-fail → 401 (bedoon reach kardan be `getTicket`); NOT_FOUND ya FORBIDDEN (az `getTicket`) → 404/403 tavassot-e `ticketErrorResponse`; har error-e gheyr-montazere-e digar (masalan Prisma connection error) → 500-e generic az hamun `ticketErrorResponse`.

**Kojaha estefade mishe va che asari dare:**
Ehtemalan client-side polling ya integration-e khareji baraye khoondan-e detail-e ticket (UI-e asli-e web az Server Component-e `[id]/page.tsx` mostaghiman `getTicket` ra seda mizanad, na in API ro, pas do masir-e mostaghel be hamun service vojood dare). Agar `NOT_FOUND` va `FORBIDDEN` dar `getTicket` be yek code-e vahed merge beshan (baraye jelogiri az information-leak — "ticket exists but forbidden" vs "not exist"), in route automatic hamun raftar-e jadid ro migirad chon faghat `ticketErrorResponse` ra pass-through mikonad, hich mapping-e mostaghel-e khodesh nadare.

**Vabastegi ha:**
`requireApiActor`, `ticketErrorResponse` az `lib/api/tickets.ts` — chon in route (mesle baghiye-ye route-haye REST-e Tickets) bayad response-e JSON-e sath-e HTTP bargardune, na redirect ya throw-e Server-Component-style, pas az helper-haye moshtarak-e API estefade mikone na az `requireAuth`-e session.ts. `getTicket` az `tickets.ts` — chon tamam-e mantiq-e RBAC va query-e Prisma-e detail dar service motemarkez shode, route faghat orchestration-e HTTP anjam midahad.

**Noktee mohem:**
`context.params` yek `Promise` ast (Next.js-e in nuskhe params ro async kardeh) — agar kesi in ra sync bekhad estefade kone (bedoon `await`), TypeScript error mide chon type sarih `Promise<{ id: string }>` ast.

---

## `app/api/tickets/[id]/status/route.ts`

**Kar chie:**
Yek `PATCH` baraye taghir-e status. Aval `requireApiActor`, ba'd `canMutateTicketStatus` (RBAC dast-i ghabl az service — hamun pattern-e defense-in-depth-e create). Body JSON parse mishavad va `updateTicketStatusSchema.safeParse` mishavad — agar fail, 400-e dast-i (na az `ticketErrorResponse`). Movafagh bashad, `updateTicketStatus(actor, id, parsed.data)` seda mishavad ke khodesh transition-e majaz ro dobare check mikonad (`assertStatusTransition`) va agar ghalat bashad `TicketServiceError` ba code `LIFECYCLE` throw mikonad.

**Tabe va export haye asli:**
`PATCH(request, context)` — success → `{ ticket }` (200, ba side-effect-e notify-e fire-and-forget dar service); RBAC fail → 403 dast-i; validation fail → 400 dast-i; `LIFECYCLE`/`NOT_FOUND`/`FORBIDDEN` (az service) → mapped status.

**Kojaha estefade mishe va che asari dare:**
Integration-e khareji ya mobile; UI-e asli az `updateTicketStatusAction` (Server Action) estefade mikonad na in route mostaghiman. Agar `canMutateTicketStatus` dar route hazf beshe, hanooz service khodesh check mikonad (`canMutateTicketStatus` dar `tickets.ts`) — pas amniyat hefz mishavad, faghat error-e 403 zoodtar (ghabl az parse-e body) bar nemigarde.

**Vabastegi ha:**
`requireApiActor`, `ticketErrorResponse`, `canMutateTicketStatus`, `updateTicketStatus`, `updateTicketStatusSchema`.

**Noktee mohem:**
Hich chizi khas nist inja — sabk-e in route hamzaman ba se route-e digar hamsan ast (RBAC dast-i + parse dast-i + delegate be service), pas consistency-e code khoob ast, vali be ma'na-ye ineh ke agar pattern-e RBAC-check avaz beshe, chahar file bayad hamzaman avaz beshan.

---

## `app/api/tickets/[id]/reassign/route.ts`

**Kar chie:**
Moshabeh-e kamel-e route-e status vali baraye `reassignTicket`. `PATCH` → `requireApiActor` → `canReassignTicket` → parse-e `reassignTicketSchema` → `reassignTicket(actor, id, parsed.data)`. Service khodesh check mikonad ke assignee bayad operator-e department-e maghsad bashad (`isUserDepartmentOperator`), va agar department avaz beshe va `dueAtSource === "SLA"` bashad, `dueAt` ra recompute mikonad.

**Tabe va export haye asli:**
`PATCH(request, context)` — success → `{ ticket }` (200); `INVALID_ASSIGNEE`/`DEPARTMENT_NOT_FOUND`/`FORBIDDEN`/`NOT_FOUND` → mapped status; validation fail → 400 dast-i.

**Kojaha estefade mishe va che asari dare:**
Moshabeh baghiye — UI-e asli az `reassignTicketAction` estefade mikonad. Bulk reassign (`bulk.ts`, Sub-group C) az in route ESTEFADE NEMIKONAD, mostaghiman service ro seda mizanad (baraye performance — N ta HTTP call ejtenab mishe).

**Vabastegi ha:**
`requireApiActor`, `ticketErrorResponse`, `canReassignTicket`, `reassignTicket`, `reassignTicketSchema`.

**Noktee mohem:**
Hich guard-i bar zedd-e "reassign be hamun department/assignee-e feli" nist — agar CRM hamun meghdar-ha ro dobare submit kone, service (`tickets.ts`) khodesh check mikonad `assigneeChanged` va agar taghir nakarde bashad, event-e `ASSIGNED`/`REASSIGNED` sabt NEMISHAVAD (chon `if (assigneeChanged)` guard dare) — pas API idempotent-e amn ast, faghat notification-e ezafi nemiferestad.

---

## `app/(app)/tickets/page.tsx`

**Kar chie:**
Server Component-e list-e ticket-ha. Aval `requireAuth` va actor-sazi. `searchParams` (Promise-e Next.js) await mishavad va chahar filter (`status`, `priority`, `sort`, `q`) az query-string parse mishavand ba whitelist-e dast-i (moshabeh-e API route) — agar meghdar-e ghalat bashad, fallback be `"all"`/`"created"`. Sepas yek "probe" anjam mishavad: `ticketWhereForRole(actor)` seda zade mishavad va check mishavad aya natije `{ id: "__none__" }` ast (in magic-string dar `crm/visibility.ts` moshakhas shode baraye "hich dasterasi-i") — agar bashad, safhe-ye "بدون دسترسی" namayesh dade mishavad BEDOON-E seda zadan-e `listTickets` (optimization-e kuchak: query-e list-e vaghei ejra nemishavad agar az ghabl ma'loom bashe khali khahad bood). Agar dasterasi bashad, `listTickets` seda mishavad ba filter-ha, va movazi (`Promise.all`) `canMutateTicketStatus`/`canReassignTicket` check mishavand baraye tasmim-giri darbare-ye namayesh-e bulk-controls. Agar `canBulkReassign` bashad, `listTicketReassignOptions()` (`reassign-options.ts`) seda mishavad baraye por kardan-e dropdown-e bulk-reassign.

**Tabe va export haye asli:**
`metadata` — `title: "تیکت‌ها"` baraye tab-e browser.
`TicketsPage({ searchParams })` (default export, async Server Component) — render-e list ya safhe-ye "no access", hich bargasht-e explicit-e digar.

**Kojaha estefade mishe va che asari dare:**
Route-e `/tickets` dar App Router. `TicketListFilters` va `TicketListBulk` ro render mikonad ba data-ye server-fetched. Agar `ticketWhereForRole` magic-string `"__none__"` ra avaz kone (masalan format-e digar-i baraye "no access"), in probe-e dast-i dar page.tsx digar kar nemikonad va safhe-ye "بدون دسترسی" hargez namayesh dade nemishavad — behesh yek query-e list-e khali (bedoon message-e monaseb) namayesh dade mishavad.

**Vabastegi ha:**
`requireAuth` az session; `ticketWhereForRole`, `canCreateTicket`, `canMutateTicketStatus`, `canReassignTicket` az `crm/visibility.ts`; `listTicketReassignOptions`; `listTickets`.

**Noktee mohem:**
`niaz be barrasi bishtar`: check-e `"id" in whereProbe && whereProbe.id === "__none__"` yek coupling-e sarih-e "magic string" beyn `page.tsx` va `crm/visibility.ts` ast — agar kasi dar `ticketWhereForRole` in sentinel ro avaz kone (masalan be `{ id: { equals: "NEVER" } }`), in check dar page.tsx silently fail mishavad va UI-e "no access" digar hargez namayesh dade nemishavad (be jash yek jadval-e khali-e sade neshoon dade mishavad ke behtar nist vali error-e amniati ham nist chon service khodesh hanooz dasterasi ro block mikonad).

---

## `app/(app)/tickets/new/page.tsx`

**Kar chie:**
Server Component-e sadeh baraye form-e create. `requireAuth`, ba'd `canCreateTicket` check — agar false, `redirect("/tickets")` (na safhe-ye error, mostaghiman redirect chon in yek safhe-ye protected ast, na yek view-e ba dasterasi-e partial). Sepas `department.findMany({ where: { isActive: true } })` MOSTAGHIMAN AZ PRISMA (na az `reassign-options.ts` ya repository-e tickets) — agar hich department-e active nabashad, Alert-e "دپارتمان تعریف نشده" neshoon dade mishavad be jaye form.

**Tabe va export haye asli:**
`metadata` — `title: "تیکت جدید"`.
`NewTicketPage()` (default export) — redirect agar bi-ejaze; render form agar department mojood bashad, vagarna Alert.

**Kojaha estefade mishe va che asari dare:**
Route `/tickets/new`. `CreateTicketForm` ro render mikonad ba `role` va `departments`. Agar filter `isActive: true` bardashte beshe, department-haye ghayr-fa'al ham dar dropdown-e create zaher mishavand — CRM mitoone ticket be department-e bi-estefade besazad.

**Vabastegi ha:**
`requireAuth`; `canCreateTicket`; `prisma` mostaghim (na repository-e tickets) — chon in query mahdood be `Department` ast va service-e tickets query-e department-e "active-only" nadare (`findDepartmentById`/`findDepartmentBySlug` filter-e active nemizanand).

**Noktee mohem:**
`niaz be barrasi bishtar`: in safhe query-e department ro mostaghiman ba Prisma mizanad, dar hali ke `reassign-options.ts` va `[id]/page.tsx` HAR KODOM query-e MOSHABEH-E JODAGANE-YE KHODESHOON RO daran (se copy-e mokhtalef-e "list-e department baraye dropdown" dar sarasar-e module-e Tickets, ba filter-haye kami mote-favet: in-ja `isActive: true`, `reassign-options.ts` hich filter-e active nadarad, `[id]/page.tsx` ham hich filter-e active nadarad). In inconsistency ba'is mishavad department-e deactivate-shode dar create-form penhan bashad vali dar reassign-form (list ya detail) hanooz namayan bashad.

---

## `app/(app)/tickets/[id]/page.tsx`

**Kar chie:**
Bozorgtarin Server Component-e module — safhe-ye detail-e kamel-e ticket. `requireAuth`, ba'd `getTicket(actor, id)` dar `try/catch`: agar `TicketServiceError` ba code `NOT_FOUND` ya `FORBIDDEN` bashad, `notFound()` (Next.js 404 sadeh, na safhe-ye "no access" — yani user az did-e in safhe hich fargh-i beyn "ticket vojood nadare" va "ejaze nadari bebini" nemibinad, in ghasdi ast baraye jelogiri az information-leak); har error-e digar rethrow mishavad (500-e default-e Next.js). Sepas `canMutateTicketStatus`/`canReassignTicket` mojaza-sazi mikonand kodum section-ha (`StatusForm`, `TicketMetaForm`, `ReassignForm`) namayesh dade beshand. Agar `showReassign`, DO QUERY-E MOSTAGHIM-E PRISMA (department-ha + operator-haye active) ejra mishavand — DAGHIGHAN HAMUN QUERY-E `listTicketReassignOptions()` VALI COPY-PASTE-SHODE dast-i be jaye seda zadan-e hamun tabe. Body-e ticket, meta-data (createdBy/assignedTo/tarikh-ha), badge-haye status/priority/SLA, link-e cooperation-submission (agar mojood), `TicketReplies` + `ReplyForm`, va `TicketTimeline` hameh render mishavand.

**Tabe va export haye asli:**
`generateMetadata({ params })` — `title: "تیکت {id.slice(0,8)}"` (Next.js-e in nuskhe `params` ro async migirad).
`TicketDetailPage({ params })` (default export) — `notFound()` agar NOT_FOUND/FORBIDDEN; render-e kamel agar movafagh.

**Kojaha estefade mishe va che asari dare:**
Route `/tickets/[id]`. Hameh-e component-haye UI-e Sub-group A+B ro yekja miavarad. Agar `getTicket` throw-e digar-i (masalan Prisma connection error) bede, safhe-ye 500-e default-e Next.js namayesh dade mishavad (na 404, na Alert-e Farsi) — behtar bood in case ham handle mishavad.

**Vabastegi ha:**
`requireAuth`; `canMutateTicketStatus`, `canReassignTicket` az `crm/visibility.ts`; `getTicket`, `TicketServiceError` az `tickets.ts`; `prisma` mostaghim baraye reassign options (bebin Noktee mohem); tamam-e component-haye `components/tickets/*`.

**Noktee mohem:**
`niaz be barrasi bishtar`: query-e department+operator dar in file (khatot 67-89) DAGHIGHAN mantiq-e `listTicketReassignOptions()` ra takrar mikonad (ba'zi tafavot-e joz'i: inja `department.findMany` hich filter nadarad, dar `reassign-options.ts` ham hamintor — pas dar in mored copy DAGHIGHAN yeki ast). In yani agar `listTicketReassignOptions` ba'dan taghir kone (masalan filter ya sort jadid ezafe beshe), in safhe SYNC NEMISHAVAD magar inke dast-i update beshe. Behtar-e in query-e dast-i ba seda-zadan-e `listTicketReassignOptions()` jaygozin beshe.

---

## `components/tickets/create-ticket-form.tsx`

**Kar chie:**
Client Component (`"use client"`) baraye form-e create-e ticket. `STAFF_CAN_PICK_DEPT` yek whitelist-e role-e sabet ast (`SUPER_ADMIN`, `CRM_SUPPORT_AGENT`, `DEPARTMENT_LEADER`) — agar role-e user dar in list nabashad (masalan external portal role), field-haye `department`/`priority`/`dueAt` ASLAN RENDER NEMISHAVAND va ticket hamishe be `departmentSlug: "general"` ba priority/dueAt-e undefined ferestade mishavad (yani service khodesh default-e `NORMAL` va SLA-auto-fill ro apply mikonad). `defaultSlug` sa'ei mikonad department-e `"general"` ro peida kone, vagarna avvalin department-e list, vagarna literal `"general"` (hardcode) — in fallback-e sevom mitoone department-e na-mojood bashad agar list khali bashad (vali page-e parent-e `new/page.tsx` az ghabl check karde ke `departments.length > 0`). `onSubmit` state-e local-e form ro be `createTicketAction` miferestad; chon `createTicketAction` dar movafaghiat `redirect()` (throw) mikonad, in throw dar `try/catch`-e component gerefte mishavad va `catch` block faghat `router.refresh()` mizanad — comment-e khodesh mige "redirect throws; refresh as fallback", yani in component farz mikone Next.js redirect ro darest handle mikone va in catch faghat baraye edge-case-e gheyr-motevaghe ast.

**Tabe va export haye asli:**
`CreateTicketForm({ role, departments })` — component-e React; hich bargasht-e "value" nadare, side-effect-e navigation ba redirect (server-side) ya `router.push("/tickets")` (dokme-ye ansraf) darad.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/tickets/new/page.tsx` mostaghim render mikonad. Agar `STAFF_CAN_PICK_DEPT` role-e jadid-i ezafe nashavad ke bayad department entekhab kone, an role hamishe be "general" mahdud mimonad hata agar RBAC-e `canCreateTicket` ejaze-ye bishtari bede — in yek whitelist-e UI-ONLY ast, mostaghel az permission matrix-e vaghei.

**Vabastegi ha:**
`createTicketAction` (Server Action); `DEPARTMENT_LABELS_FA` az `constants/departments` baraye fallback-e label agar `nameFa` khali bashad; `TICKET_PRIORITY_LABELS_FA`; UI primitives (`Alert`, `Button`, `DatePickerInput`, `FormField`, `Input`).

**Noktee mohem:**
`STAFF_CAN_PICK_DEPT` yek array-e sabet-e HARDCODE-e role-e legacy ast, JODA az system-e RBAC-e configurable (ADR-037, AppRole matrix) ke dar `crm/visibility.ts` estefade mishavad. Agar system-e RBAC role-e jadid-i ezafe kone ke bayad ejaze-ye department-picking dashte bashad, in list dar UI bayad DAST-I sync beshe — hich connection-e automatic beyn in do system nist.

---

## `components/tickets/ticket-list.tsx`

**Kar chie:**
Yek jadval-e Server-friendly (bedoon `"use client"`, chon hich interactivity-ye client-side nadare) baraye namayesh-e list-e ticket-ha — hasht sotoun: subject (ba shomare-ye radif va nam-e sazande-ye ticket zire subject), status (badge + `sr-only` text baraye accessibility), priority+SLA badge kenar-e ham, due-date (ba rang-e ghermez agar `isTicketOverdue` true bashad), department, assignee (`displayUserName`, fallback "—"), source, va tarikh-e ijad. Agar `tickets.length === 0` bashad, be jaye jadval yek `Alert` ba onvan-e "تیکتی نیست" va matn-e `emptyMessage`-e sefarshi (ya fallback-e sabet-e "هنوز تیکتی در صف شما ثبت نشده است.") namayesh dade mishavad — yani component hich state-e loading ya error-e khodesh nadare, faghat do halat: khali ya jadval-e kamel. Type `TicketListItem` shape-e minimal-e morede-niaz baraye render ra tarif mikonad (na full `Ticket`-e Prisma), yani caller majbor nist tamam-e field-haye database ro pass bede, faghat hamun chizi ke jadval nemayesh midahad.

**Tabe va export haye asli:**
Type `TicketListItem` — shape-e vorodi (id, subject, status, priority, dueAt, source, createdAt, department, createdBy, assignedTo); in type dar sarasar-e module (`ticket-list-bulk.tsx`) IMPORT MISHAVAD ta shape-e row-e jadval-e bulk hamun contract ro dashte bashad, na khod-e component.
`TicketList({ tickets, emptyMessage })` — component-e React; agar `tickets` khali bashad Alert barmigardune, dar gheyr in soorat jadval-e kamel-e HTML (`<table>`) barmigardune — hich vaght `null`/`undefined` return nemikone.

**Kojaha estefade mishe va che asari dare:**
`type TicketListItem` az inja tavassot-e `ticket-list-bulk.tsx` import mishavad ta row-shape-e do component sync bemoonad. Vali khod-e COMPONENT-e `TicketList` (tabe-e render) dar HICH JAYI DIGAR IMPORT/RENDER NEMISHAVAD — `app/(app)/tickets/page.tsx` mostaghiman `TicketListBulk` ra estefade mikonad ke jadval-e khodesh-e KAMELAN MOSHABEH (haman hasht sotoun, haman badge-ha) ro dobare piade karde ba ezafe-shodan-e checkbox-e bulk-select. Agar in module-e `TicketList` dar ayande hazf beshe, faghat type-esh bayad be `ticket-list-bulk.tsx` montaghel beshe, hich render-i az dast nemire chon jaii render nemishavad.

**Vabastegi ha:**
`TicketStatusBadge` baraye badge-e status; `TicketPriorityBadge`+`TicketSlaBadge`+`isTicketOverdue` az `ticket-priority-badge.tsx` baraye namayesh-e priority va SLA-e visual; `displayUserName`+`formatTicketDate` az `ticket-utils.ts` baraye format-e yeksan-e nam va tarikh dar sarasar-e UI-e Tickets; `Alert` (UI primitive) baraye halate-e khali; `TICKET_SOURCE_LABELS_FA`/`TICKET_STATUS_LABELS_FA` az constants baraye tarjome-ye enum be Farsi.

**Noktee mohem:**
`niaz be barrasi bishtar`: component-e `TicketList` amalan DEAD CODE ast az did-e render (faghat type-esh estefade mishavad). `ticket-list-bulk.tsx` tamam-e JSX-e jadval ro (haman sotoun-ha, haman badge-ha, haman format) copy-paste karde ba ezafe-shodan-e checkbox-e bulk-select. Agar sotoun-e jadid be jadval ezafe shavad, do ja bayad hamzaman update beshavand vagarna list-e "bi-bulk" (agar rooz-i mostaghim estefade shavad) az list-e "ba-bulk" out-of-sync mimanad.

---

## `components/tickets/ticket-list-filters.tsx`

**Kar chie:**
Component-e filter-e list — hich `useState` nadarad, tamam-e state az URL query-string miayad (Server-driven filtering, pattern-e "URL as state"). `buildHref` yek helper-e pure ast ke ba `overrides` partial, URL-e jadid misazad — faghat param-haii ke az default fasele darand dar URL zaher mishavand (masalan `status=all` HICH VAGHT dar URL neshoon dade nemishavad chon default hamin ast, in URL-ha ro tamiz negah midarad). Se radif-e link (status/priority/sort) ba class-e active/inactive render mishavand, va yek `<form method="get">` baraye jost-o-joo-ye motni (`q`) ke hidden input-haye status/priority/sort ro hefz mikonad ta filter-e feli hangam-e search az dast nare.

**Tabe va export haye asli:**
`TicketListFilters({ current, priority, sort, q })` — component-e React; hich bargasht-e "value" nadare, faghat link-ha va yek form-e GET.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/tickets/page.tsx` mostaghim render mikonad ba meghdar-haye parse-shode az `searchParams`. Agar `SORT_VALUES`/`STATUS_FILTERS`/`PRIORITY_FILTERS` az whitelist-e `page.tsx` out-of-sync beshavand (masalan filter-e jadid-i inja ezafe beshe vali `page.tsx` an ra az query-string tashkhis nadahad), link click mikonad vali `page.tsx` an ra na-motabar farz karde be `"all"`/`"created"` fallback mikonad.

**Vabastegi ha:**
`TICKET_STATUS_LABELS_FA`, `TICKET_PRIORITY_LABELS_FA` az constants; `cn` az `lib/utils/cn` baraye class-name conditional.

**Noktee mohem:**
Chon in Server Component-e link-mahvar ast (na client-side state), navigation-e filter yek full page-load (ya Next.js soft-navigation) anjam midahad — behtar az fetch-e client-side baraye SEO/bookmark-pazir boodan-e filter-ha ast, vali kandi-e nesbi dar comparision ba client-filtering.

---

## `components/tickets/ticket-meta-form.tsx`

**Kar chie:**
Client Component-e sadeh baraye taghir-e `priority`/`dueAt`-e ticket, mostaghel az status va reassign. State-e local (`nextPriority`, `nextDueAt`) az prop-e avvalie meghdardehi mishavad. `onSubmit` `updateTicketMetaAction` seda mizanad ba `dueAt: nextDueAt.trim() ? nextDueAt.trim() : null` — yani agar field khali bashad, EXPLICIT `null` ferestade mishavad (na `undefined`), chon service (`resolveDueFields`) bayad tafkik kone "field pass nashode" (undefined) az "clear kon" (null) — in component HAMISHE ya string ya null miferestad, hich vaght undefined, pas service hamishe masir-e "recompute az SLA" ro migire agar khali bashad.

**Tabe va export haye asli:**
`TicketMetaForm({ ticketId, priority, dueAt })` — component-e React; movafaghiat → `router.refresh()` (bedoon navigation, chon hamun safhe mimoone); shekast → Alert-e khataye mahali.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/tickets/[id]/page.tsx` faghat agar `canReassignTicket(actor)` true bashad render mishavad (yani permission-e "meta" hamun permission-e "reassign" ast — hamun coupling-e ke dar `updateTicketMetaAction` dide shod).

**Vabastegi ha:**
`updateTicketMetaAction`; `TICKET_PRIORITY_LABELS_FA`; `DatePickerInput`.

**Noktee mohem:**
Agar user faghat `dueAt` ra avaz kone (priority ra dast nazane), component HANOOZ HAM `priority: nextPriority` (meghdar-e feli, bi-taghir) ra ham ba request miferestad — service (`updateTicketMeta`) in ra tashkhis nemidahad ke priority "ghasdi" set shode ya "hamun feli" ast, chon Zod schema `priority` ro `!== undefined` check mikonad na `!== ticket.priority`. Dar amal in bi-zarar ast chon meghdar yeksan ast, vali agar service manteq-e "recompute SLA only when priority CHANGES" dashte bashad, in bayad daghigh check she — fe'lan service faghat check mikonad `dueAtSource === "SLA"` bashad, pas bi-khatar ast.

---

## `components/tickets/status-form.tsx`

**Kar chie:**
Client Component baraye taghir-e status. `ALLOWED_STATUS_TRANSITIONS[currentStatus]` (az `ticket-utils.ts`, copy-e UI-only-e `lifecycle.ts`) list-e gozine-haye majaz ro mide. Agar list khali bashad (dar amal hich vaght khali nist chon har se status hadaghal yek transition majaz daran), payam-e "تغییر وضعیت برای این تیکت ممکن نیست." neshoon dade mishavad. Checkbox-e "ثبت رویداد «حل‌شده»" FAGHAT vaghti `status === "PENDING"` entekhab shode namayan mishavad — in ba `extraEventForStatusChange` dar `lifecycle.ts` hamahang ast (RESOLVED faghat vaghti maghsad PENDING bashad ma'na dare).

**Tabe va export haye asli:**
`StatusForm({ ticketId, currentStatus })` — component-e React; movafaghiat → `router.refresh()`; shekast → Alert.

**Kojaha estefade mishe va che asari dare:**
`[id]/page.tsx` faghat agar `canMutateTicketStatus(actor)` true bashad render mishavad.

**Vabastegi ha:**
`updateTicketStatusAction`; `ALLOWED_STATUS_TRANSITIONS` az `ticket-utils.ts`; `TICKET_STATUS_LABELS_FA`.

**Noktee mohem:**
`niaz be barrasi bishtar` (tekrar-e nokte-ye `01-...`): `ALLOWED_STATUS_TRANSITIONS` dar `ticket-utils.ts` yek COPY-E DAST-I-E `ALLOWED` az `lifecycle.ts` ast (comment-e khodesh mige "Mirrors lib/services/tickets/lifecycle.ts — do not invent extra transitions"). Agar `lifecycle.ts` transition-e jadid ezafe/hazf kone, in file bayad DAST-I sync beshe — TypeScript hich vaght error nemidahad agar in do map az ham fasele begirand, chon do `Record` mostaghel hastand, hich shared type ya import beynshan nist.

---

## `components/tickets/reassign-form.tsx`

**Kar chie:**
Client Component baraye reassign-e tak-ticket. `scopedOperators` (`useMemo`) operator-haye list-e kamel ro be operator-haye department-e ENTEKHAB-SHODE (na feli) filter mikonad — vaghti user department ro avaz mikonad, `assignedToId` khodkar reset be `""` mishavad (dar `onChange`-e select-e department) ta operator-e ghalat (az department-e ghabli) submit nashavad. `onSubmit` `departmentId` ro FAGHAT agar az `currentDepartmentId` FARGH KONE miferestad (vagarna `undefined`) — in matches service (`reassignTicket`) ke check mikonad `departmentId === undefined` yani "taghir nade".

**Tabe va export haye asli:**
Type `OperatorOption` — `{ userId, departmentId, name?, mobile }`; in type dar `ticket-list-bulk.tsx` ham import mishavad.
`ReassignForm({ ticketId, currentDepartmentId, currentAssignedToId, departments, operators })` — component-e React; movafaghiat → `router.refresh()`.

**Kojaha estefade mishe va che asari dare:**
`[id]/page.tsx` faghat agar `canReassignTicket` true bashad, ba `departments`/`operators` az query-e dast-i-e SAME-page (bebin Noktee mohem dar `[id]/page.tsx`).

**Vabastegi ha:**
`reassignTicketAction`; `displayUserName`.

**Noktee mohem:**
Agar user department ro avaz kone vali `assignedToId` ro RUYE "" (بدون ارجاع) bezare, request `assignedToId: null` miferestad — yani reassign be department-e jadid HAMRAH BA HAZF-E ASSIGNEE anjam mishavad agar user field-e do-vom ro dast nazane BAAD az avaz kardan-e department (chon `onChange`-e department khodkar `assignedToId` ra reset karde). In UX-e ghasdi ast (jelogiri az assignee-ye department-e ghalat) vali agar user tavajjoh nakone, mitoone gheyr-monatazar bashad ke ticket "bi-mas'ul" beshe faghat ba avaz kardan-e department.

---

## `components/tickets/ticket-status-badge.tsx`

**Kar chie:**
Yek badge-e kuchak-e KAMELAN presentational ast, hich mantiq-e biznesi ya fetch-e data nadare — faghat do kar anjam midahad: (1) mapping-e `status` be class-e Tailwind-e monaseb tavassot-e `STATUS_TONE` (yek `Record<TicketStatus, string>` sabet — `OPEN` khat-abi-rang, `PENDING` signal-rang, `CLOSED` khakestari-e mohu), va (2) tarjome-ye `status` be label-e Farsi tavassot-e `TICKET_STATUS_LABELS_FA`. Chon `STATUS_TONE` type-esh `Record<TicketStatus, string>` ast (na `Partial`), TypeScript majbur mikone har se meghdar-e enum-e `TicketStatus` hatman yek class dashte bashand — agar enum-e chaharomi be schema ezafe beshe vali inja tone-esh ta'rif nashe, compile error migirad ghabl az inke runtime bug beshavad. Component hich state ya effect nadarad, faghat yek `<Badge>` ba `className`-haye combine-shode (tavassot-e `cn`) va matn-e label barmigardune.

**Tabe va export haye asli:**
`TicketStatusBadge({ status, className })` — component-e React sadeh, hamishe render mikonad (hich null-case nadare, bar khalaf `TicketSlaBadge` ke agar bucket monaseb nabashad `null` barmigardune); `className` optional ast baraye override-e sath-e caller (mesalan margin-e ezafi dar jadval).

**Kojaha estefade mishe va che asari dare:**
`ticket-list.tsx`, `ticket-list-bulk.tsx`, va `app/(app)/tickets/[id]/page.tsx` hameh in badge ro baraye namayesh-e status render mikonand. Agar `STATUS_TONE` yek status-e jadid nadashte bashad, TypeScript compile error mide (`Record<TicketStatus, string>` exhaustive ast) — pas risk-e "badge-e bi-rang ya crash-e runtime" amalan sefr ast, khata zoodtar (build-time) gerefte mishavad.

**Vabastegi ha:**
`Badge` (UI primitive-e moshtarak) baraye consistency-e visual-e badge-ha dar sarasar-e app; `TICKET_STATUS_LABELS_FA` baraye tarjome-ye enum be Farsi bedoon takrar-e hardcode-e matn dar khod-e component; `cn` baraye combine-kardan-e class-haye conditional-e Tailwind bedoon conflict.

**Noktee mohem:**
Hich chiz-e khas nist — component-e kamelan pure va sabet.

---

## `components/tickets/ticket-priority-badge.tsx`

**Kar chie:**
Se export-e mortabet: `TicketPriorityBadge` (badge-e sadeh-e priority), `TicketSlaBadge` (badge-e SLA ke faghat baraye halat-haye `at_risk`/`breached` render mishavad, dar gheyr in soorat `null` barmigardune — "on-track" va "bedoon dueAt" hich badge-i nadarand ta UI shoolughi nashavad), va `isTicketOverdue` (helper-e sadeh-e comparison-e tarikh). `TicketSlaBadge` mostaghiman `computeTicketSlaBucket` (az `services/tickets/sla.ts`, mostanad dar `04-sla-cron.md`) ro seda mizanad — yani in Client/Server-agnostic component MANTIQ-E SLA RO AZ SERVICE MIGIRAD, khodesh mohasebe nemikonad. `ticketSlaBucket` yek wrapper-e sadeh-e export-e mojaddad ast baraye caller-haii ke faghat bucket (na component) mikhahand.

**Tabe va export haye asli:**
`TICKET_DUE_AT_SOURCE_LABELS_FA` — `Record<TicketDueAtSource, string>` (`MANUAL` → "دستی", `SLA` → "از سیاست دپارتمان"); estefade dar `[id]/page.tsx` baraye tooltip.
`TicketPriorityBadge({ priority, className })` — hamishe render mikonad.
`TicketSlaBadge({ dueAt, createdAt, status, className })` — `null` agar bucket na `at_risk` na `breached` bashad (yani on-track ya CLOSED ya bedoon dueAt).
`ticketSlaBucket(dueAt, createdAt, status)` — pass-through be `computeTicketSlaBucket`.
`isTicketOverdue(dueAt)` — `false` agar `dueAt` na bashad; `true` agar dueAt gozashte bashad (comment-e khodesh sarih mige CLOSED ro dar nazar nemigirad — faghat baraye style-e chip, na baraye mantiq-e vaghei-e "overdue").

**Kojaha estefade mishe va che asari dare:**
`ticket-list.tsx`, `ticket-list-bulk.tsx`, `[id]/page.tsx` hameh se tabe-ye avval ro estefade mikonand. Agar `computeTicketSlaBucket` (service) taghir kone, in badge automatic sync mimane chon mostaghim import mikone — hich duplicate-e mantiq inja nist (bar khalaf `ALLOWED_STATUS_TRANSITIONS`).

**Vabastegi ha:**
`computeTicketSlaBucket` az `services/tickets/sla.ts` — chon UI nabayad mantiq-e SLA (window-e at-risk, threshold-e darsad) ro dobare piade kone, service-e vahed source-of-truth ast.

**Noktee mohem:**
`isTicketOverdue` comment-e khodesh sarih mige "CLOSED not considered here — callers only style due chips" — yani agar ticket CLOSED bashad va `dueAt` gozashte bashad, in tabe HANOOZ `true` barmigardune (visual-e signal/ghermez dar UI zaher mishavad) hata age ticket digar "active" nist. In ghasdi ast baraye sadegi-e style, vali agar jaii mantiq-e vaghei-e "overdue-e active" lazem bashad, in tabe monaseb nist — bayad `computeTicketSlaBucket` (ke status ro dar nazar migirad) estefade shavad.

---

## `components/tickets/ticket-timeline.tsx`

**Kar chie:**
Render-e list-e event-haye ticket be soorat-e `<ol>`. Agar khali, payam-e "هنوز رویدادی…" . Har event index-e `T-01`, `T-02`, … migirad (mostaghel az `id`, faghat mabnaye tartib-e array). `formatMeta` sa'ei mikonad `meta` (JSON) ro be string-e khoona tabdil kone: agar `null`/`undefined` → `null` (hich chiz namayesh dade nemishavad); agar object → `JSON.stringify` (raw, bedoon pretty-print ya tarjome-ye Farsi-e kelid-ha — yani user meta-e raw-e English mibinad, masalan `{"from":"OPEN","to":"PENDING"}`); agar primitive → `String(meta)`.

**Tabe va export haye asli:**
Type `TimelineEvent` — shape-e minimal baraye render.
`TicketTimeline({ events })` — component-e React.

**Kojaha estefade mishe va che asari dare:**
`[id]/page.tsx` mostaghim render mikonad ba `ticket.events` (az `ticketDetailInclude`).

**Vabastegi ha:**
`displayUserName`, `formatTicketDate` az `ticket-utils.ts`; `TICKET_EVENT_TYPE_LABELS_FA`.

**Noktee mohem:**
`niaz be barrasi bishtar`: `meta` ba `JSON.stringify` RAW namayesh dade mishavad, na tarjome-shode be Farsi — masalan baraye `STATUS_CHANGED` user chizi shabih-e `{"from":"OPEN","to":"PENDING"}` mibinad be jaye "از باز به در انتظار". In UX-e English-makhlut dar yek arayeshgar-e Farsi ast; behtar bood `formatMeta` az `TICKET_STATUS_LABELS_FA`/`TICKET_PRIORITY_LABELS_FA` baraye tarjome-ye kelid-haye ma'ruf (`from`/`to`/`assignedToId`) estefade mikard.

---

## `components/tickets/ticket-utils.ts`

**Kar chie:**
Helper-haye moshtarak-e UI (na service). `ALLOWED_STATUS_TRANSITIONS` — copy-e UI-only-e `lifecycle.ts` (comment-e sarih dare ke natavan transition-e ezafi ekhtera kard). `formatTicketDate` az `Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" })` estefade mikonad — yani tarikh-e Shamsi-e Farsi ba format-e sabet dar sarasar-e UI. `displayUserName` fallback-chain sadeh: `name` (agar trim-shode gheyr-khali bashad) → `mobile` → `"—"`.

**Tabe va export haye asli:**
`ALLOWED_STATUS_TRANSITIONS` — `Record<TicketStatus, TicketStatus[]>`, estefade dar `status-form.tsx`.
`formatTicketDate(value)` — hamishe string barmigardune (Date ya date-string vorodi mipazirad).
`displayUserName(user)` — hamishe string barmigardune, hich vaght `null`/`undefined` (fallback-e "—" tamin mikone UI khali namane).

**Kojaha estefade mishe va che asari dare:**
Hameh-e component-haye list/detail/timeline (`ticket-list.tsx`, `ticket-list-bulk.tsx`, `ticket-timeline.tsx`, `reassign-form.tsx`, `[id]/page.tsx`, `status-form.tsx`). Agar `formatTicketDate` locale ro avaz kone (masalan be `en-US`), TAMAM-E TARIKH-HA-YE UI-E TICKETS hamzaman avaz mishavand chon in tanha manba-e format ast.

**Vabastegi ha:**
Hich import-e khareji joz type — pure utility file.

**Noktee mohem:**
`niaz be barrasi bishtar` (tekrar baraye ta'kid): in file DUPLICATE-E ASLI-E `ALLOWED` (`lifecycle.ts`) ast. Agar in module bekhad refactor beshavad, behtar ast `lifecycle.ts` khodesh `ALLOWED` ro export kone va in file mostaghiman az anja import kone, be jaye negahdari-e do copy-e dast-i-sync-shavande.
