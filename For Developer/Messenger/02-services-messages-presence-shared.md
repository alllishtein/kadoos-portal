# Messenger — messages, presence va shared services (ghesmat 2)

In file-ha post kardan-e payam, khoondan-e thread, receipt-haye delivered/read, presence-e online/offline, va helper-haye moshtarek-e Messenger (permission, notify, identity, cache, error) hastan. Label-ha kamelan Finglish-an.

## `lib/services/messenger/messages/send.ts`

**Kar chie:**
Ye payam-e jadid dar yek room misaze. Se check-e amdi be tartib: `assertMessengerAccess` (`messenger.read`), `assertCanSend` (`messenger.send` — permission-e mojaza-ye joda az khandan), `assertRoomMember` (bayad ozv-e hamun room bashad, vagarna NOT_FOUND). Input ba `sendMessageSchema` parse mishavad (`body` 1 ta 10000 character). Room ba minimal select migirad; agar peida nashod NOT_FOUND; agar `!isActive` bashad ROOM_INACTIVE. Agar `postPolicy === "ADMINS_ONLY"` bashad, role-e actor dar hamun room jداgane check mishavad (`getRoomMemberRole`) — agar `ADMIN` nabashad, FORBIDDEN (in guard mostaghel az `canPost`-e UI ast, server hamishe khodesh dobare check mikonad). Khod-e create dar `$transaction` ast: `chatMessage.create` (ba `author` include-shode ba `messengerUserIdentitySelect`) hamrah ba `chatRoom.update({ data: { updatedAt: new Date() } })` — in update-e `updatedAt` amdi ast ta room-haye por-fa'aliyat dar list-haye "sort by updatedAt" bala biyayand (agarche `inbox.ts` khodesh az `lastMessageAt` estefade mikonad, na `room.updatedAt`). Ba'd az commit, `notifyMessageReceived` fire-and-forget seda zade mishavad (bedune `await` roo natijeh) ta latency-e response afzayesh peyda nakonad.

**Tabe va export haye asli:**
Type `ChatMessageDto` (id, roomId, authorId, body, createdAt, `author: MessengerUserIdentity`). `sendMessage(actor, roomId, raw)` — success → `ChatMessageDto`; failure: FORBIDDEN (`messenger.send` ya ADMINS_ONLY-e naghz-shode), NOT_FOUND (room ya membership), ROOM_INACTIVE.

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/rooms/[id]/messages/route.ts` (`POST`) tanha masir-e in tabe ast — `MessengerComposer` (client component) mostaghim be in API `fetch` mizanad, hich Server Action-e joda baraye send vojood nadarad. Agar `assertCanSend` hazf beshavad, user-e faghat-khandan (`messenger.read` bedune `messenger.send`) mitune payam bedahad — in do permission amdan joda tarrahi shodand baraye role-haye "read-only observer".

**Vabastegi ha:**
`sendMessageSchema` (validations). `assertCanSend`/`assertMessengerAccess`/`assertRoomMember`/`getRoomMemberRole` (permissions). `notifyMessageReceived` (notify). `messengerUserIdentitySelect`/`toMessengerUserIdentity` (user-identity) baraye shekl-e sabet-e author dar hameye DTO-haye messenger.

**Noktee mohem:**
Check-e `ADMINS_ONLY` dar do ja anjam mishavad — inja (`sendMessage`, authoritative) va dobare dakhel-e `notifyMessageReceived` (defensive, chon notify jodagane az DB seda mizanad). In tekrar amdi ast: agar yeki fراmoosh beshavad, digari jelogiri mikonad az halat-e ghalat.

---

## `lib/services/messenger/messages/list.ts`

**Kar chie:**
Payam-haye yek room ra be soorat-e cursor-paginated barmigardune, taze-be-ghadim az did-e query vali dar akhar ba'ad az `.reverse()` ghadim-be-taze (baraye namayesh-e tabiei dar UI-e chat). `assertMessengerAccess` va `assertRoomMember` avval check mishavand (NOT_FOUND agar ozv nabashad). Room-e `isActive` mostaghiman check nemishavad baraye reject-e khandan — faghat vojood-e room check mishavad (NOT_FOUND agar nabashad); yani payam-haye room-e deactivate-shode hanooz khandani hastand, faghat post digar mojaz nist (in dar `send.ts` check mishavad, na inja). `options.before` (message id) agar dade shavad, cursor-e `createdAt` az hamun message peyda mishavad va faghat payam-haye ghadim-tar az an gerefte mishavand — agar cursor motealegh be room-e digari bashad, NOT_FOUND ("Message not found") baraye jelogiri az cross-room leak. `take + 1` gerefte mishavad ta `hasMore` mohasebe shavad bedune query-ye joda-ye count.

**Tabe va export haye asli:**
Type `ListMessagesResult` (`messages: ChatMessageDto[]`, `hasMore: boolean`). `listMessages(roomId, actor, options?)` — success → result; NOT_FOUND (room, ya cursor-e ghalat).

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/rooms/[id]/messages/route.ts` (`GET`) baraye load-e avvaliye va polling-e `MessengerThread`, va `app/(app)/messenger/[roomId]/page.tsx` (Server Component, load-e avval-e safheh). Comment-e code sarih mige "M3 UI may call markDelivered on thread open; do not auto-fire here on GET" — yani in service amdan side-effect-e delivered/read nadarad, tafkik-e khandan-va-markkardan-e khandan bar ohde-ye caller ast.

**Vabastegi ha:**
`assertMessengerAccess`/`assertRoomMember` (permissions). `messengerUserIdentitySelect`/`toMessengerUserIdentity` (user-identity). Type `ChatMessageDto` az `send.ts` import mishavad.

**Noktee mohem:**
Cursor-e `before` roo `createdAt` ast na roo id-e mostaghim — agar do payam dar yek millisecond-e daghigh sabt shavand (nadir vali momken), tartib momken ast stable nabashad; system-e feli in edge-case ra handle nemikonad.

---

## `lib/services/messenger/messages/receipts.ts`

**Kar chie:**
Chahar tabe-ye core baraye delivered/read tracking va yek unread-counter. `markDelivered(roomId, actorId)` payam-haye digaran dar room ra ke hanooz baraye in actor `deliveredAt` nadarand (na receipt-e mojood, na receipt ba `deliveredAt: null`) peyda mikonad va dar yek `$transaction` az `upsert`-ha, `deliveredAt = now` mizanad. `markRead(roomId, actorId, upToMessageId)` avval cursor-message ra peyda mikonad (agar nabashad ya motealegh be room-e digar bashad, NOT_FOUND), ba'd hameye payam-haye digaran ta `createdAt <= cursor.createdAt` ke hanooz khande-nashode-and ra upsert mikonad ba `readAt = deliveredAt = now` (comment sarih mige "Read implies delivered"). `getUnreadCount(actorId)` yek `count`-e sarih ast: payam-haye digaran, dar room-haye active ke actor ozvesh ast, bedune receipt YA ba receipt-e `readAt: null` — payam-haye khod-e actor hichvaght shomarde nemishavand. `markReadForActor`/`markDeliveredForActor` wrapper-haye "authorization-aware" hastand ke `assertMessengerAccess`+`assertRoomMember` ra ghabl az seda-zadan-e core apply mikonand — in tafkik ("core" vs "ForActor") amdi ast ta core-ha bedune permission overhead az script/internal call-ha ham ghabel-estefade bashand.

**Tabe va export haye asli:**
`markDelivered(roomId, actorId)` / `markRead(roomId, actorId, upToMessageId)` — core, bedune authorization, → `{ updated: number }`. `getUnreadCount(actorId)` — `number`, bedune authorization (chon faghat mahdud be room-haye khod-e actor ast). `markReadForActor(actor, roomId, upToMessageId)` / `markDeliveredForActor(actor, roomId)` — authorization-wrapped, NOT_FOUND agar ozv nabashad ya message ghalat bashad.

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/rooms/[id]/read/route.ts` ham `markReadForActor` ham `markDeliveredForActor` ra POST mikonad (client, ba'ad az khoondan-e akharin payam-e list). `app/api/messenger/unread-count/route.ts` `getUnreadCount` ra mostaghim seda mizanad. `lib/services/messenger/rooms/inbox.ts` semantics-e mosha-be ra dast-i copy karde (na import) baraye `unreadCount`-e per-room — agar in do ja divergence konand, badge-e kolli (sidebar) va unread-e per-room (inbox list) mokhtalef mishavand.

**Vabastegi ha:**
Hich, mostaghiman `prisma` va `MessengerServiceError`/permissions.

**Noktee mohem:**
`readAt: null` dar receipt-e mojood ham "unread" hesab mishavad, na faghat "receipt nabudan" — agar delivered vali hanooz khande nashode, unread mimanad. In semantics dar se ja (markRead-query, getUnreadCount, inbox.ts) bayad hamahang bemanand chon copy-paste shodand na shared function.

---

## `lib/services/messenger/presence.ts`

**Kar chie:**
Presence-e sade-ye "online/offline" bedune WebSocket — faghat heartbeat-e periodic-e client + window-e 2-daghigheh. `ONLINE_WINDOW_MS = 2 * 60 * 1000`. `deriveStatus` mantegh-e markazi ast: agar `storedStatus !== "ONLINE"` bashad hamishe OFFLINE barmigardune; agar ONLINE bashad vali `now - lastSeenAt > 2min` bashad, be OFFLINE tabdil mishavad — yani status-e DB ("ONLINE" set-shode az akharin heartbeat) hamishe niaz be "freshness check" darad, chon hich mechanism-e active-e "mark offline on disconnect" (mesle WebSocket close) vojood nadarad. `heartbeat(actorId)` `userPresence.upsert` mizanad ba `status: ONLINE, lastSeenAt: now`, ba'd `deriveStatus` roo natijeh apply mikonad (immediately baraye consistency-e response). `setOffline(actorId)` best-effort ast — `updateMany` (na findUniqueOrThrow) va `try/catch` khali dorash, chon az `beforeunload`/`visibilitychange` seda zade mishavad ke ehtemal-e race/failure balast va nabayad crash konad. `getPresenceBatch(userIds)` baraye chand user ham-zaman: dedupe, max بدون limit-e explicit dar khode in tabe (limit dar API layer ast), agar row-e presence nabashad, default `OFFLINE` ba `lastSeenAt = now` barmigardune (yani "hich vaght online nabude" ≈ "alan offline").

**Tabe va export haye asli:**
Type `PresenceDto` (userId, status, lastSeenAt ISO). `heartbeat(actorId)` — → `PresenceDto`. `setOffline(actorId)` — void, hich vaght throw nemikone. `getPresenceBatch(userIds)` — → `PresenceDto[]` be hamun tartib-e vorodi (deduped).

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/presence/heartbeat/route.ts` (`POST`, seda-zade az `MessengerHeartbeat` har 30 sanie) va `app/api/messenger/presence/route.ts` (`GET`, batch, seda-zade az `MessengerThread` baraye namayesh-e presence-e ham-otaghi-ha). `setOffline` dar hich API route-e feli seda zade nemishavad — comment "beforeunload clients" eshareh mikonad be tarahi-e ayande ke hanooz wire nashode; dar amal, user faghat ba window-e 2-daghigheh "khodesh be khodesh" offline mishavad, na be soorat-e fori vaghti tab bastan mishavad.

**Vabastegi ha:**
`prisma` mostaghim, hich service-e digar-e Messenger.

**Noktee mohem:**
`setOffline` hichja dar route-haye feli seda zade nemishavad — pas dar amal in tabe "dead code" ya "future hook" ast; agar user tab ra bebandad, presence faghat ba'ad az 2 daghigheh (via `deriveStatus`) khodkar OFFLINE mishavad, na fori.

---

## `lib/services/messenger/permissions.ts`

**Kar chie:**
Markaz-e kolle authorization-e Messenger — hameye service-haye digar az inja `assert*`/`has*` import mikonand, hich ja jaye digar mostaghim RBAC check nemikonad. Panj permission key-e mahsus estefade mishavad: `messenger.read`, `messenger.send`, `messenger.manage_rooms`, `messenger.manage_dept_rooms`. `assertMessengerAccess`/`assertCanSend` sadeh hastand (yek permission check). `assertCanManageRoom` "any of" ast (full manager YA department manager). `assertCanManageDepartmentRoom(actor, departmentId)` do laye dare: agar `messenger.manage_rooms` (full) dashte bashad, fori return mikonad; vagarna bayad `messenger.manage_dept_rooms` dashte bashad VA `department.managerId === actor.id` bashad — yani department-leader faghat baraye department-e khodesh, na hameye department-ha. `assertRoomMember` NOT_FOUND barmigardune (na FORBIDDEN) agar membership nabashad — pattern-e amdi baraye jelogiri az information-leak. `assertCanManageExistingRoom(actor, room)` combine mikonad: aval `assertCanManageRoom` (bayad hadaghal yeki az do permission ra dashte bashad), ba'd agar full-manager nabashad, bayad `room.departmentId` vojood dashte bashad va `assertCanManageDepartmentRoom` pass shavad — yani department-leader nemitune room-haye GROUP/CHANNEL-e bدون department (`departmentId: null`) ra manage konad, hattا agar `manage_dept_rooms` dashte bashad.

**Tabe va export haye asli:**
`assertMessengerAccess`, `assertCanSend`, `assertCanManageRoom`, `assertCanManageDepartmentRoom(actor, departmentId)`, `assertRoomMember(actor, roomId)`, `getRoomMemberRole(roomId, userId)` (→ `"MEMBER" | "ADMIN" | null`), `hasMessengerAdminAccess(actor)` (boolean, bedune throw), `findManagedDepartmentIds(actorId)` (`string[]`), `assertCanManageExistingRoom(actor, room)`.

**Kojaha estefade mishe va che asari dare:**
Har file dar `lib/services/messenger/**` ke niaz be authorization darad az inja import mikonad — rooms/create,update,list,inbox,thread,members,deactivate,admin-queries, messages/send,list,receipts, va notify.ts. Agar in file taghir konad, tamam-e sathe-e dastresi-e Messenger (kaduz UI ham) hamzaman ta'sir mibinand — in centralization amdi ast ta hich "shadow permission check" jaye digar peyda nashavad.

**Vabastegi ha:**
`hasPermission`/`hasAnyPermission` (RBAC resolve, `lib/auth/permissions/resolve`) — permission source-e vaghei az RBAC catalog (`messenger.*` keys) miyad. `prisma` baraye `ChatRoomMember`/`Department`.

**Noktee mohem:**
`assertRoomMember` va bakhsh-haee az `assertCanManageExistingRoom` amdan NOT_FOUND barmigardanand na FORBIDDEN — in design tصmim mige "vojood-e room baraye gheyr-a'za bayad makhfi bemanad", moshabeh-e pattern-e ma'mool-e REST APIs baraye hifz-e privacy.

---

## `lib/services/messenger/notify.ts`

**Kar chie:**
Ba'ad az commit-e `sendMessage`, be a'za-ye digar-e room notification-e in-app mifرestad — fire-and-forget, hichvaght caller-e asli ra block ya fail nemikonad. `notifyMessageReceived(message, room, actor)` yek IIFE-e `void (async () => {...})()` ast ke natijeh-esh ba `.catch(console.error)` mahafezat mishavad — yani agar chizi khata bede, `sendMessage` be caller khodesh be dorosti javab dade shode. Dakhelesh: defensive re-check-e `ADMINS_ONLY` (agar CHANNEL+ADMINS_ONLY bashad va role-e actor ADMIN nabashad, return — in nabayad hich vaght true shavad chon `sendMessage` ghablan block karde, vali "defense in depth" ast). Ba'd hameye member-haye room ra migirad, `recipientIds(...)` (helper-e Notifications) list-e nهایi ra misazad (probably actor-e khodesh ra exclude mikonad). Agar recipient nabashad, zud return. `bodyPreview` payam ra ta 80 character kutah mikonad ba ellipsis. `safeEmitNotification` ba `eventKey: "MESSAGE_RECEIVED"`, `entityType: "ChatMessage"`, `channels: ["IN_APP"]` (SMS/EMAIL inja hich vaght emit nemishavad) seda zade mishavad.

**Tabe va export haye asli:**
`notifyMessageReceived(message, room, actor)` — void, side-effect-e async-e fire-and-forget; hichvaght exception be caller mide.

**Kojaha estefade mishe va che asari dare:**
Faghat `lib/services/messenger/messages/send.ts` in ra seda mizanad, dorost ba'ad az commit-e transaction-e create-message. `lib/services/notifications/safe-emit.ts`/`catalog.ts` (`MESSAGE_RECEIVED` entry, group `"MESSENGER"`) tعrif-e template va vars ra negah midarand. Agar `channels` be `["IN_APP", "SMS"]` taghir konad, hazine-ye SMS-e har payam-e chat ezafe mishavad — feli hamishe faghat in-app ast.

**Vabastegi ha:**
`getRoomMemberRole` (permissions) baraye defensive check. `recipientIds`/`safeEmitNotification` (Notifications domain — cross-module dependency-e rasmi).

**Noktee mohem:**
Comment-e code sarih mige "Called post-commit from sendMessage only — never from nested helpers" — yani in tabe amdan yek entry-point darad ta ehtemal-e notification-e takrari (agar az chand ja seda zade shavad) sefr bashad.

---

## `lib/services/messenger/user-identity.ts`

**Kar chie:**
Yek DTO-e sabet baraye "hoviyat-e user dar chat" tarif mikonad ta hameye ja-haee ke author/participant/member neshan mide (message, participant, admin-member) hamun shekl ra bedahand — bedune leak-kardan-e `avatarStorageKey`-e vaghei be client. `messengerUserIdentitySelect` yek Prisma `select` object-e sabet ast (id, name, mobile, avatarStorageKey) — moshtarek baraye query-haye `author: { select: ... }`. `toMessengerUserIdentity(user)` in row-e khaam ra be `MessengerUserIdentity` tabdil mikonad: `hasAvatar: Boolean(user.avatarStorageKey)` — faghat true/false, key-e vaghei hich vaght berun nemiravad (avatar-e vaghei az `UserAvatar` component ba masir-e joda [Profile] load mishavad).

**Tabe va export haye asli:**
`messengerUserIdentitySelect` — Prisma select-object-e const. Type `MessengerUserIdentity` (id, name, mobile, hasAvatar). `toMessengerUserIdentity(user)` — mapper-e pure.

**Kojaha estefade mishe va che asari dare:**
`messages/send.ts` va `messages/list.ts` (author-e har `ChatMessageDto`). Agar select-e in file field-e jadid-i (masalan email) ezafe konad bedune update-e `toMessengerUserIdentity`, an field faghat dar query میره vali be client nemiraseh — dorost baraye jelogiri-e ghayr-amdi az leak.

**Vabastegi ha:**
Hich (pure helper, faghat type-level az Prisma).

**Noktee mohem:**
In pattern-e "select sabet + mapper sabet" dar sarasar-e Messenger tekrar mishavad (masalan `memberUserSelect`/`mapMemberUser` dar `members.ts`) — vali in yeki tanha yeki ke export-e mostaghim va reuse-e cross-file darad; baghiye copy-paste-e mahali hastand.

---

## `lib/services/messenger/request-cache.ts`

**Kar chie:**
Ye layer-e nazok-e memoization baraye badge-e unread-e sidebar, be soorat-e per-request (na per-session ya global) — mesle pattern-e mosha-be dar Notifications (comment sarih eshareh mikonad). `React.cache` wrapper-e `getUnreadCount` ast: agar dar yek request-e Server Component chand ja (masalan layout + page + component) hamzaman `getMessengerUnreadCountForRequest(userId)` ra seda bezanand, faghat yek query-e vaghei be DB miravad — React natije-ye avval ra baraye baghiye-ye hamun request cache mikonad.

**Tabe va export haye asli:**
`getMessengerUnreadCountForRequest(userId)` — cached wrapper-e `getUnreadCount`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/layout.tsx` in ra seda mizanad ta `messengerUnreadCount` ra be `AppSidebar` bedahad (baraye render-e avvaliye-ye badge, ghabl az inke client-side polling shoru' shavad). Agar in file hazf shavad va service-e khaam mostaghim seda zade shavad az chand ja, tedad-e query-haye DB be ezaye har request ziad mishavad.

**Vabastegi ha:**
`getUnreadCount` (messages/receipts.ts). `cache` az `react`.

**Noktee mohem:**
Faghat baraye Server Component-ha ma'ni dare (`React.cache` per-request ast) — client-side badge (`MessengerUnreadBadge`) mostaghiman az API `fetch` mikonad va in caching ra estefade nemikonad.

---

## `lib/services/messenger/errors.ts`

**Kar chie:**
Yek error class-e vahed baraye hameye khataha-ye "business" dar domain-e Messenger — moshabeh-e pattern-e sayer-e module-ha (Tickets, Finance, va gheyre). `MessengerServiceError extends Error` ba yek `code`-e mahdud az union-e literal: `FORBIDDEN`, `NOT_FOUND`, `VALIDATION`, `DEPARTMENT_NOT_FOUND`, `ROOM_INACTIVE`, `CONFLICT`. Hich fields-e ezafi joz `message` va `code` nadarad — sadegi-e amdi ta caller-ha (action/API layer) betavanand yek `switch`/map-e sadeh be status HTTP ya payam-e Farsi bezanand.

**Tabe va export haye asli:**
Class `MessengerServiceError` — constructor `(message, code)`, `this.name = "MessengerServiceError"`.

**Kojaha estefade mishe va che asari dare:**
Hameye service-haye Messenger ke error-e business mifrestand in class ra throw mikonand. `lib/api/messenger.ts` (`messengerErrorResponse`) va `lib/actions/messenger.ts` (`mapError`) har do `instanceof MessengerServiceError` check mikonand va `code` ra be status-e HTTP ya payam-e Farsi-e monaseb map mikonand. Agar code-e jadidi be union ezafe shavad bedune update-e in do mapper, an khata be onvan 500/`INTERNAL` fall-back mishavad.

**Vabastegi ha:**
Hich — pure `Error` subclass.

**Noktee mohem:**
`code` yek TypeScript literal union ast, na enum-e Prisma — agar kasi bekhahad code-e jadid ezafe konad, TypeScript khodkar hame-ja ke `switch` roo in type ast ra error nemidahad magar `exhaustive check` dashte bashad; dar amal, mapper-ha (`lib/api/messenger.ts`, `lib/actions/messenger.ts`) ba `?? FA.INTERNAL`/`: 500` fall-back darand, pas code-e nashenakhte khamoosh be INTERNAL miravad na crash.
