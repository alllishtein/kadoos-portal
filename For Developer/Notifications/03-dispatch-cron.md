# Notifications — dispatch queue va cron (ghesmat 3)

In file sub-group C ra tozih midahad: N4 dispatch-engine (claim → resolve → send → finalize), recovery-e stale-SENDING, do API route (admin-e dasti + cron), va se script-e verify-e production-readiness. Label-ha kamelan Finglish-an.

**Cross-links (na file-e TODO-e mostaghim-e in module):** `getSmsProvider`/`getEmailProvider` (`lib/providers/sms.ts`, `lib/providers/email.ts`) mostaghim dar `send.ts` seda mishavand — in do provider-abstraction mostanad-e komel-eshun (Melipayamak, SMTP, console-fallback) dar `For Developer/Shared/` ast; inja faghat be onvan-e "channel-e vaghei-e ersal" zekr mishavand. `appendGapAuditEvent` (Audit — mostanad-e jodagane) dar `run.ts` baraye ثبت-e trigger-e dasti-e admin estefade mishe.

## `lib/services/notifications/dispatch/types.ts`

**Kar chie:**
Shape-haye moshtarek-e tamam-e file-haye dispatch dar yek ja: `DispatchChannelFilter` (`"SMS"|"EMAIL"|"ALL"`), `DispatchBatchOptions` (`batchSize?`, `channel?`), `DispatchBatchStats` (shomarande-haye natije-ye yek batch: `claimed`/`sent`/`failed`/`retried`/`recovered`/`skipped`/`durationMs`), `ClaimedDelivery` (natije-ye khaam-e `claim.ts`), `ResolvedDelivery` (natije-ye render-shode-ye `resolve.ts`, amade baraye `send.ts`). `emptyDispatchStats()` yek factory-e sadeh baraye object-e sefr-e avvaliye ast (jelogiri az `{...}` literal-e tekrari dar chand ja).

**Tabe va export haye asli:**
`DispatchChannelFilter`, `DispatchBatchOptions`, `DispatchBatchStats`, `ClaimedDelivery`, `ResolvedDelivery` (hameshun type).
`emptyDispatchStats(): DispatchBatchStats` — hameye counter-ha sefr, `durationMs: 0`.

**Kojaha estefade mishe va che asari dare:**
Tamam-e file-haye digar-e in sub-group (`claim.ts`, `resolve.ts`, `send.ts`, `process.ts`, `finalize.ts` ghair-mostaghim, `run.ts`, `recover.ts`) in type-ha ro import mikonand. Age `DispatchBatchStats` field-e jadid begire, `process.ts` bayad update beshe ta un ro por kone, vagarna API/UI-e admin (`app/api/admin/notifications/dispatch/route.ts`) `undefined` bar migardune baraye field-e jadid.

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — mahz type/factory.

**Noktee mohem:**
`ClaimedDelivery.channel` va `ResolvedDelivery.channel` faghat `"SMS"|"EMAIL"` hastand (na hameye `NotificationChannel`) — chon IN_APP hich vaght claim/dispatch nemishe (dar `emit.ts` hamun-lahze SENT/SKIPPED mishe), pas type-system sarih in mahdudiyat ro enforce mikone.

---

## `lib/services/notifications/dispatch/config.ts`

**Kar chie:**
Tamam-e config-e env-based-e dispatch: `DISPATCH_ENABLED` (default `true` — kill-switch-e kolli), `DISPATCH_BATCH_SIZE` (default 25), `DISPATCH_STALE_SENDING_SEC` (default 300 — hadde-e "gir-karde" budan dar SENDING), `DISPATCH_BACKOFF_BASE_SEC`/`DISPATCH_BACKOFF_MAX_SEC` (default 120/1800 — exponential backoff). `computeNextAttemptAt(attemptCount)` formul-e backoff ro hesab mikone: `min(base * 2^(attemptCount-1), max)` sanie ba'd az `Date.now()`. `truncateError(message, max=500)` payam-e khata ro kutah mikone (ba `…` age break beshe) ghabl az zakhire dar `lastError` — jelogiri az radif-haye ghole-ye DB.

**Tabe va export haye asli:**
`isDispatchEnabled(): boolean`, `getDispatchBatchSize(override?): number`, `getStaleSendingSec(): number`, `getBackoffBaseSec(): number`, `getBackoffMaxSec(): number`, `computeNextAttemptAt(attemptCount): Date`, `truncateError(message, max?): string`.

**Kojaha estefade mishe va che asari dare:**
`process.ts` (`getDispatchBatchSize`, `recoverStaleSending` ghair-mostaghim az `recover.ts`), `finalize.ts` (`computeNextAttemptAt`, `truncateError`), `recover.ts` (`getStaleSendingSec`), `app/api/cron/notifications/dispatch/route.ts` (`isDispatchEnabled` — kill-switch). Age `DISPATCH_ENABLED=false` set beshe, cron endpoint hich kari nemikone va stats-e khali (`skipped:1, disabled:true`) bar migardune bedun-e claim/send.

**Vabastegi ha:**
Hich vabastegi-e biroon nadarad — mostaghim `process.env`.

**Noktee mohem:**
`intEnv`/`boolEnv` (helper-haye dakheli) hardo age env khali ya invalid bashe be default bar migardand, na throw — pas ye typo dar `.env` (masalan `DISPATCH_BATCH_SIZE=abc`) silent be default (25) miofte, hich warning-i nist.

---

## `lib/services/notifications/dispatch/claim.ts`

**Kar chie:**
Atomically claim-e radif-haye `PENDING` baraye dispatch, ba raw SQL (`$queryRaw`) va `FOR UPDATE SKIP LOCKED` — in yani chandin worker/instance-e hamzaman mitunand hamzaman batch bekeshan bedun-e inke hamdigar ro block konand ya do bar hamun radif ro bardarand (SKIP LOCKED radif-haye already-locked ro nadide migire, na muntazer mimoone). Query yek `UPDATE ... FROM (SELECT ... LIMIT batchSize FOR UPDATE SKIP LOCKED) ... RETURNING` ast: hamzaman `status` ro be `SENDING` avaz mikone va `attemptCount` ro `+1` mikone va radif-haye claim-shode ro bar migardune — pas "claim" va "mark as sending" atomic-an yeki hastand.

**Tabe va export haye asli:**
`claimDeliveries(batchSize, channel): Promise<ClaimedDelivery[]>` — array-e radif-haye claim-shode (khali age hich `PENDING`-i nabashad ke `nextAttemptAt <= NOW()` bashad).

**Kojaha estefade mishe va che asari dare:**
`process.ts` sar-e har batch in ro seda mizane (bad az `recoverStaleSending`). Age `FOR UPDATE SKIP LOCKED` bardashte beshe (masalan ba `SELECT` ghair-locking-e sadeh), do worker-e hamzaman mitunand hamun radif ro do bar claim konan → double-send-e vaghei be user (SMS/email-e tekrari).

**Vabastegi ha:**
`prisma` (raw SQL query az `Prisma.sql`). `Prisma` (az `@prisma/client`) baraye cast-e enum dar SQL (`::"NotificationChannel"`).

**Noktee mohem:**
`ORDER BY "createdAt" ASC` + `LIMIT batchSize` yani FIFO — radif-haye ghadimi-tar avaliyat-e claim daran. `channelFilter` helper faghat baraye SMS/EMAIL/ALL SQL-injection-safe (parametrized) misaze, na string-concatenation-e khaam.

---

## `lib/services/notifications/dispatch/resolve.ts`

**Kar chie:**
Bad az claim, in file "che chizi bayad ersal beshe" ro moshakhas mikone: `Notification`+`recipient` ro mikhoone, check mikone `status === "SENDING"` bashe (jelogiri az resolve-e radif-e ghalat-vaziat), `recipient.isActive` bashad (age user deactivate shode, `USER_INACTIVE` bar migarde — hich ersal nemishe), va `NotificationTemplate`-e active-e motabegh (`eventKey+channel+locale:"fa"`) ya fallback be `catalog.ts` ro peida mikone. Body/subject ro ba `renderTemplate` (ghesmat 1) az `payload.vars` misaze. Baraye SMS, `destination = user.mobile` (raw, na masked — chon in baraye ersal-e vaghei ast, na zakhire); baraye EMAIL, `destination = user.email` + `buildEmailHtml` (escape-e HTML-e dasti + `<br/>` baraye newline + link-e "مشاهده در پورتال" age `href` bashad). Age mobile/email khali bashad, `NO_DESTINATION` bar migarde (skip, na error-e system).

**Tabe va export haye asli:**
`ResolveOutcome` (type) — union-e `{ ok: true, resolved: ResolvedDelivery }` ya `{ ok: false, code, message }`.
`resolveDelivery(claimed: ClaimedDelivery): Promise<ResolveOutcome>` — koda-haye momken: `NOT_SENDING`, `UNSUPPORTED_CHANNEL`, `USER_INACTIVE`, `NO_DESTINATION`, ya `ok:true` ba `resolved` (SMS ya EMAIL, ba `text`/`subject?`/`html?`).

**Kojaha estefade mishe va che asari dare:**
`process.ts` bara-ye har radif-e claim-shode in ro seda mizane; age `ok:false`, `finalizeFailed` seda mishe (na retry — in khataha "permanent" hastand chon vabaste be state-e user/notification hastand, na network). Age `NOTIFICATION_CATALOG` (ghesmat 1) az eventKey-e jadid nadashte bashad, in file crash mikone (`catalog.defaults[row.channel]` rooye `undefined`).

**Vabastegi ha:**
`NOTIFICATION_CATALOG` (ghesmat 1), `renderTemplate` (ghesmat 1), `prisma`.

**Noktee mohem:**
`buildEmailHtml` khodesh yek escape-e HTML-e dasti mikone (`&`, `<`, `>`, `"`) ghabl az `<br/>`-conversion — hich library-e sanitize-e khareji estefade nemishe, pas age matn-e vorodi shamel-e karakter-haye digar-e khatarnak (masalan `'`) bashad, un-ha escape nemishavand (risk-e XSS-e kutchak dar email-e HTML, vali chon matn az template-haye control-shode/vars-e scrub-shode miad, risk-e amali kam ast).

---

## `lib/services/notifications/dispatch/send.ts`

**Kar chie:**
Layer-e nazak-e ersal-e vaghei: bar asas-e `resolved.channel`, `getSmsProvider()` ya `getEmailProvider()` ro migire (provider-abstraction az Shared — masalan Melipayamak/SMTP/console-fallback, entekhab-shode az env) va `.send(...)` seda mizane ba shape-e sadeh-e `{to, body}` (SMS) ya `{to, subject, text, html}` (EMAIL). Hich retry/error-handling-e khodesh nadare — har exception (masalan network-timeout, auth-fail-e provider) mostaghim be caller (`process.ts`) propagate mishe ta unja (`classifyDeliveryError`) transient vs permanent tashkhis dade beshe; in file khodesh hich tasmim-e "retry kon ya na" nemigire.

**Tabe va export haye asli:**
`SendOutcome` (type) — `{ providerName, providerMessageId? }`.
`sendResolved(resolved: ResolvedDelivery): Promise<SendOutcome>` — success → `providerName`/`providerMessageId`; failure → throw (az provider miad, masalan `SmsProviderError`/`EmailProviderError`).

**Kojaha estefade mishe va che asari dare:**
`process.ts` mostaghim in ro dar `try/catch` seda mizane. `providerName` az `result.providerName ?? provider.name` migire — comment sarih mige "Prefer providerName from composite/fallback so audit records who sent" (yani age provider-e composite/fallback-e vaghei az provider-e avaliyat-dar-esh farvorde bashad, un name sabt beshe, na "composite").

**Vabastegi ha:**
`getSmsProvider`/`getEmailProvider` az `lib/providers/sms.ts`/`lib/providers/email.ts` (Shared — mostanad-e jodagane).

**Noktee mohem:**
`subject` baraye email `resolved.subject ?? "اعلان"` fallback dare — yani age `resolve.ts` az yek jaee subject-e khali bede, hich vaght email-e bedun-e subject ersal nemishe (fallback-e generic).

---

## `lib/services/notifications/dispatch/process.ts`

**Kar chie:**
Orchestrator-e asli-e yek batch: (1) `recoverStaleSending` (radif-haye gir-karde dar SENDING ro avval barmigardune), (2) `claimDeliveries` (batchSize+channel), (3) baraye har radif-e claim-shode, sequentially (na parallel — `for...of` ba `await`, na `Promise.all`) `resolveDelivery` → `sendResolved` → `finalizeSent`/`finalizeFailed`/`finalizeRetry` ro anjam mide. Se sath-e error-handling: age `resolveDelivery` fail beshe → `finalizeFailed` (hamishe permanent, chon marboot be state ast). Age `sendResolved` throw kone → `classifyDeliveryError` tasmim migire transient ya permanent; age permanent YA `attemptCount >= maxAttempts`, `finalizeFailed`, vagarna `finalizeRetry` (backoff). Age khataye ghair-montazer (catch-e biroon) rokh bede, hamun mantegh-e classify+finalize dobare ejra mishe (defense-in-depth). Har `finalize*` bar migardune `boolean` (aya vaghean 1 radif taghir kard) — age `false` (masalan race, radif digar SENDING nabud), `stats.skipped` ezafe mishe be'jaye `sent`/`failed`/`retried`.

**Tabe va export haye asli:**
`processDispatchBatch(options?: DispatchBatchOptions): Promise<DispatchBatchStats>` — hamishe stats bar migardune, hich vaght throw nemikone baraye khataye per-delivery (faghat log mikone); khataye sath-e batch (masalan DB down) mitune propagate beshe chon `claimDeliveries`/`recoverStaleSending` khodeshun try/catch nadaran dar in file.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/notifications/dispatch/route.ts` (dasti, az tarigh-e `run.ts`) va `app/api/cron/notifications/dispatch/route.ts` (khodkar, mostaghim) hardo in ro seda mizanand. Se `scripts/verify-n4-*.ts` (hamin sub-group) mostaghim in ro baraye test-e sath-paayin seda mizanand. Age sequential-vs-parallel (bala) be `Promise.all` avaz beshe baraye speed, provider-haye rate-limited (masalan Melipayamak) mitunand rate-limit bekhorand.

**Vabastegi ha:**
`claimDeliveries`, `getDispatchBatchSize`, `classifyDeliveryError`/`errorMessage`, `finalizeFailed`/`finalizeRetry`/`finalizeSent`, `recoverStaleSending`, `resolveDelivery`, `sendResolved`, type-haye `types.ts` — hameshun hamin sub-group.

**Noktee mohem:**
Sequential (na parallel) ejra-e delivery-ha dar yek batch ghasdi ast — jelogiri az overwhelm-e provider-e khareji (SMS/email gateway) ba tedad-e ziad-e request-e hamzaman az yek instance. Concurrency-e vaghei az tarigh-e "chand instance-e mostaghel-e `processDispatchBatch` ba `SKIP LOCKED`" tamin mishe (test-shode dar `verify-n4-dispatch.ts`), na az tarigh-e parallel-e dakhel-e yek batch.

---

## `lib/services/notifications/dispatch/finalize.ts`

**Kar chie:**
Se tabe-e "state-transition"-e nahaee-e delivery, hameshun ba `updateMany({ where: { id, status: "SENDING" }, ... })` — yani guard-e `status: "SENDING"` dar `where` ta'min mikone ke faghat radif-i ke vaghean hanuz dar SENDING ast update beshe (race-safe: age radif-e digari (masalan recovery-e hamzaman) az ghabl un ro avaz karde bashad, `updateMany` chizi ro taghir nemide va `result.count` sefr mimoone). `finalizeSent` → `SENT` + `provider`/`providerMessageId`/`sentAt` + pak-kardan-e `lastError`/`nextAttemptAt`. `finalizeFailed` → `FAILED` + `lastError` (truncate-shode) + `nextAttemptAt: null` (digar retry-e khodkar nemishe). `finalizeRetry` → bargasht be `PENDING` + `lastError` + `nextAttemptAt` (az `computeNextAttemptAt`, backoff bar asas-e `attemptCount`).

**Tabe va export haye asli:**
`finalizeSent(deliveryId, provider, providerMessageId?): Promise<boolean>`.
`finalizeFailed(deliveryId, errorMessage): Promise<boolean>`.
`finalizeRetry(deliveryId, attemptCount, errorMessage): Promise<boolean>`.
Har se `boolean` bar migardanand: `true` age vaghean 1 radif update shode, `false` age race-condition bashad (radif digar SENDING nabud).

**Kojaha estefade mishe va che asari dare:**
`process.ts` faghat masraf-konande. Age guard-e `status: "SENDING"` az `where` hazf beshe, race-condition mitune radif-i ke tazegi be `CANCELLED` (az admin console, ghesmat 4) taghir karde ro dobare be `SENT`/`FAILED` bargardane — in guard daghighan hamun chizist ke jelo-ye in scenario ro migire.

**Vabastegi ha:**
`computeNextAttemptAt`/`truncateError` az `config.ts` (hamin sub-group).

**Noktee mohem:**
`result.count === 1` (na `>= 1`) chon `id` unique ast — mantegh-e boolean sarih "0 ya 1" ast, hich hesab-e `> 1` momken nist. In se tabe hich audit-event nemisazand (bar-khalaf-e `deliveries/operations.ts` dar ghesmat 4 ke retry/cancel-e dasti-e admin audit misaze) — chon in-ha bakhsh-e automatic-e dispatch hastand, na amaliyat-e admin-e ghabel-e ثبت.

---

## `lib/services/notifications/dispatch/run.ts`

**Kar chie:**
Wrapper-e admin-triggered rooye `processDispatchBatch`, ba do laye-ye ezafe: (1) `hasNotificationAdminAccess(actor)` check (FORBIDDEN age nabashad), (2) validate-e `raw` ba `dispatchBatchSchema`, (3) `appendGapAuditEvent` ghabl az ejra-ye vaghei-e batch — comment sarih mige "Fail-closed admin action: ledger the trigger before the batch runs" (yani agar khod-e batch fail beshe, hanuz sabt shode ke kesi trigger karde, na inke audit faghat bad-e movafaghiyat sabt beshe).

**Tabe va export haye asli:**
`runDispatchAsAdmin(actor, raw): Promise<DispatchBatchStats>` — FORBIDDEN age RBAC nabashad; VALIDATION age `raw` ghalat bashe; success → hamun natije-ye `processDispatchBatch`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/notifications/dispatch/route.ts` mostaghim in ro seda mizane. `scripts/verify-n4-dispatch.ts` mostaghim in ro (ham ba admin-e vaghei ham ba non-admin baraye test-e FORBIDDEN) seda mizane.

**Vabastegi ha:**
`hasNotificationAdminAccess` (ghesmat 1), `dispatchBatchSchema` (ghesmat 1), `appendGapAuditEvent` (Audit — mostanad-e jodagane), `processDispatchBatch` (hamin sub-group).

**Noktee mohem:**
`entityId: \`manual:${actor.id}:${Date.now()}\`` — chon hich "dispatch-run" entity-e vaghei dar DB vojood nadare, in ID-e synthetic faghat baraye unique-budan-e audit-radif ast, na reference-e vaghei be ye jadval.

---

## `lib/services/notifications/dispatch/recover.ts`

**Kar chie:**
Bazyabi-e radif-haye gir-karde dar `SENDING` (masalan worker crash karde vasat-e ersal). `recoverStaleSendingRows(db, channel)` yek raw SQL-e mosheabeh be `claim.ts` mizane: `UPDATE` rooye radif-hayi ke `status = SENDING` va `updatedAt < staleBefore` (`getStaleSendingSec()` sanie ghabl); age `attemptCount >= maxAttempts`, mostaghim be `FAILED` (`lastError: "STALE_SENDING"`) mire; vagarna be `PENDING` (`nextAttemptAt: NOW()`) bar migarde ta claim-e badi bardareshtash. Function `db: RecoveryDbClient` migire (ya `prisma` ya `Prisma.TransactionClient`) — yani ham dar dispatch-e khodkar (bedun-e transaction, mostaghim `prisma`) ham dar `deliveries/operations.ts` (ghesmat 4, dakhel-e `$transaction` baraye audit-atomic) ghabel-estefade ast.

**Tabe va export haye asli:**
`RecoveredDelivery` (type) — shape-e radif-e bazyabi-shode (`id`, `notificationId`, `channel`, `status`-e jadid, `attemptCount`, `maxAttempts`).
`recoverStaleSendingRows(db, channel): Promise<RecoveredDelivery[]>` — array-e kamel-e radif-haye taghir-yafte (baraye audit-e per-row).
`recoverStaleSending(channel): Promise<number>` — hamun, faghat count (contract-e ghadimi-e dispatcher).

**Kojaha estefade mishe va che asari dare:**
`process.ts` (`recoverStaleSending`, count-only) sar-e har batch seda mizane. `deliveries/operations.ts` (`recoverDeliveries`, ghesmat 4) `recoverStaleSendingRows` (array-e kamel) ro dakhel-e `$transaction` seda mizane ta be-ezaye har radif yek `appendGapAuditEvent` besazad — in yani do consumer-e mokhtalef, do sath-e ezhar-e natije (count vs full rows) az hamun mantegh-e core.

**Vabastegi ha:**
`getStaleSendingSec` az `config.ts` (hamin sub-group), `prisma`/`Prisma` (raw SQL).

**Noktee mohem:**
Mantegh-e "atomic dar khod-e SQL" (na do-marhale-i "select then update") jelo-ye race migire — masalan agar dispatch-e automatic va recovery-e admin-e dasti hamzaman ejra beshan, hardo hamun `UPDATE ... WHERE status = 'SENDING'` mizanand pas har radif faghat yek bar recover mishe (dovomi hich radif-i peida nemikone chon status digar `SENDING` nist).

---

## `lib/services/notifications/dispatch/errors.ts`

**Kar chie:**
Tabdil-e error-e khaam-e provider be do dastebandi: `"transient"` (bayad retry beshe) ya `"permanent"` (nabayad retry beshe, mostaghim FAILED). Aval check mikone `error instanceof SmsProviderError || EmailProviderError` — age bashad, `error.kind` (provider khodesh classify karde) mostaghim estefade mishe. Vagarna, matn-e `error.message` ro (lowercase) baraye keyword-haye "invalid"/"auth"/"forbidden"/"not found"/"no_destination" migarde — age peida beshe, permanent. Baraye EMAIL, `responseCode` (age object-e error dashte bashad) ro check mikone: `>=500` ya `421`/`450` (SMTP transient-e mota'araf) → transient; `>=400` (baghiye) → permanent. Default (hich match): `"transient"` (fail-safe be samt-e retry, na az dast dadan-e hamishegi).

**Tabe va export haye asli:**
`DeliveryErrorKind` (type) — `"transient" | "permanent"`.
`classifyDeliveryError(channel, error): DeliveryErrorKind`.
`errorMessage(error): string` — `error.message` age `Error`, vagarna `String(error)`.

**Kojaha estefade mishe va che asari dare:**
`process.ts` faghat masraf-konande, baraye tasmim-e `finalizeFailed` vs `finalizeRetry`. `scripts/verify-n4-retry.ts` (hamin sub-group) mostaghim scenario-haye transient/permanent ro test mikone (masalan SMTP-e ghalat = transient, email-e user hazf-shode = permanent).

**Vabastegi ha:**
`EmailProviderError`/`SmsProviderError` az `lib/providers/email.ts`/`lib/providers/sms.ts` (Shared — mostanad-e jodagane).

**Noktee mohem:**
Default-e "transient" (na "permanent") ma'ni-ash in ast ke khataye nashenakhte hamishe retry mikhore ta `maxAttempts` — behtar az az-dast-dadan-e silent-e ye notification-e mohem be khater-e ye khataye movaghati/nashenakhte, vali ma'ni-ash ham in ast ke khataye vaghean-permanent-e ghair-classify-shode momkene chand bar bihoode retry bekhore ghabl az FAILED-e nahaee.

---

## `app/api/admin/notifications/dispatch/route.ts`

**Kar chie:**
`POST` baraye trigger-e dasti-e dispatch az admin console. Gate-e session (`requireNotificationsActor`) aval 401 midahad age zende nabashad, ba'd `runDispatchAsAdmin` (ke khodesh RBAC-e `notifications.admin` check mikone, VALIDATION-e body ba `dispatchBatchSchema`, va yek `appendGapAuditEvent` ghabl az ejra-ye vaghei-e batch misaze) seda mishe. Route khodesh hich mantegh-e ezafe nadare — faghat body-e JSON ro (`.catch(() => ({}))` age nadade beshe) migire va natije-ye `DispatchBatchStats` ro mostaghim JSON mikone.

**Tabe va export haye asli:**
`POST(request)` → `DispatchBatchStats` (JSON).

**Kojaha estefade mishe va che asari dare:**
Hich UI-e mostaghim dar in module in route ro seda nemizane (safheye deliveries, ghesmat 4, `DeliveriesRecoverActions` faghat recovery ro dokme dare, na "dispatch-e dasti-e kamel") — in route ehtemalan baraye operator-e manual-trigger (curl/Postman) ya ayande-e UI-e ezafe-tar neghah dashte shode.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse` (ghesmat 1), `runDispatchAsAdmin` (hamin sub-group).

**Noktee mohem:**
`body = await request.json().catch(() => ({}))` — age body-e JSON nabashad ya khali bashad, `{}` migire (na 400) — pas `batchSize`/`channel` optional hastand va age nadi, default-haye `dispatchBatchSchema`/`getDispatchBatchSize` estefade mishavand.

---

## `app/api/cron/notifications/dispatch/route.ts`

**Kar chie:**
Endpoint-e cron-e khodkar, ba authentication-e mostaghel az session-e user: `verifyCronSecret` header-e `Authorization: Bearer <CRON_SECRET>` ro check mikone (na `auth()`/session — chon cron hich user-e login-shode nadare). Age `CRON_SECRET` set nashode dar env, hamishe `false` bar migardune (fail-closed — bedun-e secret, endpoint hich vaght kar nemikone, hata baraye request-e "bedun-e header"). Bad az auth, `isDispatchEnabled()` check mishe (kill-switch); age `false`, stats-e khali ba `disabled:true` bar migarde bedun-e claim/send. Vagarna, `processDispatchBatch` mostaghim (na az tarigh-e `run.ts`/`runDispatchAsAdmin`) seda mishe — hich audit-event-i baraye cron-trigger sakhte nemishe (bar-khalaf-e trigger-e dasti-e admin).

**Tabe va export haye asli:**
`POST(request)` → `DispatchBatchStats` (JSON); 401 age secret ghalat/nabashad; 400 age body invalid; 500 age khataye nashenakhte (log-shode).

**Kojaha estefade mishe va che asari dare:**
`middleware.ts` (Auth module) `/api/cron/` ro az gate-e session-e umumi bypass mikone dorost be in dalil ke in route khodesh authentication-e jodagane (bearer secret) dare. Cron-e external (masalan Vercel Cron ya system-cron-e khareji) in URL ro periodically seda mizane. Age `CRON_SECRET` leak beshe, kesi mitune az biroon dispatch-e batch ro trigger kone (DoS-e sabok rooye provider-e SMS/email) — pas secret bayad mesle password mahfuz bemoone.

**Vabastegi ha:**
`isDispatchEnabled` (`config.ts`), `processDispatchBatch` (hamin sub-group), `emptyDispatchStats` (`types.ts`), `dispatchBatchSchema` (ghesmat 1).

**Noktee mohem:**
`scripts/verify-n4-dispatch.ts` (`testCronAuth`) mostaghim in route ro `import()` mikone (na HTTP-e vaghei) baraye test-e do scenario: secret-e ghalat va secret-e ghayeb — hardo bayad 401 bar migardanand. In pattern (import-e mostaghim-e route handler dar script) ejaze mide test-e integration bedun-e server-e vaghei-e running anjam beshe.

---

## `scripts/verify-n4-dispatch.ts`

**Kar chie:**
Script-e jame'-e "production-readiness" baraye N4 (dispatch). Haft bakhsh-e mostaghel ejra mikone: (1) backlog-drain (dispatch-e dasti-e hameye PENDING-e mojood), (2) concurrent-dispatch (do `processDispatchBatch` movazi rooye hamun set-e PENDING, check-e `attemptCount` baraye tashkhis-e double-claim), (3) retry (transient-e SMTP-e ghalat + permanent-e email-e hazf-shode, ba `runWithEnv` ke env-var-ha ro movaghatan avaz mikone va provider-cache ro reset mikone), (4) stale-recovery (dast-i `updatedAt` ro be aghab bebordan baraye shabih-sazi-e worker-crash), (5) provider-verification (console/melipayamak/smtp — har kodum age configure shode bashe), (6) security (masked-destination check, cron-auth, admin-auth-e FORBIDDEN), (7) performance (batch-e 10/50/100). Natije-ye kamel be soorat-e JSON chap mishe.

**Tabe va export haye asli:**
Script-e mostaghel (na module-e import-shodani) — `main()` ejra mishe va `report` (JSON-e kamel) ro chap mikone; exit-code 1 age khata.

**Kojaha estefade mishe va che asari dare:**
Faghat dast-i (`npx tsx scripts/verify-n4-dispatch.ts`) ejra mishe, dar hich CI/cron-e khodkar nist (comment-e khode-esh migoyad "Run: npx tsx ..."). Rooye DB-e vaghei (ehtemalan dev/staging) radif-haye vaghei misaze va ba `emitNotification`-e vaghei kar mikone — bayad rooye production-e vaghei ehtiyat-amiz ejra beshe chon SMS/email-e vaghei mifreste (age `SMS_PROVIDER`/`SMTP_HOST` production bashand).

**Vabastegi ha:**
`emitNotification`, `processDispatchBatch`, `runDispatchAsAdmin`, `NotificationServiceError` (hamin module), `resetEmailProviderCache`/`resetSmsProviderCache` (Shared), `prisma`.

**Noktee mohem:**
`checkMaskedDestinations` mostaghim `User.mobile`/`User.email`-e khaam ro az DB mikhoone va moghayese mikone ba `NotificationDelivery.destination` ta motma'en beshe hich raw-contact leak nashode — in yek regression-test-e amniati-e vaghei ast, na faghat functional. `testAdminAuth` mostaghim `role: FIELD_INSPECTOR` (ya har role-e ghair-admin-e mojood) ro peida mikone va check mikone `runDispatchAsAdmin` FORBIDDEN bede.

---

## `scripts/verify-n4-retry.ts`

**Kar chie:**
Script-e mokhtasar-tar-e mokhtasas-e mahz retry-path (bakhsh-e (3)-e script-e bala, joda-shode baraye ejra-ye sari'-tar): yek notification-e EMAIL misaze, `SMTP_HOST`/`SMTP_PORT` ro be ye port-e vaghean-gheyr-mojood (`127.0.0.1:19999`) avaz mikone ta transient-error begire, dispatch mikone, natije-ye row (`attemptCount`, `nextAttemptAt`, `lastError`) ro chap mikone; ba'd yek notification-e digar misaze, email-e admin ro movaghatan pak mikone (`NO_DESTINATION` = permanent), dispatch mikone, natije ro chap mikone.

**Tabe va export haye asli:**
Script-e mostaghel; `main()` khorooji-e JSON ba `{ transient, permanent }` (har kodum radif-e kamel ya `null`) chap mikone.

**Kojaha estefade mishe va che asari dare:**
Dast-i, mostaghel az `verify-n4-dispatch.ts` (haman scenario-ye retry, vali bedun-e baghiye-ye haft bakhsh). Baraye debug-e sari'-e mantegh-e backoff/classify bedun-e ejra-ye kamel-e script-e bozorg-tar mofid ast.

**Vabastegi ha:**
`emitNotification`, `processDispatchBatch` (hamin module), `resetEmailProviderCache`/`resetSmsProviderCache` (Shared), `prisma`.

**Noktee mohem:**
Email-e user-e admin ro dar joryan-e test movaghatan pak mikone va dar `finally` (ya khat-e ba'di) barmigardune — age script vasat-e ejra crash kone (masalan process kill), email-e admin mitune null bemoone dar DB-e vaghei — script `finally`-e sarasari nadare baraye in restore, faghat sequential-code, pas ehtiyat lazem ast dar ejra-ye rooye DB-e mohem.

---

## `scripts/verify-n4-console-email.ts`

**Kar chie:**
Kutah-tarin script-e verify: yek `SUPER_ADMIN` (bayad az ghabl `email` dashte bashad) peida mikone, yek notification-e EMAIL ba `eventKey: "SYSTEM_TEST"` misaze (az tarigh-e `emitNotification`, na mostaghim DB-insert), `SMTP_HOST` ro `delete process.env.SMTP_HOST` mikone (jelogiri az SMTP-e vaghei) ta provider-e email be automatic be `"console"` fallback kone (log-only, hich email-e vaghei ersal nemishe), `resetEmailProviderCache()` seda mizane ta cache-e provider-e ghabli pak beshe, `processDispatchBatch({batchSize:1, channel:"EMAIL"})` ro ejra mikone, va radif-e `SENT`-e ba `provider: "console"` ro peida karde chap mikone.

**Tabe va export haye asli:**
Script-e mostaghel; `main()` `{ stats, row }` chap mikone.

**Kojaha estefade mishe va che asari dare:**
Dast-i, baraye tayid-e sari' ke fallback-e "console provider" (SMTP configure-nashode) dorost kar mikone bedun-e niaz be SMTP-e vaghei — mofid baraye dev/local check.

**Vabastegi ha:**
`emitNotification`, `processDispatchBatch` (hamin module), `resetEmailProviderCache` (Shared), `prisma`.

**Noktee mohem:**
`admin?.email` bayad az ghabl mojood bashad dar DB (script throw mikone age nabashad — "admin email missing") — bar-khalaf-e do script-e digar ke khodeshun email-e movaghat misazand age lazem bashe, in yeki farz mikone admin az ghabl email dare.
