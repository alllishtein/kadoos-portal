# Profile — routes UI va schema

## `prisma/schema.prisma` (Profile models)

**Kar chie:**
Se model Profile self-service: `UserStaffProfile` (1:1 ba User, PK=userId) field-haye bio/city/title/discipline/years/license/portfolio/workSummary/specialties array; comment mige EmployeeProfile payroll inja edit nemishavad. `UserProfileSoftwareSkill` chand tool per user ba @@unique(userId,tool). `UserProfileFile` resume/certificate ba storageKey va metadata size/mime; index userId+kind. Enum `UserProfileFileKind` RESUME|CERTIFICATE. Avatar/password field-ha rooye User (Auth) mimanand.

**Tabe va export haye asli:**
Prisma models — Client `userStaffProfile`, `userProfileSoftwareSkill`, `userProfileFile`. Cascade delete ba User.

**Kojaha estefade mishe va che asari dare:**
Profile services get/update/files. Agar VarChar limits schema ba zod max sync nabashe, write fail ya truncate. Migration profile resume (`20260728140000_...`) dar Shared.

**Vabastegi ha:**
User model, enums Discipline/License/Specialty/Software/Proficiency.

**Noktee mohem:**
Separation Profile vs Payroll HR ghasdi — merge nakon bedune ADR.

---

## `app/api/profile/avatar/[userId]/route.ts`

**Kar chie:**
In route GET bytes-e avatar yek user ra baraye har actor-e authenticated deliver mikonad, che user khodesh bashad che user-e digar. `requireAuth()` aval session-e zende ra lazim mikonad; ba'd `params` async await mishavad va `userId` be `getDownloadableAvatar` dade mishavad. Service faghat avatar user-e active ba key-e mojood ra resolve mikonad, pas missing/inactive avatar ba error controlled be `profileErrorResponse` va 404 miresad. Success az `privateFileDownloadResponse` miayad ba disposition `inline` ta `UserAvatar` betavanad image ra render konad, va cache `private` ba max-age 300 ta browser-mostakhdem cache shavad amma CDN/public cache nashavad. Cross-user read intentional baraye messenger UI ast; ownership check in route nist, vali anonymous access ham hargiz mojaz nist.

**Tabe va export haye asli:**
`GET`. Success bytes image. Fail profileErrorResponse.

**Kojaha estefade mishe va che asari dare:**
`UserAvatar` va `avatarUrl` dar DTO. Agar requireAuth ra bardari, avatar public mishavad (PII-ish). Agar cache public koni, CDN leak.

**Vabastegi ha:**
get-downloadable-avatar (no sharp), privateFileDownloadResponse, requireAuth.

**Noktee mohem:**
Ownership check nist — har login user mitavanad avatar active digari ra bebinad; product decision.

---

## `app/api/profile/files/route.ts`

**Kar chie:**
In route collection-e file-haye self Profile do mutation darad. `POST` faghat actor-e `requireAuth` shode ra migozarad, formData ra migirad, field-e `file` ra `File` check mikonad, va `kind` string, bytes, MIME va name ra be `uploadSelfProfileFile` mifrestad. Pas validation-e PDF/DOC/DOCX, size, safe filename, one-resume policy, storage transaction va audit dar service mimanad; route faghat profile-e refresh-shode ra JSON mikonad. `DELETE` `id` ra az query `?id=` migirad; absent budan an 400 VALIDATION ast, va `deleteSelfProfileFile(actor, id)` ownership-ra dar service enforce mikonad. Har do method output `{ profile }` midahand ta form be response haman state ra set konad. Error-ha az `profileErrorResponse` map mishavand, na az message-e raw storage.

**Tabe va export haye asli:**
`POST`, `DELETE`. Success `{ profile }`.

**Kojaha estefade mishe va che asari dare:**
ProfileEditForm upload resume/cert. Field names `file` va `kind` bayad sabet bemoonand.

**Vabastegi ha:**
profile services files, requireAuth, profileErrorResponse.

---

## `app/api/profile/files/[fileId]/route.ts`

**Kar chie:**
In route GET download-e yek `UserProfileFile` ra dar scope-e self-service midahad. Param-e `fileId` async await mishavad, actor az `requireAuth` miayad, va har do be `getDownloadableProfileFile(actor, fileId)` dade mishavand. Service query ra ba `id` va `userId: actor.id` constrained mikonad, pas file-e user-e digar haman natije-e NOT_FOUND ra migirad va IDOR az URL prevent mishavad. Agar row/storage key valid bashad, helper download absolute path, MIME va filename ra resolve mikonad; route `privateFileDownloadResponse` ra barmigardanad ke cache public nist va behavior download attachment monaseb ast. Link-haye `downloadUrl` dar `ProfilePublic` hamin route ra neshan midahand. In endpoint bar khalaf avatar cross-user view nadarad, chon resume/certificate file-haye sensitive-tar hastand.

**Tabe va export haye asli:**
`GET`. Fail NOT_FOUND agar file digar kas.

**Kojaha estefade mishe va che asari dare:**
Link-haye `downloadUrl` dar ProfilePublic files. IDOR jelogiri ba userId dar query service.

**Vabastegi ha:**
storage download helper, profile files service.

---

## `app/api/profile/activity/route.ts`

**Kar chie:**
In route JSON feed-e activity-e khod-e user ra az module Audit expose mikonad. Be jaye `requireAuth`, `getCurrentUser()` estefade mishavad ta session-e nabood be pasokh JSON 401 ba message Farsi tabdil shavad, na throw/redirect. Query parameter-ha ba `Object.fromEntries` gerefte va hamrah actor `{ id, role }` be `getProfileActivity` dade mishavand; service actorId-e client ra reject mikonad va where ra hamishe be user feli mibandad. `AuditServiceError` FORBIDDEN be 403 va validation be 400 map mishavad; error-e nashenakhte log va 500 mishavad. Tamam success/error response-ha `Cache-Control: private, no-store` darand, chon activity history nabayad dar shared/browser cache bemanad. Route hich query ledger ya ACL detail anjam nemidahad; in logic amdan dar Audit service markazi ast.

**Tabe va export haye asli:**
`GET`. Success feed JSON. Fail codes.

**Kojaha estefade mishe va che asari dare:**
Client-side activity agar fetch konad; page activity bishtar server-side mostaghim service seda mizanad. Agar no-store nabashe, browser feed kohne neshan midahad.

**Vabastegi ha:**
getProfileActivity, AuditServiceError az audit module.

---

## `app/(app)/profile/page.tsx`

**Kar chie:**
In Server Component safhe asli `/profile` ast. `requireAuth()` actor-e active ra lazim mikonad va `getSelfProfile(actor)` DTO-e kamel-e self-service ra pish az render load mikonad; pas initial client form az URL ya client fetch start nemishavad. `canAccessProfileActivity(actor.role)` faghat decide mikonad link-e `/profile/activity` render beshe ya na; service Audit dar safhe activity dobare access ra enforce mikonad. Safhe `SectionHeader`, `ProfileEditForm` ba `initial` DTO, va `ProfilePasswordChangeForm` ba flag `passwordLoginEnabled` ra compose mikonad. Form password vaghti entitlement false bashad `null` mishavad, pas user feature-i ra ke service reject mikonad nemibinad. Metadata title baraye document/browser ast. In page business validation, storage upload ya password hashing anjam nemidahad.

**Tabe va export haye asli:**
Default ProfilePage. Redirect/throw az requireAuth.

**Kojaha estefade mishe va che asari dare:**
Nav profile. Agar passwordLoginEnabled false, form password null render (component return null).

**Vabastegi ha:**
profile get, audit canAccessProfileActivity, UI forms.

---

## `app/(app)/profile/activity/page.tsx`

**Kar chie:**
In Server Component `/profile/activity` history-e self Audit ra be surat HTML render mikonad. `requireAuth()` actor ra migirad; agar `canAccessProfileActivity(actor.role)` false bashad safhe fawran be `/dashboard` redirect mishavad, pas external portal role content ya filter form nemibinad. SearchParams-e async await va hamrah actor be `getProfileActivity` dade mishavand; service range/default/page validation va anti-IDOR ra ownership mikonad. UI Alert sarih migooyad data faghat mal-e khod-e user ast, default range 90 rooz va max 366 rooz ast. `ProfileActivityFiltersForm`, `AuditTable` ba `linkMode="plain"` va pagination hame az feed normalize-shode estefade mikonand. Plain mode amdan deep-link-e admin Audit ra hazf mikonad, hatta agar item entity href dashte bashad.

**Tabe va export haye asli:**
Default ProfileActivityPage.

**Kojaha estefade mishe va che asari dare:**
Link az profile page. Role bedune dastresi activity nemibinad — security ba redirect.

**Vabastegi ha:**
Audit table/components shared, audit activity service, profile filter/pagination components.

**Noktee mohem:**
linkMode plain yani be admin audit detail deep-link nemidahad — privacy.

---

## `components/profile/profile-edit-form.tsx`

**Kar chie:**
In Client Component surface-e self-service Profile ast va state-e avvaliye ra az `ProfilePublic initial` migirad. Field-haye identity, bio/location, staff specialization, software skill, avatar va file-haye resume/certificate dar local state negahdari mishavand. Submit metadata `PATCH /api/profile` ra seda mizanad; avatar upload/delete endpoint-e joda, va file upload/delete endpoint-e `files` ba `kind` ya `id` ra estefade mikonand. Natije success haman DTO-e `{ profile }` ra state mikonad va `router.refresh()` RSC ra taze mikonad; failure Alert ra por mikonad. Specialty option-ha az `SPECIALTIES_BY_DISCIPLINE` filter mishavand va label-ha az recruitment constants miayand, ama server ham same discipline rule ra validate mikonad. Component hich storage key, password hash ya actorId be browser nemifrestad.

**Tabe va export haye asli:**
`ProfileEditForm({ initial })`. Success UI sync ba server profile. Fail message az API.

**Kojaha estefade mishe va che asari dare:**
profile/page.tsx. Taghir API shape DTO form ra mizanad. Constants recruitment agar specialty map avaz she, options UI avaz mishavad.

**Vabastegi ha:**
UI primitives, UserAvatar, recruitment labels/maps, ProfilePublic type, fetch profile APIs.

**Noktee mohem:**
Form client-side specialty discipline sync + server-side hamin check dar update.ts — double validation.

---

## `components/profile/profile-password-change-form.tsx`

**Kar chie:**
In Client Component form-e password change ra faghat baraye user-i render mikonad ke `enabled` true daryaft karde; agar false bashad `null` barmigardanad va UI option-e ghayre mojaz neshan nemidahad. State-e `currentPassword`, `newPassword` va `confirmPassword` ghabl az submit dar browser ast; request POST be `/api/profile/password` payload ra mifrestad. Route/service verify password ghabli, min length, confirmation, entitlement va hash update ra server-side anjam midahad. Component error-e `VALIDATION` ra be payam-e karbarpasand tabdil mikonad, amma hich dalil-e sensitive az server display nemikonad. Dar success field-ha clear, message info set, va `router.refresh()` ejra mishavad ta Profile DTO-e jadid sync shavad. In form login ya reset password baraye user-e bi-session nist.

**Tabe va export haye asli:**
`ProfilePasswordChangeForm({ enabled })`.

**Kojaha estefade mishe va che asari dare:**
profile page. Bedune entitlement SUPER_ADMIN, user in form ra nemibinad — password change self mamnoo.

**Vabastegi ha:**
UI Alert/Button/FormField/Input, fetch password route.

---

## `components/profile/activity-filters.tsx`

**Kar chie:**
In component form-e GET filter baraye safhe activity Profile ast va state-e filter ra dar URL negah midarad, na React state. `values` normalize-shode az Audit service defaultValue-e module, from, to va pageSize mishavand; submit full navigation server anjam midahad ta page RSC feed ra dobare query konad. Module select az `AUDIT_MODULES` va label-haye markazi Audit por mishavad, date input-ha `DatePickerInput` hastand, va field name-ha bayad ba parser `getProfileActivity` yeki bemanand. ActorId amdan hich inputi nadarad, chon scope hameshe actor-e feli ast. Button reset/link filter-ha ra pak mikonad ta default 90-rooze service apply shavad. Component validation range ya permission ra local duplicate nemikonad; error controlled az service/page miayad.

**Tabe va export haye asli:**
`ProfileActivityFiltersForm({ values })`.

**Kojaha estefade mishe va che asari dare:**
activity page. Name field-ha bayad ba parse filters dar getProfileActivity yeki bashad.

**Vabastegi ha:**
DatePickerInput, audit dto labels/modules, ProfileActivityFilters type.

---

## `components/profile/activity-pagination.tsx`

**Kar chie:**
In component pagination feed-e activity Profile ast. Agar total be andaze page-e aval ya kamtar bashad, control-e navigation baraye user fayede nadarad va `null` render mishavad. Dar halat-e bishtar, helper `hrefFor` URL-e `/profile/activity` ra ba query-e kamel misazad: `module`, `from`, `to`, `pageSize` va page target; pas previous/next filter-e feli ra drop nemikonand. Component range-e namayesh-dade-shode `from-to` ra az total, page va pageSize hesab mikonad va UI mitavanad bedanad che bakhshi ra mibinad. Validation-e numeric/page boundary dar service feed anjam shode va component faghat data-e normalize-shode ra masraf mikonad. Agar filter field-e jadid ezafe shavad, helper href bayad an ra ham preserve konad.

**Tabe va export haye asli:**
`ProfileActivityPagination({ total, values })`, helper `hrefFor`.

**Kojaha estefade mishe va che asari dare:**
activity page. Agar pageSize 0, Math.ceil nalat — service bayad pageSize valid bedahad.

**Vabastegi ha:**
next/link, ProfileActivityFilters type.
