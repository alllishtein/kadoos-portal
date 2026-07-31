# Notifications — schema, emit va inbox-e karbar (ghesmat 1)

In file schema-e Prisma-e Notifications va sub-group A (emit, safe-emit, catalog, queries, unread, preferences, render, mask, flags, permissions, errors, request-cache, action-ha, validation-ha, constant-ha, `lib/api` gate, API route-haye inbox/preferences, do page-e self-service, va 4 component-e UI) ra tozih midahad. Label-ha kamelan Finglish-an.

**Cross-links (na file-e TODO-e mostaghim-e in module):** Chand vabastegi-e birooni faghat baraye zamineh zekr mishavand, na be onvan-e `##`-e mostaghil chon mostanad-e komel-eshun ja-ye digar hast. `requireAuth`/`UnauthorizedError` (`lib/auth/session.ts`) va `hasPermission` (`lib/auth/permissions/resolve.ts`) mostanad-e komel dar `For Developer/Auth/` va `For Developer/RBAC/` darand. `type Actor` az `lib/services/crm/visibility.ts` miad — yek shape-e sadeh-e `{ id, role, appRoleId? }` ke chand module (CRM, Notifications) moshtarekan estefade mikonand. `components/layout/app-header.tsx` va `app/(app)/layout.tsx` (layout-e asli-e app) `NotificationBell` va `getUnreadCountForRequest` ro seda mizanand — khodeshun bakhsh-e Dashboard/Shared hastand, na in module.

## `prisma/schema.prisma` — `Notification`, `NotificationPreference`, `NotificationTemplate`, `NotificationDelivery` (+ enum-ha)

**Kar chie:**
Chahar model-e core-e platform-e Notifications ra tarif mikone. `Notification` radif-e inbox-e karbar ast: `recipientUserId` + `category`/`eventKey` (az do enum, `NotificationCategory` va `NotificationEventKey`), `title`/`body`-e render-shode (motn-e nahaee, na template), `payload` Json-e faghat baraye namayesh/debug (comment sarih mige "never use for business logic"), `entityType`/`entityId`/`href` baraye link-e deep, `readAt`/`deletedAt` baraye vaziat-e khandan/hazf-e narm. Index-ha (`recipientUserId+createdAt`, `+readAt`, `+deletedAt`, `eventKey`) daghighan motabegh-e query-haye list/unread-count/soft-delete hastand. `NotificationDelivery` yek radif-be-ezaye-har-channel ast (`@@unique([notificationId, channel])` — yani IN_APP/SMS/EMAIL har kodum faghat yek radif delivery daran); `status` az enum `NotificationDeliveryStatus` (PENDING→SENDING→SENT/FAILED/SKIPPED/CANCELLED) ast, `attemptCount`/`maxAttempts`/`nextAttemptAt` baraye retry-backoff, `destination` "Masked destination only" — hich vaght mobile/email-e khaam inja zakhire nemishe. `NotificationPreference` matrix-e `userId+category+channel → enabled` ast; nabudan-e radif ("lazy default") ma'ni-ash enabled ast, na disabled — in convention dar sarasar-e service-ha tekrar mishe. `NotificationTemplate` be-ezaye har `eventKey+channel+locale` yek `bodyTemplate` (+ `subject`/`titleTemplate` ekhtiyari) darad, `isActive` flag mikone ke aya template zende ast ya na. `NotificationEventKey` enum-e sabet-e tamam-e ruydad-haye system ast (tiket, recruitment, finance, operations, payroll, website, messenger) — ezafe kardan-e event-e jadid niaz be migration darad.

**Tabe va export haye asli:**
`Notification` — model-e inbox; `deliveries` relation be `NotificationDelivery[]` (`onDelete: Cascade` az samt-e delivery).
`NotificationDelivery` — radif-e per-channel; unique-e tarkibi `[notificationId, channel]` jelo-ye do-bar-sakht-e delivery baraye hamun channel ro migire.
`NotificationPreference` — unique-e `[userId, category, channel]`; "absence of row = enabled" tuye khod-e comment-e code amade.
`NotificationTemplate` — unique-e zemni `eventKey_channel_locale` (dar `upsertTemplate` estefade mishe).
Enum-ha: `NotificationChannel` (IN_APP/SMS/EMAIL/PUSH — PUSH hanooz filter mishe hame-ja), `NotificationDeliveryStatus`, `NotificationCategory` (7 ta), `NotificationEventKey` (25 ta ba comment-haye ADR/sprint dar khodeshun).

**Kojaha estefade mishe va che asari dare:**
Tamam-e file-haye in char ghesmat-e module (emit, dispatch, deliveries console, template admin) mostaghim ya ghair-mostaghim rooye in char model kar mikonan. Modules-e digar (Ticket, Recruitment, Finance, Operations, Payroll, Website, Messenger) faghat `emitNotification`/`safeEmitNotification` ro seda mizanand va mostaghim be in model-ha dast nemizanand — pas taghir-e shape-e `Notification`/`NotificationDelivery` (masalan hazf-e `payload` ya `destination`) sarasar-e system asar migozare bedune inke consumer-haye biroon in schema ro import karde bashand. Agar `@@unique([notificationId, channel])` bardashte beshe, `emit.ts` mitune do delivery-e hamsan besazad va dispatch do bar SMS/EMAIL befreste. Agar `NotificationEventKey` enum-e jadid ezafe beshe bedune ke `NOTIFICATION_CATALOG` (in ghesmat) va `NOTIFICATION_EVENT_LABELS_FA` (constants) update beshan, `emitNotification` runtime error mide (`catalog[eventKey]` undefined).

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — mahz Prisma schema. Vabastegi-e ma'kus: `User.notifications`/`notificationPreferences` relation-ha, va hameye service-haye in char sub-group.

**Noktee mohem:**
`destination` va `payload` do ja hastand ke bayad hamishe PII-safe bemoonan: `destination` faghat masked (`maskMobile`/`maskEmail`) zakhire mishe, va `payload.vars` faghat baraye render — hich key-e hassas (otp, password, token) nabayad vared-e `vars` beshe chon `payload` dar DB commit mishe va admin console (`deliveries/detail.ts`) az un mikhoone. Categorie-haye `PAYROLL`/`FINANCE` dar service-haye admin console be onvan "sensitive" tashkhis dade mishan (`SENSITIVE_CATEGORIES` dar `deliveries/detail.ts`), pas in enum bayad ba un list ham-ahang bemoone.

---

## `lib/services/notifications/emit.ts`

**Kar chie:**
Tabe-ye markazi-e "sakhtan"-e notification: yek `Notification` + N ta `NotificationDelivery` be-ezaye har channel dar yek `$transaction` misaze. Aval input ro ba `emitNotificationSchema` (Zod) validate mikone — agar fail beshe, faghat warn mikone va `{ created: [], skipped: true }` bar migardune (fail-open, hargez throw nemikone ta caller-haye domain-e digar crash nakonand). Channel-ha ya az `input.channels` miad ya default-e `NOTIFICATION_CATALOG[eventKey].defaultChannels`, va PUSH hamishe filter mishe (hanooz piade nashode). Baraye har `recipientUserId` (unique-shode), user/template/preference-map ro batch mikhoone (se query-e movazi ba `Promise.all`), ba'd title/body ro az template-e IN_APP-e active ya default-e catalog render mikone (`renderTemplate`). Baraye har channel: IN_APP hamun-lahze "SENT" ya "SKIPPED" mishe (bar asas-e preference + feature-flag), amma SMS/EMAIL faghat radif-e "PENDING" (agar preference/flag/contact-info OK bashe) ya "SKIPPED" misazad — hich ersal-e vaghei inja anjam nemishe, chon N4 dispatcher (ghesmat 3) masool-e ersal-e vaghei ast. Har user dar `try/catch`-e jodagane create mishe ta khataye yek user (masalan FK) baghiye ro block nakone.

**Tabe va export haye asli:**
`EmitNotificationInput` (type) — shape-e vorodi: `recipientUserIds`, `eventKey`, `vars`, `entityType`/`entityId`/`href`, `channels`, `actorUserId`, `payload`.
`emitNotification(raw)` — success → `{ created: string[], skipped: false }` (id-haye `Notification` sakhte-shode); validation fail → `{ created: [], skipped: true }`. Hich vaght throw nemikone baraye khataye validation; faghat khataye Prisma-e dakhel-e loop catch va log mishe (per-user), na global throw.

**Kojaha estefade mishe va che asari dare:**
`safe-emit.ts` (hamin ghesmat) wrapper-e fire-and-forget-esh ast. Tamam-e module-haye digar (Ticket, Recruitment, Finance, Operations, Payroll, Website CMS, Messenger) az tarigh-e `safeEmitNotification` in tabe ro seda mizanand — agar shape-e `EmitNotificationInput` taghir kone (masalan field-e jadid required beshe), hame-ye caller-ha bayad update beshan. Script-haye verify (`scripts/verify-n4-*.ts`, ghesmat 3) mostaghim in tabe ro baraye test seda mizanand.

**Vabastegi ha:**
`NOTIFICATION_CATALOG` baraye default-channel/template-fallback, `flags.ts` baraye on/off-e har channel dar sath-e system, `mask.ts` baraye masked destination, `preferences.ts` baraye check-e per-user, `render.ts` baraye jaygozini-e `{{var}}`, `emitNotificationSchema` az `lib/validations/notifications.ts`.

**Noktee mohem:**
N1 (in file) faghat radif misaze, N4 (dispatch, ghesmat 3) ersal mikone — in joda-sazi ghasdi ast ta emit-e sari' (dar transaction-e domain-e asli, masalan sakht-e tiket) mahsoor-e latency-e SMS/email provider nashavad. `deliveries` array-e create dakhel-e yek `$transaction` ast — agar transaction fail beshe, hich `Notification`-i ham baghi nemimoone (all-or-nothing be-ezaye har user).

---

## `lib/services/notifications/safe-emit.ts`

**Kar chie:**
Yek wrapper-e kuchak-e do-tabe'i rooye `emitNotification` ke hich vaght be caller throw nemikone — chon caller-e vaghei hamishe yek action/service-e domain-e digar ast (masalan sakht-e tiket) ke nabayad be khatar-e "notification fail shod = tiket save nashod" biyoftad. `safeEmitNotification` faghat `void emitNotification(input).catch(...)` mikone: Promise start mishe ama await nemishe, va har khata faghat `console.error` mishe. `recipientIds` yek helper-e sadeh-e dedupe+exclude-actor ast — dar hameye ja-hayi ke "hame-ye a'za ghair az actor" bayad notify beshan (masalan hame-ye follower-haye tiket ghair az kesi ke reply zade) estefade mishe.

**Tabe va export haye asli:**
`safeEmitNotification(input: EmitNotificationInput)` — return type: `void`. Hich Promise-i be caller bar nemigarde ke await beshe — in amdi ast (fire-and-forget).
`recipientIds(ids, excludeUserId?)` — vorodi: array-e id-haye momken-e `null`/`undefined`; khorooji: array-e unique-e string, ba excludeUserId filter-shode agar dade shode bashe.

**Kojaha estefade mishe va che asari dare:**
Hamin tabe entry-point-e vaghei-ye tamam-e module-haye digar baraye emit-e notification ast (na `emitNotification` mostaghim) — chon `emitNotification` khodesh async ast va agar mostaghim `await` beshe, latency-e DB-write-e notification ro be user-facing action ezafe mikone. Agar kesi ba eshtebah mostaghim `emitNotification` ro dar action-e critical-path await kone, latency-e ezafe va risk-e fail-e cascading paish miad.

**Vabastegi ha:**
`emitNotification` az `emit.ts` (hamin sub-group).

**Noktee mohem:**
"Fail-open" yani agar Prisma dar in lahze down bashe, tiket/tarakonesh/etc hamchenan movafagh save mishavad — faghat notification gom mishe (bedun-e retry-e khodkar, chon N1 khodesh dar mahal-e emit faghat yek bar talash mikone). In trade-off ghasdi ast: consistency-e notification kamtar az consistency-e domain-e asli ahamiyat darad.

---

## `lib/services/notifications/catalog.ts`

**Kar chie:**
Yek `Record<NotificationEventKey, CatalogEntry>` sabet ke be-ezaye har ruydad, category-e RBAC/preference-esh, list-e channel-haye default, list-e `requiredVars` (baraye scrub-e admin console dar ghesmat 4), va template-e default-e har channel (agar `NotificationTemplate` dar DB nabashad ya `isActive:false` bashad) ro moshakhas mikone. Helper-e dakheli `entry(category, requiredVars, title, body, extraChannels)` be soorat-e automatic IN_APP ro hamishe ezafe mikone va SMS/EMAIL ro faghat agar dar `extraChannels` bashan (default `["SMS", "EMAIL"]`). Har matn-e Farsi-e default (masalan "تیکت «{{subject}}» ایجاد شد.") hamun placeholder-e `{{var}}`-i ro darad ke `render.ts` jaygozin mikone. Se rekord (`WEBSITE_CONTENT_PUBLISHED`, `MESSAGE_RECEIVED`) `extraChannels: []` daran — yani faghat IN_APP, hich SMS/EMAIL default nadaran.

**Tabe va export haye asli:**
`CatalogEntry` (type) — `{ category, defaultChannels, requiredVars, defaults }`.
`ChannelTemplateDefaults` (type) — `{ subject?, titleTemplate?, bodyTemplate }`.
`NOTIFICATION_CATALOG` — object-e sabet, kilid-esh hameye a'za-ye `NotificationEventKey` (25 rekord, motabegh-e enum).

**Kojaha estefade mishe va che asari dare:**
`emit.ts` az inja `category`/`defaultChannels`/`defaults` migire baraye sakhtan-e radif. `dispatch/resolve.ts` (ghesmat 3) az `defaults` be onvan-e fallback-e sath-e do (agar `NotificationTemplate`-e DB nabashad) estefade mikone. `deliveries/detail.ts` (ghesmat 4) `requiredVars` ro baraye allowlist-e `scrubVariables` migire — agar var-e jadid be `EmitNotificationInput.vars` ezafe beshe vali be `requiredVars` ezafe nashe, dar admin console namayesh dade nemishe (fail-safe, na fail-loud). Agar `NotificationEventKey`-e jadid be schema ezafe beshe bedun-e rekord-e motabegh dar in file, `emit.ts` runtime crash mikone (`catalog[eventKey]` undefined).

**Vabastegi ha:**
Faghat type-haye `NotificationCategory`/`NotificationChannel`/`NotificationEventKey` az `@prisma/client`. Hich DB call ya side-effect nadarad — mahz-e data-e sabet.

**Noktee mohem:**
In file "single source of truth"-e default-e matn-e Farsi ast, vali `NotificationTemplate` dar DB (qabel-e virayesh az admin console, ghesmat 2) hamishe avaliyat darad — pas taghir-e matn dar in file faghat vaghti asar migozare ke hich template-e active-e motabegh dar DB nabashad. Comment-e code sarih mige do rekord (`PAYROLL_GENERATED`, `PAYROLL_PAYSLIP_READY`) faghat "baraye completeness-e enum" hastand va emit-e vaghei-eshun az service-e Payroll miad, na mostaghim az inja.

---

## `lib/services/notifications/queries.ts`

**Kar chie:**
Se amaliyat-e read/write-e sath-paayin baraye inbox-e shakhsi-e user: `listNotifications` (pagination-shode, `deletedAt: null`, ekhtiyari faghat `readAt: null`), `getNotification` (yek radif, scoped be `recipientUserId`), `markNotificationRead`/`markAllNotificationsRead`. Hameye query-ha `recipientUserId: actor.id` daran — yani hich cross-user access-i mojaz nist, in file khodesh authorization-e sadeh-e "faghat maal-e khodet" ra enforce mikone (na RBAC-e jodagane). `markNotificationRead` idempotent ast: agar `row.readAt` az ghabl set bashe, hamun row ro bedun-e update-e ezafe bar migardune (jelogiri az `updatedAt` bihoode churn). `markAllNotificationsRead` az `updateMany` estefade mikone va tedad-e taghir-yafte ro bar migardune.

**Tabe va export haye asli:**
`listNotifications(actor, raw)` — validate-e `raw` ba `notificationListQuerySchema`; fail → throw `NotificationServiceError("VALIDATION")`. Success → `{ items, total, page, pageSize, status }`.
`getNotification(actor, id)` — success → radif-e kamel; NOT_FOUND agar peida nashe ya maal-e user-e digar bashe.
`markNotificationRead(actor, id)` — success → radif-e (probably) update-shode; NOT_FOUND age peida nashe.
`markAllNotificationsRead(actor)` — `{ updated: number }`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/notifications/page.tsx` (Server Component) mostaghim `listNotifications` seda mizane baraye render-e avval. `app/api/notifications/route.ts`, `read-all/route.ts`, `[id]/read/route.ts` in tabe-ha ro az tarigh-e HTTP expose mikonan baraye client-side fetch/action. `lib/actions/notifications.ts` ham `markNotificationRead`/`markAllNotificationsRead` ro mostaghim seda mizane baraye Server Action. Agar `deletedAt: null` az `where` hazf beshe, notification-haye soft-delete-shode dobare dar list zaher mishavand.

**Vabastegi ha:**
`Actor` type az `lib/services/crm/visibility.ts`, `NotificationServiceError` (hamin sub-group), `notificationListQuerySchema` az `lib/validations/notifications.ts`.

**Noktee mohem:**
`deletedAt` dar in schema hich-ja set nemishe dar in module (hich `softDelete`-e notification vojood nadarad dar in ghesmat) — field vojood dare vali currently faghat baraye filter-e defensive/ayande dar nazar gerefte shode; dar amal hameye radif-ha `deletedAt: null` hastand.

---

## `lib/services/notifications/unread.ts`

**Kar chie:**
Tak-tabe-e "sole unread-count query" — comment-e code sarih in ra migoyad. Faghat `prisma.notification.count` ba `{ recipientUserId, deletedAt: null, readAt: null }` mizane, bedun-e `select`/`include`-e ezafe chon faghat adad lazem ast, na radif. Hadaf-e joda kardan-e in az `queries.ts` in ast ke badge-e header (`NotificationBell`) betavanad be yek entry-point-e mostaghel va sabok import kone bedun-e keshidan-e baghiye-ye logic-e list/mark-read (ke Prisma-client-e sangin-tar mikeshand). In tafkik hamchenin ejaze mide `request-cache.ts` faghat dor-e hamin tak-query-e sabok bepichad, na dor-e yek module-e bozorg-tar-e amaliyat-e mokhtalef.

**Tabe va export haye asli:**
`getUnreadCount(userId: string): Promise<number>` — hamishe adad bar migardune (hargez throw-e business-logic nadarad; khataye Prisma bala dast mire).

**Kojaha estefade mishe va che asari dare:**
`app/api/notifications/unread-count/route.ts` mostaghim in ro seda mizane baraye poll-e client-side-e `NotificationBell`. `request-cache.ts` (hamin sub-group) in ro dar `React.cache` mipichad baraye SSR. Agar in query kond beshe (masalan index-e `[recipientUserId, readAt]` pak beshe), header-e har page kond mishe chon layout har request in ro seda mizane.

**Vabastegi ha:**
`prisma` faghat.

**Noktee mohem:**
Comment-e code ta'kid mikone "Prefer `getUnreadCountForRequest` in SSR trees" — yani in tabe-ye khaam nabayad mostaghim dar Server Component seda zade beshe agar chand ja dar hamun request lazem bashe (masalan ham layout ham page), balke az `request-cache.ts` bayad estefade beshe ta dedupe beshe.

---

## `lib/services/notifications/preferences.ts`

**Kar chie:**
Modiriyat-e matrix-e `category × channel → enabled` be-ezaye har user, ba convention-e "lazy default: nabudan-e radif yani enabled". `isChannelEnabled` yek check-e tak-mored ast (findUnique rooye unique-e tarkibi). `loadChannelPreferenceMap`/`isChannelEnabledFromMap` joft-e batch-loading hastand baraye `emit.ts`: yek `Map<"userId:channel", boolean>` misaze ta be-ezaye N user dar yek emit, faghat yek query bezane (na N query). `getPreferenceMatrix` bara-ye UI-e `/notifications/preferences` tamam-e combination-haye `PREFERENCE_CATEGORIES × PREFERENCE_CHANNELS` (7×3=21 cell) ro misaze, ba `overridden: boolean` ke moshakhas mikone aya user in cell ro dast-i set karde ya default-e system dare. `updatePreferences` ba yek `$transaction`-e array-e `upsert` (bejaye loop-e sequential) hameye item-haye `items[]` ro yekja commit mikone.

**Tabe va export haye asli:**
`isChannelEnabled(userId, category, channel)` → boolean (default `true` age radif nabashad).
`loadChannelPreferenceMap(userIds, category, channels)` → `Map<string, boolean>` (kilid `${userId}:${channel}`); array-e khali agar userIds ya channels khali bashan (jelogiri az query-e bihoode).
`isChannelEnabledFromMap(map, userId, channel)` → boolean, hamun lazy-default-e bala.
`PreferenceMatrixCell` (type) — `{ category, channel, enabled, overridden }`.
`getPreferenceMatrix(actor)` → `PreferenceMatrixCell[]` (hamishe tamam-e 21 cell, sarf-e nazar az tedad-e radif-haye vaghei dar DB).
`updatePreferences(actor, raw)` — validate ba `updatePreferencesSchema` (1 ta 100 item); success → `getPreferenceMatrix` (matrix-e be-roz-shode).

**Kojaha estefade mishe va che asari dare:**
`emit.ts` mostaghim `loadChannelPreferenceMap`/`isChannelEnabledFromMap` migire baraye tasmim-e SENT/SKIPPED/PENDING. `app/(app)/notifications/preferences/page.tsx` va `PreferencesForm` (component-e hamin sub-group) mostaghim `getPreferenceMatrix`/`updatePreferences` migiran. `app/api/notifications/preferences/route.ts` hamun do tabe ro expose mikone. Agar `PREFERENCE_CATEGORIES`/`PREFERENCE_CHANNELS` (dar `constants.ts`) az enum-e vaghei out-of-sync beshan, matrix-e UI category/channel-e jadid ro neshan nemide ta vaghti in list-ha be-roz beshan.

**Vabastegi ha:**
`PREFERENCE_CATEGORIES`/`PREFERENCE_CHANNELS` az `lib/constants/notifications.ts`, `NotificationServiceError` va `updatePreferencesSchema`.

**Noktee mohem:**
"Nabud-e radif = enabled" yani agar user hich vaght preference-esh ro taghir nadahad, hich radif-i dar `NotificationPreference` baraye un vojood nadare — jadval faghat "override"-ha ro zakhire mikone, na snapshot-e kamel-e har user. In design zero-storage-cost baraye default-e system ast, vali ma'ni-ash in ast ke taghir-e default-e system (masalan khamush kardan-e SMS baraye hame) faghat rooye user-hayi asar migozare ke hich override-i nadaran.

---

## `lib/services/notifications/render.ts`

**Kar chie:**
Tak-tabe-e template-substitution-e sadeh: `{{varName}}` ro dar template ba `vars[varName]` avaz mikone. Agar var-e khasti `undefined`/`null`/khali bashad, `console.warn` mikone (ba `eventKey`/`field` baraye debug) va placeholder-e khaam (`{{varName}}`) ro dast-nakhorde bar migardune — na inke error bezanad ya reshte-ye khali bezare, chon reshte-ye khali sakhtar-e matn ro be ham mizane vali placeholder-e khaam laaghal ghabel-e tashkhis ast dar output.

**Tabe va export haye asli:**
`renderTemplate(template, vars, context?)` — success → reshte-ye kamelan jaygozin-shode ya nim-jaygozin-shode (age var-e missing bashe). Hich vaght throw nemikone (fail-open, hamun falsafeye emit path).

**Kojaha estefade mishe va che asari dare:**
`emit.ts` baraye title/body-e IN_APP, `dispatch/resolve.ts` (ghesmat 3) baraye body/subject-e SMS/EMAIL nahaee. Agar regex-e `VAR_RE` (`{{\s*name\s*}}`) taghir kone (masalan format-e jadid-e placeholder), tamam-e template-e mojood dar `NotificationTemplate` (DB) va `catalog.ts` bayad hamzaman update beshan vagarna placeholder-ha jaygozin nemishavand.

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — pure function.

**Noktee mohem:**
Chon fail-open ast, agar var-e mohem (masalan `subject` baraye TICKET_CREATED) forgotten beshe dar `vars`, user output-e "تیکت «{{subject}}» ایجاد شد." ro mibinad — hich exception-i UI ro nemishekanad, faghat console warning-e sath-e server hast ke bayad monitor beshe.

---

## `lib/services/notifications/mask.ts`

**Kar chie:**
Do tabe-ye pure baraye masked kardan-e mobile/email ghabl az zakhire dar `NotificationDelivery.destination` ya namayesh dar admin console. `maskMobile` digit-haye khaam ro migire, 2 ta avval + 2 ta akhar ro negah midare va baghiye ro `*` mikone (haddeaghal 4 ta star, hata age shomare kutah bashad). `maskEmail` local-part-e email ro faghat harf-e avval + `***` neshan mide, domain ro kamel negah midare (`a***@domain.com`).

**Tabe va export haye asli:**
`maskMobile(mobile: string): string` — age digit-ha kamtar az 4 ta bashan, sadeh `"****"` bar migardune.
`maskEmail(email: string): string` — age `@` peida nashe ya dar sar-e reshte bashe, `"***@***"` bar migardune.

**Kojaha estefade mishe va che asari dare:**
`emit.ts` moghe-ye sakht-e `NotificationDelivery.destination`. `deliveries/scrub.ts` (ghesmat 4) `ensureMaskedDestination` va `scrubErrorMessage`/`scrubVariables` mostaghim in do tabe ro dobare (defensively) seda mizanand ru-ye har mored-i ke shak-e leak-e raw contact dashte bashe. Agar in mask-ha zaif-tar beshan (masalan tedad-e digit-haye visible ziad beshe), PII dar CSV export ya admin console leak mishe.

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — pure string function.

**Noktee mohem:**
In do tabe hich vaght error nemidan (hata baraye vorodi-e ghalat-format) — hamishe yek reshte-ye masked-alike bar migardanand. In design ejaze mide caller-ha (masalan `scrub.ts`) bedun-e try/catch mostaghim seda bezanan.

---

## `lib/services/notifications/flags.ts`

**Kar chie:**
Se feature-flag-e sath-e system (na sath-e user) ke az environment variable khande mishavand: `NOTIFICATIONS_IN_APP_ENABLED`, `NOTIFICATIONS_SMS_ENABLED`, `NOTIFICATIONS_EMAIL_ENABLED`. Helper-e dakheli `flag(name, defaultValue)` age env khali/nabashad, default (hamishe `true` baraye har se) ro bar migardune; dar gheyr in soorat faghat `"0"`, `"false"`, `"no"`, `"off"` (case-insensitive) ro `false` hesab mikone — har mored-e digar `true`.

**Tabe va export haye asli:**
`isInAppNotificationsEnabled()`, `isSmsNotificationsEnabled()`, `isEmailNotificationsEnabled()` — har se `boolean`, default `true`.

**Kojaha estefade mishe va che asari dare:**
`emit.ts` (`channelFlagOn`) in flag-ha ro tarkib mikone ba per-user preference baraye tasmim-e nahaee-e status-e delivery. Age `NOTIFICATIONS_SMS_ENABLED=false` set beshe dar production, hame-ye SMS delivery-haye jadid "SKIPPED" mishavand (na hazf), sarf-e nazar az preference-e shakhsi-e user — in yani flag-e system rooye preference-e user avaliyat darad.

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — mostaghim `process.env`.

**Noktee mohem:**
In se flag faghat rooye emit-e jadid asar migozarand (dar zaman-e sakht-e `NotificationDelivery`) — taghir-e in env variable-ha rooye delivery-haye az ghabl PENDING/SENDING hich asari nadarad, chon dispatch (ghesmat 3) in flag-ha ro dobare check nemikone.

---

## `lib/services/notifications/permissions.ts`

**Kar chie:**
Layer-e authorization-e in module, ba hamun pattern-e do-laye-i-e sayer module-ha: tavabe'-e `@deprecated` (`canManageNotificationTemplates`, `canRunNotificationDispatch`, `canViewNotificationDeliveries`, `canManageNotificationDeliveries`) sync hastand va faghat `role === "SUPER_ADMIN"` check mikonand — baraye call-site-haye ghadimi-e sync ke hanuz be RBAC-e async migrate nashodan. Tabe-ye jadid-e async, `hasNotificationAdminAccess(actor)`, az `hasPermission(actor, "notifications.admin")` (RBAC catalog) estefade mikone — pas dastresi-e admin digar faghat vabaste be role-e sabet nist, balke az jadval-e App Role → Permission miad. `canAccessOwnNotifications` hamishe `true` bar migardune (har user login-shode be inbox-e khodesh dastresi dare, hich RBAC-e ezafe lazem nist). `assertNotificationAdmin` yek wrapper-e throw-e mostaghim ast baraye ja-hayi ke `Error`-e sadeh (na `NotificationServiceError`) kafi ast.

**Tabe va export haye asli:**
`canManageNotificationTemplates(role)`, `canRunNotificationDispatch(role)`, `canViewNotificationDeliveries(role)`, `canManageNotificationDeliveries(role)` (hame deprecated, sync, `role === "SUPER_ADMIN"`).
`canAccessOwnNotifications(role)` — hamishe `true`.
`hasNotificationAdminAccess(actor): Promise<boolean>` — tabe'-e asli-e emruzi baraye check-e admin-access.
`assertNotificationAdmin(actor): Promise<void>` — throw `Error` ba `code: "FORBIDDEN"` age dastresi nabashad.

**Kojaha estefade mishe va che asari dare:**
`templates.ts`, `dispatch/run.ts`, `deliveries/*` (ghesmat 2, 3, 4) hame `hasNotificationAdminAccess` ro seda mizanand ghabl az har amaliyat-e admin. Page-haye admin (`admin/notifications/templates/page.tsx`, `admin/notifications/deliveries/page.tsx`) mostaghim in tabe ro seda mizanand baraye `redirect("/dashboard")` age dastresi nabashad. Agar `hasPermission` (RBAC) dar khodesh bug dashte bashe ya cache-e ghalat bede, tamam-e in ghesmat-haye admin (templates, dispatch, deliveries) hamzaman ta'sir mibinand chon hame az hamun tak-tabe' migozarand.

**Vabastegi ha:**
`hasPermission` az `lib/auth/permissions/resolve.ts` (RBAC — mostanad-e komel dar `For Developer/RBAC/`), `Actor` type az `lib/services/crm/visibility.ts`.

**Noktee mohem:**
Function-haye `@deprecated` hanoz dar kod hastand vali hich call-site-e fa'ali baraye eshun dar in module peida nashod dar file-haye khande-shode — ehtemalan legacy hastand va bayad dar refactor-e ba'di hazf beshavand, ama hazf-eshun bayad ba grep-e sarasari check beshe chon momkene ja-haye digar-e system (kharej az in module) hanuz un-ha ro import konand.

---

## `lib/services/notifications/errors.ts`

**Kar chie:**
Tak-class `NotificationServiceError` ke `Error` ro extend mikone va yek `code`-e sabet az union-e panj-ozvi (`FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `VALIDATION`, `UNAUTHORIZED`) ezafe mikone. Hadaf hamun pattern-e "domain error → HTTP status" ast ke sayer module-ha (Finance, Payroll) ham darand: `code` ma'na-ye vaghei-e error ro hamal mikone, na `message`-e string-e English-e dakheli — layer-e bala-tar (`lib/api/notifications.ts`, `lib/actions/notifications.ts`) `code` ro migirand va matn-e Farsi-e mostaghel bara-ye user misazand.

**Tabe va export haye asli:**
`NotificationServiceError` — class; `new NotificationServiceError(message, code)`. `code` property-e readonly.

**Kojaha estefade mishe va che asari dare:**
Tamam-e service-haye in char sub-group (`queries.ts`, `preferences.ts`, `templates.ts`, `dispatch/run.ts`, `deliveries/*`) in error ro throw mikonand. `lib/api/notifications.ts` (`notificationsErrorResponse`) va `lib/actions/notifications.ts` (`mapError`) har do mostaghim `instanceof NotificationServiceError` check mikonand va `error.code` ro be status-e HTTP ya payam-e Farsi map mikonand — agar `code`-e jadid ezafe beshe bedun-e update-e in do mapping, fallback-e generic ("INTERNAL" / 400) estefade mishe.

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — mahz `Error`-e native-e JS.

**Noktee mohem:**
`CONFLICT` faghat dar `deliveries/operations.ts` (ghesmat 4) estefade mishe (retry/cancel-e delivery-e dar vaziat-e ghalat) — dar baghiye-ye in file kamtar peida mishe, chon module-e Notifications kamtar az Finance/Payroll amaliyat-e state-machine-e sakht-gir dare.

---

## `lib/services/notifications/request-cache.ts`

**Kar chie:**
Yek wrapper-e sabok-e `React.cache` dor-e `getUnreadCount`, mesle `lib/auth/active-user.ts` dar module-e Auth — hadaf jelogiri az chand bar query-zadan-e hamun unread-count dar yek request (masalan ham layout ham yek page-e digar in ro bekhanand). Comment-e code sarih mige "Call once from layout / page; pass count to children — do not re-query." `React.cache` faghat be-ezaye vorodi-haye yeksan (hamun `userId`) dar hamun request-tree dedupe mikone — age do user-e mokhtalef (masalan dar yek test ya edge-case-e nadir) dar yek request bekhahand unread-count bekhanand, har kodum query-e jodagane migirand, na yek cache-e moshtarek-e ghalat.

**Tabe va export haye asli:**
`getUnreadCountForRequest(userId: string)` — cached version-e `getUnreadCount`; per-request memoization (na per-user global cache — har request-e jadid dobare query mizane, faghat dakhel-e hamun request dedupe mishe).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/layout.tsx` (kharej az scope-e in module, dar Dashboard/Shared layout) mostaghim in ro seda mizane va natije ro be `NotificationBell` (`initialCount`) mide. Agar in cache hazf beshe va layout+page hardo mostaghim `getUnreadCount` seda bezanand, do bar query-e hamun chiz dar yek request anjam mishe.

**Vabastegi ha:**
`cache` az `react`, `getUnreadCount` az `unread.ts` (hamin sub-group).

**Noktee mohem:**
`React.cache` faghat dar tool-e hamun request-tree kar mikone (Server Components) — dar client-side (`NotificationBell` khodesh `fetch("/api/notifications/unread-count")` mizane baraye refresh-e badi) in cache hich naghshi nadare, chon un yek round-trip-e jodagane be API ast, na dobare-render-e hamun Server Component.

---

## `lib/actions/notifications.ts`

**Kar chie:**
Hameye Server Action-haye module-e Notifications (bara-ye ham inbox/preferences va ham templates/deliveries — 4 sub-group in file ro moshtarekan estefade mikonand) dar yek ja jam shodand. Har action yek pattern-e sabet dare: `actor()` (`requireAuth` + map be `{ id, role }`), try/catch dor-e seda-zadan-e service, `mapError` baraye tabdil-e khata be `NotificationActionResult`, va `revalidatePath` be-ezaye path-haye motasser (`revalidateInbox` baraye `/notifications`+`/notifications/preferences`+`/dashboard`; `revalidateDeliveries(id?)` baraye `/admin/notifications/deliveries`(+`/[id]`)). `mapError` yek dictionary-e Farsi (`FA`) dare ke `NotificationServiceError.code` ro be payam-e user-facing tarjome mikone; khataye ghair-montazer faghat log mishe va `INTERNAL`/"خطای سرور." bar migarde.

**Tabe va export haye asli:**
`NotificationActionResult` (type) — union-e `{ ok: true, data? }` ya `{ ok: false, code, message }`.
`markNotificationReadAction(id)`, `markAllNotificationsReadAction()`, `updatePreferencesAction(raw)` — mal-e hamin sub-group (inbox/preferences).
`upsertTemplateAction(raw)`, `patchTemplateAction(id, raw)` — mal-e ghesmat 2 (templates), inja document mishavand chon fizikan hamin file hastand.
`retryDeliveryAction(id)`, `cancelDeliveryAction(id)`, `recoverDeliveriesAction(raw?)` — mal-e ghesmat 4 (deliveries), hamintor.

**Kojaha estefade mishe va che asari dare:**
`NotificationList`, `PreferencesForm` (hamin sub-group); `TemplatesAdmin` (ghesmat 2); `DeliveryDetailActions`/`DeliveriesRecoverActions` (ghesmat 4) — hame client component-ha az `useTransition` + in action-ha estefade mikonand ta UI-e optimistic/pending dashte bashand bedun-e API route-e dast-i. Agar `revalidatePath`-e yek action pak beshe, UI ba'd az mutation stale mimoone ta refresh-e dasti.

**Vabastegi ha:**
`requireAuth`/`UnauthorizedError` (Auth), service-haye `deliveries/operations.ts`, `errors.ts`, `preferences.ts`, `queries.ts`, `templates.ts` (hame in module).

**Noktee mohem:**
In file tanha ja-i ast ke chahar sub-group-e mokhtalef (A/B/C-adjacent/D) ba ham hamsayegi darand — dalil-esh in ast ke Server Action-ha (`"use server"`) az didgah-e Next.js bayad dar yek file-e mostaghel bashan va logic-e retry/cancel/upsert-template hameshun kutah-tar az un hastand ke jodagane file-e mostaghel bekhahand.

---

## `lib/validations/notifications.ts`

**Kar chie:**
Tamam-e Zod schema-haye validation-e module dar yek ja: `notificationListQuerySchema` (page/pageSize/status baraye inbox-e user), `updatePreferencesSchema` (array-e 1-ta-100 item baraye matrix-e preference), `upsertTemplateSchema`/`patchTemplateSchema` (ghesmat 2), `emitNotificationSchema` (vorodi-e `emitNotification`), `dispatchBatchSchema` (ghesmat 3, batchSize/channel baraye dispatch-e dasti ya cron). `emitNotificationSchema` sakht-gir-tarin ast: `recipientUserIds` bayad `cuid()` bashand (max 100), `vars` default be `{}` (na optional), `payload` faghat `Record<string, unknown>` (bedun-e enforcement-e deep-shape, chon "snapshot only" ast).

**Tabe va export haye asli:**
`notificationListQuerySchema` — `page`/`pageSize` (coerce number), `status: "all"|"unread"` (default `"all"`).
`updatePreferencesSchema` — `items: { category, channel, enabled }[]` (1 ta 100).
`upsertTemplateSchema` — `eventKey`/`channel`/`locale`/`subject?`/`titleTemplate?`/`bodyTemplate`/`isActive?`.
`patchTemplateSchema` — hamun field-ha, hame optional (partial update).
`emitNotificationSchema` — bala tozih dade shod.
`dispatchBatchSchema` — `batchSize?` (1-100), `channel?: "SMS"|"EMAIL"|"ALL"`.

**Kojaha estefade mishe va che asari dare:**
Har service-e in char sub-group (`queries.ts`, `preferences.ts`, `templates.ts`, `emit.ts`, `dispatch/run.ts`, `app/api/cron/notifications/dispatch/route.ts`) `safeParse` rooye yeki az in schema-ha mizane. Agar `emitNotificationSchema.recipientUserIds.max(100)` kam beshe, batch-emit-haye bozorg (masalan notify-e hame-ye employee-ha) silent-fail mishavand (`emit.ts` faghat warn + `skipped:true` bar migardune, hich exception namayan nemishe age caller check nakone).

**Vabastegi ha:**
Enum-haye `NotificationCategory`/`NotificationChannel`/`NotificationEventKey` az `@prisma/client`, `zod`.

**Noktee mohem:**
`vars` dar `emitNotificationSchema` `.default({})` darad (na `.optional()`) — yani hamishe object ast dar `input.vars` (hich vaght `undefined`), pas `render.ts` majbur nist `?? {}` bezane har ja.

---

## `lib/constants/notifications.ts`

**Kar chie:**
Chahar dictionary-e Farsi-label (`NOTIFICATION_CATEGORY_LABELS_FA`, `NOTIFICATION_CHANNEL_LABELS_FA`, `NOTIFICATION_EVENT_LABELS_FA`, `NOTIFICATION_DELIVERY_STATUS_LABELS_FA`) — hameshun `Record<Enum, string>` ba `satisfies`/typed-key kamel motabegh-e enum, ke agar member-e jadid be enum ezafe beshe va inja label-esh forgotten beshe, TypeScript error mide (exhaustive mapping). Be'lave se list-e sabet: `DELIVERY_ADMIN_CHANNELS` (SMS/EMAIL/IN_APP — PUSH hazf, chon hanuz piade nashode), `PREFERENCE_CHANNELS` (hamun se-ta baraye UI-e preferences), `PREFERENCE_CATEGORIES` (hame-ye 7 category baraye matrix).

**Tabe va export haye asli:**
`NOTIFICATION_CATEGORY_LABELS_FA` — 7 kilid ("سیستم"، "تیکت"، "همکاری"، "مالی"، "عملیات"، "حقوق و دستمزد"، "پیام‌رسان").
`NOTIFICATION_CHANNEL_LABELS_FA` — 4 kilid ("درون‌برنامه‌ای"، "پیامک"، "ایمیل"، "پوش (به‌زودی)").
`NOTIFICATION_EVENT_LABELS_FA` — 25 kilid (yeki be-ezaye har `NotificationEventKey`).
`NOTIFICATION_DELIVERY_STATUS_LABELS_FA` — 6 kilid (PENDING تا CANCELLED).
`DELIVERY_ADMIN_CHANNELS`, `PREFERENCE_CHANNELS`, `PREFERENCE_CATEGORIES` — array-haye sabet.

**Kojaha estefade mishe va che asari dare:**
Hameye component-haye UI-e in char sub-group (`NotificationList`, `PreferencesForm`, `TemplatesAdmin`, `DeliveriesTable`, `DeliveriesFilters`, `DeliveryDetail`, `DeliveryHeader`, `deliveries/export.ts` baraye header-e CSV) az in dictionary-ha baraye tarjome-ye enum-e English be namayesh-e Farsi estefade mikonand. Age `NotificationEventKey`-e jadid ezafe beshe be schema bedun-e ezafe kardan-e label-esh, TypeScript compile-e in file fail mishe (chon type-e `Record<NotificationEventKey, string>` exhaustive ast) — in yek safeguard-e khodkar ast.

**Vabastegi ha:**
Faghat type-haye enum az `@prisma/client`. Hich runtime dependency-e digar.

**Noktee mohem:**
PUSH channel dar `NOTIFICATION_CHANNEL_LABELS_FA` hast ("پوش (به‌زودی)") vali dar `DELIVERY_ADMIN_CHANNELS`/`PREFERENCE_CHANNELS` nist — yani label-esh baraye ja-hayi ke tamam-e enum ro list mikonan (masalan agar kasi accidentally hame-ye `Object.keys` ro namayesh bede) amade ast, vali UI-haye vaghei hich vaght PUSH ro option nemidan chon channel-e piade-nashode ast.

---

## `lib/api/notifications.ts`

**Kar chie:**
Gate-e moshtarek-e tamam-e API route-haye in module (inbox, preferences, templates, dispatch, deliveries — hame char sub-group). `requireNotificationsActor()` session-e ham "vojood dare" (`auth()`) va ham "zende/active hast" (`loadActiveSessionUser`) ro check mikone — age hich kodum nabashe, `401` + payam-e Farsi bar migarde ghabl az inke route be service beresad. `notificationsErrorResponse(error)` yek `NotificationServiceError` ro be status-e HTTP-e monaseb map mikone: `NOT_FOUND`→404, `CONFLICT`→409, `FORBIDDEN`/`UNAUTHORIZED`→403, baghiye (masalan VALIDATION)→400; khataye nashenakhte `console.error` + `500`.

**Tabe va export haye asli:**
`requireNotificationsActor(): Promise<{ ok: true, actor: Actor } | { ok: false, response: NextResponse }>` — pattern-e "discriminated result" baraye jelogiri az throw dar route-haye Next.js (route mostaghim `if (!gate.ok) return gate.response` mikone).
`notificationsErrorResponse(error: unknown): NextResponse`.

**Kojaha estefade mishe va che asari dare:**
Hameye API route-haye in module (`app/api/notifications/**`, `app/api/admin/notifications/**` — be joz `app/api/cron/notifications/dispatch/route.ts` ke bearer-secret dare, na session-e user) az in do tabe estefade mikonand. Agar `loadActiveSessionUser` check hazf beshe az `requireNotificationsActor` (faghat `auth()` bemoone), user-e deactivate-shode hanuz JWT-e edge-esh zende ast va mitune be API-haye notification dastresi dashte bashe — hamun risk-e "Node freshness" ke dar Auth module tozih dade shode.

**Vabastegi ha:**
`auth` az `@/auth`, `loadActiveSessionUser` az `lib/auth/active-user.ts` (Auth), `Actor` type az `crm/visibility.ts`, `NotificationServiceError`.

**Noktee mohem:**
In gate mostaghim `session.user.id`/`loadActiveSessionUser` ro seda mizane, na `requireAuth()` (ke dar `lib/actions/notifications.ts` estefade mishe) — dalil-esh in ast ke API route-ha nemikhahan `UnauthorizedError` throw beshe va bayad khodeshun response-e `NextResponse` besazand, dar hali ke Server Action-ha `requireAuth()` throw-based ro tarjih midahand.

---

## `app/api/notifications/route.ts`

**Kar chie:**
`GET`-e list-e inbox-e karbar-e login-shode. Gate (`requireNotificationsActor`) aval check mishe, ba'd query-string (`page`, `pageSize`, `status`) mostaghim (raw, bedun-e parse-e dasti) be `listNotifications` dade mishe — parse-e vaghei dakhel-e service ba `notificationListQuerySchema` anjam mishe, route khodesh validation nadarad. In pattern-e "route-e nazak" (thin route) dar sarasar-e module tekrar mishe: route faghat masool-e gate-e auth va tabdil-e `Request` be `NextResponse` ast, va tamam-e mantegh-e vaghei (parse, query, transform) dar service migozare — in yani hich file-e digar (masalan Server Component) nemitune "az API forget kone" chizi ro, chon service khodesh source-e vaghei-e truth ast.

**Tabe va export haye asli:**
`GET(request)` → `NextResponse` ba `{ items, total, page, pageSize, status }`; khata → `notificationsErrorResponse`.

**Kojaha estefade mishe va che asari dare:**
Client-side-e `NotificationList`/pagination-e badi az in estefade mikone age SPA-mode-e ayande lazem she; dar halat-e feli, `app/(app)/notifications/page.tsx` (Server Component) mostaghim `listNotifications` ro seda mizane, na az tarigh-e in route — yani in route va Server Component do masir-e movazi be hamun service hastand.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse` az `lib/api/notifications.ts`; `listNotifications` az `queries.ts`.

**Noktee mohem:**
Hich `POST` inja nist — sakht-e notification faghat az tarigh-e `safeEmitNotification` (internal, na public API) anjam mishe; hich endpoint-e public-e "create notification" vojood nadare.

---

## `app/api/notifications/unread-count/route.ts`

**Kar chie:**
Sadeh-tarin route-e in module: `GET` ke faghat `getUnreadCount(actor.id)` ro seda mizane va `{ count }` bar migardune. Hich cache-header-e khasi nadare dar khod-e route (client mostaghim `cache: "no-store"` migozare moghe-ye `fetch`, na route). Route mostaghim `getUnreadCount` (na `getUnreadCountForRequest`) ro seda mizane chon in yek API-endpoint-e mostaghel ast, na Server Component-e dakhel-e request-tree-e layout — pas dedupe-e `React.cache` inja ma'na nadare, chon har call-e HTTP-e client-side khodesh yek request-e mostaghel-e Next.js ast.

**Tabe va export haye asli:**
`GET()` → `{ count: number }`.

**Kojaha estefade mishe va che asari dare:**
`NotificationBell` (hamin sub-group, ghesmat 1) in ro poll mikone: yek bar dar mount, dobare rooye `pathname` change, va dobare rooye `window.focus`. Agar in route kond ya khata bede, `NotificationBell` fail-open ast (catch-e khali) — badge faghat update nemishe, crash nemikone.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `getUnreadCount` az `unread.ts`.

**Noktee mohem:**
Hich rate-limit-e ekhtesasi rooye in route nist — `NotificationBell` (client) mitune ba focus-e mokarrar-e tab hardi call bezane; dar amal load-e in query kam ast (yek `count` ru-ye index) pas rate-limit-e dedicated lazem dide nashode.

---

## `app/api/notifications/read-all/route.ts`

**Kar chie:**
`POST` sadeh baraye "hame ra khandam": gate check, ba'd `markAllNotificationsRead(actor)` seda mishe — hich body-e vorodi khande nemishe (`POST()` bedun-e `request` parameter), chon amaliyat hich parametr-e ekhtiyari nadare, faghat "hame-ye khandan-nashode-haye khod-e actor". `markAllNotificationsRead` khodesh scoped be `recipientUserId: actor.id` ast, pas hich risk-e "khandan-e notification-e user-e digar" vojood nadare hata age `id` ya body-e digari be in route dade beshe.

**Tabe va export haye asli:**
`POST()` → `{ updated: number }`.

**Kojaha estefade mishe va che asari dare:**
Hich UI-e feli mostaghim in route ro seda nemizane — `NotificationList` (UI component) mostaghim `markAllNotificationsReadAction` (Server Action) ro seda mizane, na in API route. In route ehtemalan baraye consumer-e khareji ya integration-e ayande (masalan mobile app) neghah dashte shode.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `markAllNotificationsRead` az `queries.ts`.

**Noktee mohem:**
Do masir-e movazi (Server Action + API route) baraye hamun amaliyat dobare tekrar mishavand dar in module — hamun tarahi-ye "API baraye external, Action baraye internal UI" ke dar sayer path-ha (`unread-count`, `preferences`) ham didan mishe.

---

## `app/api/notifications/[id]/read/route.ts`

**Kar chie:**
`PATCH` baraye khandan-e yek notification-e mo'ayan. `ctx.params` Promise ast (Next.js-e in nuskhe route param-ha ro async midahad), pas `await ctx.params` lazem ast ghabl az dastresi be `id`. Gate (`requireNotificationsActor`) aval check mishe (401 age session/user zende nabashad), ba'd `id` az `ctx.params` biroon keshide mishe va mostaghim be `markNotificationRead(gate.actor, id)` dade mishe — hich validation-e format-e `id` (masalan cuid-shape) dar sath-e route anjam nemishe, service khodesh ba `findFirst` age peida nashe NOT_FOUND mide.

**Tabe va export haye asli:**
`PATCH(_request, ctx)` → `{ data }` (radif-e update-shode ya az ghabl khande-shode); NOT_FOUND age `id` motabegh-e notification-e in user nabashad.

**Kojaha estefade mishe va che asari dare:**
`NotificationList` component mostaghim `markNotificationReadAction` (Server Action) ro seda mizane, na in route — hamun pattern-e do-masir-e movazi. Age caller-e khareji (ghair az UI-e feli) az in route estefade kone va `id`-e maal-e user-e digar bede, `markNotificationRead` khodesh `recipientUserId: actor.id` check mikone pas NOT_FOUND bar migarde (na 403), yani in route zaman-e "notification maal-e digari" ro az "notification vojood nadare" tafkik nemikone (amdi, jelogiri az information leak-e "in id vojood dare vali maal-e to nist").

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `markNotificationRead` az `queries.ts`.

**Noktee mohem:**
Method `PATCH` ast, na `POST` — motabegh-e semantics-e REST-e "partial update"-e yek resource-e mojood (khandan = taghir-e yek field, `readAt`).

---

## `app/api/notifications/preferences/route.ts`

**Kar chie:**
Do method: `GET` (`getPreferenceMatrix`) va `PUT` (`updatePreferences` — full-replace-e semantic-e `PUT` motabegh ba "hameye item-ha ro dobare befrest"). Hardo method gate-e `requireNotificationsActor` daran ghabl az residan be service — pas 401 (session nabashad) az API-layer miad, dar hali ke logic-e vaghei-e RBAC/business (lazy-default, upsert-per-cell) kamelan dar `preferences.ts` (service) mimoone, na dar in route.

**Tabe va export haye asli:**
`GET()` → `{ items: PreferenceMatrixCell[] }`.
`PUT(request)` → `{ items: PreferenceMatrixCell[] }` (matrix-e be-roz-shode).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/notifications/preferences/page.tsx` mostaghim `getPreferenceMatrix` ro seda mizane (na in route). `PreferencesForm` (client component) mostaghim `updatePreferencesAction` (Server Action) ro seda mizane baraye submit — pas in route ham (mesle baghiye) faghat baraye external consumer/future-SPA neghah dashte shode, na masir-e asli-e UI-e feli.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `getPreferenceMatrix`/`updatePreferences` az `preferences.ts`.

**Noktee mohem:**
`PUT` (na `PATCH`) entekhab shode chon `updatePreferencesSchema.items` bayad kamel ersal beshe har bar — vali dar amal `updatePreferences` khodesh `upsert` mizane be-ezaye har item, pas item-haye ghair-mazkur dar body-e `PUT` dast-nakhorde mimoonand (semantic-e "PUT" dar in mored da-vaghe partial-upsert ast, na tarue-full-replace-e HTTP).

---

## `app/(app)/notifications/page.tsx`

**Kar chie:**
Server Component-e asli-e inbox-e karbar. `requireAuth()` seda mishe (throw age login nabashad — middleware/layout in ro handle mikone). `searchParams` (Promise-e Next.js-e in nuskhe) khande mishe baraye `status`/`page`/`pageSize`, ba'd `listNotifications` mostaghim seda mishe (na fetch be API route). UI: `SectionHeader` (ba `dwgNo="NTF-01"` — convention-e module-code-e in codebase), do tab-e sadeh ("همه"/"خوانده‌نشده" — link-based, na client-state), `NotificationList`, va `NotificationPagination`.

**Tabe va export haye asli:**
`NotificationsPage({ searchParams })` — default export, async Server Component.
`metadata: Metadata` — `{ title: "اعلان‌ها" }`.

**Kojaha estefade mishe va che asari dare:**
Route `/notifications` dar App Router. Link be `/notifications/preferences` (ghesmat 1) va query-param-e `status=unread` baraye filter. Age `listNotifications` khata bede (masalan NotificationServiceError), in Server Component hich try/catch nadare — error boundary-e Next.js (age configure shode bashe) migire, dar gheyr in soorat 500-e generic.

**Vabastegi ha:**
`NotificationList`, `NotificationPagination` (hamin sub-group), `requireAuth` (Auth), `listNotifications` (hamin sub-group), `SectionHeader` (UI-e moshtarek), `cn` (utility).

**Noktee mohem:**
Tab-e "همه"/"خوانده‌نشده" faghat `<Link>`-e mamuli hastand (URL-based state, na client-side toggle) — yani click rooye tab yek full navigation/re-render-e Server Component ast, bedun-e JS-e ezafe, motabegh-e falsafeye "Server Component-first" in codebase.

---

## `app/(app)/notifications/preferences/page.tsx`

**Kar chie:**
Server Component-e sadeh baraye safheye ترجیحات: `requireAuth()` (throw age login nabashad, no explicit try/catch inja), `getPreferenceMatrix(actor)` mostaghim seda mishe (na fetch be API route), va natije mostaghim be `PreferencesForm` (client component-e hamin sub-group) dade mishe ba `initial={matrix}` — pas render-e avval-e jadval-e preference kamelan server-side ast va hich flash-e "loading" nadare. Header-e safhe `dwgNo="NTF-02"` darad (convention-e module-code).

**Tabe va export haye asli:**
`NotificationPreferencesPage()` — default export.
`metadata: Metadata` — `{ title: "ترجیحات اعلان" }`.

**Kojaha estefade mishe va che asari dare:**
Route `/notifications/preferences`. Link-e bazgasht be `/notifications`. Hich RBAC-e ezafe nadare (har user login-shode be preference-e khodesh dastresi dare — mesle inbox).

**Vabastegi ha:**
`PreferencesForm` (hamin sub-group), `requireAuth`, `getPreferenceMatrix`, `SectionHeader`.

**Noktee mohem:**
Description-e header ("کانال‌ها و دسته‌ها — پیش‌فرض همه فعال") mostaghim be user migad ke default hamishe "hame fa'al" ast — in copy-e UI biane-ye "lazy default" convention-e schema/service ast be zaban-e sadeh baraye end-user.

---

## `components/notifications/notification-bell.tsx`

**Kar chie:**
Client Component-e badge-e zang-e header. `initialCount` az server (SSR, `getUnreadCountForRequest`) miad, ba'd client khodesh poll mikone: (1) mount-e avval, (2) har bar `pathname` avaz beshe (navigation), (3) `window.focus` (kaarbar bargashte be tab). Hameye fetch-ha `cache: "no-store"` daran va dar `try/catch`-e khali (fail-open — age offline ya API-e mowaghat down bashad, badge faghat update nemishe, error nemide). Yek `useState`-e do-ta'i (`count`/`prevInitialCount`) baraye sync kardan-e `count` ba `initialCount`-e jadid vaghti Server Component dobare render mishe (masalan bad az navigation) bedun-e `useEffect` (pattern-e "derived state during render" — taghirsh dar render-body anjam mishe, na effect).

**Tabe va export haye asli:**
`NotificationBell({ initialCount: number })` — component, render mikone yek `<Link href="/notifications">` ba svg-e zang va badge-e adad (`count > 99 ? "99+" : count`) age `count > 0`.

**Kojaha estefade mishe va che asari dare:**
`components/layout/app-header.tsx` (kharej az scope-e in module) in ro import mikone va `initialCount={unreadCount}` mide, ke `unreadCount` az `getUnreadCountForRequest(id)` dar `app/(app)/layout.tsx` miad. Age `/api/notifications/unread-count` taghir-e shape bede (masalan `count` be `total` avaz beshe), in component silent-fail mishe (fail-open) va badge hamishe stale mimoone bedun-e error-e visible.

**Vabastegi ha:**
`usePathname` az `next/navigation`, fetch-e mostaghim be `/api/notifications/unread-count` (hamin sub-group).

**Noktee mohem:**
`data-latin-nums="true"` rooye adad-e badge hast — convention-e in codebase baraye force-kardan-e raghm-haye Latin (na Persian ۰-۹) dar UI-haye khas, motabegh-e sayer jaha-i ke id/adad-e fani namayesh dade mishe.

---

## `components/notifications/notification-list.tsx`

**Kar chie:**
Client Component-e list-e notification-ha. Dokme-ye "همه را خواندم" bala-ye list `markAllNotificationsReadAction` ro dar `useTransition` seda mizane va `router.refresh()` mikone (Server Component-e parent-esh dobare fetch mishe). Har item age `href` dashte bashad, be `Link` tabdil mishe (click → `markNotificationReadAction` fire-and-forget + navigation-e vaghei be `href`); age `href` nadashte bashad, `button` mishe (click → `markNotificationReadAction` await-shode dar transition + `router.refresh()`, bedun-e navigation). Item-e khande-nashode ba `font-semibold` va background-e ravayie (`bg-paper-dim/40`) motafavet neshan dade mishe.

**Tabe va export haye asli:**
`InboxItem` (type) — shape-e item-e list (`id`, `category`, `eventKey`, `title`, `body`, `href`, `readAt`, `createdAt`).
`NotificationList({ items: InboxItem[] })` — component; age `items.length === 0`, payam-e "اعلانی وجود ندارد." neshan mide.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/notifications/page.tsx` mostaghim in ro render mikone ba `list.items`. Age `href` ghalat ya morede-nazar-e digar bashe, click rooye item-e daraye `href` mostaghim navigate mikone bedun-e enteza-ye `markNotificationReadAction` (fire-and-forget) — yani agar mark-read fail beshe, user hamchenan be safheye morede-nazar mire, faghat badge/list ta refresh-e badi khande-nashode mimoone.

**Vabastegi ha:**
`markAllNotificationsReadAction`/`markNotificationReadAction` az `lib/actions/notifications.ts`, `NOTIFICATION_CATEGORY_LABELS_FA` az `constants.ts`, `cn` (utility).

**Noktee mohem:**
`formatWhen` az `Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" })` estefade mikone — age in throw kone (masalan environment-e bedun-e locale-e fa-IR), fallback be `d.toISOString()` mikone, pas hich vaght crash nemikone faghat format zesht-tar mishe.

---

## `components/notifications/notification-pagination.tsx`

**Kar chie:**
Component-e pagination-e link-based (bedun-e JS-e client-heavy — hich `useState` nadare, faghat `<Link>`). `href(p)` yek `URLSearchParams` misaze ke `status` (age `!== "all"`), `page` (age `> 1`), `pageSize` (age `!== 20`) ro conditionally ezafe mikone ta URL-e tamiz bemoone (bedun-e query-param-e ezafe baraye default-ha). Age `total <= pageSize && page <= 1`, hich chizi render nemikone (yek safhe kafi ast).

**Tabe va export haye asli:**
`NotificationPagination({ basePath, total, page, pageSize, status })` — component; `null` age pagination lazem nabashad.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/notifications/page.tsx` mostaghim in ro ba `basePath="/notifications"` render mikone.

**Vabastegi ha:**
`Link` az `next/link` faghat.

**Noktee mohem:**
Component-e generic-e "basePath-based" ast (na hardcoded be `/notifications`) — yani mishe dar page-haye digar-e in codebase ham dobare estefade beshe age pagination-e mosheabeh lazem bashad, vali feli faghat dar in yek ja seda zade mishe.

---

## `components/notifications/preferences-form.tsx`

**Kar chie:**
Client Component-e form-e matrix-e ترجیحات. `cells` (state-e local, copy-e `initial`) yek grid-e checkbox be-ezaye har `category × channel` ast; `toggle(category, channel)` faghat local state ro avaz mikone va `overridden: true` mizane (optimistic UI — hanuz save nashode). Submit hameye `cells` ro (bedun-e faghat un-hayi ke taghir kardan) be `updatePreferencesAction` mifreste, chon schema hameye item-ha ro migire ba yek pass.

**Tabe va export haye asli:**
`PreferencesForm({ initial: PreferenceMatrixCell[] })` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/notifications/preferences/page.tsx` mostaghim in ro render mikone ba `initial={matrix}`. Age `PREFERENCE_CATEGORIES`/`PREFERENCE_CHANNELS` avaz beshan, table-e in form khodkar be-roz mishe (chon az `constants.ts` iterate mikone, na hardcoded).

**Vabastegi ha:**
`updatePreferencesAction` az `lib/actions/notifications.ts`, `NOTIFICATION_CATEGORY_LABELS_FA`/`NOTIFICATION_CHANNEL_LABELS_FA`/`PREFERENCE_CATEGORIES`/`PREFERENCE_CHANNELS` az `constants.ts`, `PreferenceMatrixCell` type az `preferences.ts`.

**Noktee mohem:**
Copy-e zir-e jadval sarih migad: "نبود ردیف ذخیره‌شده به معنی فعال بودن کانال است. ذخیره، فقط override می‌نویسد." — biane-ye mostaghim-e "lazy default" convention be zaban-e end-user, motabegh-e hamun tozih dar `preferences.ts`.
