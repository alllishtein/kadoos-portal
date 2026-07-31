# Shared - Storage provider, utility, va type

In file faghat source-haye Shared inventory document shodeand. Har heading yek source-e mostaghel ast.

## Providers - storage

## `lib/providers/storage/index.ts`

**Kar chie:**
`index.ts` part-e storage abstraction ast ke file domain-ha ra az local filesystem va S3 joda mikonad. Contract-e storage key, upload/download, URL/presign, ya private response standard mishavad ta Finance, Profile, Recruitment, Payroll va Website vendor/path-e OS ra hard-code nakonand. File selection/config/type, local/S3 adapter, key sanitation, ya streaming download ra handle mikonad. Chon file-ha momkene private bashand, traversal prevention, Content-Type/Disposition, TTL, va streaming-e memory-safe security-critical-an. Taghir behavior mitone access-e file ya compatibility-e storage-e existing ra asar bedahad.

**Tabe va export haye asli:**
Export-haye sarih: `getStorageProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - storage` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `./local`, `./s3`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/storage/types.ts`

**Kar chie:**
`types.ts` part-e storage abstraction ast ke file domain-ha ra az local filesystem va S3 joda mikonad. Contract-e storage key, upload/download, URL/presign, ya private response standard mishavad ta Finance, Profile, Recruitment, Payroll va Website vendor/path-e OS ra hard-code nakonand. File selection/config/type, local/S3 adapter, key sanitation, ya streaming download ra handle mikonad. Chon file-ha momkene private bashand, traversal prevention, Content-Type/Disposition, TTL, va streaming-e memory-safe security-critical-an. Taghir behavior mitone access-e file ya compatibility-e storage-e existing ra asar bedahad.

**Tabe va export haye asli:**
Export-haye sarih: `StorageProviderMode`, `StoredFile`, `PresignedDownloadOptions`, `StorageProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - storage` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/storage/config.ts`

**Kar chie:**
`config.ts` part-e storage abstraction ast ke file domain-ha ra az local filesystem va S3 joda mikonad. Contract-e storage key, upload/download, URL/presign, ya private response standard mishavad ta Finance, Profile, Recruitment, Payroll va Website vendor/path-e OS ra hard-code nakonand. File selection/config/type, local/S3 adapter, key sanitation, ya streaming download ra handle mikonad. Chon file-ha momkene private bashand, traversal prevention, Content-Type/Disposition, TTL, va streaming-e memory-safe security-critical-an. Taghir behavior mitone access-e file ya compatibility-e storage-e existing ra asar bedahad.

**Tabe va export haye asli:**
Export-haye sarih: `S3StorageConfig`, `getS3PresignedTtlSeconds`, `loadS3StorageConfig`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - storage` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/storage/local.ts`

**Kar chie:**
`local.ts` part-e storage abstraction ast ke file domain-ha ra az local filesystem va S3 joda mikonad. Contract-e storage key, upload/download, URL/presign, ya private response standard mishavad ta Finance, Profile, Recruitment, Payroll va Website vendor/path-e OS ra hard-code nakonand. File selection/config/type, local/S3 adapter, key sanitation, ya streaming download ra handle mikonad. Chon file-ha momkene private bashand, traversal prevention, Content-Type/Disposition, TTL, va streaming-e memory-safe security-critical-an. Taghir behavior mitone access-e file ya compatibility-e storage-e existing ra asar bedahad.

**Tabe va export haye asli:**
Export-haye sarih: `createLocalStorageProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - storage` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `node:fs/promises`, `node:path`, `./paths`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/storage/s3.ts`

**Kar chie:**
`s3.ts` part-e storage abstraction ast ke file domain-ha ra az local filesystem va S3 joda mikonad. Contract-e storage key, upload/download, URL/presign, ya private response standard mishavad ta Finance, Profile, Recruitment, Payroll va Website vendor/path-e OS ra hard-code nakonand. File selection/config/type, local/S3 adapter, key sanitation, ya streaming download ra handle mikonad. Chon file-ha momkene private bashand, traversal prevention, Content-Type/Disposition, TTL, va streaming-e memory-safe security-critical-an. Taghir behavior mitone access-e file ya compatibility-e storage-e existing ra asar bedahad.

**Tabe va export haye asli:**
Export-haye sarih: `createS3StorageProvider`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - storage` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `node:stream`, `./config`, `./paths`, `./types`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/storage/paths.ts`

**Kar chie:**
`paths.ts` part-e storage abstraction ast ke file domain-ha ra az local filesystem va S3 joda mikonad. Contract-e storage key, upload/download, URL/presign, ya private response standard mishavad ta Finance, Profile, Recruitment, Payroll va Website vendor/path-e OS ra hard-code nakonand. File selection/config/type, local/S3 adapter, key sanitation, ya streaming download ra handle mikonad. Chon file-ha momkene private bashand, traversal prevention, Content-Type/Disposition, TTL, va streaming-e memory-safe security-critical-an. Taghir behavior mitone access-e file ya compatibility-e storage-e existing ra asar bedahad.

**Tabe va export haye asli:**
Export-haye sarih: `normalizeStorageKey`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - storage` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## `lib/providers/storage/download.ts`

**Kar chie:**
`download.ts` part-e storage abstraction ast ke file domain-ha ra az local filesystem va S3 joda mikonad. Contract-e storage key, upload/download, URL/presign, ya private response standard mishavad ta Finance, Profile, Recruitment, Payroll va Website vendor/path-e OS ra hard-code nakonand. File selection/config/type, local/S3 adapter, key sanitation, ya streaming download ra handle mikonad. Chon file-ha momkene private bashand, traversal prevention, Content-Type/Disposition, TTL, va streaming-e memory-safe security-critical-an. Taghir behavior mitone access-e file ya compatibility-e storage-e existing ra asar bedahad.

**Tabe va export haye asli:**
Export-haye sarih: `PrivateFileDescriptor`, `privateFileDownloadResponse`, `publicFileInlineResponse`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Providers - storage` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `node:fs`, `node:fs/promises`, `node:stream`, `next/server`, `./index`.

**Noktee mohem:**
Secret-ha faghat az environment miayand; payload-e hassas ra log nakonid va cache/config test ra explicit reset/check konid.

---

## Utils

## `lib/utils/cn.ts`

**Kar chie:**
`cn.ts` utility-e pure/low-level baraye logic-e tekrari ast ta form-ha, route-ha va service-ha yek semantics dashte bashand. API-e file input ra normalize/parse/format/escape mikonad ya output-e safe misazad, va nabaad DB/session/policy-e domain ra dakhel khod bekeshad. Central budan behavior az fargh-e subtle dar date, mobile, CSV, className, ya callback URL jelogiri mikonad. In helper-ha often boundary-e validation ya presentation hastand; consumer bayad input/output contract ra riayat konad. Taghir semantics cross-cutting ast, pas null/invalid edge case va caller-haye existing bayad verify shavand.

**Tabe va export haye asli:**
Export-haye sarih: `cn`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Utils` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `lib/utils/csv-stream.ts`

**Kar chie:**
`csv-stream.ts` utility-e pure/low-level baraye logic-e tekrari ast ta form-ha, route-ha va service-ha yek semantics dashte bashand. API-e file input ra normalize/parse/format/escape mikonad ya output-e safe misazad, va nabaad DB/session/policy-e domain ra dakhel khod bekeshad. Central budan behavior az fargh-e subtle dar date, mobile, CSV, className, ya callback URL jelogiri mikonad. In helper-ha often boundary-e validation ya presentation hastand; consumer bayad input/output contract ra riayat konad. Taghir semantics cross-cutting ast, pas null/invalid edge case va caller-haye existing bayad verify shavand.

**Tabe va export haye asli:**
Export-haye sarih: `csvCell`, `csvRow`, `createCsvStream`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Utils` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `lib/utils/date-input.ts`

**Kar chie:**
`date-input.ts` utility-e pure/low-level baraye logic-e tekrari ast ta form-ha, route-ha va service-ha yek semantics dashte bashand. API-e file input ra normalize/parse/format/escape mikonad ya output-e safe misazad, va nabaad DB/session/policy-e domain ra dakhel khod bekeshad. Central budan behavior az fargh-e subtle dar date, mobile, CSV, className, ya callback URL jelogiri mikonad. In helper-ha often boundary-e validation ya presentation hastand; consumer bayad input/output contract ra riayat konad. Taghir semantics cross-cutting ast, pas null/invalid edge case va caller-haye existing bayad verify shavand.

**Tabe va export haye asli:**
Export-haye sarih: `dateObjectToGregorianDay`, `dateObjectToLocalDateTime`, `gregorianDayToDateObject`, `localDateTimeToDateObject`, `isoToLocalDateTime`, `localDateTimeToIso`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Utils` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `react-date-object`, `react-date-object/calendars/gregorian`, `react-date-object/locales/gregorian_en`, `react-date-object/calendars/persian`, `react-date-object/locales/persian_fa`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `lib/utils/mobile.ts`

**Kar chie:**
`mobile.ts` utility-e pure/low-level baraye logic-e tekrari ast ta form-ha, route-ha va service-ha yek semantics dashte bashand. API-e file input ra normalize/parse/format/escape mikonad ya output-e safe misazad, va nabaad DB/session/policy-e domain ra dakhel khod bekeshad. Central budan behavior az fargh-e subtle dar date, mobile, CSV, className, ya callback URL jelogiri mikonad. In helper-ha often boundary-e validation ya presentation hastand; consumer bayad input/output contract ra riayat konad. Taghir semantics cross-cutting ast, pas null/invalid edge case va caller-haye existing bayad verify shavand.

**Tabe va export haye asli:**
Export-haye sarih: `normalizeMobile`, `isValidIranMobile`, `assertIranMobile`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Utils` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `lib/utils/parse-day-bound.ts`

**Kar chie:**
`parse-day-bound.ts` utility-e pure/low-level baraye logic-e tekrari ast ta form-ha, route-ha va service-ha yek semantics dashte bashand. API-e file input ra normalize/parse/format/escape mikonad ya output-e safe misazad, va nabaad DB/session/policy-e domain ra dakhel khod bekeshad. Central budan behavior az fargh-e subtle dar date, mobile, CSV, className, ya callback URL jelogiri mikonad. In helper-ha often boundary-e validation ya presentation hastand; consumer bayad input/output contract ra riayat konad. Taghir semantics cross-cutting ast, pas null/invalid edge case va caller-haye existing bayad verify shavand.

**Tabe va export haye asli:**
Export-haye sarih: `parseDayBound`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Utils` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `lib/utils/persian-date.ts`

**Kar chie:**
`persian-date.ts` utility-e pure/low-level baraye logic-e tekrari ast ta form-ha, route-ha va service-ha yek semantics dashte bashand. API-e file input ra normalize/parse/format/escape mikonad ya output-e safe misazad, va nabaad DB/session/policy-e domain ra dakhel khod bekeshad. Central budan behavior az fargh-e subtle dar date, mobile, CSV, className, ya callback URL jelogiri mikonad. In helper-ha often boundary-e validation ya presentation hastand; consumer bayad input/output contract ra riayat konad. Taghir semantics cross-cutting ast, pas null/invalid edge case va caller-haye existing bayad verify shavand.

**Tabe va export haye asli:**
Export-haye sarih: `PersianDateParts`, `getPersianDateParts`, `formatPersianDate`, `getPersianMonthBounds`, `shiftPersianMonth`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Utils` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `lib/utils/safe-callback-url.ts`

**Kar chie:**
`safe-callback-url.ts` utility-e pure/low-level baraye logic-e tekrari ast ta form-ha, route-ha va service-ha yek semantics dashte bashand. API-e file input ra normalize/parse/format/escape mikonad ya output-e safe misazad, va nabaad DB/session/policy-e domain ra dakhel khod bekeshad. Central budan behavior az fargh-e subtle dar date, mobile, CSV, className, ya callback URL jelogiri mikonad. In helper-ha often boundary-e validation ya presentation hastand; consumer bayad input/output contract ra riayat konad. Taghir semantics cross-cutting ast, pas null/invalid edge case va caller-haye existing bayad verify shavand.

**Tabe va export haye asli:**
Export-haye sarih: `safeCallbackUrl`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Utils` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## Types / hooks placeholders

## `types/arabic-persian-reshaper.d.ts`

**Kar chie:**
In declaration file typing-e TypeScript baraye Arabic/Persian reshaper ra faraham mikonad ta import-e library bedune `any` ya compile error mumkin shavad. Runtime implementation inja nist; faghat shape-e `PersianShaper` va `ArabicShaper` ra be compiler elam mikonad. Vojoodash baraye rendering/text export-e Farsi mohem ast chon package typing-e complete nadarad. Agar signature ba runtime package ham-ahng nabashe, type-check gholat-e false midahad ya caller API-e nadorost seda miznad. Declaration bayad minimal bemanad; vaghti package typing-e rasmi ezafe shod, conflict-e module declaration check shavad.

**Tabe va export haye asli:**
Export-haye sarih: `PersianShaper`, `ArabicShaper`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `Types / hooks placeholders` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---
