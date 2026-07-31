# Tickets — replies va bulk actions (ghesmat 3)

In file Sub-group B (replies) va Sub-group C (bulk actions) ra mipoushanad: service, route-e API, va UI-e mortabet. Label-ha kamelan Finglish-an.

## `lib/services/tickets/replies.ts`

**Kar chie:**
Yek tabe-ye vahed baraye sabt-e reply-e ticket. Aval `addTicketReplySchema.safeParse` — agar fail, `TicketServiceError` ba code `VALIDATION`. Ba'd tamam-e amaliyat dakhel-e yek `$transaction` anjam mishavad: `findTicketById` (agar `null`, `NOT_FOUND`), `canViewTicket` check (agar false, `FORBIDDEN` — TAVAJJOH: hich permission-e JODAGANE-YE "reply" nist, agar user betavane ticket ro BEBINE, mitoone ham JAVAB BEDE — RBAC-e reply hamun RBAC-e didan ast, na yek action-e mostaghel), `createTicketReplyRecord` (sabt-e radif-e reply), `appendComment` (sabt-e event-e `COMMENT_ADDED` ba `meta.replyId`), va dar akhar `findTicketById` dobare baraye bargardundan-e ticket-e kamel (ba replies-e be-roz-shode) baraye caller. Ba'd az transaction, agar ticket mojood bashad, `notifyTicketReply` (fire-and-forget, khaarej az transaction — chon notification NABAYAD ticket-e movafagh ra rollback kone agar khodesh khata bede).

**Tabe va export haye asli:**
`addTicketReply(actor, ticketId, raw)` — movafagh → `Ticket` kamel (ba `ticketDetailInclude`, shamel-e reply-e taze-sabt-shode); shekast → `TicketServiceError` ba code `VALIDATION`/`NOT_FOUND`/`FORBIDDEN`.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/tickets.ts` (`addTicketReplyAction`) va `app/api/tickets/[id]/replies/route.ts` (`POST`) mostaghiman seda mizanand. Agar `canViewTicket` be jaye check-e "didan" check-e "reply" avaz beshe, raftar-e feli (har-ki-mibine-mitoone-javab-bede) taghir mikonad — in yek tasmim-e tarahi-e ghasdi ast ke bayad ba doghat hefz shavad agar ba'dan permission-e jodagane-ye reply lazem shod.

**Vabastegi ha:**
`canViewTicket` az `crm/visibility.ts` — chon reply be jaye permission-e khodesh, az permission-e "view" estefade mikonad (design-e sadeh-shode). `createTicketReplyRecord`, `findTicketById` az `repository.ts`. `appendComment` az `events.ts`. `notifyTicketReply` az `notify.ts`.

**Noktee mohem:**
`attachmentPath`/`attachmentName` dar schema (`addTicketReplySchema`) do field-e MOSTAGHEL-E OPTIONAL hastand — hich validation-i vojood nadarad ke enforce kone in do ba HAM biayand (masalan agar `attachmentName` bedun `attachmentPath` ferestade beshe, service in ra bedoon khataa mipazirad va sabt mikonad). `niaz be barrasi bishtar`: agar UI (`reply-form.tsx`, khoonde dar zir) fe'lan hich UI baraye upload-e attachment NADARAD (faghat `body` miferestad), pas in do field dar amal HICH VAGHT AZ UI-E ASLI POR NEMISHAVAND — shayad baraye yek integration-e digar (mesle widget-e website) dar nazar gerefte shode ke mostaghim API ro seda mizanad, vali dar UI-e portal-e dakheli path-e upload-e file baraye reply vojood nadarad.

---

## `app/api/tickets/[id]/replies/route.ts`

**Kar chie:**
Yek `POST` sadeh baraye sabt-e reply-e jadid roo-ye yek ticket-e mojazi, ba hamun sabk-e chahar route-e digar-e `app/api/tickets/**`. Aval `requireApiActor()` seda zade mishavad — agar login nabashad, mostaghiman `authResult.response` (401) barmigardune bedoon reach kardan be badneh-ye handler. Agar auth movafagh bashad, dakhel-e `try/catch`, `context.params` `await` mishavad ta `id` biroon bekeshe, ba'd body-e JSON (`request.json()`) khoonde mishavad va `addTicketReplySchema.safeParse(body)` ejra mishavad — in validation-e SATH-E API ast, GHABL AZ seda zadan-e service ke DOBARE hamun schema ro parse mikonad dakhel-e khodesh (do-laye redundant-e amdi baraye defense-in-depth, hamun pattern-e baghiye-ye route-ha). Agar `parsed.success` false bashad, mostaghiman (bedoon `ticketErrorResponse`) yek `NextResponse.json` ba `{ error: "VALIDATION", message: "..." }` va status 400 barmigardad — in payam DAST-I ast, az `ERROR_MESSAGES_FA` NAMIAD. Agar parse movafagh bashad, `addTicketReply(authResult.actor, id, parsed.data)` seda zade mishavad ke khodesh `NOT_FOUND` (ticket vojood nadare) ya `FORBIDDEN` (agar `canViewTicket` false bashad) mitavanad throw kone; in do halat dar `catch` gerefte shode va be `ticketErrorResponse` pass mishavand ta status-e monaseb tolid shavad.

**Tabe va export haye asli:**
`POST(request, context)` — success → `{ ticket }` (201, ba `ticketDetailInclude` va replies-e be-roz-shode shamel-e reply-e taze); validation-e Zod fail → 400 dast-i (bedoon `ticketErrorResponse`); `NOT_FOUND`/`FORBIDDEN` (az service) → mapped status tavassot-e `ticketErrorResponse`; error-e gheyr-montazere → 500-e generic.

**Kojaha estefade mishe va che asari dare:**
Ehtemalan integration-e khareji ya mobile az in route baraye ersal-e reply estefade mikonand; UI-e asli-e web (`reply-form.tsx`) az `addTicketReplyAction` (Server Action) estefade mikonad, na in route mostaghiman. Agar in route hazf beshe, hich chiz dar web-app khodesh na-kar mishavad (chon UI az Server Action miguzarad va masir-e mostaghel-e khodesh ro dare), vali API-e mostaghel az integration-e khareji ghat mishavad va an client-e khareji digar namitavanad reply besazad.

**Vabastegi ha:**
`requireApiActor`, `ticketErrorResponse` az `lib/api/tickets.ts` — chon in route bayad response-e JSON-e HTTP bede, na throw/redirect-e sabk-e Server Action. `addTicketReply` az `replies.ts` — mantiq-e vaghei-e transaction va notify dar service ast, route faghat orchestration-e HTTP mikonad. `addTicketReplySchema` az `validations/tickets.ts` — hamun schema ke service dakhelesh dobare estefade mikonad, ta shape-e vorodi dar do laye yeksan bashad.

**Noktee mohem:**
Hich chiz-e khas-e in route nist — sabk-e sabet-e sarasar-e module (validation dast-i + delegate be service).

---

## `components/tickets/reply-form.tsx`

**Kar chie:**
Client Component-e sadeh baraye ersal-e reply. State-e local `body` faghat text-e sadeh ast (HICH FIELD-E ATTACHMENT DAR UI NIST — bebin Noktee mohem-e `replies.ts`). `onSubmit` `addTicketReplyAction(ticketId, { body })` seda mizanad; movafaghiat baes mishavad `body` pak beshe (`setBody("")`) va `router.refresh()` (baraye load-e reply-e jadid dar list-e `TicketReplies`, chon Server Action khodesh state-e client-e list ro update nemikonad).

**Tabe va export haye asli:**
`ReplyForm({ ticketId })` — component-e React; hich bargasht-e "value", faghat side-effect-e refresh.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/tickets/[id]/page.tsx` HAMISHE render mikonad (bar khalaf `StatusForm`/`ReassignForm` ke mashroot be permission hastand) — chon `canViewTicket` dar `[id]/page.tsx` az ghabl (dar `getTicket`) check shode, agar user safhe ro bebinad, ejaze-ye reply dadan ham dare (hamun coupling-e `replies.ts`).

**Vabastegi ha:**
`addTicketReplyAction`; UI primitives (`Alert`, `Button`, `FormField`).

**Noktee mohem:**
Chon in component hich field-e attachment nadare, do field-e `attachmentPath`/`attachmentName` dar schema/service DAR AMAL AZ IN MASIR HICH VAGHT POR NEMISHAVAND — code-e marbut be attachment dar `replies.ts` va `repository.ts` (`createTicketReplyRecord`) dead-path-e ehtemali ast az did-e in UI-e khas (mumken ast masir-e digar-i, masalan future feature ya API-e khareji, in ra estefade kone).

---

## `components/tickets/ticket-replies.tsx`

**Kar chie:**
Render-e sadeh-e list-e reply-ha be soorat-e `<ul>`. Agar khali, payam-e "هنوز پاسخی ثبت نشده است." Har reply index `R-01`, `R-02`, … migirad. Agar `attachmentName` mojood bashad, yek khat-e "پیوست: {name}" namayesh dade mishavad — TAVAJJOH: in FAGHAT ESM-E FILE RA NESHOON MIDAHAD, HICH LINK-E DOWNLOAD/HREF NADARAD (bedoon `attachmentPath` be soorat-e link) — pas hata agar attachment-e vaghei sabt beshe (az masir-e digar-e ghayr az `reply-form.tsx`), user dar UI namitavanad an ra download kone, faghat esm-e file ra mibinad.

**Tabe va export haye asli:**
Type `ReplyItem` — shape-e minimal baraye render.
`TicketReplies({ replies })` — component-e React.

**Kojaha estefade mishe va che asari dare:**
`[id]/page.tsx` mostaghim render mikonad ba `ticket.replies`.

**Vabastegi ha:**
`displayUserName`, `formatTicketDate` az `ticket-utils.ts`.

**Noktee mohem:**
`niaz be barrasi bishtar`: `attachmentName` namayesh dade mishavad vali `attachmentPath` (ke bayad baraye link-e download estefade shavad) DAR UI HICH VAGHT ESTEFADE NEMISHAVAD. Agar attachment-e vaghei az yek masir-e digar (API-e khareji) sabt shavad, user-e portal-e dakheli faghat esm-e file ro mibinad bedoon rah-e download-e mostaghim az in component.

---

## `lib/services/tickets/bulk.ts`

**Kar chie:**
Yek loop-e sequential (na parallel) rooye `ticketIds` ke baraye har ticket, action-e monaseb (`reassignTicket` ya `updateTicketStatus`) ro seda mizanad va nataij ro jam mikonad. `ERROR_MESSAGES_FA` yek COPY-E SEVOM (bebin `02-actions-api-ui-core.md`, Noktee mohem-e `lib/api/tickets.ts`) az payam-haye Farsi ast — in copy FAGHAT SHESH KELID DARE (bedoon `UNAUTHORIZED`/`INTERNAL`) va matn-e ba'zi kelid-ha JOZ'AN MOTEFAVET AST (masalan `VALIDATION` inja "اطلاعات نامعتبر است." dar barabar-e "اطلاعات واردشده نامعتبر است." dar do file-e digar). `assertBulkAccess` yek check-e RBAC-e SATH-E BALA anjam midahad GHABL AZ LOOP: agar `action === "REASSIGN"`, `canReassignTicket` check mishavad; DAR GHEYR IN SOORAT (yani `SET_STATUS` ya `CLOSE`) `canMutateTicketStatus` check mishavad — in check YEKBAR BARAYE KOL-E BATCH ANJAM MISHAVAD, NA PER-TICKET (bar khalaf `canViewTicket` ke dar khod-e `reassignTicket`/`updateTicketStatus` per-ticket check mishavad). `bulkTicketAction` badan `uniqueIds` (`[...new Set(...)]`) misazad ta ID-haye tekrari dobare pardazesh nashavand (jelogiri az do-bar-notify-shodan agar user ashtebahi yek ID ro do bar select kone). Loop-e `for...of` (SEQUENTIAL, NA `Promise.all`) har ticket ro joda-gane try/catch mikonad: movafagh → `succeeded++`; shekast → be `failed[]` ezafe mishavad (BA `mapError` ke error ro be `{ id, code, message }` tabdil mikonad) VA LOOP ADAME PEYDA MIKONAD (yek ticket-e na-movafagh baghiye ro fail nemikonad — "best-effort batch").

**Tabe va export haye asli:**
Type `BulkTicketFailure` — `{ id, code, message }`.
Type `BulkTicketActionResult` — `{ total, succeeded, failed: BulkTicketFailure[] }`.
`bulkTicketAction(actor, raw)` — validation fail → throw `TicketServiceError` (VALIDATION) BEFORE ANY PER-TICKET PROCESSING (kol-e batch fail mishavad agar shape-e kolli ghalat bashad); RBAC fail (`assertBulkAccess`) → throw FORBIDDEN BEFORE ANY PER-TICKET PROCESSING; agar in do marhale ro rad kone, HAMISHE yek natije-ye `BulkTicketActionResult` barmigardune (hich throw-e digar), hata agar HAME-YE ticket-ha fail beshavand (`succeeded: 0`, `failed: [...]`) — caller bayad `failed.length` ro check kone, na exception.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/tickets.ts` (`bulkTicketActionAction`) mostaghiman seda mizanad — HICH ROUTE-E API-E JODAGANE BARAYE BULK NIST (bar khalaf create/status/reassign ke har kodum route-e khodeshan ro daran), yani bulk FAGHAT AZ TARIGH-E SERVER ACTION dar dastres ast, na REST. `ticket-list-bulk.tsx` UI-e in ra render mikonad. Agar `uniqueIds` dedup-e khodesh ro az dast bede, select-e tekrari-e UI (gar-che dar amal UI az `Set` estefade mikonad pas tekrar-e client-side gheyr-momken ast) mitoone notify-e do-bar bezanad.

**Vabastegi ha:**
`bulkTicketActionSchema` — validation-e discriminated union. `canMutateTicketStatus`, `canReassignTicket` az `crm/visibility.ts`. `reassignTicket`, `updateTicketStatus` az `tickets.ts` — in service HICH MANTIQ-E MOSTAGHEL-E KHODESH NADARAD, faghat orchestration-e loop ru-ye service-haye mojood ast (reuse-e kamel, hich duplicate-e business-logic).

**Noktee mohem:**
`niaz be barrasi bishtar` (do mored):
1. Loop SEQUENTIAL ast (na `Promise.all`) — baraye 50 ticket (max-e schema), in yani 50 transaction-e MOSTAGHEL-E SEQUENTIAL ke har kodum khodesh `$transaction` jodagane dare (dakhel-e `reassignTicket`/`updateTicketStatus`) — performance-e bulk-e bozorg mitoone kond bashad (bedoon batching-e vaghei dar DB-level), vali in tradeoff-e ghasdi-e sadeh-boodan-e error-isolation ast (agar parallel bashad, native Promise.allSettled lazem bood baraye hamun isolation).
2. `assertBulkAccess` FAGHAT YEKBAR baraye KOL-E ACTION check mishavad, NA per-ticket. Agar action `REASSIGN` bashad, `canReassignTicket(actor)` (permission-e GLOBAL, na scoped be ticket-e khas) check mishavad — vali khod-e `reassignTicket` DAKHEL-E LOOP baz ham `canViewTicket` per-ticket check mikonad (defense-in-depth dorost hefz shode), pas amniyat-e vaghei hanooz safe ast, faghat error-e "FORBIDDEN kolli" zoodtar (ghabl az loop) sabt mishavad agar user ASLAN ejaze-ye reassign nadashte bashad, dar barabar-e "FORBIDDEN per-ticket" agar ejaze-ye kolli dashte bashad vali per-ticket (masalan `canViewTicket`) rad shavad — in do noe FORBIDDEN mote-favet hastand vali karbar (`bulkTicketActionAction`) faghat yek shekl-e error mibine dar `failed[]`.

---

## `components/tickets/ticket-list-bulk.tsx`

**Kar chie:**
Client Component-e list-e ticket-ha HAMRAH BA checkbox-haye bulk-select va control-e amaliyat-e groohi — jaygozin-e vaghei-e `TicketList` dar UI-e feli (bebin `02-actions-api-ui-core.md`, Noktee mohem-e `ticket-list.tsx`). `showBulk` (`canBulkStatus || canBulkReassign`) tasmim migirad column-e checkbox va panel-e control namayan bashad ya na. `selected` (`Set<string>`) state-e local-e ID-haye entekhab-shode ast; `toggleAll`/`toggleOne` modiriat mikonand. `scopedOperators` (`useMemo`) — hamun pattern-e `reassign-form.tsx`, operator-ha ro be department-e entekhab-shode-e feli filter mikonad. `runBulk(action, extra)` payload-e monaseb-e discriminated-union-e schema ro misazad bar asas-e `action` (`CLOSE` faghat `ticketIds`; `SET_STATUS` `status` + extra; `REASSIGN` `departmentId`+`assignedToId`), `bulkTicketActionAction` seda mizanad, va natije ro be `message` (Farsi, amar-e `succeeded`/`total`/`failed`) tabdil mikonad. Movafaghiat → `selected` pak mishavad va `router.refresh()`.

**Tabe va export haye asli:**
`TicketListBulk({ tickets, emptyMessage, canBulkStatus, canBulkReassign, departments, operators })` — component-e React; jadval-e KAMEL (HAMAN sotoun-haye `TicketList`) ba EZAFE-SHODAN-E checkbox-column va panel-e bulk-control.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/tickets/page.tsx` in ro be jaye `TicketList` render mikonad (`TicketList` khodesh render nemishavad dar hich page-i — bebin `02-...`). Agar `TICKET_STATUS_LABELS_FA`/`TICKET_SOURCE_LABELS_FA` avaz beshavand, in jadval automatic sync mimane chon mostaghim import mikone.

**Vabastegi ha:**
`bulkTicketActionAction`; `OperatorOption` (type az `reassign-form.tsx`); `TicketListItem` (type az `ticket-list.tsx` — TANHA JAYI KE IN TYPE AZ AN FILE VAGHEAN ESTEFADE MISHAVAD).

**Noktee mohem:**
`niaz be barrasi bishtar` (tekrar-e ta'kid-shode az `02-...`): in file JADVAL-E KAMEL-E `TicketList` ra COPY-PASTE KARDE (hamun 8 sotoun, hamun badge-ha, hamun format-e tarikh) BA EZAFE-SHODAN-E CHECKBOX. Agar sotoun-e jadid ezafe shavad ya style-e sotoun-e mojood avaz shavad, do file (`ticket-list.tsx` va `ticket-list-bulk.tsx`) bayad DAST-I HAMZAMAN SYNC BESHAVAND — hich shared sub-component (masalan `TicketTableRow`) baraye jelogiri az in duplicate vojood nadarad. Ham-chenin `payload as Parameters<typeof bulkTicketActionAction>[0]` (type-cast-e dast-i) neshan mide discriminated-union-e ternary dar `runBulk` be andaze-ye kafi narrow nemishe baraye TypeScript, pas developer majbur shode az `as` estefade kone — agar shape-e schema avaz beshe, in cast silently WRONG mimane bedoon compile error.
