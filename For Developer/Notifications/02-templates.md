# Notifications — modiriyat-e template-ha (ghesmat 2)

In file sub-group B ra tozih midahad: service-e admin-e template-haye Farsi-e har `eventKey+channel+locale`, do API route, yek page-e admin, va component-e UI-e virayesh. Label-ha kamelan Finglish-an.

**Cross-links (na file-e TODO-e mostaghim-e in module):** `appendGapAuditEvent` (`lib/services/audit/gap.ts`) mostanad-e komel dar `For Developer/Audit/` darad — inja faghat be onvan-e "har taghir-e template yek radif audit misaze" zekr mishavad. Action-haye `upsertTemplateAction`/`patchTemplateAction` fizikan dar `lib/actions/notifications.ts` hastand ke mostanad-e kamel-esh dar `01-schema-emit-inbox.md` amade — inja faghat be onvan-e consumer-e in service zekr mishavand.

## `lib/services/notifications/templates.ts`

**Kar chie:**
CRUD-e admin-e `NotificationTemplate`. `assertTemplatesAdmin(actor)` dar sar-e har tabe seda mishe (`hasNotificationAdminAccess` — RBAC `notifications.admin`). `listTemplates` hameye radif-ha ro (order-shode ba `eventKey` ba'd `channel`) bar migardune — hich pagination nadare chon tedad-e template (25 event × chand channel) mahdud ast. `getTemplate` yek radif-e vahed ba `id`. `upsertTemplate` az unique-e zemni `eventKey_channel_locale` (schema, ghesmat 1) estefade mikone: dakhel-e yek `$transaction`, aval radif-e mojood ro mikhoone (baraye tashkhis-e create-vs-update va taghir-e `isActive`), ba'd `upsert` vaghei ro mizane, ba'd yek `appendGapAuditEvent` misaze ba `eventType` az `TEMPLATE_CREATED`/`TEMPLATE_UPDATED`/`TEMPLATE_ENABLED`/`TEMPLATE_DISABLED` (bar asas-e moghayese-ye `existing.isActive` ba `nextIsActive`). `patchTemplate` mosheabeh ast vali rooye `id`-e mostaghim (na `eventKey+channel+locale`), va NOT_FOUND age radif nabashad; hamun mantegh-e audit-eventType bar asas-e taghir-e `isActive` ejra mishe, ba ezafe-ye `fields: Object.keys(parsed.data)` dar metadata baraye ثبت-e inke kodum field-ha taghir kardan.

**Tabe va export haye asli:**
`listTemplates(actor)` — success → `NotificationTemplate[]`; FORBIDDEN age RBAC nabashad.
`getTemplate(actor, id)` — success → radif; NOT_FOUND age peida nashe.
`upsertTemplate(actor, raw)` — validate ba `upsertTemplateSchema`; success → radif-e nahaee (create ya update, ba audit).
`patchTemplate(actor, id, raw)` — validate ba `patchTemplateSchema` (partial); success → radif-e update-shode.

**Kojaha estefade mishe va che asari dare:**
`app/api/admin/notifications/templates/route.ts` (`GET`→`listTemplates`, `POST`→`upsertTemplate`), `[id]/route.ts` (`GET`→`getTemplate`, `PATCH`→`patchTemplate`), `app/(app)/admin/notifications/templates/page.tsx` (`listTemplates` mostaghim), `lib/actions/notifications.ts` (`upsertTemplateAction`/`patchTemplateAction` mostaghim `upsertTemplate`/`patchTemplate` ro seda mizanand). Age `NotificationTemplate` be'jaye `upsert` faghat `create` estefade konad, dobare-submit-e hamun `eventKey+channel+locale` khataye unique-constraint mide be'jaye update-e amn.

**Vabastegi ha:**
`Actor` type (`crm/visibility.ts`), `appendGapAuditEvent` (Audit — mostanad-e jodagane), `NotificationServiceError`, `hasNotificationAdminAccess` (hamin module, ghesmat 1), `prisma`, `patchTemplateSchema`/`upsertTemplateSchema` (`lib/validations/notifications.ts`, ghesmat 1).

**Noktee mohem:**
`upsertTemplate` hamishe `isActive` ro be `true` default mide (`data.isActive ?? true`) age moshakhas nashode bashad dar body — yani agar admin `isActive` ro forget kone dar form-e "create jadid", template automatic active mishe (na draft). Audit-eventType (`TEMPLATE_ENABLED`/`DISABLED` vs `CREATED`/`UPDATED`) faghat vaghti tafavot mikone ke `existing.isActive !== nextIsActive` — pas ye simple text-edit (bedun-e taghir-e `isActive`) hamishe `TEMPLATE_UPDATED` misazad, hata age `eventType` state-e activity taghir nakarde bashad.

---

## `app/api/admin/notifications/templates/route.ts`

**Kar chie:**
`GET` (list) va `POST` (upsert) rooye collection-e template-ha. Hardo gate-e `requireNotificationsActor` daran (session-check, na RBAC — RBAC check dakhel-e service anjam mishe, pas 401 vs 403 az do laye-ye motafavet miad: route faghat "session zende hast?" ro migeh, service migeh "in session-e zende ejaze-ye admin dare?"). `POST` body-e JSON ro mostaghim (bedun-e `.catch`) `await request.json()` mikone — age body-e ghalat/nadade beshe, khataye parse-e JSON khodesh be `catch`-e biroon mire va `notificationsErrorResponse` un ro be `500` map mikone (na `400`, chon in yek `SyntaxError`-e native ast, na `NotificationServiceError`).

**Tabe va export haye asli:**
`GET()` → `{ items: NotificationTemplate[] }`.
`POST(request)` → `{ data: NotificationTemplate }` (radif-e upsert-shode).

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/templates/page.tsx` mostaghim `listTemplates` (service) seda mizane, na in route — pas `GET` inja mesle sayer route-haye in module baraye external/future-SPA consumer neghah dashte shode. `TemplatesAdmin` (component) mostaghim `patchTemplateAction` (Server Action) seda mizane baraye submit, na `POST`-e in route.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse` (`lib/api/notifications.ts`, ghesmat 1), `listTemplates`/`upsertTemplate` (hamin sub-group).

**Noktee mohem:**
`POST` inja `upsertTemplate` seda mizane (na `create`-e sadeh) — yani submit-e mokarrar-e hamun `eventKey+channel+locale` az tarigh-e in route safe ast va khata nemide, dar khalaf-e ye REST-e sakht-gir ke `POST` ro faghat "create" mahsub kone.

---

## `app/api/admin/notifications/templates/[id]/route.ts`

**Kar chie:**
`GET` (detail) va `PATCH` (partial update) rooye yek template-e vahed, bar asas-e `id` (na `eventKey+channel+locale` — un unique-e tarkibi faghat dar `upsertTemplate` estefade mishe, na inja). Hardo method hamun gate-e session-e `requireNotificationsActor` daran, ba'd `ctx.params` (Promise-e Next.js) `await` mishe ta `id` biroon biad ghabl az seda-zadan-e service — service khodesh RBAC (`hasNotificationAdminAccess`) va NOT_FOUND-e mostaghim ro handle mikone.

**Tabe va export haye asli:**
`GET(_request, ctx)` → `{ data: NotificationTemplate }`; NOT_FOUND age `id` ghalat.
`PATCH(request, ctx)` → `{ data: NotificationTemplate }` (radif-e update-shode).

**Kojaha estefade mishe va che asari dare:**
`TemplatesAdmin` component mostaghim `patchTemplateAction` (Server Action, na in route-e `PATCH`) seda mizane. In route ehtemalan baraye API-consumer-e khareji ya debugging-e mostaghim neghah dashte shode.

**Vabastegi ha:**
`requireNotificationsActor`, `notificationsErrorResponse`, `getTemplate`/`patchTemplate` (hamin sub-group).

**Noktee mohem:**
Hich `DELETE` inja nist — template-ha hich vaght hard-delete nemishavand, faghat `isActive: false` mishavand (soft-disable) az tarigh-e `PATCH`.

---

## `app/(app)/admin/notifications/templates/page.tsx`

**Kar chie:**
Server Component-e safheye admin-e template-ha. `requireAuth()` seda mishe, ba'd yek `actor` (`{id, role, appRoleId}`) dasti sakhte mishe (na mostaghim shape-e `ActiveSessionUser`) va be `hasNotificationAdminAccess(actor)` dade mishe — age `false`, `redirect("/dashboard")` fori ejra mishe (na 403-e API — chon in yek page ast, na endpoint, pas UX-e "bargasht be dashboard" behtar az yek safheye khataye khaam ast). Age access OK bashad, `listTemplates(actor)` seda mishe (dobare RBAC check mishe dakhel-e service, "defense-in-depth" — page va service hardo mostaghelan check mikonand) va natije-ye kamel be `TemplatesAdmin` (component-e client-e hamin sub-group) dade mishe.

**Tabe va export haye asli:**
`NotificationTemplatesAdminPage()` — default export, async Server Component.
`metadata: Metadata` — `{ title: "قالب اعلان‌ها" }`.

**Kojaha estefade mishe va che asari dare:**
Route `/admin/notifications/templates`. `app/constants/app-nav.ts` (kharej az scope) link-e nav baraye in page ro faghat be `notifications.admin` ma'lum mikone (anyOf) — page khodesh dobare check mikone (defense-in-depth) chon nav-hide != actual-block.

**Vabastegi ha:**
`TemplatesAdmin` (hamin sub-group), `requireAuth` (Auth), `hasNotificationAdminAccess` (ghesmat 1), `listTemplates` (hamin sub-group), `SectionHeader`.

**Noktee mohem:**
`dwgNo="NTF-ADM"` — convention-e module-code, mesle sayer page-ha dar in module (`NTF-01`, `NTF-02`, `NTF-DLV`, ...).

---

## `components/notifications/templates-admin.tsx`

**Kar chie:**
Client Component-e master-detail: list-e template-ha samt-e chap (kilid-e navigasion `selectedId`), form-e virayesh samt-e rast. `select(id)` state-haye local (`subject`, `titleTemplate`, `bodyTemplate`, `isActive`) ro az radif-e entekhab-shode por mikone. Form bar asas-e `selected.channel` UI-e motafavet neshan mide: age `EMAIL`, field-e "موضوع (subject)" avaliyat dare (ba'd "عنوان اختیاری" jodagane); age `IN_APP`, faghat "عنوان (titleTemplate)". Submit `patchTemplateAction(selected.id, {...})` ro dar `useTransition` seda mizane va `router.refresh()` mikone.

**Tabe va export haye asli:**
`TemplatesAdmin({ templates: NotificationTemplate[] })` — component; age `templates` khali bashad, payam-e "قالبی یافت نشد. seed را اجرا کنید." neshan mide.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/admin/notifications/templates/page.tsx` mostaghim in ro render mikone. Age `NOTIFICATION_EVENT_LABELS_FA`/`NOTIFICATION_CHANNEL_LABELS_FA` (constants, ghesmat 1) az enum out-of-sync beshan, list-e samt-e chap label-e khali ya undefined neshan mide baraye event/channel-e jadid.

**Vabastegi ha:**
`patchTemplateAction` az `lib/actions/notifications.ts` (ghesmat 1), `NOTIFICATION_CHANNEL_LABELS_FA`/`NOTIFICATION_EVENT_LABELS_FA` az `constants.ts` (ghesmat 1).

**Noktee mohem:**
Hich `upsertTemplateAction` (create-e template-e jadid) dar in component seda zade nemishe — UI-e feli faghat "virayesh-e template-e mojood" ra pshtibani mikone (select az list-e از قبل seed-shode), na ye form-e "create new" baraye `eventKey+channel` jadid. Sakht-e template-e jadid faghat az tarigh-e seed-script ya API mostaghim momkene, na az in UI.
