# Messenger — actions, API routes, validations, constants (ghesmat 3)

In file-ha laye-e "delivery"-e Messenger hastan: Server Actions baraye form-haye admin, tamam-e API route-haye REST-e messenger, Zod schema-ha, constant-haye Farsi, va helper-e moshtarek-e API. Label-ha kamelan Finglish-an.

## `lib/actions/messenger.ts`

**Kar chie:**
Panj Server Action baraye UI-e admin-e messenger (`/admin/messenger` va zir-safheh-hash) — hich yeki az inha baraye masir-e staff (inbox/thread/send-message) estefade nemishavad, chon anha az API route mostaghim `fetch` mikonand. `"use server"` dar bala-ye file ast. `FA` yek map-e sabet az error code be payam-e Farsi ast (mosha-be `lib/api/messenger.ts` — do copy-e joda, na shared). `conflictFa(message)` payam-e ingilisi-e daghigh-e `MessengerServiceError` ra bررسi mikonad (`.includes(...)`) ta CONFLICT-haye mokhtalef (already-member, omnipresence, department-cant-deactivate, already-inactive) payam-e Farsi-e daghigh-tar bedahand — in coupling-e string-matching shekananast agar payam-e error dar service taghir konad. `mapError` markazi ast: `UnauthorizedError` → UNAUTHORIZED, `MessengerServiceError` → code+message, digar khataha → log + INTERNAL. `actor()` `requireAuth()` seda mizanad va `Actor`-e minimal (id, role, appRoleId) misaze. `revalidateMessenger(roomId?)` `revalidatePath` roo `/admin/messenger` va (agar bashad) `/admin/messenger/[roomId]` seda mizanad ta Server Component-haye admin ba'ad az mutation taze render shavand. `createMessengerRoomAction` khas ast: agar movafagh bashad, `redirect(/admin/messenger/${id})` mikonad (na return-e ok) — Next.js `redirect` throw mikonad, pas in dar biroon-e `try/catch` anjam mishavad ta `mapError` an throw-e khas ra "khata" hesab nakonad.

**Tabe va export haye asli:**
Type `MessengerActionResult` (`{ ok: true, data? } | { ok: false, code, message }`). `createMessengerRoomAction(raw)` — success → redirect (hich return-e ma'moli nadarad dar masir-e movafagh); failure → result. `updateMessengerRoomAction(roomId, raw)`, `deactivateMessengerRoomAction(roomId)`, `addMessengerRoomMemberAction(roomId, raw)`, `removeMessengerRoomMemberAction(roomId, userId)` — hameye inha `MessengerActionResult` barmigardanand.

**Kojaha estefade mishe va che asari dare:**
`MessengerRoomForm` (create), `MessengerRoomUpdateForm` (update), `MessengerRoomDeactivateButton` (deactivate), `MessengerRoomMemberPanel` (add/remove member) — hameye component-haye "use client" dar `components/messenger/`. Agar `revalidateMessenger` seda nashavad ba'ad az mutation, UI-e admin (Server Component) data-ye kohne neshan midahad ta refresh-e dasti/navigation.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` (auth/session). Service-haye `createChatRoom`, `updateRoom`, `deactivateRoom`, `addMember`, `removeMember`. `MessengerServiceError` (errors). Validation schema-ha (`adminCreateChatRoomSchema`, `chatRoomMemberSchema`, `updateChatRoomSchema`).

**Noktee mohem:**
`createMessengerRoomAction` az `adminCreateChatRoomSchema` estefade mikonad (faghat GROUP/CHANNEL) na `createChatRoomSchema`-e omumi-tar (ke DEPARTMENT ra ham mipazirad dar type vali service reject mikonad) — in dogana-gi-e schema amdi ast ta form-e admin hich vaght DEPARTMENT ra be onvan gozine peyshnahad nadahad.

---

## `lib/validations/messenger.ts`

**Kar chie:**
Hameye Zod schema-haye vorodi-e Messenger dar yek file — hich validation-e parakande dar service/API nist, hame az inja miayand. `createChatRoomSchema` (omumi, `kind` shamel-e `DEPARTMENT` ham mishavad — chon type-level bayad ejaze bedahad, vali `create.ts` khodesh runtime reject mikonad) dar barabar `adminCreateChatRoomSchema` (faghat `GROUP`/`CHANNEL`, mostaghim baraye form-e admin) — do schema-ye jodagane baraye do masir-e mokhtalef (API-e omumi vs. UI-e admin). `updateChatRoomSchema` az `.refine()` estefade mikonad ta bedun-e hich field (nه `nameFa` nه `postPolicy`) reject shavad — bدون in, `update()` mitunest ye no-op-e khali bepazirad. `chatRoomMemberSchema`/`removeChatRoomMemberSchema` har do faghat `{ userId: cuid }` hastand (do esm-e joda baraye khaniayi, shape-e yeksan). `sendMessageSchema.body` trim+min(1)+max(10000). `markReadSchema.upToMessageId` cuid.

**Tabe va export haye asli:**
`createChatRoomSchema`, `adminCreateChatRoomSchema`, `updateChatRoomSchema`, `chatRoomMemberSchema`, `removeChatRoomMemberSchema`, `sendMessageSchema`, `markReadSchema` — hameh Zod object. Type-ha: `CreateChatRoomInput`, `AdminCreateChatRoomInput`, `UpdateChatRoomInput`, `SendMessageInput`, `MarkReadInput` (`z.infer`).

**Kojaha estefade mishe va che asari dare:**
Service-haye `rooms/create.ts` (`createChatRoomSchema`), `rooms/update.ts` (`updateChatRoomSchema`), `rooms/members.ts` (`chatRoomMemberSchema`), `messages/send.ts` (`sendMessageSchema`), `messages/receipts.ts` (indirectly, `markReadSchema` az API route). API route-ha (`rooms/route.ts`, `rooms/[id]/route.ts`, `rooms/[id]/messages/route.ts`, `rooms/[id]/members/route.ts`, `rooms/[id]/read/route.ts`) mostaghim `.safeParse` mizanand ghabl az seda-zadan-e service — yani validation dobar anjam mishavad (API layer ba `safeParse` baraye 400-e sarih, service layer ba `.parse` baraye internal safety). `lib/actions/messenger.ts` `adminCreateChatRoomSchema`/`chatRoomMemberSchema`/`updateChatRoomSchema` ra mostaghim estefade mikonad.

**Vabastegi ha:**
`zod` faghat.

**Noktee mohem:**
`createChatRoomSchema` va `adminCreateChatRoomSchema` type-level joda hastand vali overlap-e ziadi darand — agar field-e jadidi (masalan `description`) faghat be yeki ezafe shavad, do masir (API-e omumi vs. Action-e admin) mitavanand shape-haye divergent bepazirand.

---

## `lib/constants/messenger.ts`

**Kar chie:**
Label-haye Farsi-e sabet baraye enum-haye Messenger, va yek helper-e "role-e omnipresence". `CHAT_ROOM_KIND_LABELS_FA` (DEPARTMENT→دپارتمان, GROUP→گروه, CHANNEL→کانال). `CHAT_POST_POLICY_LABELS_FA` (ALL_MEMBERS→همه اعضا, ADMINS_ONLY→فقط مدیران). `CHAT_MEMBER_ROLE_LABELS_FA` (MEMBER→عضو, ADMIN→مدیر) — in `as const` ast, na `Record<ChatMemberRole,...>` mesle do-taye avval (kamی asymmetric dar typing, vali functionally hamun). `isOmnipresenceMemberRole(role)` faghat check mikonad role (string) `OPERATIONS_MANAGER` ya `SUPER_ADMIN` bashad — copy-e UI-safe-e hamun mantegh ke dar `lib/services/messenger/rooms/members.ts` (`isOmnipresenceRole`) va `sync-department.ts` (`protectedIds`) be shekl-haye mokhtalef takrar shode.

**Tabe va export haye asli:**
`CHAT_ROOM_KIND_LABELS_FA`, `CHAT_POST_POLICY_LABELS_FA`, `CHAT_MEMBER_ROLE_LABELS_FA` — Record-haye sabet. `isOmnipresenceMemberRole(role: string): boolean`.

**Kojaha estefade mishe va che asari dare:**
Component-haye UI (`MessengerInboxList`, `MessengerThread`, `MessengerRoomTable`, `MessengerRoomAdminPage`) label-ha ra az inja migirand ta hich hardcode-e Farsi-ye parakande dar JSX nabashad. `MessengerRoomMemberPanel` `isOmnipresenceMemberRole` ra estefade mikonad ta dokme-ye "حذف" ra baraye ops-manager/super-admin ghair-fa'al konad — in faghat UX ast, guard-e vaghei server-side dar `removeMember` (`isOmnipresenceRole`) ast.

**Vabastegi ha:**
Type-haye `ChatPostPolicy`/`ChatRoomKind` az `@prisma/client`.

**Noktee mohem:**
`isOmnipresenceMemberRole` inja faghat UI-hint ast — hazf-e in tabe amniyat ra nemishekanad (server hamishe dobare check mikonad), faghat UX-e "chera nemitunam hazf konam" ra badtar mikonad.

---

## `lib/api/messenger.ts`

**Kar chie:**
Do helper-e moshtarek baraye hameye API route-haye `app/api/messenger/**` ta har route natavanad auth/error-handling-e khodesh ra az sefr benevisad. `requireApiActor()` mostaghim `auth()` (Auth.js session) migirad — agar `session.user.id` nabashad, 401 UNAUTHORIZED. Agar bashad, `loadActiveSessionUser(session.user.id)` seda mizanad (freshness-e DB, hamun pattern-e Auth) — agar user digar `isActive` nabashad, hamchenan 401 (na 403), chon "digar authenticated hesab nemishavad". Movafagh → `{ ok: true, actor: { id, role, appRoleId } }`, in Actor shape dar sarasar-e Messenger service-ha estefade mishavad. `messengerErrorResponse(error)` `MessengerServiceError` ra be status-e HTTP-e monaseb map mikonad: NOT_FOUND→404, FORBIDDEN→403, CONFLICT→409, VALIDATION/DEPARTMENT_NOT_FOUND/ROOM_INACTIVE→400, digar→500; payam-e Farsi az `ERROR_MESSAGES_FA` (copy-e joda, na shared ba `lib/actions/messenger.ts`). Khataha-ye nashenakhte log mishavand (`console.error("[messenger.api]", ...)`) va 500-e generic barmigardanand.

**Tabe va export haye asli:**
`requireApiActor()` — union-type: `{ ok: true, actor: Actor } | { ok: false, response: NextResponse }` (caller bayad `if (!authResult.ok) return authResult.response;` bezanad — pattern-e sabet dar hameye 11 route). `messengerErrorResponse(error): NextResponse`.

**Kojaha estefade mishe va che asari dare:**
Hameye 11 API route dar `app/api/messenger/**` az har do tabe estefade mikonand (`requireApiActor` dar khat-e avval-e har handler, `messengerErrorResponse` dar `catch`). Agar `requireApiActor` digar `loadActiveSessionUser` seda nazanad (faghat `auth()` bebineh), user-e deactivate-shode ke hanooz JWT-e edge-esh zende ast mitune API-haye messenger ra seda bezanad — hamun class-e mas'ale ke `middleware.ts` (Auth module) tozih dade.

**Vabastegi ha:**
`auth` (Node Auth.js, `@/auth`). `loadActiveSessionUser` (auth/active-user). `MessengerServiceError` (errors).

**Noktee mohem:**
Payam-haye `ERROR_MESSAGES_FA` inja va `FA` dar `lib/actions/messenger.ts` do copy-e joda hastand ba mapping-e mosha-be vali na daghighan yeksan (masalan `conflictFa` faghat dar action-ha vojood dare, inja CONFLICT hamishe payam-e sabet-e generic dare) — agar behbud-e message-e CONFLICT bekhahad add shavad, bayad dar API route ham jداgane ezafe shavad.

---

## `app/api/messenger/inbox/route.ts`

**Kar chie:**
`GET /api/messenger/inbox` — endpoint-e asli-e client-side polling baraye sidebar-list-e room-ha. `dynamic = "force-dynamic"` (hich cache-e Next.js, chon per-user ast). `requireApiActor` avval; agar fail, response-e 401 mostaghim barmigardad. `take`/`skip` az query-string parse mishavand (`take` maximal 100 default 50). `listInboxForActor` seda zade mishavad va natijeh ba header `Cache-Control: private, no-store` barmigardad (jelogiri az cache-e browser/CDN chon data-ye per-user hast).

**Tabe va export haye asli:**
`GET(request)` — Next.js Route Handler; response `{ rooms: MessengerInboxItemDto[] }`.

**Kojaha estefade mishe va che asari dare:**
`MessengerInboxList` (client) in ra `fetch` mikonad dar mount, dar taghir-e `pathname`, va dar `window focus`. `app/(app)/messenger/page.tsx` (Server Component) khodesh mostaghim `listInboxForActor` seda mizanad baraye initial render — in route faghat baraye refresh-e client-side (bدون full page reload) estefade mishavad.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse` (lib/api/messenger). `listInboxForActor` (rooms/inbox).

**Noktee mohem:**
Hich WebSocket/SSE dar in domain nist — "real-time" budan-e inbox faghat via polling-e event-based (focus, pathname change) va polling-e periodic-e 8 sanie dar thread (na inja) shabih-sazi mishavad.

---

## `app/api/messenger/unread-count/route.ts`

**Kar chie:**
`GET /api/messenger/unread-count` — faghat ye adad barmigardune, baraye badge-e kolli-ye sidebar (na per-room, hamun adad-e jame'-e hameye room-haye actor). `dynamic = "force-dynamic"` ta hich cache-e Next.js in response-e per-user ra negah nadarad. `requireApiActor` avval seda zade mishavad; agar session/user zende nabashad, 401 mostaghim barmigardad. Ba'd `assertMessengerAccess(authResult.actor)` (permission check-e explicit, agarche `getUnreadCount` khodesh permission check nadarad — pas in route bayad khodesh in guard ra bezanad, bar khalaf route-haye digar ke authorization ra kamelan be service vagozar mikonand). Dar akhar `getUnreadCount(actor.id)` seda zade mishavad va natijeh ba header `Cache-Control: private, no-store` barmigardad ta browser/CDN in adad-e mokhtas-e user ra cache nakonand.

**Tabe va export haye asli:**
`GET()` — response `{ count: number }`.

**Kojaha estefade mishe va che asari dare:**
`MessengerUnreadBadge` (client component dar sidebar) in ra `fetch` mikonad dar mount/focus/pathname-change. `app/(app)/layout.tsx` initial count ra az `getMessengerUnreadCountForRequest` (Server-side, cached) migirad, na az in route.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `getUnreadCount` (messages/receipts). `assertMessengerAccess` (permissions) — mostaghim import shode, jodagane az service-haye digar ke khodeshan in check ra darand.

**Noktee mohem:**
`getUnreadCount` khodesh hich permission assertion nadarad (service-e "pure query") — in route amdan `assertMessengerAccess` ra khodesh explicit seda mizanad, bar khalaf baghiye route-ha ke authorization ra be service vagozar mikonand.

---

## `app/api/messenger/presence/route.ts`

**Kar chie:**
`GET /api/messenger/presence?userIds=a,b,c` — batch presence lookup baraye namayesh-e online/offline-e ham-otaghi-ha dar thread. `requireApiActor` → `assertMessengerAccess`. `userIds` az comma-separated string parse, trim, filter-e khali, va `slice(0, MAX_BATCH=50)` — hamishe maximal 50 id, hattا agar client bishtar bخواhad. Agar be'ad az filter khali bashad, 400 VALIDATION barmigardune. `getPresenceBatch(userIds)` seda zade mishavad.

**Tabe va export haye asli:**
`GET(request)` — response `{ presence: PresenceDto[] }`.

**Kojaha estefade mishe va che asari dare:**
`MessengerThread` in ra `fetch` mikonad (initial + polling-e 8 sanie) ba `userIds` = list-e `participants`-e room. Agar `MAX_BATCH` afzayesh peyda konad, room-haye por-jam'iyat momken ast query-e sangin-tar bezanand — feli 50 mahdud ast.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `assertMessengerAccess`. `getPresenceBatch` (presence).

**Noktee mohem:**
Hich check-e "in userIds ozv-e hamun room hastand ya na" vojood nadarad — har user-e login-shode-ba-messenger-access mitune presence-e har user-e digari (be ezaye id) bebinad, chon presence khodesh data-ye hassas nist (faghat online/offline+lastSeen).

---

## `app/api/messenger/presence/heartbeat/route.ts`

**Kar chie:**
`POST /api/messenger/presence/heartbeat` — client har 30 sanieh (vaghti tab visible ast) in ra seda mizanad ta `UserPresence.status/lastSeenAt` be-rooz shavad. `dynamic = "force-dynamic"` chon response per-user ast va hich vaght nabayad cache shavad. Aval `requireApiActor()` seda zade mishavad ta session/user-e zendeh tayid shavad (401 agar nabashad), ba'd `assertMessengerAccess` permission-e `messenger.read` ra check mikonad (agar user dastresi be Messenger nadashte bashad, heartbeat-esh ham reject mishavad — mantegh nadarad presence-e kesi ke aslan Messenger nemibinad set shavad). Dar akhar `heartbeat(actor.id)` seda zade mishavad ke DB ra upsert mikonad va status-e taze-e derived (`ONLINE` ya `OFFLINE`) ra barmigardune. Body-e request khali ast — hich payload niaz nist, chon actor-id az session miayad na az body.

**Tabe va export haye asli:**
`POST()` — response `{ presence: PresenceDto }`.

**Kojaha estefade mishe va che asari dare:**
`MessengerHeartbeat` (component-e "invisible", faghat effect) az `MessengerLayout` (layout-e kolle `/messenger/**`) mount mishavad va in endpoint ra seda mizanad. Agar in component az layout hazf shavad, hich user-i digar "online" hesab nemishavad va hameye presence-ha ba'ad az 2 daghigheh OFFLINE mimanand.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `assertMessengerAccess`. `heartbeat` (presence).

**Noktee mohem:**
In endpoint faghat dar masir-haye zir-e `/messenger/**` seda zade mishavad (layout-e mahdud) — safheh-haye admin-e messenger (`/admin/messenger/**`) hich heartbeat nemifrestand, pas admin-e sirf-nazer momken ast "OFFLINE" neshan dade shavad hattа agar dar hamun lahzeh dar site hozur dashte bashad.

---

## `app/api/messenger/rooms/route.ts`

**Kar chie:**
Do method: `GET` list-e room-haye actor (via `listRoomsForActor`, hamun pagination-e `take`/`skip` mesle inbox), `POST` sakht-e room-e jadid (omumi, ba `createChatRoomSchema` — yani DEPARTMENT type-level mojaz ast vali `createChatRoom` service runtime reject mikonad agar kind DEPARTMENT bashad). `POST` `safeParse` mikonad va agar fail, 400 VALIDATION-e sarih (bدون tafsil-e Zod error dar response — faghat payam-e generic Farsi) barmigardune. Movafagh → 201 + `{ room }`.

**Tabe va export haye asli:**
`GET(request)`, `POST(request)`.

**Kojaha estefade mishe va che asari dare:**
Hich UI-e daroon-e project mostaghim in `POST`-e API-e omumi ra seda nemizanad — form-e admin az Server Action (`createMessengerRoomAction`) estefade mikonad, na in route. In route ehtemalan baraye future/integration-e biruni (masalan mobile app ya sistem-e sevom) negah dashte shode.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `createChatRoom` (rooms/create). `listRoomsForActor` (rooms/list). `createChatRoomSchema` (validations).

**Noktee mohem:**
`POST` inja `createChatRoomSchema` (omumi) estefade mikonad, na `adminCreateChatRoomSchema` — pas ye caller-e API mostaghim (na az UI) mitune `kind: DEPARTMENT` bفrestad, vali service (`createChatRoom`) an ra runtime VALIDATION mikonad; do laye-e defense hamzaman kar mikonand.

---

## `app/api/messenger/rooms/[id]/route.ts`

**Kar chie:**
Faghat `PATCH` — virayesh-e `nameFa`/`postPolicy`-ye room-e mojud. `dynamic = "force-dynamic"` chon natijeh vabaste be actor va room-e khas ast. `context.params` az no' `Promise<{ id: string }>` ast (Next.js-e in neskhe: dynamic params bayad `await` shavand — moqarrarat-e in project, mokhtalef az Next.js-haye ghadimi-tar ke params ra synchronous midadand). Aval `requireApiActor()` (401 agar nabashad), ba'd `id` az params-e async-e context estekhraj mishavad, body-e JSON khوانده mishavad, va `updateChatRoomSchema.safeParse(body)` ghabl az seda-zadan-e `updateRoom` — agar shape ghalat bashad, 400 VALIDATION bدون tafsil-e Zod-e daghigh (faghat payam-e generic Farsi) barmigardad. Movafaghiyat → `updateRoom(id, actor, parsed.data)` seda zade mishavad va room-e be-rooz-shode barmigardad.

**Tabe va export haye asli:**
`PATCH(request, context)`.

**Kojaha estefade mishe va che asari dare:**
Hich UI mostaghim in API ra seda nemizanad — `MessengerRoomUpdateForm` az Server Action (`updateMessengerRoomAction`) estefade mikonad. Mesle `rooms/route.ts` POST, in ehtemalan baraye masraf-e API-e mostaghim (biruni-e UI) negah dashte shode.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `updateRoom` (rooms/update). `updateChatRoomSchema` (validations).

**Noktee mohem:**
Hich `GET`-e tak-room dar in file nist — khoondan-e jozئiyat-e yek room faghat az `admin-queries.ts` (Server Component mostaghim, bدون API route-e mostaghil) ya az `thread.ts` (baraye masir-e staff) anjam mishavad.

---

## `app/api/messenger/rooms/[id]/messages/route.ts`

**Kar chie:**
`GET` (list-e payam-ha ba `take`/`before` cursor) va `POST` (ersal-e payam-e jadid) — do-taye asli-tarin endpoint-e "real-time chat"-e in project, chon `MessengerThread` (client) hamishe hamzaman roo har do ta'kid darad (yeki baraye khoondan-e polling-e 8-sanieh, yeki baraye ersal). Har do method aval `requireApiActor()` seda mizanand (401 agar nabashad) va `dynamic = "force-dynamic"` set shode. `GET`: `id` az `context.params` (Promise), `take` (maximal 100, default 50) va `before` (id-e cursor, optional, trim-shode) az query-string; ba'd `listMessages(id, actor, { take, before })` seda zade mishavad. `POST`: body-e JSON khوانده mishavad, `sendMessageSchema.safeParse` check mikonad (400 VALIDATION agar fail), va agar movafagh bashad `sendMessage(actor, id, parsed.data)` seda zade mishavad va status 201 hamrah ba `{ message }` barmigardad.

**Tabe va export haye asli:**
`GET(request, context)` — `{ messages, hasMore }`. `POST(request, context)` — `{ message }`.

**Kojaha estefade mishe va che asari dare:**
`MessengerThread` (client) `GET` ra dar polling-e 8-sanieh va `loadOlder` seda mizanad. `MessengerComposer` `POST` ra seda mizanad va ba'ad az movafaghiyat `onSent` callback fire mishavad ke `fetchMessages` ra dobare seda mizanad. `app/(app)/messenger/[roomId]/page.tsx` (Server Component) `listMessages` ra mostaghim (na via in API) baraye initial render seda mizanad.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `listMessages`/`sendMessage`. `sendMessageSchema`.

**Noktee mohem:**
Hich real-time push (WebSocket/SSE) nist — "zendegi"-ye chat sarfan az polling-e 8-sانیeh-e client miyad; agar do nafar hamzaman dar yek room bashand, ta 8 sanieh delay baraye didan-e payam-e taraf-e moghabel momken ast.

---

## `app/api/messenger/rooms/[id]/members/route.ts`

**Kar chie:**
Se method: `GET` (list-e a'za, admin-only via `listRoomMembers`), `POST` (ezafe-kardan-e ozv jadid), `DELETE` (hazf-e ozv). `DELETE` yek jozئiyat-e khas dare: `userId` ra aval az query-string migirad (`?userId=...`); agar nabashad, be jaye khata dadan, talash mikonad body-e JSON ra bekhoonad (`request.json().catch(() => null)`) va ba `removeChatRoomMemberSchema` parse konad — yani API ham query-param ham JSON-body ra baraye hamin operation mipazirad (flexibility baraye caller-haye mokhtalef, chon `DELETE` ba body dar hameye client-ha rahat nist).

**Tabe va export haye asli:**
`GET(_request, context)`, `POST(request, context)`, `DELETE(request, context)`.

**Kojaha estefade mishe va che asari dare:**
Hich UI mostaghim in route ra seda nemizanad — `MessengerRoomMemberPanel` az Server Actions (`addMessengerRoomMemberAction`/`removeMessengerRoomMemberAction`) estefade mikonad. In route baraye API-e mostaghim/biruni negah dashte shode, hamsan ba `rooms/route.ts` va `rooms/[id]/route.ts`.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `addMember`/`listRoomMembers`/`removeMember` (rooms/members). `chatRoomMemberSchema`/`removeChatRoomMemberSchema` (validations).

**Noktee mohem:**
`DELETE` ba dual-input (query ya body) tanha jaee dar Messenger ast ke in pattern estefade shode — sayer-e mutation-ha (`POST`/`PATCH`) hamishe faghat body darand.

---

## `app/api/messenger/rooms/[id]/participants/route.ts`

**Kar chie:**
Endpoint-e sabok-e `GET` baraye "list-e ham-otaghi-ha" — jodagane az `members/route.ts` chon in yeki admin-only nist, balke baraye har ozv-e adi-e room dar dastres ast. `dynamic = "force-dynamic"` chon natijeh vabaste be room-e khas ast. Aval `requireApiActor()` seda zade mishavad, ba'd `id` az `context.params` (Promise) estekhraj mishavad, va `listRoomParticipantsForActor(authResult.actor, id)` seda zade mishavad — in service dakhel-e khodesh faghat `assertMessengerAccess` (`messenger.read`) va `assertRoomMember` (bayad khod-e actor ham ozv-e hamun room bashad) niaz darad, na permission-e manage_rooms/manage_dept_rooms. Natijeh ba header `no-store` barmigardad.

**Tabe va export haye asli:**
`GET(_request, context)` — `{ members: AdminChatRoomMember[] }` (hamun shape, esm-e type gomrahconande vali dade-ha yeksan).

**Kojaha estefade mishe va che asari dare:**
`MessengerThread` in ra seda mizanad ta list-e `participants` ra baraye namayesh-e presence-strip beg irad — bدون niaz be permission-e admin. Agar in route hazf shavad va UI-e staff majbur be `members/route.ts` (admin-only) shavad, ozv-haye adi 403 migirand va presence-strip kar nemikonad.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `listRoomParticipantsForActor` (rooms/members).

**Noktee mohem:**
Response shape daghighan hamun `AdminChatRoomMember` ast (be hamrah `role`-e system-e user va `hasAvatar`) — client (`MessengerThread`) faghat zir-majmoo'e-i az in field-ha (`id`, `name`, `mobile`) ra estefade mikonad, baghiye field-ha (role-e system, isActive) be client mifrestad vali estefade nemishavad.

---

## `app/api/messenger/rooms/[id]/read/route.ts`

**Kar chie:**
`POST /api/messenger/rooms/[id]/read` — client vaghti akharin payam-e list ra migirad (initial load ya polling-e taze), in ra seda mizanad ta hamzaman delivered+read ra be-rooz konad. `markReadSchema.safeParse` roo body (`upToMessageId`). Do tabe be tartib seda zade mishavand: `markReadForActor` (hameye payam-haye ta hamun cursor) ba'd `markDeliveredForActor` (hameye payam-haye bدون delivered — behtar begim, tamam-e payam-hای jadid-e digaran ke hanooz delivered nadarand, na faghat anha ke ghablan read shodan). Natijeh-e har do (`{ updated }`) hamzaman barmigardad.

**Tabe va export haye asli:**
`POST(request, context)` — `{ read: {updated}, delivered: {updated} }`.

**Kojaha estefade mishe va che asari dare:**
`MessengerThread` in ra seda mizanad dar do ja: `useEffect` roo `initialMessages` (load-e avval) va dar `fetchMessages` (ba'ad az har polling-e movafagh) — ba `lastMarkedIdRef` guard mikonad ta hamun message-id dobareh mark nashavad (jelogiri az call-e ezafi).

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `markDeliveredForActor`/`markReadForActor` (messages/receipts). `markReadSchema` (validations).

**Noktee mohem:**
Seda-zadan-e `markRead` sepas `markDelivered` be tartib (na `Promise.all`) ast — agar tartib avaz shavad natijeh-e nهایi yeksan mimanad (har do faghat `readAt`/`deliveredAt` set mikonand), vali sequential budan yani do round-trip-e joda be DB, na yeki.

---

## `app/api/messenger/rooms/[id]/deactivate/route.ts`

**Kar chie:**
`POST /api/messenger/rooms/[id]/deactivate` — API-e mostaghim baraye deactivate-e ye room-e GROUP/CHANNEL, movazi ba Server Action-e hamun kar (`deactivateMessengerRoomAction`) — do masir-e mostaghel baraye hamun amaliyat-e domain-e vaحed. `dynamic = "force-dynamic"`. Aval `requireApiActor()` (401 agar session zendeh nabashad), ba'd `id` az `context.params` (Promise) estekhraj mishavad, va `deactivateRoom(id, authResult.actor)` seda zade mishavad — hameye rule-haye business (DEPARTMENT-ha ghabel-deactivate nistand, room-e already-inactive CONFLICT mide, faghat manager-e mojaz ejaze darad) dakhel-e khod-e service check mishavand, in route faghat wiring ast. Movafaghiyat → `{ room }`-e be-rooz-shode (`isActive: false`) ba header `no-store`.

**Tabe va export haye asli:**
`POST(_request, context)` — `{ room }`.

**Kojaha estefade mishe va che asari dare:**
Hich UI mostaghim in route ra seda nemizanad — `MessengerRoomDeactivateButton` az `deactivateMessengerRoomAction` (Server Action) estefade mikonad. In route, hamsan ba `rooms/route.ts`/`rooms/[id]/route.ts`, ehtemalan baraye masraf-e API-e mostaghim/biruni ast.

**Vabastegi ha:**
`requireApiActor`/`messengerErrorResponse`. `deactivateRoom` (rooms/deactivate).

**Noktee mohem:**
Hich `reactivate` endpoint-e movazi nist — motabegh ba service (`deactivateRoom`), in yek amaliyat-e yek-tarafeh ast.
