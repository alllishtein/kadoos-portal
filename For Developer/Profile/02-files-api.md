# Profile — files, validations, API helpers

## `lib/services/profile/get-downloadable-avatar.ts`

**Kar chie:**
In file path download avatar ra midahad bedune import sharp — comment mige baraye safe budan dar route page-data collection. User ra ba isActive + avatarStorageKey mikhoonad; agar inactive ya key null → NOT_FOUND. Ba storage provider `resolveAbsolute` path filesystem/S3-local, mime az `mimeFromAvatarPath` (bar asase extension), fileName az akharin segment path. Output object baraye route ke file ra stream/send konad.

**Tabe va export haye asli:**
`getDownloadableAvatar(userId)` — success `{ relativePath, absolutePath, fileName, mimeType }`; fail NOT_FOUND. Ownership check nist — har userId active ba avatar; ACL dar route (session required typically).

**Kojaha estefade mishe va che asari dare:**
`app/api/profile/avatar/[userId]/route.ts` va re-export az avatar.ts. Agar inactive check nabashe, avatar user baste expose mishavad. Agar sharp inja import shavad, build warning/page-data issue (dalil joda budan file).

**Vabastegi ha:**
prisma, storage provider (resolveAbsolute), mimeFromAvatarPath, errors. Chera joda az optimize: download path nabayad native sharp load konad.

---

## `lib/services/profile/files.ts`

**Kar chie:**
Upload/delete/download file-haye profile (RESUME / CERTIFICATE). Upload: validate kind zod, size max 8MB, mime pdf/doc/docx; safeFileName (Unicode Farsi allowed); path `profile-files/{userId}/{kind}-{uuid}.ext`; storage.save; transaction: agar RESUME, hame resume-haye ghabli delete DB+storage best-effort (yek resume policy); create row; audit PROFILE_FILE_UPLOADED; return profile DTO; on fail delete file jadid. Delete: findFirst id+userId (ownership); delete DB+audit; storage best-effort. Download meta: ownership findFirst; absolute path.

**Tabe va export haye asli:**
`uploadSelfProfileFile` — success ProfilePublic; VALIDATION/NOT_FOUND.
`deleteSelfProfileFile(actor, fileId)` — success DTO; NOT_FOUND agar digar kas ya nabood.
`getDownloadableProfileFile(actor, fileId)` — meta download; ownership strict.

**Kojaha estefade mishe va che asari dare:**
`app/api/profile/files/route.ts` va `files/[fileId]/route.ts`. Agar RESUME replace ra bardari, chandin resume jam mishavad. Agar ownership findFirst ra be findUnique bedune userId avaz koni, IDOR.

**Vabastegi ha:**
storage, validations mime/size/kind, audit gap, dto, prisma.

**Noktee mohem:**
CERTIFICATE mitavanad chandta bashe; RESUME yeki. safeFileName character class Farsi `\u0600-\u06FF` dare.

---

## `lib/validations/profile.ts`

**Kar chie:**
Zod va constant-haye Profile. `selfProfileUpdateSchema`: field-haye optional nullable ba preprocess empty→null; email/url validate; enums Discipline/License/Specialty/Software/Proficiency; refine ke hadaghal yek field defined bashe (EMPTY_UPDATE). Avatar constants: allowed mime, max input 5MB, max output 512KB, output webp. `mimeFromAvatarPath`. Profile file mime/size/kind schema. Password schemas: passwordSet (min8 confirm match), passwordChange (+currentPassword), passwordLoginEnabled {enabled} — inha bishtar User Admin/self password route estefade mikonand.

**Tabe va export haye asli:**
Schema-ha va const-haye bala + types infer. safeParse fail → service VALIDATION. refine EMPTY_UPDATE → PATCH khali reject.

**Kojaha estefade mishe va che asari dare:**
update.ts, optimize-avatar, files.ts, user-admin password, profile password UI. Agar max bio avaz she, UI+DB varchar bayad sync (schema Prisma VarChar).

**Vabastegi ha:**
zod, Prisma enums — chera enums az Prisma: yeksan ba DB.

**Noktee mohem:**
password schemas in Profile validations zire folder Profile-and; changeOwnPassword dar user-admin estefade mikonad — cross-module.

---

## `lib/api/profile.ts`

**Kar chie:**
In helper boundary-e error HTTP baraye route-haye Profile ast. Route dar `try/catch` error ra bedune duplicate kardan switch-case be `profileErrorResponse` midahad. `UnauthorizedError` Auth be 401 JSON map mishavad; `ProfileServiceError` ba code-e domain-i be status-e 401, 403, 404, 409 ya 400 tabdil mishavad, pas validation, ownership va conflict contract-e pishbini darand. Error-e nashenakhte (Prisma, storage, parse ya bug) server-side log mishavad va client faghat `{ error: "INTERNAL" }` ba 500 migirad ta detail infrastructure leak nashavad. Message-haye UNAUTHORIZED/INTERNAL kootah va Farsi hastand, ama message-e business az service miayad. Inja hich response cache header, auth check ya retry policy nist; hamin route caller responsibility anha ast.

**Tabe va export haye asli:**
`profileErrorResponse(error)` — hamishe NextResponse. Hich success path.

**Kojaha estefade mishe va che asari dare:**
Hame `app/api/profile/**/route.ts` dar catch. Agar code jadid map nashe, default 400. Password route ham az in estefade mikonad hatta agar error az user-admin biayad — agar user-admin error class digar bashe, 500 mishavad.

**Vabastegi ha:**
ProfileServiceError, UnauthorizedError, NextResponse.

**Noktee mohem:**
Centralize mapping — duplicate status if/else dar har route nist.

---

## `app/api/profile/route.ts`

**Kar chie:**
In route API-e profile-e khod-e user ra ba do method expose mikonad. `GET` aval `requireAuth()` ra seda mizanad, ba actor `getSelfProfile` ra mikhanad, va DTO-e client-safe ra dar `{ profile }` barmigardanad. `PATCH` haman auth gate ra darad, body JSON ra parse mikonad, va payload ra bedune business transform be `updateSelfProfile(actor, body)` mifrestad; validation field-ha, discipline/specialty consistency, transaction va audit event hamagi service ownership hastand. Har error be `profileErrorResponse` miravad ta Unauthorized/ProfileService error contract yeksan bemanad. JSON-e syntactically ghalat ProfileServiceError nist va be INTERNAL 500 map mishavad; in behavior feli route ast. Hich actor-id az client ghabul nemikonad, pas update hamishe faghat self-service ast.

**Tabe va export haye asli:**
`GET`, `PATCH`. Success 200 + profile. Fail mapped.

**Kojaha estefade mishe va che asari dare:**
Profile page/form, smoke script, website support widget PATCH name. Agar GET public shavad, PII leak.

**Vabastegi ha:**
requireAuth, get/update services, profileErrorResponse.

---

## `app/api/profile/password/route.ts`

**Kar chie:**
In route password-e khod-e user ra az context Profile expose mikonad, ama policy/implementation password ra duplicate nemikonad. `POST` aval `requireAuth()` ra ejra mikonad, JSON body ra migirad, va actor ba payload ra be `changeOwnPassword` az module `user-admin` mifrestad; hamin service entitlement `passwordLoginEnabled`, verify password ghadimi, hash argon2, update field-ha va profile DTO ra ownership mikonad. Success hamishe `{ profile }` ast ta form client state-e profile/password flag ra refresh konad. Route error ra ba `profileErrorResponse` map mikonad, pas `UnauthorizedError` va `ProfileServiceError` contract-e monaseb migirand; agar service error type-e digari throw konad, be 500 miresad. Import az user-admin intentional ast: change password self feature-e UI Profile ast, vali credential policy domain-e Auth/User Admin mimanad.

**Tabe va export haye asli:**
`POST`. Success profile DTO (ba hasPassword flags). Fail mapped.

**Kojaha estefade mishe va che asari dare:**
`components/profile/profile-password-change-form.tsx`. Cross-module: logic password dar User Admin, surface HTTP zir Profile.

**Vabastegi ha:**
`changeOwnPassword` az user-admin/password — chera: yek engine password set/change baraye admin va self.

**Noktee mohem:**
Doc Profile bayad bedanad behavior daghigh password dar User Admin deep-docs khahad umad; inja faghat wiring.

---

## `app/api/profile/avatar/route.ts`

**Kar chie:**
In route lifecycle avatar-e self-service ra ba multipart upload va delete handle mikonad. `POST` actor ra ba `requireAuth` migirad, `request.formData()` ra mikhanad, va faghat field-e `file` ke `instanceof File` ast ghabul mikonad; missing ya value-e ghalat 400 VALIDATION ba message Farsi migirad. Bytes file be `Buffer` tabdil va be `uploadSelfAvatar(actor, bytes, mimeType)` dade mishavad; service magic-byte validation, Sharp optimize, storage save, transaction User update/audit va cleanup orphan ra anjam midahad, route faghat `{ profile }` barmigardanad. `DELETE` haman actor ra be `deleteSelfAvatar` midahad va idempotency service ra negah midarad. Error-haye controlled va unexpected dar har do method az `profileErrorResponse` عبoor mikonand.

**Tabe va export haye asli:**
`POST`, `DELETE`. Success `{ profile }`.

**Kojaha estefade mishe va che asari dare:**
Profile edit UI avatar controls, smoke script. Field name form bayad `file` bemoonad.

**Vabastegi ha:**
upload/delete services, requireAuth, profileErrorResponse.
