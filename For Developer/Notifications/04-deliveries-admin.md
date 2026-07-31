# Notifications — console-e admin-e deliveries (ghesmat 4)

In file sub-group D ra tozih midahad: repository-e moshtarek-e query-haye delivery, DTO/parsing, list/summary/detail/export/scrub, amaliyat-e dasti-e admin (retry/cancel/recover), haft API route, do page, va hasht component-e UI. Label-ha kamelan Finglish-an.

**Cross-links (na file-e TODO-e mostaghim-e in module):** `recoverStaleSendingRows` az `dispatch/recover.ts` (ghesmat 3) mostaghim dar `deliveries/operations.ts` seda mishe — mostanad-e kamel-e mantegh-e recovery dar `03-dispatch-cron.md` ast, inja faghat be onvan-e "hamun primitive, wrap-shode ba audit-e admin" zekr mishavad. `appendGapAuditEvent` (Audit) baraye retry/cancel/recover-e dasti audit misaze.

## `lib/services/notifications/deliveries/repository.ts`

**Kar chie:**
Layer-e Prisma-e moshtarek-e list/summary/counters — hameye query-e sath-paayin-e in sub-group az inja migozare ta mantegh-e `where` yek-ja bemoone (na tekrar dar `queries.ts` va `summary.ts` va `export.ts`). `resolveTemplateFilter(templateId)` yek `NotificationTemplate` ro be `{eventKey, channel}` tabdil mikone (baraye filter-e "faghat in template-e khas"). `buildDeliveryWhere(filters, template?)` yek `Prisma.NotificationDeliveryWhereInput` misaze: age `template` dade shode bashad, `eventKey`/`channel`-esh rooye `filters` avaliyat darad (override); `provider` case-insensitive match mishe; date-range rooye `createdAt` (`gte`/`lte`). Do `select`-e sabet (`deliveryListSelect`, `deliveryDetailSelect`) va type-haye motabegh (`DeliveryListRow`, `DeliveryDetailRow`) ta`rif shodand ta list (kamtar field) va detail (bishtar field, shamel `providerMessageId`, `payload`) az ham joda bemoonand. Comment sarih mige "Callers must assert SUPER_ADMIN before querying" — in file khodesh hich RBAC check nemikone, faghat data-access ast.

**Tabe va export haye asli:**
`DeliveryFilterInput`, `ResolvedTemplateFilter` (types).
`resolveTemplateFilter(templateId?): Promise<ResolvedTemplateFilter>` — `null` age `templateId` nabashad ya template peida nashe.
`buildDeliveryWhere(filters, template?): Prisma.NotificationDeliveryWhereInput`.
`deliveryListSelect`, `deliveryDetailSelect` — `satisfies Prisma.NotificationDeliverySelect`.
`DeliveryListRow`, `DeliveryDetailRow` (types, az `Prisma.NotificationDeliveryGetPayload`).
`findDeliveries({where, skip, take}): Promise<{rows, total}>` — do query-e movazi (`findMany` + `count`).
`findDeliveryById(id): Promise<DeliveryDetailRow | null>`.
`countDeliveriesByStatus(where)`, `countDeliveries(where)`, `countRetryableDeliveries(baseWhere)` — baraye `summary.ts`.
`findActiveTemplate({eventKey, channel})` — template-e `isActive:true`, `locale:"fa"` (baraye `deliveries/detail.ts`).

**Kojaha estefade mishe va che asari dare:**
`queries.ts`, `detail.ts`, `summary.ts`, `export.ts`, `operations.ts` (ghair-mostaghim) — hameye service-haye in sub-group masraf-konande hastand. Age `deliveryListSelect` field-e jadid begire, `DeliveryListItem` (dar `dto.ts`) bayad ham-ahang update beshe vagarna field-e jadid dar API/UI zaher nemishavad (TypeScript type-mismatch mostaghim ejaze nemide).

**Vabastegi ha:**
`prisma` faghat. Hich RBAC/actor-check inja nist (be onvan design — caller-ha masool-e assert hastand).

**Noktee mohem:**
`countRetryableDeliveries` yek `AND` composite mizane (`baseWhere` + shart-e retryable: `channel in [SMS,EMAIL]`, `status:PENDING`, `attemptCount>0 OR nextAttemptAt not null`) — in mantegh bayad daghighan ham-ahang bemoone ba `isDeliveryRetryable` (dar `dto.ts`) chon do ja-ye mokhtalef (query-level va row-level) hamun mafhum-e "retryable" ro ta'rif mikonand.

---

## `lib/services/notifications/deliveries/queries.ts`

**Kar chie:**
`listDeliveries(actor, raw)` list-e paginated-e delivery-ha baraye console-e admin. Aval `assertDeliveryAdmin` (RBAC), ba'd `parseDeliveryAdminQuery` (az `dto.ts`) query-string ro parse mikone (filters + date-range). Age `templateId` dade shode vali template peida nashe, NOT_FOUND. Age `templateId` va `channel` hamzaman dade shode va ba ham nakhanand (masalan template-e EMAIL vali filter-e `channel=SMS`), natije-e khali (`items:[], total:0`) bar migardone — na error, chon in yek combination-e "manteghan hich natije" ast, na yek darkhast-e nadorost. Bara-ye har radif, `destination` dobare az tarigh-e `ensureMaskedDestination` mask mishe (defense-in-depth rooye radif-e az-ghabl-masked-shode) va `lastError` az tarigh-e `scrubErrorMessage` scrub mishe.

**Tabe va export haye asli:**
`DeliveryListResponse` (type) — `{ items: DeliveryListItem[], total, page, pageSize, filters }`.
`listDeliveries(actor, raw): Promise<DeliveryListResponse>` — FORBIDDEN age RBAC nabashad; NOT_FOUND age `templateId` ghalat.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/notifications/deliveries/route.ts` va `app/(app)/admin/notifications/deliveries/page.tsx` hardo mostaghim in ro seda mizanand. `retryable: isDeliveryRetryable(row)` be-ezaye har item hesab mishe ta `DeliveriesTable` (component) bedune mantegh-e ezafe betoone dokme-ye "retry" ro neshan/pinhan kone.

**Vabastegi ha:**
`Actor`, `NotificationServiceError`, `hasNotificationAdminAccess` (ghesmat 1); `DeliveryListItem`/`isDeliveryRetryable`/`parseDeliveryAdminQuery` (`dto.ts`); `buildDeliveryWhere`/`findDeliveries`/`resolveTemplateFilter` (`repository.ts`); `ensureMaskedDestination`/`scrubErrorMessage` (`scrub.ts`) — hameye faylhaye hamin sub-group.

**Noktee mohem:**
Order-e sabet `[{ createdAt: "desc" }, { id: "desc" }]` (na faghat `createdAt`) tie-break-e deterministic midahad baraye radif-hayi ke hamzaman `createdAt` daran (nadar dar amal, vali dar bar-e pagination-e sath-bala consistency ro tضmin mikone).

---

## `lib/services/notifications/deliveries/detail.ts`

**Kar chie:**
Detail-e amiq-e yek delivery-e vahed, ba mohem-tarin logic-e privacy-e in sub-group. `SENSITIVE_CATEGORIES = {PAYROLL, FINANCE}`: age `category` dar in set bashad YA `channel === "SMS"`, `sensitive = true` mishe va `template.bodyTemplate` `null` return mishe (matn-e vaghei-e template-e SMS/hassas hich vaght be admin console nemad). `previewForDelivery` hamintor: SMS → `null` (hich preview), sensitive → `title.slice(0,120)`, baghiye → `title.slice(0,200)` — dar hich halat body-e kamel return nemishe, faghat title. `buildAttemptHistory` az `attemptCount` (na jadval-e jodagane-ye log) yek array-e sentetik misaze: har attempt-e ghayr-akhar `status: "RETRIED"` va `error: null` (chon system faghat akharin error ro negah midare), attempt-e akhar `status`/`error`-e vaghei-e radif ro migire. `variables` az `payload.vars` (raw) migozare az `scrubVariables` (ba `allowedVars = catalog.requiredVars`) — yani faghat var-haye mojaz-e catalog namayesh dade mishavand, na hameye kilid-haye `payload`.

**Tabe va export haye asli:**
`DeliveryAttemptHistoryEntry` (type) — `{ attemptNumber, isLatest, status, error, recordedAt }`.
`DeliveryDetailResponse` (type) — `{ delivery, notification, template, variables, attemptHistory, timestamps, smsConfig }`.
`getDeliveryDetail(actor, id): Promise<DeliveryDetailResponse>` — FORBIDDEN age RBAC nabashad; VALIDATION age `id` khali; NOT_FOUND age radif nabashad.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/notifications/deliveries/[id]/route.ts` va `app/(app)/admin/notifications/deliveries/[id]/page.tsx` mostaghim in ro seda mizanand. `DeliveryDetail`/`DeliveryHeader` (component-ha) natije ro namayesh midahand. Age `SENSITIVE_CATEGORIES` az `NotificationCategory`-e vaghei out-of-sync bemoone (masalan category-e jadid-e hassas ezafe beshe be system bedun-e ezafe be in set), body-e template-e hassas mitune leak beshe be admin console.

**Vabastegi ha:**
`NotificationCategory` type, `getSmsProviderSelection` (Shared — mostanad-e jodagane), `NOTIFICATION_CATALOG` (ghesmat 1), `isDeliveryRetryable`/`findActiveTemplate`/`findDeliveryById` (hamin sub-group), `scrubErrorMessage`/`scrubVariables` (`scrub.ts`).

**Noktee mohem:**
`smsConfig` (primary/fallback/active-e provider-e SMS, az env, bedun-e secret) faghat baraye `channel === "SMS"` por mishe — hadaf-esh komak be debug-e admin ast ("in delivery az kodum provider-e configure-shode bayad ersal beshe"), na exposure-e credential (`getSmsProviderSelection` mostaghim secret barnemigardune).

---

## `lib/services/notifications/deliveries/dto.ts`

**Kar chie:**
Parsing/validation-e query-e admin (Zod: `deliveryAdminQuerySchema`) + helper-haye date-range + `DeliveryListItem` type + `isDeliveryRetryable`. `resolveDeliveryDateRange` mantegh-e sakht-i dare: age hich `from`/`to` nadade beshe, default `DELIVERY_LIST_DEFAULT_DAYS` (7 ruz-e akhar, `to = amruz 23:59:59.999 UTC`). Age faghat `to` dade beshe, `from` az `to` mahsube mishe. Age `from > to` ya bazeh `>= DELIVERY_LIST_MAX_DAYS` (90 ruz) bashad, VALIDATION throw mishe (jelogiri az query-e bi-had-e sangin rooye DB). `parseDay` format-e sakht-gir-e `YYYY-MM-DD` ro enforce mikone va double-check mikone `toISOString().slice(0,10)` daghighan barabar-e vorodi bashad (jelogiri az date-overflow-e silent, masalan `2024-02-30`).

**Tabe va export haye asli:**
`DELIVERY_LIST_DEFAULT_DAYS = 7`, `DELIVERY_LIST_MAX_DAYS = 90`.
`deliveryAdminQuerySchema` (Zod), `DeliveryAdminParsed` (type).
`DeliveryListItem` (type) — shape-e nahaee-e har radif dar list (masked destination, scrubbed error, `retryable`).
`formatDeliveryDay(date): string` — `YYYY-MM-DD`.
`resolveDeliveryDateRange(from?, to?, defaultDays?, maxDays?): {from, to}` — throw VALIDATION age invalid.
`parseDeliveryAdminQuery(raw): {filters, range, applied}` — entry-point-e asli baraye hameye service-haye list/summary/export.
`isDeliveryRetryable(row): boolean` — `channel in [SMS,EMAIL]` + `status === PENDING` + (`attemptCount > 0` YA `nextAttemptAt != null`).

**Kojaha estefade mishe va che asari dare:**
`queries.ts`, `summary.ts`, `export.ts`, `operations.ts` (ghair-mostaghim, faghat query-e list/summary) hameshun `parseDeliveryAdminQuery` migirand. `DeliveriesTable`, `deliveries-export-link.tsx` (component-ha) `DeliveryListItem` type ro migirand. Age `DELIVERY_LIST_MAX_DAYS` ziad beshe, export-e CSV (`export.ts`) mitune ba yek date-range-e kheyli bozorg tedad-e radif-e ziad-tar az `DELIVERY_EXPORT_MAX_ROWS` bargardune (VALIDATION dar unja).

**Vabastegi ha:**
`NotificationServiceError` (ghesmat 1), `zod`, enum-haye `NotificationDeliveryStatus`/`NotificationEventKey`.

**Noktee mohem:**
`isDeliveryRetryable` dobare (be soorat-e mota-fawet, dar sath-e query, na row) dar `countRetryableDeliveries` (`repository.ts`) piade-sazi shode — do ja bayad manteghan ham-ahang bemoonand. `optionalString` (Zod transform) reshte-ye khali ro be `undefined` tabdil mikone ta filter-e "khali" motabegh-e "nabudan-e filter" bashad, na filter-e `provider=""`.

---

## `lib/services/notifications/deliveries/operations.ts`

**Kar chie:**
Se amaliyat-e dasti-e admin, hameshun ba pattern-e `$transaction` + guard-e `updateMany` (jelogiri az race, mesle `finalize.ts` dar ghesmat 3) + `appendGapAuditEvent` (atomic ba khod-e taghir): `retryDelivery` faghat rooye `status:"FAILED"` kar mikone (CONFLICT vagarna), channel bayad SMS/EMAIL bashad (VALIDATION vagarna), `attemptCount < maxAttempts` bayad bashad (CONFLICT vagarna) — bad `PENDING` + `nextAttemptAt: now` (fori claim-pذir) + pak-kardan-e `sentAt`/`provider`/`providerMessageId`. `cancelDelivery` faghat rooye `PENDING` kar mikone; age az ghabl `CANCELLED`, idempotent-no-op (`changed:false`, hich CONFLICT); age vaziat-e digar (SENT/SENDING/FAILED), CONFLICT. `recoverDeliveries` wrapper-e `recoverStaleSendingRows` (ghesmat 3) ast dakhel-e `$transaction`, ba yek `appendGapAuditEvent` be-ezaye har radif-e bazyabi-shode (na yek audit-e kolli).

**Tabe va export haye asli:**
`DeliveryOperationResult` (type) — `{ id, status: "PENDING"|"CANCELLED", changed: boolean }`.
`retryDelivery(actor, id): Promise<DeliveryOperationResult>` — FORBIDDEN/VALIDATION/NOT_FOUND/CONFLICT momken; success → `{status:"PENDING", changed:true}`.
`cancelDelivery(actor, id): Promise<DeliveryOperationResult>` — success → `{status:"CANCELLED", changed:true|false}`.
`recoverDeliveries(actor, raw): Promise<{recovered, pending, failed, channel}>`.

**Kojaha estefade mishe va che asari dare:**
`lib/actions/notifications.ts` (ghesmat 1: `retryDeliveryAction`, `cancelDeliveryAction`, `recoverDeliveriesAction`) va API route-haye `[id]/retry`, `[id]/cancel`, `recover` hardo masir-e movazi hastand ke be hamin se tabe mireand. `DeliveryDetailActions`/`DeliveriesRecoverActions` (component-ha) faghat az tarigh-e Server Action seda mizanand, na mostaghim az API route.

**Vabastegi ha:**
`recoverStaleSendingRows` az `dispatch/recover.ts` (ghesmat 3), `appendGapAuditEvent` (Audit), `NotificationServiceError`, `hasNotificationAdminAccess` (ghesmat 1).

**Noktee mohem:**
`retryDelivery` `sentAt: null, provider: null, providerMessageId: null` ro pak mikone moghe-ye bargasht be PENDING — yani radif-e FAILED-e ghabli ke shayad ye `provider` az talash-e nafarjam dashte (masalan provider entekhab shod vali send fail shod) tamiz mishe ghabl az talash-e badi, jelogiri az confusion-e "provider" stale dar UI.

---

## `lib/services/notifications/deliveries/summary.ts`

**Kar chie:**
Counter-haye dashboard-e balaye safheye deliveries (`DeliveriesSummary` component). Hamun mantegh-e `templateId`/`channel`-conflict (natije-ye khali) az `queries.ts` tekrar mishe. `rangedWhere` (date-range-e user-select) baraye `pending`/`sending`/`sent`/`failed`/`cancelled`/`skipped`/`retryable`; `last24h`/`last7d` (`where24h`/`where7d`) mostaghel az date-range-e entekhab-shode (rolling window-e sabet az `now`), vali hamun `baseFilters` (status/channel/provider/eventKey/templateId) ro ham reayat mikonand. Char query movazi (`Promise.all`): `countDeliveriesByStatus`, `countRetryableDeliveries`, do `countDeliveries` (24h/7d).

**Tabe va export haye asli:**
`DeliverySummaryResponse` (type) — `{pending, sending, sent, failed, cancelled, skipped, retryable, last24h, last7d, filters}`.
`getDeliverySummary(actor, raw): Promise<DeliverySummaryResponse>` — FORBIDDEN/NOT_FOUND (templateId ghalat) momken.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/notifications/deliveries/summary/route.ts` va `app/(app)/admin/notifications/deliveries/page.tsx` (mostaghim) hardo in ro seda mizanand. `DeliveriesSummary` (component) 8 cell-e `D-01` ta `D-08` ro az in response por mikone.

**Vabastegi ha:**
`Actor`, `NotificationServiceError`, `hasNotificationAdminAccess` (ghesmat 1); `parseDeliveryAdminQuery`, `buildDeliveryWhere`/`countDeliveries`/`countDeliveriesByStatus`/`countRetryableDeliveries`/`resolveTemplateFilter` (hamin sub-group).

**Noktee mohem:**
`last24h`/`last7d` "status filter-e user-select ro honor mikonan agar bashe" — yani age admin `status=FAILED` filter karde bashe, `last24h` "tedad-e FAILED-e 24 sa'at-e akhar" ast, na "tedad-e kolle deliveries-e 24 sa'at-e akhar" — in ye nokte-ye ghabel-eshtebah dar khandan-e UI ast age tavajoh nashavad be filter-e fa'al.

---

## `lib/services/notifications/deliveries/export.ts`

**Kar chie:**
Export-e CSV-e delivery-ha (N4b, comment "deferred follow-on"). Hamun `parseDeliveryAdminQuery`/`buildDeliveryWhere` ro estefade mikone vali `pageSize` ro majbur be `DELIVERY_EXPORT_MAX_ROWS` (10,000) mikone. Age `total > DELIVERY_EXPORT_MAX_ROWS`, VALIDATION throw mishe (na truncate-e silent — admin bayad filter/date-range ro tang-tar kone). CSV-e generator-based (`function* csvRows()`) header-e Farsi darad ("شناسه"، "وضعیت"، ...) va har radif-e `destination`/`lastError` ro dobare mask/scrub mikone (defense-in-depth). `createCsvStream` (Shared/utility) generator ro be `ReadableStream` tabdil mikone ta memory-e sangin (10k radif) yekja load nashe.

**Tabe va export haye asli:**
`DELIVERY_EXPORT_MAX_ROWS = 10_000`.
`exportDeliveriesCsv(actor, raw): Promise<{fileName, stream, total}>` — FORBIDDEN/NOT_FOUND/VALIDATION momken; `fileName` format `notification-deliveries-{from}_{to}.csv`.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/notifications/deliveries/export/route.ts` mostaghim in ro seda mizane va `stream` ro mostaghim be `Response` mide (bedun-e buffer-e kamel). `DeliveriesExportLink` (component) faghat `<a href>`-e mostaghim be in route ast (na fetch-e JS).

**Vabastegi ha:**
`prisma`, dictionary-haye `NOTIFICATION_*_LABELS_FA` (ghesmat 1), `formatPersianDate`/`createCsvStream` (Shared — mostanad-e jodagane), `parseDeliveryAdminQuery`/`buildDeliveryWhere`/`findDeliveries`/`resolveTemplateFilter` (hamin sub-group), `ensureMaskedDestination`/`scrubErrorMessage` (`scrub.ts`).

**Noktee mohem:**
`total` dobare (`prisma.notificationDelivery.count`) mostaghim seda mishe ghabl az `findDeliveries` — hich pagination-e vaghei inja nist (`skip:0, take:DELIVERY_EXPORT_MAX_ROWS`), pas age `total` beshtar az max bashe, khata mide ghabl az inke hich radif-i khande beshe (jelogiri az query-e sangin-e bihoode).

---

## `lib/services/notifications/deliveries/scrub.ts`

**Kar chie:**
Layer-e defensive-e nahaee-e PII baraye tamam-e khorooji-haye admin console. `scrubErrorMessage` matn-e khata ro (max 500 char) az email/mobile/raghm-e-tulani (10+ digit) pak/mask mikone ba se regex-e mostaghel (`EMAIL_RE`, `MOBILE_RE`, `LONG_DIGITS_RE`) — hata age provider-e biroon accidentally raw-contact ro dar payam-e error befreste (masalan SMTP bounce-message), inja mask mishe ghabl az residan be admin. `ensureMaskedDestination` "re-mask defensively" — age `destination` az ghabl `*` dashte bashad, dast-nakhorde migozare; vagarna bar asas-e `channel` ya heuristics (`@` → email, digit → mobile) mask mikone. `scrubVariables` allowlist-based ast: faghat kilid-haye dar `allowedKeys` (az `catalog.requiredVars`) ejaze-e namayesh daran, `BLOCKED_VAR_KEYS` (otp, password, token, secret, iban, accountNumber, mobile, phone, email, rawMobile, rawEmail) hamishe hazf mishavand hata age dar allowlist bashand, va har value-ye reshte-i ke "shabih-e contact" bashe (`looksLikeContact`) khodkar mask mishe.

**Tabe va export haye asli:**
`scrubErrorMessage(message): string | null`.
`ensureMaskedDestination(channel, destination): string | null`.
`scrubVariables(vars, allowedKeys): Record<string, string|number>`.

**Kojaha estefade mishe va che asari dare:**
`queries.ts`, `detail.ts`, `export.ts` — hameshun in se tabe ro rooye har khorooji-e user-facing-e admin console seda mizanand. Age `BLOCKED_VAR_KEYS` az yek key-e jadid-e hassas ghafel bemoone (masalan `nationalId`), un key mitune (age dar `allowedKeys` bashad) az tarigh-e `variables` dar delivery-detail leak beshe.

**Vabastegi ha:**
`maskEmail`/`maskMobile` az `mask.ts` (ghesmat 1).

**Noktee mohem:**
In file "belt and suspenders" ast: hich vaght nabayad be tanhaee etemad kard chon raw contact bayad az avval (dar `emit.ts`, ghesmat 1) mask shode bashe — in layer faghat baraye halat-e "chizi az jaee digar leak karde" (masalan provider-error-message-e khaam) ast, na masir-e asli-e defense.

---

## `app/api/admin/notifications/deliveries/route.ts`

**Kar chie:**
`GET`-e list-e delivery-ha. Gate-e session + `listDeliveries`. Header-e `Cache-Control: private, no-store` ru-ye HAM success HAM error response set mishe (dasti, na az `notificationsErrorResponse` default) — jelogiri az cache-e in data-ye admin-e sensitive dar CDN/browser, chon `destination`/`lastError` (hata masked/scrubbed) nabayad dar shared-cache bemoonand. `filters` mostaghim az `new URL(request.url).searchParams.entries()` (tamam-e query-param-ha, bedun-e allowlist-e dasti) sakhte mishe va be `listDeliveries` dade mishe — Zod-e `deliveryAdminQuerySchema` (dar `dto.ts`) masool-e safe-parse va rad-kardan-e field-haye nashenakhte ast, na in route.

**Tabe va export haye asli:**
`GET(request)` → `DeliveryListResponse` (JSON), hamishe `no-store`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/page.tsx` mostaghim service ro seda mizane (na in route) — in route baraye future client-fetch/polling neghah dashte shode.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse` (ghesmat 1), `listDeliveries` (hamin sub-group).

**Noktee mohem:**
Hameye 7 API route-e in sub-group hamun pattern-e `NO_STORE` header-e dasti ro daran — convention-e sarasari-e in ghesmat baraye jelogiri az cache-e data-ye admin, motafavet az sayer ghesmat-haye module (masalan `app/api/notifications/*` dar ghesmat 1 in header ro nadaran).

---

## `app/api/admin/notifications/deliveries/summary/route.ts`

**Kar chie:**
`GET`-e counter-haye dashboard. Hamun pattern-e `NO_STORE` + gate + `getDeliverySummary`: `requireNotificationsActor` aval, ba'd (age `ok`) query-string-e URL mostaghim be `getDeliverySummary(gate.actor, filters)` dade mishe. Age gate fail beshe, header-e `no-store` dasti rooye `gate.response` set mishe ghabl az return — pattern-e sabet dar tamam-e 7 route-e in sub-group ta khataye 401/403 ham hich vaght cache nashe.

**Tabe va export haye asli:**
`GET(request)` → `DeliverySummaryResponse`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/page.tsx` mostaghim service ro seda mizane; in route baraye future refresh-e client-side (masalan polling-e dashboard bedun-e full-page-reload) neghah dashte shode.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `getDeliverySummary` (hamin sub-group).

**Noktee mohem:**
Filter-haye query-string (URL) daghighan hamun shape-e `list`-e balaee ro migirand — yani UI-e ayande mitune yek search-params-e vahed ro hamzaman be `list`+`summary` befreste bedun-e tabdil.

---

## `app/api/admin/notifications/deliveries/export/route.ts`

**Kar chie:**
`GET` ke query-string ro be `exportDeliveriesCsv(actor, filters)` mide, natijeh-esh yek `ReadableStream` (na string-e kamel) ast, va in `stream` ro mostaghim be `new Response(...)` mide (na `NextResponse.json`, chon `NextResponse.json` faghat baraye JSON-e sync-e kamel monaseb ast, na baraye streaming-e CSV-e bozorg) ba header-haye `Content-Type: text/csv`, `Content-Disposition: attachment; filename="..."` (filename shamel-e timestamp ast baraye jelogiri az overwrite-e file dar download-e mokarar), va `Cache-Control: private, no-store`. Age gate fail beshe ya `exportDeliveriesCsv` khata bedahad, response-e error-e JSON-e adi (az `notificationsErrorResponse`) bar migardad — pas mimi-type-e response mitune bar asas-e movaghayat farg kone (CSV dar success, JSON dar error).

**Tabe va export haye asli:**
`GET(request)` → `Response` (CSV stream) ya JSON-e error (az `notificationsErrorResponse`).

**Kojaha estefade mishe va che asari dare:**
`DeliveriesExportLink` (component) mostaghim `<a href>` be in URL mizane (browser khodesh download-e file ro handle mikone, na JS-fetch).

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `exportDeliveriesCsv` (hamin sub-group).

**Noktee mohem:**
Hich `NO_STORE`-helper-e mostaghil (`NO_STORE` constant az sayer route-ha) inja estefade nashode — header dasti dar `headers:{...}` neveshte shode, chon in route `NextResponse.json` estefade nemikone (structure-e response-e mota-fawet).

---

## `app/api/admin/notifications/deliveries/recover/route.ts`

**Kar chie:**
`POST` baraye bazyabi-e dasti-e SENDING-e gir-karde (masalan bad az crash-e process-e dispatch dar vasat-e ersal). Body-e JSON (`{channel?}`) `.catch(() => ({}))` mishe (age body khali ya JSON-e nadorost bashad, `{}` default migire, na khata) ke natijesh default `ALL` dar `recoverDeliveries` mishe (har do channel-e SMS va EMAIL check mishavand). Khodesh mostaghim `recoverDeliveries` (hamun raw-SQL-e atomic-e `dispatch/recover.ts`) ro seda mizane — hich claim/resolve/send dar in masir nist, faghat status `SENDING` → `PENDING` bar migardad ta batch-e badi-e dispatch bardarad.

**Tabe va export haye asli:**
`POST(request)` → `{recovered, pending, failed, channel}`.

**Kojaha estefade mishe va che asari dare:**
`DeliveriesRecoverActions` (component) mostaghim `recoverDeliveriesAction` (Server Action) seda mizane, na in route mostaghim — hamun pattern-e "Action baraye UI, API baraye external" dar sarasar-e module.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `recoverDeliveries` (hamin sub-group).

**Noktee mohem:**
In route hich `channel`-e mostaghim az query-string nemigirad (mesle `list`/`summary`) — faghat az JSON body, chon `POST`-e action-e mutating ast, na `GET`-e read.

---

## `app/api/admin/notifications/deliveries/[id]/route.ts`

**Kar chie:**
`GET`-e detail-e yek delivery. Gate (`requireNotificationsActor`) aval, ba'd `context.params` (Promise) `await` mishe ta `id` biroon biad, va mostaghim be `getDeliveryDetail(gate.actor, id)` dade mishe. Service khodesh mas'ul-e tamam-e scrub-e PII (mask-e destination, hazf-e template-var-haye khatarnak az history) ast — route hich transform-e ezafe rooye natije anjam nemidahad, faghat JSON mikone. Age `id` vojood nadashte bashad, service `NotificationServiceError` ba `code:"NOT_FOUND"` mindazad ke `notificationsErrorResponse` be 404 map mikone.

**Tabe va export haye asli:**
`GET(_request, context)` → `DeliveryDetailResponse`; NOT_FOUND age `id` ghalat.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/[id]/page.tsx` mostaghim service ro seda mizane (na in route).

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `getDeliveryDetail` (hamin sub-group).

**Noktee mohem:**
`context.params` Promise ast (hamun convention-e Next.js-e in nuskhe dar sayer dynamic-route-haye module).

---

## `app/api/admin/notifications/deliveries/[id]/retry/route.ts`

**Kar chie:**
`POST` baraye retry-e dasti-e yek delivery-e vahed (masalan admin dar UI-e detail dokme-ye "تلاش مجدد" ro click mikone). Gate (`requireNotificationsActor`) + `context.params` (Promise) `await` mishe, ba'd `retryDelivery(actor, id)` seda mishe ke khodesh check mikone delivery dar halat-e `FAILED` ast (va `retryable` bar asas-e `classifyDeliveryError`), status ro atomic be `PENDING` bar migardanad, va yek audit-log misaze. Route hich mantegh-e khodesh nadare — faghat gate, param-extraction, va call-e service.

**Tabe va export haye asli:**
`POST(_request, context)` → `DeliveryOperationResult`; NOT_FOUND/CONFLICT/VALIDATION momken.

**Kojaha estefade mishe va che asari dare:**
`DeliveryDetailActions` (component, dar `delivery-actions.tsx`) mostaghim `retryDeliveryAction` (Server Action) ro seda mizane, na in route mostaghim.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `retryDelivery` (hamin sub-group).

**Noktee mohem:**
CONFLICT (masalan delivery digar `FAILED` nist chon parallel-request-e digar az ghabl retry karde) az `notificationsErrorResponse` be 409 map mishe — client bayad in ro be "wضعیت taghir karde, refresh kon" tarjome kone (mesle payam-e `FA.CONFLICT` dar `lib/actions/notifications.ts`).

---

## `app/api/admin/notifications/deliveries/[id]/cancel/route.ts`

**Kar chie:**
`POST` baraye laghv-e dasti-e yek delivery-e vahed (masalan delivery-i ke hanooz `PENDING` ast va admin tarjih midahad digar ersal nashe). Gate (`requireNotificationsActor`) + `context.params` (Promise) `await` mishe, ba'd `cancelDelivery(actor, id)` seda mishe ke khodesh check mikone delivery dar halat-e ghabel-e laghv ast (`PENDING` ya `FAILED`, na `SENT` — ye delivery-e ersal-shode digar ghabel-e laghv nist), status ro atomic be `CANCELLED` bar migardanad, va audit-log misaze. Route hich mantegh-e khodesh nadare.

**Tabe va export haye asli:**
`POST(_request, context)` → `DeliveryOperationResult`; NOT_FOUND/CONFLICT momken.

**Kojaha estefade mishe va che asari dare:**
`DeliveryDetailActions` mostaghim `cancelDeliveryAction` (Server Action) ro seda mizane.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `cancelDelivery` (hamin sub-group).

**Noktee mohem:**
`cancelDelivery` idempotent ast rooye `CANCELLED` (`changed:false`, hich CONFLICT) — pas do bar click-e peyapey-e "لغو" (masalan double-click) hich khataee namide, response-e dovom faghat `changed:false` migire.

---

## `app/(app)/admin/notifications/deliveries/page.tsx`

**Kar chie:**
Server Component-e safheye asli-e console. `requireAuth` + `hasNotificationAdminAccess` (redirect `/dashboard` age nabashad). Char query-e movazi (`Promise.all`): `listDeliveries`, `getDeliverySummary`, `listTemplates` (ghesmat 2, baraye dropdown-e filter). `filterValues` (object-e vahed-e shape-standard) az `list.filters`+`list.pageSize` sakhte mishe va be tamam-e component-haye zir (export-link, filters, table) pass mishe ta URL-generation-e consistent bashe.

**Tabe va export haye asli:**
`NotificationDeliveriesPage({searchParams})` — default export.
`metadata` — `{title: "تحویل اعلان‌ها"}`.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/notifications/deliveries`. Render mikone: `DeliveriesExportLink`, `DeliveriesSummary`, `DeliveriesRecoverActions`, `DeliveriesFilters`, `DeliveriesTable` — hameye component-haye in sub-group dar yek safheh jam mishavand.

**Vabastegi ha:**
`requireAuth` (Auth), `hasNotificationAdminAccess` (ghesmat 1), `listDeliveries`/`getDeliverySummary` (hamin sub-group), `listTemplates` (ghesmat 2), tamam-e component-haye zir (hamin sub-group), `Alert` (UI-e moshtarek).

**Noktee mohem:**
`Alert` (tone="info") dar bala-ye safheh sarih migad "تلاش مجدد فقط برای FAILED، لغو فقط برای PENDING، و بازیابی فقط برای SENDING کهنه مجاز است." — biane-ye state-machine-e `operations.ts` be zaban-e end-user ghabl az inke admin talash kone amaliyat-e mojaz-nabude ro anjam bede.

---

## `app/(app)/admin/notifications/deliveries/[id]/page.tsx`

**Kar chie:**
Server Component-e detail. `requireAuth` seda mishe (redirect-e khodkar be login age session nabashad), ba'd `hasNotificationAdminAccess(actor)` check mishe — age `false`, `redirect("/dashboard")`. Ba'd `context.params` (Promise) `await` mishe ta `id` biroon biad, va `getDeliveryDetail(actor, id)` dar `try/catch` seda mishe: age `NotificationServiceError` ba `code:"NOT_FOUND"` bashad (masalan `id` ghalat ya delivery hazf shode), `notFound()` (404-e vaghei-e Next.js, ke `not-found.tsx` render mikone) seda mishe; baghiye-ye khata-ha (masalan DB-connection-error) rethrow mishavand — in yek crash-e vaghei ast, na yek silent-fallback-e gomrah-konande, chon admin bayad az khata-ye vaghei motale' beshe na safheh-ye khali bebine.

**Tabe va export haye asli:**
`NotificationDeliveryDetailPage({params})` — default export.
`metadata` — `{title: "جزئیات تحویل اعلان"}`.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/notifications/deliveries/[id]`. Render mikone `DeliveryHeader` + `DeliveryDetail`.

**Vabastegi ha:**
`DeliveryDetail`/`DeliveryHeader` (hamin sub-group), `requireAuth`, `getDeliveryDetail`, `NotificationServiceError`, `hasNotificationAdminAccess` (ghesmat 1).

**Noktee mohem:**
`dwgNo="NTF-DLV-01"` (vs `NTF-DLV` dar list-page) — convention-e module-code-e in codebase baraye tafkik-e list vs detail dar hamun sub-feature.

---

## `components/notifications/deliveries-table.tsx`

**Kar chie:**
Jadval-e asli-e list, ba pagination-e link-based (hamun sabk-e `NotificationPagination` dar ghesmat 1, vali ba `values: DeliveriesFilterValues` baraye hefz-e hameye filter-ha dar URL-e safhe-badi/ghabli). `hrefFor(values, page)` hameye filter-e mojood ro dobare be query-string mizane. Har radif: `DeliveryStatusBadge`, label-e Farsi-e channel/event, `provider`/`destination` (ba `dir="ltr"` va `data-latin-nums="true"` chon in-ha mahz Latin/Ascii hastand), `attemptCount/maxAttempts` (+ badge-e "· retry" age `retryable`), va link-e "جزئیات".

**Tabe va export haye asli:**
`DeliveriesTable({items, total, page, values})` — component; `Alert` (info) age `items.length === 0`.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/page.tsx` mostaghim in ro render mikone.

**Vabastegi ha:**
`DeliveryStatusBadge` (hamin sub-group), `Alert` (UI-e moshtarek), `NOTIFICATION_CHANNEL_LABELS_FA`/`NOTIFICATION_EVENT_LABELS_FA` (ghesmat 1), `DeliveryListItem`/`DeliveriesFilterValues` types.

**Noktee mohem:**
`formatCreatedAt` az `Intl.DateTimeFormat("fa-IR-u-ca-persian", ...)` (calendar-e Jalali-e sarih, na faghat `fa-IR`) estefade mikone — motafavet az `notification-list.tsx` (ghesmat 1) ke faghat `"fa-IR"` (bedun-e `-u-ca-persian`) darad; do component-e mokhtalef-e in module do format-e tarikh-e jozi-motafavet neshan midahand.

---

## `components/notifications/deliveries-filters.tsx`

**Kar chie:**
Form-e `GET` (bedun-e JS, native HTML form-submit) baraye filter-haye status/channel/provider/eventKey/templateId/date-range/pageSize. `STATUS_OPTIONS`/`EVENT_OPTIONS` az `Object.keys` -e dictionary-haye Farsi (ghesmat 1) miayand — pas hich hardcode-e enum-e jodagane dar in file nist. `DatePickerInput` (UI-e moshtarek) baraye `from`/`to`. Dokme-ye "پاک کردن" mostaghim `<Link href="/admin/notifications/deliveries">` ast (bedun-e query — reset-e kamel).

**Tabe va export haye asli:**
`DeliveriesFilterValues` (type) — export-shode va dar sayer component-haye in sub-group (`DeliveriesTable`, `DeliveriesExportLink`) reference mishe.
`DeliveriesFilters({values, templates})` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/page.tsx` mostaghim render mikone ba `templates` az `listTemplates` (ghesmat 2). Age `DELIVERY_ADMIN_CHANNELS` (ghesmat 1) IN_APP ro dashte bashad, dropdown-e channel IN_APP ro ham neshan mide baraye filter, hata age dispatch (ghesmat 3) hich vaght IN_APP ro claim nakone (IN_APP hamishe hamun-lahze SENT/SKIPPED mishe dar `emit.ts`).

**Vabastegi ha:**
`DatePickerInput` (UI-e moshtarek), `DELIVERY_ADMIN_CHANNELS`/`NOTIFICATION_CHANNEL_LABELS_FA`/`NOTIFICATION_DELIVERY_STATUS_LABELS_FA`/`NOTIFICATION_EVENT_LABELS_FA` (ghesmat 1).

**Noktee mohem:**
Form `method="get"` ast (na client-side JS) — yani submit yek full navigation ast, motabegh-e falsafeye "Server Component + URL-as-state" ke dar sarasar-e in module (list, pagination) tekrar mishavad.

---

## `components/notifications/deliveries-summary.tsx`

**Kar chie:**
Grid-e 8-cell-e presentational (hich fetch/mutation, hich state — pure display) baraye `DeliverySummaryResponse`-i ke az server (page.tsx) az tarigh-e prop dade shode. Har cell yek code-e sabet-e `D-01` ta `D-08` (convention-e numbering-e module, hamun sabk-e code-haye `N-01`...`N-08` dar sanad-haye digar) + yek label-e Farsi (masalan "در انتظار", "ناموفق") + adad-e mota-nazer daare, harchand array-e `CELLS` khodesh dar javascript (na loop-e dynamic rooye key-haye response) tarif shode. Layout-e `border` (Tailwind, na chart-library-e khareji mesle Chart.js) — sabk-e "blueprint/technical" moshtarek-e sarasar-e UI-e in codebase (hamun sabk-e card-haye border-dar dar Payroll/Finance).

**Tabe va export haye asli:**
`DeliveriesSummary({summary: DeliverySummaryResponse})` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/page.tsx` mostaghim render mikone. Age `DeliverySummaryResponse` field-e jadid begire, in file bayad `CELLS` array-esh ro dasti update kone ta cell-e jadid namayesh dade beshe (hich iteration-e automatic-e "hameye key-ha").

**Vabastegi ha:**
`DeliverySummaryResponse` type (hamin sub-group).

**Noktee mohem:**
`summary[cell.key].toLocaleString("fa-IR")` — adad be raghm-e Farsi (۰-۹) tabdil mishe (bar-khalaf-e `data-latin-nums="true"` dar sayer ja-haye in module ke Latin force mikonan) — in yek tanavoo-e amdi dar UI-e in codebase ast: adad-haye "amari/dashboard" Farsi, adad-haye "fani/id-mesl" (provider, destination) Latin.

---

## `components/notifications/deliveries-export-link.tsx`

**Kar chie:**
Kuchak-tarin component-e in sub-group: `<Link>`-e mostaghim be `/api/admin/notifications/deliveries/export` ba hameye filter-e mojood dar `values` (be soorat-e query-string sakhte shode, masalan `status`/`channel`/`dateRange`) be joz `pageSize` — export hamishe max 10,000 radif ro migire (safeguard-e sabet dar `export.ts`), na `pageSize`-e UI-e list-e paginated. `prefetch={false}` explicit ast (jelogiri az Next.js accidentally CSV ro pish az click fetch kone, chon Next.js be tore default link-haye dar viewport ro prefetch mikone va in mishavad ke server-e stream-e CSV-e sangin ro bedun-e niaz-e vaghei ejra kone) — bedun-e in flag, sarf-e resource-e server-side ba refresh-haye mokarar-e safheh ziad khahad shod.

**Tabe va export haye asli:**
`DeliveriesExportLink({values: DeliveriesFilterValues})` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/page.tsx` mostaghim render mikone bala-ye safheh.

**Vabastegi ha:**
`DeliveriesFilterValues` type (`deliveries-filters.tsx`, hamin sub-group).

**Noktee mohem:**
`prefetch={false}` mohem-tarin khat-e in file ast — bedun-esh, Next.js dar hover/viewport mitune darkhast-e CSV-e sangin (ta 10k radif) ro accidentally trigger kone bedun-e click-e vaghei-e karbar.

---

## `components/notifications/delivery-detail.tsx`

**Kar chie:**
Body-e asli-e safheye detail: timeline (createdAt/updatedAt/nextAttemptAt/sentAt), tarikhche-ye attempt (`attemptHistory` az service, ba `DeliveryStatusBadge` be-ezaye har attempt), do panel-e "DELIVERY" (channel, provider, providerMessageId, masked destination, scrubbed lastError) va "TEMPLATE" (eventKey, channel, subject, titleTemplate, bodyTemplate-ya-null), panel-e "VARIABLES" (faghat kilid-haye allowlist-shode), va (age mojood) bakhsh-e "NOTIFICATION" (preview + link-e `href`). `Alert` (tone="info") dar payan-e VARIABLES sarih migad "payload خام، متن کامل پیامک‌های حساس، و اطلاعات تماس خام در این صفحه نمایش داده نمی‌شود."

**Tabe va export haye asli:**
`DeliveryDetail({detail: DeliveryDetailResponse})` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/[id]/page.tsx` mostaghim render mikone kenar-e `DeliveryHeader`.

**Vabastegi ha:**
`DeliveryStatusBadge` (hamin sub-group), `Alert` (UI-e moshtarek), `NOTIFICATION_CHANNEL_LABELS_FA`/`NOTIFICATION_EVENT_LABELS_FA` (ghesmat 1), `DeliveryDetailResponse` type.

**Noktee mohem:**
`template.bodyTemplate ?? "برای پیامک / رویدادهای حساس نمایش داده نمی‌شود."` — copy-e UI mostaghim ba'is mishe admin bedanad "khali" dar in field ma'ni-ash "hazf shode" nist, balke "policy-e amniati" ast (na bug-e data-missing).

---

## `components/notifications/delivery-header.tsx`

**Kar chie:**
Header-e safheye detail: badge-e status, channel, badge-e "قابل تلاش مجدد" (age `retryable`), unvan (`eventKey` label), title-e notification, link-e bazgasht. Grid-e 4-sotuni-e `CATEGORY`/`PROVIDER`/`DESTINATION`/`ATTEMPTS`. Age `smsConfig` mojood bashe (channel SMS), yek radif-e ezafe-ye "SMS CONFIG (ENV)" (`primary`/`fallback`/`active`) neshan mide. Payan-e file, `DeliveryDetailActions` (retry/cancel-e in delivery-e khas) render mishe.

**Tabe va export haye asli:**
`DeliveryHeader({detail: DeliveryDetailResponse})` — component.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/deliveries/[id]/page.tsx` mostaghim render mikone, bala-tar az `DeliveryDetail`.

**Vabastegi ha:**
`DeliveryDetailActions` (az `delivery-actions.tsx`, hamin sub-group), `DeliveryStatusBadge` (hamin sub-group), dictionary-haye `NOTIFICATION_*_LABELS_FA` (ghesmat 1).

**Noktee mohem:**
Label-haye grid-e in component (`CATEGORY`, `PROVIDER`, ...) be soorat-e English-e Latin (uppercase, monospace) hastand, bar-khalaf-e baghiye-ye UI-e Farsi-zaban — convention-e "technical/blueprint label" dar in codebase baraye metadata-ye sath-paayin (mesle `dwgNo`), motafavet az label-e end-user-e mo'amuli.

---

## `components/notifications/delivery-actions.tsx`

**Kar chie:**
Do component-e client dar yek file: `DeliveryDetailActions` (retry/cancel-e yek delivery-e khas — `canRetry` = `status===FAILED && channel in [SMS,EMAIL] && attemptCount<maxAttempts`; `canCancel` = `status===PENDING`) va `DeliveriesRecoverActions` (dokme-ye kolli-e "بازیابی SENDING گیرکرده"). Har do az `window.confirm(...)` (native browser confirm) ghabl az ejra estefade mikonand — hich modal-e custom nist. Helper-e dakheli `run(confirmText, action, successText)` mantegh-e تکراری-e confirm+transition+error/success-message ro yekja mikone baraye `DeliveryDetailActions`.

**Tabe va export haye asli:**
`DeliveryDetailActions({deliveryId, status, channel, attemptCount, maxAttempts})` — component.
`DeliveriesRecoverActions({className?})` — component.

**Kojaha estefade mishe va che asari dare:**
`DeliveryHeader` (`DeliveryDetailActions`) va `app/(app)/admin/notifications/deliveries/page.tsx` (`DeliveriesRecoverActions`) mostaghim render mikonand. Har do `router.refresh()` mikonand bad az movafaghiyat ta Server Component-e parent dobare data-ye taze bekeshe.

**Vabastegi ha:**
`Alert`/`Button` (UI-e moshtarek), `cancelDeliveryAction`/`recoverDeliveriesAction`/`retryDeliveryAction` az `lib/actions/notifications.ts` (ghesmat 1).

**Noktee mohem:**
`DeliveriesRecoverActions` hamishe `{ channel: "ALL" }` mifreste (hich UI-e entekhab-e channel baraye recovery nadare) — recovery-e per-channel faghat az tarigh-e API mostaghim (`recover/route.ts` ba body-e dasti) momkene, na az in UI.

---

## `components/notifications/delivery-status-badge.tsx`

**Kar chie:**
Badge-e color-coded-e status. `STATUS_TONE` yek Record-e sabet-e Tailwind-class be-ezaye har `NotificationDeliveryStatus` (PENDING=neutral-line, SENDING=blueprint, SENT=paper-dim/neutral, FAILED=signal/red-ish, SKIPPED/CANCELLED=muted). Yek halat-e vizhe-ye `status === "RETRIED"` (ke jozve enum-e vaghei nist, faghat dar `attemptHistory` sentetik sakhte mishe) tone-e mostaghel-e khodesh ro dare, joda az `STATUS_TONE`.

**Tabe va export haye asli:**
`DeliveryStatusBadge({status: string, className?})` — component; `status` be soorat-e `string` (na enum-e sakht-gir) chon bayad ham enum-e vaghei ham `"RETRIED"`-e sentetik ro ghabul kone.

**Kojaha estefade mishe va che asari dare:**
`DeliveriesTable`, `DeliveryHeader`, `DeliveryDetail` (attempt history) — hameshun in badge ro estefade mikonand baraye consistency-e visual-e status dar sarasar-e in sub-group.

**Vabastegi ha:**
`Badge` (UI-e moshtarek), `NOTIFICATION_DELIVERY_STATUS_LABELS_FA` (ghesmat 1), `cn` (utility).

**Noktee mohem:**
`type Props = { status: string }` (na `NotificationDeliveryStatus`) amdan loose ast ta `"RETRIED"` ham ghabul beshe — age tuning-e sakht-tar bekhahid (masalan union-e `NotificationDeliveryStatus | "RETRIED"`), TypeScript compile-time safety-e bishtar mide vali dar hal-e feli in kar nashode.
