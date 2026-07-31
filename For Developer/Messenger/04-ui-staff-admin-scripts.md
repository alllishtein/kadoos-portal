# Messenger — UI-e staff, UI-e admin, scripts (ghesmat 4)

In file-ha safheh-ha va component-haye React-e Messenger hastan — masir-e staff (`/messenger`), masir-e admin (`/admin/messenger`), va script-e backfill-e department chat. Label-ha kamelan Finglish-an.

## `app/(app)/messenger/layout.tsx`

**Kar chie:**
Layout-e mahdud be tamam-e zir-masir-haye `/messenger/**` (staff, na admin). Kar-e asli-esh koochak vali hayati ast: `<MessengerHeartbeat />` ra mount mikonad ghabl az `children` — yani har user-i ke vared-e har safheh-e messenger (inbox ya thread) shavad, be soorat-e khodkar heartbeat-e presence shoru' mishavad, bدون niaz be tekrar-e in mount dar har safheh-e joda. Component-e digari joz in ejra nemishavad — kolle layout faghat ye "wrapper"-e sadeh ast.

**Tabe va export haye asli:**
`MessengerLayout({ children })` — default export, Server Component (hich `"use client"` nadarad, chon `MessengerHeartbeat` khodesh client ast va layout faghat an ra render mikonad).

**Kojaha estefade mishe va che asari dare:**
Next.js App Router in ra be soorat-e khodkar baraye `app/(app)/messenger/page.tsx` va `app/(app)/messenger/[roomId]/page.tsx` apply mikonad. Agar in layout hazf shavad ya `MessengerHeartbeat` az an bardashte shavad, hich user-i (dar masir-e staff) presence-e khodesh ra be-rooz nemikonad, va hameye kesani ke tanha az `/messenger` bazdid mikonand ba'ad az 2 daghigheh OFFLINE mimanand.

**Vabastegi ha:**
`MessengerHeartbeat` (components/messenger).

**Noktee mohem:**
Masir-e admin (`/admin/messenger/**`) in layout ra be ers nemibarad (layout-e joda-ye admin dارad) — pas admin-haee ke faghat panel-e modiriyat ra mibinand, hich heartbeat-i nemifrestand, dorost mesle nokte-ye mashaba dar `messenger/presence/heartbeat/route.ts`.

---

## `app/(app)/messenger/page.tsx`

**Kar chie:**
Safheh-e asli-e inbox — Server Component-e `async`. `requireAuth()` user ra migirad; `Actor` minimal misazad; agar `hasPermission(actor, "messenger.read")` false bashad, `redirect("/dashboard")` — in guard-e UI hast, jodagane az guard-haye service (defense-in-depth-e amdi, chon hattا agar in redirect az ghalat hazf shavad, `listInboxForActor` khodesh `assertMessengerAccess` mizanad va FORBIDDEN throw mikonad ke UI ra crash mikonad na silent bypass). `listInboxForActor(actor)` server-side seda zade mishavad baraye initial render (bدون round-trip-e API), ba'd be `MessengerInboxList` (client) be onvan `initialRooms` pas dade mishavad.

**Tabe va export haye asli:**
`metadata` (title: "پیام‌رسان"). `MessengerInboxPage()` — default export, async Server Component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/messenger/layout.tsx` in ra be onvan `children` render mikonad. `lib/constants/app-nav.ts` link-e sidebar (`/messenger`, `MSG-01`) be inja eshareh mikonad. Agar `listInboxForActor` az inja hazf shavad, `MessengerInboxList` hich data-ye avvaliyeh nadarad va bayad az sefr fetch konad — flash-e "khali" ghabl az load.

**Vabastegi ha:**
`requireAuth` (auth/session). `hasPermission` (RBAC resolve). `listInboxForActor` (rooms/inbox). `MessengerInboxList` (components/messenger). `SectionHeader` (ui shared).

**Noktee mohem:**
`dwgNo="MSG-01"` (kelid-e sabt-e "blueprint" dar SectionHeader) daghighan mطabegh-e code-e `app-nav.ts` ast — in convention (dwgNo=code-e nav-item) dar sarasar-e project hamahang negah dashte mishavad baraye traceability-e UI-be-nav.

---

## `app/(app)/messenger/[roomId]/page.tsx`

**Kar chie:**
Safheh-e thread-e yek room-e khas. Hamun guard-e `messenger.read` (redirect be dashboard agar nabashad). Se query-e mostaghim be soorat-e movazi (`Promise.all`) — `getThreadRoomForActor`, `listMessages` (`take: 50`), `listRoomParticipantsForActor` — ejra mishavand ta latency-e safheh kamtar shavad (na sequential). Natijeh be `MessengerThread` pas dade mishavad, ba `participants` map-shode be shape-e sabok-tar (faghat `userId`, `role`, `user.{id,name,mobile}` — `hasAvatar`/`isActive`/`role`-e system hazf mishavand chon `MessengerThread` niaz nadarad).

**Tabe va export haye asli:**
`metadata` (title: "گفتگو"). `MessengerThreadPage({ params })` — default export, async Server Component, `params: Promise<{ roomId: string }>` (Next.js-e in neskhe: dynamic params async hastand).

**Kojaha estefade mishe va che asari dare:**
Route-e Next.js `/messenger/[roomId]` mostaghim in ra render mikonad. Link-haye dakhel-e `MessengerInboxList` be `/messenger/${room.id}` inja miresand. Agar `getThreadRoomForActor` throw kone (NOT_FOUND — masalan actor ozv-e room nist), safheh-e error-e Next.js (na redirect-e narm) neshan dade mishavad, chon hich `try/catch` inja nist.

**Vabastegi ha:**
`requireAuth`, `hasPermission`. `getThreadRoomForActor` (rooms/thread). `listMessages` (messages/list). `listRoomParticipantsForActor` (rooms/members). `MessengerThread` (components/messenger).

**Noktee mohem:**
`Promise.all` se query-e mostaghel ra hamzaman ejra mikonad — agar yeki throw konad (masalan `getThreadRoomForActor` NOT_FOUND), `Promise.all` fori reject mishavad va do query-e digar (agarche momken ast hanooz dar hal-e ejra bashand) natijeh-eshan nadide gerefte mishavad — in normal-e JS ast, hich resource-leak nadarad chon Prisma queries khodeshan komplet mishavand.

---

## `components/messenger/messenger-inbox-list.tsx`

**Kar chie:**
Client component-e list-e room-ha dar sidebar-e inbox — "use client". `initialRooms` az server miayad; state-e `rooms` ba'd az an sync mishavad ba yek pattern-e khas: `if (initialRooms !== prevInitial) { setPrevInitial(...); setRooms(...); }` — in "derived state az prop" ast bدون `useEffect`, be soorat-e synchronous dar render (pattern-e tozih-shode dar React docs baraye "adjusting state when props change" bدون extra render). Se mekanizm-e refresh: (1) `useEffect` roo `pathname` — har vaght masir avaz shavad (masalan az yek thread be inbox bargasht), dobare fetch mishavad; (2) `window.addEventListener("focus", refresh)` — vaghti tab dobare focus migirad; (3) hich polling-e interval-e dorbin nist (bar khalaf thread ke har 8 sanieh poll mikonad) — inbox faghat event-driven refresh darad. `previewText` akharin payam ra ba prefix-e esm-e ferestande khulaseh mikonad (max 80 character + ellipsis). `formatWhen` `Intl.DateTimeFormat("fa-IR")` estefade mikonad.

**Tabe va export haye asli:**
Type `InboxRoomItem` (shape-e yek room dar list). `MessengerInboxList({ initialRooms })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/messenger/page.tsx` render mikonad ba `initialRooms` az `listInboxForActor`. Fetch-e refresh be `/api/messenger/inbox` miravad. Agar `unreadCount > 0` bashad, badge-e Farsi (`bg-signal`) dar kenar-e room neshan dade mishavad (99+ agar bishtar).

**Vabastegi ha:**
`CHAT_ROOM_KIND_LABELS_FA` (constants). `UserAvatar`, `Badge` (ui shared). `cn` (utils).

**Noktee mohem:**
Fail-open dar hameye fetch-ha (`catch { /* fail-open */ }`) — agar API-e inbox mowaghatan dar dastres nabashad, UI list-e ghadimi ra hamchenan neshan midahad, na error state; in tarrahi amdi baraye "background polling" ast, na baraye initial load.

---

## `components/messenger/messenger-thread.tsx`

**Kar chie:**
Pichideh-tarin component-e Messenger — safheh-e chat-e zendeh. `POLL_MS = 8000` — polling-e message va presence ba interval-e 8 sanieh, faghat vaghti `document.visibilityState === "visible"` (stop-e khodkar vaghti tab background mishavad, jelogiri az bar-e ezafi rooye server). `markReadUpTo(messageId)` ba `lastMarkedIdRef` guard mishavad ta hamun message dobareh POST-e read nashavad. `fetchMessages` payam-haye taze ra migirad, `hasMore` ra be-rooz mikonad, va agar akharin payam vojood dashte bashad, `markReadUpTo` ra seda mizanad (yani "khoondan-e taze" khodkar mark-e read misazad — hich confirmation-e dasti-ye "seen" nist). `fetchPresence` presence-e hameye `participants` ra migirad. `loadOlder` payam-haye ghadim-tar ra ba `before=` cursor migirad va be ebteda-ye array ezafe mikonad (`[...data.messages, ...current]`). `useEffect` roo `messages` scroll-e khodkar be payin (`scrollIntoView`) anjam midahad — barای har taghir-e message (jadid ya load-e ghadim, hardo).

**Tabe va export haye asli:**
Type-ha `ThreadMessage`, `ThreadRoom`, `Participant`, `PresenceRow`. `MessengerThread({ room, actorId, initialMessages, initialHasMore, participants })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/messenger/[roomId]/page.tsx` render mikonad. Dakhelesh `MessengerComposer` (agar `room.canPost`) ya `Alert` (agar nemitune post konad) va `MessengerPresenceBadge` (be ezaye har participant) ra estefade mikonad. Fetch-ha be `rooms/[id]/messages`, `rooms/[id]/read`, `presence` miravand.

**Vabastegi ha:**
`MessengerComposer`, `MessengerPresenceBadge` (components/messenger). `Alert`, `Badge`, `UserAvatar` (ui shared). `CHAT_POST_POLICY_LABELS_FA`/`CHAT_ROOM_KIND_LABELS_FA` (constants).

**Noktee mohem:**
`loadOlder` scroll ra automatic tنظim nemikonad ba'ad az ezafe-shodan-e payam-haye ghadim be balaye list — yani vaghti user "پیام‌های قدیمی‌تر" ra mizanad, scroll position momken ast bهم bekhorad (jump be balaye list-e jadid) chon hich `scrollTop` adjustment-e explicit vojood nadarad; in yek UX gap-e ehtemali ast, na bug-e functional.

---

## `components/messenger/messenger-composer.tsx`

**Kar chie:**
Form-e sadeh-ye ersal-e payam. `body` state-e local, `trim()` ghabl az submit; agar khali ya `disabled` bashad, hich chizi ersal nemishavad. `fetch(POST rooms/[id]/messages)` mostaghim (na Server Action) — pas latency/error-handling kamelan client-side ast. Agar response `!ok`, `data.message` (Farsi-e az `messengerErrorResponse`) neshan dade mishavad. Movafagh → `body` khali mishavad va `onSent?.()` callback fire mishavad (parent, `MessengerThread`, in ra baraye `fetchMessages` estefade mikonad — yani ba'ad az ersal, list-e payam-ha fori (na montazer-e polling-e 8-sanieh) taze mishavad).

**Tabe va export haye asli:**
`MessengerComposer({ roomId, disabled, onSent })`.

**Kojaha estefade mishe va che asari dare:**
`MessengerThread` faghat vaghti `room.canPost` true bashad in ra render mikonad. Agar `canPost` ghalat mohasebe shavad (bug-e UI), server (`sendMessage`) hamchenan block mikonad — pas worst-case UX-e badتار ast, na security hole.

**Vabastegi ha:**
`Alert`, `Button`, `FormField` (ui shared).

**Noktee mohem:**
`maxLength={10_000}` dar `<textarea>` daghighan mطabegh-e `sendMessageSchema.body.max(10_000)` ast — agar yeki taghir konad bدون digari, ya UI ejaze-ye tayp-e bishtar midahad va server reject mikonad (UX bad), ya bar-aks.

---

## `components/messenger/messenger-unread-badge.tsx`

**Kar chie:**
Badge-e adad-e kolli-e unread dar sidebar, kenar-e link-e "پیام‌رسان". Hamun pattern-e "derived state az prop" ke dar `MessengerInboxList` did shod (`initialCount !== prevInitialCount` check dar render, bدون `useEffect`). Refresh: `useEffect` roo `pathname` (navigation) + `window focus`. `setCount` ba comparison (`current === data.count ? current : data.count`) neveshte shode ta agar adad taghir nakarde bashad, re-render-e ezafi ejad nashavad. Agar `count <= 0`, hich chizi render nemishavad (`return null`) — badge faghat vaghti chizi baraye khandan hast dide mishavad.

**Tabe va export haye asli:**
`MessengerUnreadBadge({ initialCount })`.

**Kojaha estefade mishe va che asari dare:**
`components/layout/app-sidebar.tsx` in ra kenar-e nav-item-e `/messenger` render mikonad, ba `initialCount = messengerUnreadCount` (az `app/(app)/layout.tsx`, gerefte az `getMessengerUnreadCountForRequest`). Fetch be `/api/messenger/unread-count` miravad.

**Vabastegi ha:**
Hich, faghat `fetch`-e mostaghim (hich constant/service import nemishavad — kamelan self-contained).

**Noktee mohem:**
`aria-label` (`"${count} پیام خوانده‌نشده"`) baraye accessibility gozashte shode — badge-e sirf-visual (adad-e latin) hamrah ba label-e Farsi baraye screen reader.

---

## `components/messenger/messenger-presence-badge.tsx`

**Kar chie:**
Namayesh-e visual-e status-e online/offline-e yek user — dot-e sabz (ONLINE) ya khakestari (OFFLINE) hamrah ba label-e Farsi-e ekhtiari. `formatPresenceLabel`: agar ONLINE, "آنلاین". Agar OFFLINE, faseleh-ye zamani az `lastSeenAt` ta hala mohasebe mishavad: kamtar az 60 daghigheh → "`N` دقیقه پیش", kamtar az 24 sa'at → "`N` ساعت پیش", vagarna tarikh-e kamel-e Farsi (`Intl.DateTimeFormat("fa-IR")`). `showLabel` (default true) mitune label ra khamoosh kone va faghat dot ra neshan dahad (compact mode).

**Tabe va export haye asli:**
`MessengerPresenceBadge({ status, lastSeenAt, showLabel, className })`.

**Kojaha estefade mishe va che asari dare:**
`MessengerThread` be ezaye har `participant` in ra render mikonad, ba `status`/`lastSeenAt` az `presenceByUser` map (natijeh-e `/api/messenger/presence`).

**Vabastegi ha:**
Hich (pure presentational, no imports az project-e digar).

**Noktee mohem:**
Pure/stateless ast — hich fetch/polling-e khodesh nadarad, entirely depend be parent baraye data-ye taze; agar parent presence ra be-rooz nakonad, in badge hamun "دقیقه پیش" ra hamishe neshan midahad (chon `Date.now()` faghat dar render-e felli mohasebe mishavad, na ba timer-e dakheli).

---

## `components/messenger/messenger-heartbeat.tsx`

**Kar chie:**
Component-e "invisible" (`return null`) ke faghat side-effect darad — heartbeat-e presence har `30_000`ms. Hamun pattern-e visibility-aware-e `MessengerThread`: `start()`/`stop()` bar asas-e `document.visibilitychange`, ta vaghti tab background ast, heartbeat POST nashavad (sarfeh-joee dar request-ha). Avval-e mount, agar tab hala visible ast, fori `start()` mishavad (hich delay-e 30-sanieh baraye avvalin heartbeat).

**Tabe va export haye asli:**
`MessengerHeartbeat()` — hich prop, hich return-e visual.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/messenger/layout.tsx` mount mikonad. Fetch be `POST /api/messenger/presence/heartbeat` miravad.

**Vabastegi ha:**
Hich, `fetch`-e mostaghim.

**Noktee mohem:**
Hich `beforeunload`/tab-close handler vojood nadarad ke `setOffline` ra seda bezanad — service-e `setOffline` (presence.ts) dar hich ja-i az UI feli seda zade nemishavad; consistency-e "OFFLINE-e fori" faghat via window-e 2-daghigheh-e `deriveStatus` (backend) hasel mishavad.

---

## `app/(app)/admin/messenger/page.tsx`

**Kar chie:**
Panel-e list-e room-haye GROUP/CHANNEL baraye admin — Server Component. `hasMessengerAdminAccess` guard mikonad (redirect be dashboard agar nabashad — bدون in permission, hich yek az `manage_rooms`/`manage_dept_rooms` nadarad). `createMode` az `searchParams.create === "1"` khوانده mishavad (URL-driven state, na client state — link-e "اتاق جدید" va "لغو ایجاد" faghat masir ra avaz mikonand). `canManageAll = hasPermission(actor, "messenger.manage_rooms")` — in tasmim migirad aya form-e create bayad `departmentId` ra majburi konad. `Promise.all` roo `listAdminRooms` (hamishe) va `listManagedDepartmentsForActor` (faghat agar `createMode`, vagarna array-e khali baraye jelogiri az query-e bihoode) — optimization-e amdi.

**Tabe va export haye asli:**
`metadata` (title: "مدیریت پیام‌رسان"). `MessengerAdminPage({ searchParams })` — default export, async Server Component.

**Kojaha estefade mishe va che asari dare:**
`app-nav.ts` link-e `/admin/messenger` (`MSG-ADMIN-01`) be inja eshareh mikonad. `MessengerRoomForm` (agar `createMode`) va `MessengerRoomTable` (hamishe) render mishavand.

**Vabastegi ha:**
`requireAuth`, `hasPermission`. `listAdminRooms`/`listManagedDepartmentsForActor` (rooms/admin-queries). `hasMessengerAdminAccess` (permissions). `MessengerRoomForm`/`MessengerRoomTable` (components).

**Noktee mohem:**
`searchParams` (Promise dar in neskhe-ye Next.js) faghat baraye toggle-e "create mode" estefade mishavad — hich filter/sort-e digar-e URL-driven vojood nadarad dar in panel.

---

## `app/(app)/admin/messenger/[id]/page.tsx`

**Kar chie:**
Safheh-e jozئiyat-e yek room baraye admin — namayesh-e meta-data, dokme-ye deactivate, form-e edit, va panel-e member. Hamun guard-e `hasMessengerAdminAccess`. `Promise.all` roo `getAdminRoom` (jozئiyat+member-ha) va `listAssignableStaffForRoom` (user-hayی ke mishe ezafe kard) hamzaman. UI-e conditional: agar `room.isActive`, form-e `MessengerRoomUpdateForm` neshan dade mishavad (room-e ghayr-fa'al digar edit-pazir nist, motabegh ba `updateRoom` service ke ROOM_INACTIVE mide). `MessengerRoomMemberPanel` hamishe render mishavad (chه active chه inactive — chon didan-e list-e member baraye room-e deactivate-shode hanooz useful ast, faghat "add" gheyr-fa'al mishavad dakhel-e khod-e component).

**Tabe va export haye asli:**
`metadata` (title: "اتاق گفتگو"). `MessengerRoomAdminPage({ params })` — `params: Promise<{ id: string }>`.

**Kojaha estefade mishe va che asari dare:**
`MessengerRoomTable` link-e ردیف-ha be inja miresand. `MessengerRoomDeactivateButton`, `MessengerRoomUpdateForm`, `MessengerRoomMemberPanel` hameye render-e in safheh hastand.

**Vabastegi ha:**
`requireAuth`, `hasMessengerAdminAccess`. `getAdminRoom`/`listAssignableStaffForRoom` (rooms/admin-queries). `CHAT_POST_POLICY_LABELS_FA`/`CHAT_ROOM_KIND_LABELS_FA` (constants). `Badge`, `SectionHeader` (ui shared).

**Noktee mohem:**
`dwgNo="MSG-ADMIN-01-D"` (suffix `-D` baraye "detail") convention-e hamun sabk-e traceability-e `MSG-ADMIN-01` (list) ast.

---

## `components/messenger/messenger-room-table.tsx`

**Kar chie:**
Jadval-e sadeh-ye list-e room-ha dar panel-e admin — Server-renderable (hich `"use client"` nist, hich state nadarad, faghat props → JSX). Agar `rooms.length === 0` bashad, `Alert` "اتاق گفتگویی تعریف نشده است." neshan dade mishavad be jaye jadval-e khali. Har radif link be `/admin/messenger/${room.id}` darad ta admin betavanad be safheh-ye jozئiyat-e hamun room bereh. Sotoon-ha: nam (به‌صورت link), no' (map az `CHAT_ROOM_KIND_LABELS_FA`), siasat-e ersal (map az `CHAT_POST_POLICY_LABELS_FA`), department (`room.department?.nameFa` ya "—" agar null), tedad-e a'za (`data-latin-nums="true"` ta adad hamishe latin render shavad, hattа dar RTL/Farsi locale), va vaziat (`Badge` ba matn-e فعال/غیرفعال bar asas-e `isActive`).

**Tabe va export haye asli:**
`MessengerRoomTable({ rooms })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/messenger/page.tsx` render mikonad ba `rooms` az `listAdminRooms`.

**Vabastegi ha:**
`Alert`, `Badge` (ui shared). `CHAT_POST_POLICY_LABELS_FA`/`CHAT_ROOM_KIND_LABELS_FA` (constants).

**Noktee mohem:**
Hich pagination/filter/search dar in jadval nist — hameye room-haye GROUP/CHANNEL-e scope-e actor yekja render mishavand; baraye tedad-e balay-e room momken ast niaz be safheh-bandi peyda shavad dar ayande.

---

## `components/messenger/messenger-room-form.tsx`

**Kar chie:**
Form-e "use client" baraye sakht-e room-e jadid (GROUP/CHANNEL) — dorost dakhel-e panel-e admin, na modal joda. `requiresDepartment` (az `!canManageAll` dar parent) ta'yin mikonad department majburi ast ya na. Vaghti `kind` be `CHANNEL` avaz mishavad, `postPolicy` khodkar be `ADMINS_ONLY` taghir mikonad (`onChange` handler-e `select`, na `useEffect`) — chon Channel manteghan bayad admin-only bashad, agarche form ejaze midahad user manually dobare be `ALL_MEMBERS` bargardanad. Submit `createMessengerRoomAction` (Server Action) ra mostaghim seda mizanad; `departmentId` faghat agar `requiresDepartment` ya khodesh porshode bashad ersal mishavad. Movafaghiyat → hich state-e "success" mahali nist chon action khodesh `redirect` mikonad (safheh avaz mishavad); faghat error-e mojood mimanad agar `!result.ok`.

**Tabe va export haye asli:**
`MessengerRoomForm({ requiresDepartment, departments })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/messenger/page.tsx` faghat vaghti `createMode` true bashad render mikonad.

**Vabastegi ha:**
`createMessengerRoomAction` (actions/messenger). `Alert`, `Button`, `FormField`, `Input` (ui shared).

**Noktee mohem:**
`createMessengerRoomAction` dar masir-e movafagh `redirect` mikonad (throw-e khas-e Next.js) — in component hich `router.push` mostaghim nemikonad, kolle navigation ra be Server Action vagozar mikonad.

---

## `components/messenger/messenger-room-update-form.tsx`

**Kar chie:**
Form-e "use client" baraye virayesh-e `nameFa`/`postPolicy`-ye room-e mojud. `useRouter()` az `next/navigation` baraye `router.refresh()` ba'ad az movafaghiyat — bar khalaf `MessengerRoomForm` ke `redirect` mikonad, in yeki `revalidatePath` (dakhel-e action) + `router.refresh()` (client) ra ba ham estefade mikonad ta Server Component-e والad dobare render shavad bدون full navigation. State-e `success`/`error` mahali baraye feedback-e faوری.

**Tabe va export haye asli:**
`MessengerRoomUpdateForm({ roomId, initial, disabled })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/messenger/[id]/page.tsx` faghat agar `room.isActive` bashad render mikonad.

**Vabastegi ha:**
`updateMessengerRoomAction` (actions/messenger). `Alert`, `Button`, `FormField`, `Input` (ui shared).

**Noktee mohem:**
`disabled` prop dar in component vojood dare vali dar `page.tsx` hich vaght `true` pass nemishavad (chon component faghat vaghti room active ast render mishavad) — in prop ehtemalan baraye future-reuse ya consistency-e API-ye component negah dashte shode.

---

## `components/messenger/messenger-room-member-panel.tsx`

**Kar chie:**
Panel-e pichideh-tarin-e UI-e admin — jadval-e a'za + form-e add + dokme-haye remove. `onAdd` `addMessengerRoomMemberAction` seda mizanad va ba'ad az movafaghiyat `router.refresh()`. `onRemove` aval `window.confirm(...)` (native browser confirm, hich modal-e custom) migirad, ba'd `removeMessengerRoomMemberAction`. `isOmnipresenceMemberRole(member.user.role)` (az constants) UI-e "protected" ra tarrahi mikonad — be jaye dokme-ye "حذف", yek `<span title="...">حذف غیرمجاز</span>` neshan dade mishavad (bدون click-handler, faghat tooltip-e tozihi). Agar `roomIsActive` false bashad, form-e "افزودن عضو" jayesh ra be `Alert` "مدیریت اعضای اتاق غیرفعال مجاز نیست" midahad — vali jadval-e mojud-e member-ha hamchenan neshan dade mishavad. Agar `users.length === 0` (hich staff-e ghabel-tarkhis-e digar namande), `Alert` joda neshan dade mishavad be jaye form-e khali.

**Tabe va export haye asli:**
Type-ha `Member`, `UserOption`. `MessengerRoomMemberPanel({ roomId, roomIsActive, members, users })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/messenger/[id]/page.tsx` hamishe render mikonad (chه active chه inactive) ba `members` az `getAdminRoom` va `users` az `listAssignableStaffForRoom`.

**Vabastegi ha:**
`addMessengerRoomMemberAction`/`removeMessengerRoomMemberAction` (actions/messenger). `isOmnipresenceMemberRole`/`CHAT_MEMBER_ROLE_LABELS_FA` (constants). `ROLE_LABELS_FA` (constants/roles — legacy Role enum labels, cross-module). `formatPersianDate` (utils/persian-date). `UserAvatar`, `Badge`, `Button`, `FormField`, `Alert` (ui shared).

**Noktee mohem:**
UI-e "protected member" faghat visual-hint ast — hattа agar in check hazf shavad va dokme-ye remove render shavad, server (`removeMember` → `isOmnipresenceRole`) hamishe CONFLICT barmigardune, pas security wa'ghan dar server ast, na inja.

---

## `components/messenger/messenger-room-deactivate-button.tsx`

**Kar chie:**
Dokme-ye "use client" baraye deactivate. `window.confirm` ghabl az amaliyat (payam-e Farsi-e sarih: "این اتاق غیرفعال شود؟ اعضا دیگر نمی‌توانند پیام جدید بفرستند."). Agar `!isActive` bashad, hich dokme-i render nemishavad — faghat `Alert` "این اتاق غیرفعال است." — yani component khodesh idempotent-guard-e UI-level darad hamsan ba service (ke agar already inactive bashad CONFLICT mide). Movafaghiyat → `router.refresh()`.

**Tabe va export haye asli:**
`MessengerRoomDeactivateButton({ roomId, isActive })`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/messenger/[id]/page.tsx` hamishe render mikonad (self-guard baraye active/inactive dakhelesh).

**Vabastegi ha:**
`deactivateMessengerRoomAction` (actions/messenger). `Alert`, `Button` (ui shared).

**Noktee mohem:**
Hich UI baraye "reactivate" vojood nadarad — motabegh-e service, chon hich action-e movazi-i baraye an tarrahi nashode.

---

## `scripts/sync-department-chat-rooms.ts`

**Kar chie:**
Script-e CLI-e backfill/ops — tanha rah-e ejra-ye dasti-ye `syncAllDepartmentChatRooms`. `import "dotenv/config"` ghabl az har chizi digar mizanad ta `DATABASE_URL`/env-haye digar az `.env` bدون nیaz be Next.js runtime load shavand — chon in script kharej az Next.js (via `npx tsx`) ejra mishavad. `main()` natijeh (`synced`, `failed`) ra log mikonad va agar `failed > 0`, `process.exitCode = 1` (ta CI/cron script betavanad shکست ra tashkhis dahad bدون parse-e stdout). Catch-e bironi-tar (`main().catch(...)`) baraye khataye kolli/sistemi (masalan DB down) ast, jodagane az per-department catch-e dakhel-e `syncAllDepartmentChatRooms` (ke per-department fail ra "failed++" mikonad, na kolle script ra motevaghef mikonad).

**Tabe va export haye asli:**
`main()` — internal, hich export (entry-point-e script). Comment-e bala-ye file docstring-e estefade ra midahad: `npx tsx scripts/sync-department-chat-rooms.ts`.

**Kojaha estefade mishe va che asari dare:**
Hich request-path/cron-e khodkar in ra seda nemizanad (comment-e code sarih tekrar mikonad: "Not wired to any request path"). Faghat manual, vaght-i ke admin/dev bekhahad hameye department-haye active ra ba chat rooms sync konad — masalan ba'ad az yek migration-e data-ye dasti ya agar hook-e best-effort-e CRM Admin dar yek bazeh-ye zamani kar nakarde bashad.

**Vabastegi ha:**
`syncAllDepartmentChatRooms` (rooms/sync-department). `dotenv/config`.

**Noktee mohem:**
Idempotent ast (comment-e code tasrih mikonad "Safe to re-run") — chon `ensureDepartmentChatRoom` khodesh upsert-based ast, ejra-ye mokarrar hich duplicate/side-effect-e ghayr-monتazer ejad nemikonad; faghat membership ra ba vaziat-e felli-e `Department` hamahang mikonad.
