# Profile — services (ghesmat 1)

## `lib/services/profile/index.ts`

**Kar chie:**
In file barrel re-export-e module Profile hastesh. Hich logic business nadarad; faghat API-ye import-e sade midahad ta caller-ha az `@/lib/services/profile` estefade konand be jaye path-haye zir-folder. Har chi ke az dto, errors, get, update, avatar, files export shode inja dobare export mishavad. `getDownloadableAvatar` ham az avatar re-export mishavad (avatar khodesh az get-downloadable-avatar miyare).

**Tabe va export haye asli:**
Re-export types: `ProfilePublic`, `ProfileFilePublic`. Functions: `avatarPublicPath`, `toProfilePublic`, `getSelfProfile`, `getUserAvatarMeta`, `updateSelfProfile`, `uploadSelfAvatar`, `deleteSelfAvatar`, `getDownloadableAvatar`, `uploadSelfProfileFile`, `deleteSelfProfileFile`, `getDownloadableProfileFile`, class `ProfileServiceError`. Hich behavior ezafe: success/fail az module-haye asl miayad.

**Kojaha estefade mishe va che asari dare:**
API routes profile (`app/api/profile/...`) va shayad page-ha az in barrel import mikonan. Agar ye export ra az index hazf koni ama zir-file dashte bashe, import-haye `@/lib/services/profile` TypeScript fail mishan. Agar logic inja ezafe koni, barrel pattern shekast mikonad — natamam bemoonad.

**Vabastegi ha:**
Faghat relative import be `./dto`, `./errors`, `./get`, `./update`, `./avatar`, `./files` — chera: yek public surface baraye bounded context Profile.

**Noktee mohem:**
In file test-shodani nist; change-ash bayad ba public API module sync bemoonad.

---

## `lib/services/profile/errors.ts`

**Kar chie:**
In file yek error contract-e domain-i baraye tamam Profile service-ha midahad ta route-ha majbur nabashand text-e error ya Prisma exception ra guess konand. `ProfileServiceError` az `Error` extend mishavad, `name`-e sabet `ProfileServiceError` migirad, va code union-e `FORBIDDEN`, `NOT_FOUND`, `VALIDATION`, `UNAUTHORIZED` ya `CONFLICT` ra hamrah message negah midarad. Service-ha baraye rule-haye shenakhte-shode (ownership file, file type, actor nashenas, profile nabood) in class ra throw mikonand; error-e infrastructure bedune wrap bala miravad. `profileErrorResponse` dar API ba `instanceof` hamin code ra be status JSON tabdil mikonad. Pas client contract az implementation Prisma/storage joda mimanad va caller mitavanad error business ra az 500-e vaghei tafkik konad.

**Tabe va export haye asli:**
`ProfileServiceError` constructor `(message, code)`. Throw = fail business. Catch dar route = pasokh JSON control-shode; agar catch nashe → 500.

**Kojaha estefade mishe va che asari dare:**
Hame service-haye profile (get/update/avatar/files/optimize) va route-haye `app/api/profile/*`. Agar code jadid ezafe koni ama route map nakone, client `INTERNAL_ERROR` ya status ghalat migirad.

**Vabastegi ha:**
Hich — pure Error subclass. Chera joda: ta Prisma/Auth error-ha ba business Profile ghat shavand.

---

## `lib/services/profile/dto.ts`

**Kar chie:**
In file shape-e omumi Profile ra tarif mikonad va az row Prisma be DTO client-safe tabdil mikonad. `avatarPublicPath(userId)` URL authenticated download avatar misazad (`/api/profile/avatar/${userId}`) — storage key kham expose nemishavad. `profilePublicSelect` select Prisma sabet: User fields + staffProfile + softwareSkills + profileFiles; `passwordHash` select mishavad ama dar DTO faghat `hasPassword` Boolean miravad, khod-e hash bargardande nemishavad. `toProfilePublic` staff null-safe, specialties default [], files ba `downloadUrl` be `/api/profile/files/${id}`, avatarUrl null agar avatar nabashe.

**Tabe va export haye asli:**
Types `ProfileFilePublic`, `ProfileSoftwareSkillPublic`, `ProfilePublic`.
`avatarPublicPath(userId)` — string path.
`profilePublicSelect` — const select object.
`toProfilePublic(user)` — hamishe DTO; farz mikonad row shape ba select yeki ast. Edge: staffProfile null → field-ha null/[].

**Kojaha estefade mishe va che asari dare:**
get/update/avatar/files services bad az write/read. Har taghir shape DTO mostaghim `components/profile/profile-edit-form.tsx` va `lib/api/profile.ts` ra mizanad. Agar passwordHash ra dar return ezafe koni, amniyat shekast.

**Vabastegi ha:**
Hich service digar — pure mapping. Chera select inja: yeksan-sazi query-ha ta field kam/ziad drift nakonad.

**Noktee mohem:**
`hasPassword` va `passwordLoginEnabled` joda hastan — user mitavanad hash dashte bashe ama entitlement off (ya baraks dar state-haye admin). UI bayad har do ra bebinad.

---

## `lib/services/profile/get.ts`

**Kar chie:**
In file read flow-haye Profile ra dar do scope joda mikonad. `getSelfProfile(actor)` User-e hamin actor ra ba `profilePublicSelect` migirad, agar row nabashe `NOT_FOUND` throw mikonad, va row-e Prisma ra faghat az tarigh `toProfilePublic` be DTO client-safe tabdil mikonad; storage key/password hash hichvaght natije nistan. `getUserAvatarMeta(userId)` baraye avatar-e kas-e digar scope-e kamtar dare: faghat `id`, `isActive` va `avatarStorageKey` ra select mikonad va missing, inactive ya key-null ra `null` barmigardanad, na error. Route download ba hamin null be 404 map mishavad. In tafkik baes mishavad messenger betavanad avatar user-e active ra bebinad, ama deactivate shodan hamzaman asset-e profile ra az response-ha hazf konad.

**Tabe va export haye asli:**
`getSelfProfile(actor)` — success ProfilePublic; fail NOT_FOUND.
`getUserAvatarMeta(userId)` — success meta ya null. Null yani 404 dar route download.

**Kojaha estefade mishe va che asari dare:**
`GET app/api/profile/route.ts`, page profile, avatar download chain via getDownloadableAvatar. Agar inactive check ra bardari, avatar user baste hanooz serve mishavad.

**Vabastegi ha:**
prisma, ActiveSessionUser type (faghat id), dto, errors.

**Noktee mohem:**
getSelfProfile ACL ownership ra check nemikonad chon actor.id — self only. Cross-user profile read omumi inja nist.

---

## `lib/services/profile/update.ts`

**Kar chie:**
Update self-service profile dar yek transaction. Aval `selfProfileUpdateSchema` safeParse; fail → VALIDATION. Agar specialties va discipline har do umade, specialties bayad zir-majmoe `SPECIALTIES_BY_DISCIPLINE[discipline]` bashand; gheir → VALIDATION. Ba'd transaction: patch optional name/email rooye User; upsert UserStaffProfile ba field-haye staff (bio, city, title, discipline, years, license, portfolio, workSummary, specialties); agar softwareSkills umade, deleteMany + createMany (replace semantics). Reload ba profilePublicSelect; appendGapAuditEvent ba module USER_ADMIN event PROFILE_UPDATED metadata fields+selfService; return DTO.

**Tabe va export haye asli:**
`updateSelfProfile(actor, raw)` — success ProfilePublic. Fail VALIDATION/NOT_FOUND. Side effect: DB write + audit gap event.

**Kojaha estefade mishe va che asari dare:**
`PATCH app/api/profile/route.ts`, website support widget ham name ra PATCH mikonad (partial). Agar specialty check ra bardari, data na-motabar zakhire mishavad. Agar audit append fail konad, kol transaction rollback (append dar tx) — profile update ham cancel.

**Vabastegi ha:**
zod schema profile, SPECIALTIES_BY_DISCIPLINE az recruitment constants (shared catalog), appendGapAuditEvent, prisma transaction, dto/errors.

**Noktee mohem:**
Partial update: faghat key-haye defined dar patch miravand. softwareSkills undefined = dast nazan; array khali = hame skill-ha pak. Payroll EmployeeProfile inja edit nemishavad (ADR comment dar schema).

---

## `lib/services/profile/optimize-avatar.ts`

**Kar chie:**
Pipeline tasvir avatar: validate size/type, sniff magic bytes JPEG/PNG/WEBP, moghayese ba declared MIME (mismatch → VALIDATION), ba sharp dynamic import: rotate (EXIF), resize cover 512x512 centre, webp q=80. Agar output > AVATAR_MAX_BYTES, dobare webp q=65. Empty/too large/unsupported/invalid image → ProfileServiceError VALIDATION. Dynamic import sharp ta bundling route page-data native module ra nakeshad.

**Tabe va export haye asli:**
`sniffImageMime(bytes)` — AvatarMime ya null.
`optimizeAvatarImage({ bytes, mimeType })` — success OptimizedAvatar { bytes, mime, ext, width, height }; fail throw ProfileServiceError.

**Kojaha estefade mishe va che asari dare:**
`uploadSelfAvatar` dar avatar.ts. Agar sharp dar Docker nashe, upload avatar hameja Invalid image midahad. Agar sniff ra bardari, file rename MIME spoof asantar mishavad.

**Vabastegi ha:**
Constant-haye size/mime az validations/profile, ProfileServiceError, sharp (dynamic).

**Noktee mohem:**
Output hamishe webp — ext/mime sabet. withoutEnlargement false yani ax koochak enlarge mishavad ta 512.

---

## `lib/services/profile/avatar.ts`

**Kar chie:**
Upload/delete avatar self + re-export getDownloadableAvatar. Upload: optimize → path `avatars/{userId}/{uuid}.ext` → storage.save → transaction update avatarStorageKey + audit PROFILE_AVATAR_UPDATED → best-effort delete key ghabli; agar transaction fail, best-effort delete file jadid (cleanup orphan). Delete: agar key nabashe, faqat DTO jari barmigarde (idempotent); else null kardan key + audit DELETED + best-effort storage.delete.

**Tabe va export haye asli:**
`uploadSelfAvatar(actor, { bytes, mimeType, fileName })` — success ProfilePublic; fail NOT_FOUND/VALIDATION (az optimize)/storage errors.
`deleteSelfAvatar(actor)` — success ProfilePublic; idempotent bedune key.
`getDownloadableAvatar` re-export.

**Kojaha estefade mishe va che asari dare:**
`app/api/profile/avatar/route.ts` POST/DELETE. Smoke script avatar. Messenger/UI `user-avatar` az URL public path estefade mikonad. Agar orphan cleanup fail konad, file ezafe dar storage mimanad ama DB key dorost ast.

**Vabastegi ha:**
storage provider, optimize, dto, audit gap, prisma, crypto randomUUID.

**Noktee mohem:**
Save storage ghabl az commit DB — agar DB fail, file jadid delete mishavad. Delete DB aval, storage ba'd — agar storage fail, key DB null ast ama file ghabli shayad bemoonad (best-effort).
