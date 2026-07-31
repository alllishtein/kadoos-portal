# Messenger — schema va room services (ghesmat 1)

In file-ha hasteh-e data-model-e Messenger va service-haye "room" hastan — sakhtan, taghir, list, inbox, thread, member, deactivate, admin query, department sync, va omnipresence. Label-ha kamelan Finglish-an.

## `prisma/schema.prisma` — `ChatRoom`, `ChatRoomMember`, `ChatMessage`, `ChatMessageReceipt`, `UserPresence` (+ chat enums)

**Kar chie:**
In ghesmat az schema kolle domain-e Messenger ra tarif mikonad — panj model va chahar enum. `ChatRoomKind` mige otagh che ja'ist: `DEPARTMENT` (system-managed, az org sync mishe), `GROUP` (dast-i, goftogooye do-tarafe), `CHANNEL` (dast-i, pakhsh-e yek-tarafe). `ChatPostPolicy` mige ki mitune post kone: `ALL_MEMBERS` ya `ADMINS_ONLY`. `ChatMemberRole` do darajeh dare: `MEMBER`/`ADMIN`. Model `ChatRoom` sotoon-e `departmentId` ra `@unique` gozashte — yani be ezaye har department, hadaksar yek otagh DEPARTMENT vojood dare (`onDelete: Cascade` roo relation department yani agar department pak beshe, otaghesh ham pak mishe). `createdById` nullable ba `onDelete: SetNull` ast ta delete-e user creator, room ra pak nakone. `ChatRoomMember` composite PK `(roomId, userId)` dare — yani membership yek-bar-per-user-per-room ast, na jadval-e joda ba id. `ChatMessage.body` no'-e `@db.Text` ast baraye tool-e keyfi. `ChatMessageReceipt` composite PK `(messageId, userId)` dare ba do sotoon-e nullable `deliveredAt`/`readAt` — nabud-e radif yani "hanooz delivered/read nashode", na inke false bashe; in tafavot dar service-haye receipts mohem ast. `UserPresence` yek radif-be-ezaye-har-user ast (`userId` PK) ba `status` (`ONLINE`/`OFFLINE`) va `lastSeenAt` — heartbeat client in ra bروزresani mikone. Hich jadval-e "typing indicator" ya "message edit/delete" vojood nadarad — dar in neskhe scope nashode.

**Tabe va export haye asli:**
Model-ha: `ChatRoom`, `ChatRoomMember`, `ChatMessage`, `ChatMessageReceipt`, `UserPresence`. Enum-ha: `ChatRoomKind`, `ChatPostPolicy`, `ChatMemberRole`, `UserPresenceStatus`. Index-haye kelidi: `ChatRoom` roo `[kind, isActive]` va `[createdById]`; `ChatRoomMember` roo `[userId]` (baraye "list-e otagh-haye man"); `ChatMessage` roo `[roomId, createdAt]` (pagination-e thread) va `[authorId]`; `ChatMessageReceipt` roo `[userId, readAt]` (unread-count).

**Kojaha estefade mishe va che asari dare:**
Har service dar `lib/services/messenger/**` mostaghiman az in model-ha estefade mikone. `departmentId @unique` roo `ChatRoom` maani mide ke `ensureDepartmentChatRoom` mitune az `upsert({ where: { departmentId } })` estefade kone bedune ehtiaj be findFirst joda. Agar kesi in unique ra bardare, sync-e department dochar race condition mishe (chand otagh baraye yek department). Agar composite PK-haye `ChatRoomMember`/`ChatMessageReceipt` avaz beshan be id-e mojaza, hameye `upsert({ where: { roomId_userId: ... } })` va `messageId_userId` dar sar-taser service-ha crash mikonan.

**Vabastegi ha:**
`Department` (baraye `ChatRoom.departmentId`) va `User` (baraye member/author/receipt/presence) — har do az domain-haye digar. Migration file `20260727160000_messenger_m5_notifications` neshoon mide MESSAGE_RECEIVED notification event ham-zaman ba in schema ezafe shode.

**Noktee mohem:**
Hich "soft-delete" baraye `ChatMessage` nist — payam-ha faghat create mishan, hich API update/delete nadarand. `ChatRoom.isActive = false` ("deactivate") ye "freeze" ast na delete: message-ha va member-ha bemoonan, faghat post/manage digar majaz nist. DEPARTMENT room-ha hich vaght deactivate nemishan (service-e `deactivateRoom` in ra explicit block mikone).

---

## `lib/services/messenger/rooms/create.ts`

**Kar chie:**
In file room-e jadid (GROUP ya CHANNEL) misaze — DEPARTMENT azash mostasna ast va bayad az `ensureDepartmentChatRoom` bere. Aval `assertCanManageRoom` check mikone actor ya `messenger.manage_rooms` ya `messenger.manage_dept_rooms` dashte bashe, vagarna FORBIDDEN. Ba'd input ra ba `createChatRoomSchema` parse mikone; agar `kind === "DEPARTMENT"` bashe, khataye VALIDATION mide chon in masir faghat baraye GROUP/CHANNEL ast. Sepas check-e dovom: agar actor `messenger.manage_rooms` (full) nadashte bashe, bayad `departmentId` bedahad va `assertCanManageDepartmentRoom` ra pass kone (yani manager-e hamun department bashe) — in yani department-leader-ha faghat baraye department-e khodeshan mitunan GROUP/CHANNEL besazand. `postPolicy` agar nayamade bashe, default-esh baraye CHANNEL `ADMINS_ONLY` va baraye GROUP `ALL_MEMBERS` ast. `memberIds` dedupe mishavad va khod-e actor az list hazf mishavad (chon jodagane ADMIN ezafe mishe). Kolle kar-e DB dar yek `$transaction` ast: aval `assertMemberUsersExist` (hameye memberId-ha bayad user-e active va gheyr-`EXTERNAL_USER` bashan, vagarna VALIDATION), ba'd `ChatRoom.create`, ba'd khod-e creator be onvan ADMIN member mishavad, ba'd har memberId-e digar be onvan MEMBER upsert mishavad, va dar akhar `upsertOpsManagerAdmins` seda mishavad ta OPERATIONS_MANAGER/SUPER_ADMIN hamishegi ADMIN-e in otagh bashan ("omnipresence").

**Tabe va export haye asli:**
Type `ChatRoomDto` — shape-e public-e room baraye response/UI (id, kind, nameFa, departmentId, postPolicy, isActive, createdById, createdAt/updatedAt be ISO string). `createChatRoom(actor, raw)` — success → `ChatRoomDto`; failure-ha: FORBIDDEN (permission), VALIDATION (kind ghalat ya member ghalat).

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/rooms/route.ts` (`POST`) va `lib/actions/messenger.ts` (`createMessengerRoomAction`, az UI admin form) in tabe ra seda mizanan. Agar `assertMemberUsersExist` digar `EXTERNAL_USER` ra exclude nakone, karbaran-e biruni mitunan ozv-e goftogooye dakheli beshan. Agar `upsertOpsManagerAdmins` az transaction hazf beshe, room-haye jadid omnipresence nakhahand dasht va ops manager ba'dan bayad dast-i ezafe beshe.

**Vabastegi ha:**
`createChatRoomSchema` (validations) baraye shape-e vorodi. `assertCanManageRoom`/`assertCanManageDepartmentRoom` (permissions) baraye authorization. `hasPermission` mostaghim baraye tashkhis-e full-vs-scoped manager. `upsertOpsManagerAdmins` (omnipresence) baraye membership-e sistemi.

**Noktee mohem:**
DEPARTMENT hardcoded reject mishavad inja — in "guard rail" ast ta kesi az API-e omumi otagh-e department nasazad, chon otagh-e department bayad hamishe az `Department` sync beshavad na dast-i, vagarna do system-e mowazi baraye department room peida mishavad.

---

## `lib/services/messenger/rooms/update.ts`

**Kar chie:**
`nameFa` va/ya `postPolicy` ye room-e mojud ra taghir midahad. Aval `updateChatRoomSchema` parse mikone (refine mikone hadaghal yeki az do field bayad bashad). Room ra minimal select mikonad (id, kind, departmentId, isActive); agar peida nashod NOT_FOUND, agar `isActive === false` bashad ROOM_INACTIVE (nemishavad otagh-e ghair-faal ra virayesh kard). `assertCanManageExistingRoom` authorization ra check mikonad (full manager ya department-leader-e hamun department). Ye rule-e khas baraye DEPARTMENT: agar kind DEPARTMENT bashad va caller bekhahad `postPolicy` ra be chizi joz `ALL_MEMBERS` taghir bedahad, VALIDATION mide — DEPARTMENT room hamishe `ALL_MEMBERS` mimanad ta goftogooye department "fair" bashad (hich kasi majbur be ADMINS_ONLY nakonad). Dar akhar update-e vaghei faghat field-haye mojood ra apply mikonad va agar kind DEPARTMENT bashad, `postPolicy` ra hatta agar frestade shode bashad, apply nemikonad.

**Tabe va export haye asli:**
`updateRoom(roomId, actor, raw)` — success → `ChatRoomDto`-e be-rooz-shode. Failure: NOT_FOUND, ROOM_INACTIVE, FORBIDDEN, VALIDATION (postPolicy-e DEPARTMENT).

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/rooms/[id]/route.ts` (`PATCH`) va `lib/actions/messenger.ts` (`updateMessengerRoomAction`, az `MessengerRoomUpdateForm`). Agar guard-e DEPARTMENT hazf beshavad, admin-e department mitune postPolicy-ye otagh-e department ra be ADMINS_ONLY avaz kone va ozv-haye adi digar sedaye khod ra az dast midahand.

**Vabastegi ha:**
`updateChatRoomSchema` (validations). `assertCanManageExistingRoom` (permissions) baraye tashkhis-e scoped-vs-full manager.

**Noktee mohem:**
`kind` va `departmentId` hichvaght az in masir taghir nemikonand — faghat `nameFa`/`postPolicy`. Taghir-e kind ya jabejaee-e department niaz be recreate darad, na update.

---

## `lib/services/messenger/rooms/list.ts`

**Kar chie:**
Ye list-e sade-tar az inbox baraye room-haye actor midahad — bedune preview-e akharin payam. Aval `assertMessengerAccess` (permission `messenger.read`). Ba'd `chatRoomMember.findMany` roo `userId = actor.id` va `room.isActive = true`, ba pagination (`take` maximal 100, `skip`). Baraye har membership, `_count.members` va akharin `createdAt`-e yek payam (`take: 1`, `orderBy desc`) migirad ta `memberCount`/`lastMessageAt` besazad. `orderBy: { joinedAt: "desc" }` yani jadidtarin ozviyat-ha aval miayand — in tarikh-e ozviyat ast na tarikh-e akharin payam (bar khalaf inbox ke bar asas-e akharin payam sort mikonad).

**Tabe va export haye asli:**
Type `ChatRoomListItemDto` (= `ChatRoomDto` + `memberCount` + `lastMessageAt`). `listRoomsForActor(actor, options?)` — success → array. FORBIDDEN agar `messenger.read` nadashte bashad.

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/rooms/route.ts` (`GET`) — endpoint-e list-e sade ke dar hich UI-e daroon-e project mostaghim ejra nemishavad (thread/inbox az `listInboxForActor` estefade mikonand); ehtemalan baraye future ya integration-e biruni negah dashte shode.

**Vabastegi ha:**
`assertMessengerAccess` (permissions).

**Noktee mohem:**
Order-e in list ba order-e inbox farg dare — agar UI in do-ra ba ham ghati kone, tartib-e namayesh gheyr-montazer mishavad.

---

## `lib/services/messenger/rooms/inbox.ts`

**Kar chie:**
Projection-e asli-e sidebar-e messenger — room + preview-e akharin payam + shomaresh-e unread be ezaye har room, be tartib-e taze-tarin fa'aliyat. Aval `assertMessengerAccess`. `chatRoomMember.findMany` room-ha ra migirad ba akharin payam (`take:1`, hamrah ba `author.name`/`avatarStorageKey`). Ba'd yek query-e joda: `chatMessage.groupBy({ by: ["roomId"] })` roo hameye in room-id-ha ba condition-e "unread": `authorId != actor.id` va (`receipts.none` baraye in user, YA `receipts.some` ba `readAt: null`) — comment sarih mige in semantics bayad mesle `getUnreadCount` bemanad. Natije nهایi map mishavad be `MessengerInboxItemDto` va dar akhar client-side (dar JS, na DB) bar asas-e `lastMessageAt` descending sort mishavad — chon Prisma nemitune roo aggregate-e nested sort kone.

**Tabe va export haye asli:**
Type `MessengerInboxItemDto` (room + `lastMessage` preview + `unreadCount`). `listInboxForActor(actor, options?)` — success → array sorted-e taze-be-ghadim.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/messenger/page.tsx` (server-side initial load) va `app/api/messenger/inbox/route.ts` (client polling az `MessengerInboxList`). Agar semantics-e unread inja az `receipts.ts` divergence peida kone, badge-e sidebar ba shomareshe vaghei-e safheh-e thread nemikhanad.

**Vabastegi ha:**
`assertMessengerAccess` (permissions). Query-e unread mostaghiman az `chatMessage`/`chatMessageReceipt` — hich helper-e moshtarek ba `getUnreadCount` nadarad (do bar copy-paste shode, bayad sync bemanand).

**Noktee mohem:**
Sort dar application layer anjam mishavad chon Prisma aggregate-e nested-e "akharin message-e har room" ra nemitune order-e nهایi bedahad — agar tedad-e room-ha ziad shavad (sad-ha), in pattern bayad be raw query taghir konad.

---

## `lib/services/messenger/rooms/thread.ts`

**Kar chie:**
Metadata-e ye room-e khas ra baraye safheh-e thread amade mikonad — ba tavajoh be role-e khod-e actor dar hamun room. Aval `assertMessengerAccess` va `assertRoomMember` (agar actor ozv-e in room nabashad, NOT_FOUND barmigardune — na FORBIDDEN, ta wojud/adam-vojud-e room leak nashavad be gheyr-a'za). Room ra migirad hamrah ba `members` filter-shode roo `userId = actor.id` (`take:1`) ta role-e khod-e actor ra begirad. Agar room peida nashod ya `isActive` false bashad, NOT_FOUND. `canPost` mohasebe mishavad: `postPolicy === "ALL_MEMBERS"` YA `actorMemberRole === "ADMIN"`.

**Tabe va export haye asli:**
Type `ThreadRoomDto` (id, kind, nameFa, postPolicy, `actorMemberRole`, `canPost`). `getThreadRoomForActor(actor, roomId)` — success → DTO; NOT_FOUND agar room nabashad/inactive bashad/actor ozv nabashad; FORBIDDEN agar `messenger.read` nadashte bashad.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/messenger/[roomId]/page.tsx` in ra seda mizanad ta be `MessengerThread` component bedahad chizi ke UI baraye tasmim-e "composer neshan bedeh ya alert" niaz darad (`canPost`). Agar `canPost` ghalat mohasebe shavad, UI ejaze-ye ersal midahad vali server (`sendMessage`) bazham block mikonad — pas UX ghalat mishavad vali security nemishekanad.

**Vabastegi ha:**
`assertMessengerAccess`/`assertRoomMember` (permissions).

**Noktee mohem:**
NOT_FOUND baraye "actor ozv nist" amdi ast — behtar az FORBIDDEN chon jelogiri mikonad az inke gheyr-a'za befahmand room-e khasi vojood darad.

---

## `lib/services/messenger/rooms/members.ts`

**Kar chie:**
Chahar tabe-ye CRUD-e membership-e room: list baraye admin, list baraye participant (har ozvi), add, remove. `listRoomMembers` niaz be `assertCanManageExistingRoom` darad (faghat manager). `listRoomParticipantsForActor` faghat niaz be `assertMessengerAccess` + `assertRoomMember` darad — yani har ozv-e adi mitune list-e ham-otaghi-ha ra bebinad (baraye presence strip dar thread), na faghat admin. `addMember` target user ra check mikonad: bayad `isActive` va gheyr-`EXTERNAL_USER` bashad, vagarna VALIDATION; agar already member bashad, CONFLICT ("User already a room member"). `removeMember` do laye protection dare: (1) agar target `OPERATIONS_MANAGER`/`SUPER_ADMIN` bashad (`isOmnipresenceRole`), CONFLICT — in role-ha az room hazf nemishavand chon hamishegi bayad hazor bashand; (2) agar membership vojood nadashte bashad, NOT_FOUND. Har do tabe aval `loadRoomForManage` seda mizanand ke room-e mojud+active ra migirad va `assertCanManageExistingRoom` ra apply mikonad.

**Tabe va export haye asli:**
`listRoomMembers(actor, roomId)` — admin-only, → `AdminChatRoomMember[]`. `listRoomParticipantsForActor(actor, roomId)` — har ozv, → hamun shape. `addMember(roomId, actor, raw)` — parse ba `chatRoomMemberSchema`, → member-e jadid ya khataye VALIDATION/CONFLICT. `removeMember(roomId, actor, targetUserId)` — void ya khataye NOT_FOUND/CONFLICT.

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/rooms/[id]/members/route.ts` (GET/POST/DELETE) va `app/api/messenger/rooms/[id]/participants/route.ts` (GET) mostaghim in ra seda mizanand. `lib/actions/messenger.ts` (add/remove actions) az `MessengerRoomMemberPanel` estefade mikonand. Agar `isOmnipresenceRole` guard hazf beshavad, admin-e department mitune ops manager ra az room-e khodesh bardarad va omnipresence beshkane.

**Vabastegi ha:**
`chatRoomMemberSchema` (validations). `assertCanManageExistingRoom`/`assertMessengerAccess`/`assertRoomMember` (permissions). Type `AdminChatRoomMember` az `admin-queries.ts` import mishavad.

**Noktee mohem:**
Do masir-e mojaza baraye "did-e membership" vojood darad — yeki admin-only (`listRoomMembers`, hameye field-ha), yeki har-ozv (`listRoomParticipantsForActor`, hamun shape vali RBAC-e sabok-tar). In dogana-gi amdist ta presence-strip dar UI-e mo'mooli be admin permission niaz nadashte bashad.

---

## `lib/services/messenger/rooms/deactivate.ts`

**Kar chie:**
Room-e GROUP/CHANNEL ra "freeze" mikonad (`isActive = false`) — na delete vaghei. Room ra minimal migirad; agar peida nashod NOT_FOUND. Agar kind DEPARTMENT bashad, CONFLICT ("Department rooms cannot be deactivated") — department room hich vaght az in masir khamosh nemishavad, chon lifecycle-esh az `ensureDepartmentChatRoom`/`isActive`-e khod-e department miayad. Agar already `!isActive` bashad, CONFLICT ("Room already inactive") — idempotent-nabudan-e amdi ta admin motavajeh she deactivate-e dobare bi-ma'nast. `assertCanManageExistingRoom` authorization-e manage ra check mikonad ghabl az update-e vaghei.

**Tabe va export haye asli:**
`deactivateRoom(roomId, actor)` — success → `ChatRoomDto` (isActive=false). Failure: NOT_FOUND, CONFLICT (DEPARTMENT ya already-inactive), FORBIDDEN.

**Kojaha estefade mishe va che asari dare:**
`app/api/messenger/rooms/[id]/deactivate/route.ts` va `lib/actions/messenger.ts` (`deactivateMessengerRoomAction`, az `MessengerRoomDeactivateButton`). Vaghti room deactivate mishavad, `sendMessage` va `updateRoom` digar ejaze-ye amaliyat nemidahand (ROOM_INACTIVE) — vali message-haye ghabli va membership-ha hamchenan khandani mimanand.

**Vabastegi ha:**
`assertCanManageExistingRoom` (permissions).

**Noktee mohem:**
Hich masir-e "reactivate" vojood nadarad dar in service — vaghti otagh deactivate shod, hamishegi hamun jur mimanad, magar direct DB edit.

---

## `lib/services/messenger/rooms/admin-queries.ts`

**Kar chie:**
Layer-e read-only baraye panel-e admin-e messenger (`/admin/messenger`) ke scope-e dasttresi ra sarih jodagane az CRUD-e membership negah midarad. `adminRoomWhere` markaz-e in file ast: aval `hasMessengerAdminAccess` check mikonad (FORBIDDEN agar nabashad), ba'd where-clause-e Prisma misaze — hamishe faghat `kind in [GROUP, CHANNEL]` (DEPARTMENT hich vaght az panel-e admin dide nemishavad chon jodagane sync mishavad); agar actor `messenger.manage_rooms` (full) dashte bashad, hamun where kafi ast; vagarna `findManagedDepartmentIds` migirad va `departmentId in [...]` ezafe mikonad ta department-leader faghat room-haye department-e khodesh ra bebinad. `listAdminRooms` va `getAdminRoom` az in where estefade mikonand. `getAdminRoom` tamam member-ha ra ham include mikonad. `listAssignableStaffForRoom` (staff-haye ghabel-e ezafe-shodan be room) aval `getAdminRoom` ra seda mizanad — ke khodesh authorization ra apply mikonad — ba'd `assertCanManageExistingRoom` ra dobare (redundant-e amdi baraye etminan) seda mizanad, va dar akhar user-haye active-e gheyr-`EXTERNAL_USER` ke already member nistand ra (max 200) barmigardune. `listManagedDepartmentsForActor` baraye porkardan-e dropdown-e "department" dar form-e sakht-e room: full-manager hameye department-e active ra mibinad, department-leader faghat mal-e khodesh ra.

**Tabe va export haye asli:**
Type-ha: `AdminChatRoomRow`, `AdminChatRoomMember` (in ja tarif shode, jaye digar import mishavad), `AdminChatRoomDetail`. `listAdminRooms(actor)`, `getAdminRoom(actor, roomId)` (NOT_FOUND agar peida nashavad/scope-e actor nabashad), `listAssignableStaffForRoom(actor, roomId)`, `listManagedDepartmentsForActor(actor)`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/messenger/page.tsx` va `app/(app)/admin/messenger/[id]/page.tsx` mostaghim in tabe-ha ra seda mizanand (Server Component, bedune API route-e vaset). `lib/services/messenger/rooms/members.ts` (`AdminChatRoomMember` type) va `deactivate.ts`/`update.ts` (indirectly ba'ad az query) az hamin scoping-e `adminRoomWhere` peyravi mikonand chon `assertCanManageExistingRoom` mantegh-e mosha-be darad. Agar `adminRoomWhere` DEPARTMENT ra az filter bardarad, panel-e admin room-haye department-e khodkar ra ham neshan midahad ke UI baraye edit-e ancha tarahi nashode.

**Vabastegi ha:**
`hasMessengerAdminAccess`, `findManagedDepartmentIds`, `assertCanManageExistingRoom` (hameh az `permissions.ts`). `hasPermission` mostaghim baraye tashkhis-e full-vs-scoped.

**Noktee mohem:**
Do-bar-farakhani-e authorization dar `listAssignableStaffForRoom` (`getAdminRoom` + `assertCanManageExistingRoom`) belt-and-suspenders ast, moshabeh-e pattern-e Auth — hazf-e yeki security-hole nemisazad chon digari hanooz hast, vali comment-e code in ra tozih nemidahad, faghat khandan-e diqiq-e call-chain neshan midahad.

---

## `lib/services/messenger/rooms/sync-department.ts`

**Kar chie:**
Room-e DEPARTMENT ra az data-ye sazmani (`Department` + manager + operators) idempotent besazad ya be-rooz konad. `ensureDepartmentChatRoom(departmentId)` aval department ra ba manager va operator-ha migirad; agar peida nashod, khataye `DEPARTMENT_NOT_FOUND` mide. `desiredMemberIds` = union-e operator-ha + manager (agar bashad). Ba'd hameye `OPERATIONS_MANAGER`/`SUPER_ADMIN`-haye active ("ops") ra migirad va be `desiredMemberIds` ezafe mikonad — inha "protected" hastand. Dar yek `$transaction`: `chatRoom.upsert({ where: { departmentId } })` (create agar nabashad, update-e `nameFa`/`isActive` agar bashad — az roo `departmentId @unique` dar schema kar mikonad); ba'd har `userId` dar `desiredMemberIds` upsert mishavad ba role `ADMIN` (agar protected ya manager bashad) ya `MEMBER`; ba'd `upsertOpsManagerAdmins` dobare seda mishavad (idempotent, hich zarari nadarad); dar akhar hameye member-haye mojud ke digar dar `desiredMemberIds` nistand PEYDA mishavand va — agar protected nabashand — HAZF mishavand (yani agar operator az department kharej shavad, az chat-e department ham kharej mishavad, magar ops-manager/super-admin ke hamishe mimanad). `ensureDepartmentChatRoomBestEffort` wrapper-e fire-and-forget ast (hich vaght throw nemikone, faghat log) baraye seda-zadan az CRM Admin post-commit hook-ha bedune inke flow-e asli ra block kone. `syncAllDepartmentChatRooms` roo hameye department-haye active loop mizanad va shomaresh-e synced/failed barmigardune — script-e CLI in ra seda mizanad.

**Tabe va export haye asli:**
`ensureDepartmentChatRoom(departmentId)` — success → `DepartmentChatRoomDto`; failure → throw `MessengerServiceError("DEPARTMENT_NOT_FOUND")`. `ensureDepartmentChatRoomBestEffort(departmentId)` — void, hichvaght throw nemikone (catch dakheli). `syncAllDepartmentChatRooms()` — `{ synced, failed }`.

**Kojaha estefade mishe va che asari dare:**
Comment-e code mige "reused by department sync and custom room creation" — vali khode `ensureDepartmentChatRoom`/`ensureDepartmentChatRoomBestEffort` faghat az CRM Admin (post-commit hook-e taghir-e department/manager/operator) va script-e CLI seda zade mishavand, na az request-path-e mostaghim-e Messenger. Agar CRM Admin digar in hook ra seda nazanad, room-e department out-of-sync mimanad ta manual re-run-e script.

**Vabastegi ha:**
`Department` (manager/operator-ha), `User` (baraye ops-manager list), `upsertOpsManagerAdmins` (az `omnipresence.ts`), `MessengerServiceError`.

**Noktee mohem:**
In file "not wired to any request path" ast be joz best-effort hook — yani agar CRM Admin ba tavajoh be repo-scan tavaghghof kone in ra seda bezanad, hich cron/job-e digar jaygozin nemishavad; script-e dast-i tanha rah-e backfill ast.

---

## `lib/services/messenger/rooms/omnipresence.ts`

**Kar chie:**
Do helper-e koochak-e moshtarek baraye "hozur-e hamishegi"-ye OPERATIONS_MANAGER/SUPER_ADMIN dar har room. `upsertOpsManagerAdmins(db, roomId)` hameye user-haye active-e in do role ra migirad va be ezaye har yeki, `chatRoomMember.upsert` mizanad ba role `ADMIN` (chه create chه update — hamishe ADMIN mishavand, hattا agar ghablan MEMBER budand). `db` parameter az no' `Prisma.TransactionClient | typeof prisma` ast — yani mitune ham dakhel-e transaction (az `create.ts`/`sync-department.ts`) va ham mostaghim seda zade beshe. `listOpsManagerUserIds` faghat id-haye hamun user-ha ra barmigardune, bedune taghir dar DB — baraye ja-haee ke faghat niaz be list dashte bashand, na upsert.

**Tabe va export haye asli:**
`upsertOpsManagerAdmins(db, roomId)` — void, side-effect: hameye ops/super-admin-e active ra ADMIN-e room mikonad. `listOpsManagerUserIds(db)` — `string[]`.

**Kojaha estefade mishe va che asari dare:**
`rooms/create.ts` ba'd az sakht-e room-e jadid seda mizanad. `rooms/sync-department.ts` ham dar sakht ham dar update-e department room seda mizanad. Agar in tabe seda zade nashavad, room-haye jadid omnipresence-e ops-manager ra nakhahand dasht — yani agar OPERATIONS_MANAGER bekhahad hame-ja peyda beshavad (policy-e sazmani), in guarantee az beyn mira.

**Vabastegi ha:**
`Prisma.TransactionClient` type baraye hamsaz budan ba transaction-haye khahande.

**Noktee mohem:**
Idempotent ast — seda-zadan-e mokarrar hich khataee/side-effect-e ezafi nadarad chon upsert ast, pas "belt and suspenders" (seda-zadan-e chandbare az chand ja) bi-khatar ast.
