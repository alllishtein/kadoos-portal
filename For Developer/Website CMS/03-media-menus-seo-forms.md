# Website CMS — source documentation (03-media-menus-seo-forms)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `lib/services/website/media/mutations.ts`

**Kar chie:**
`lib/services/website/media/mutations.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `registerWebsiteMedia`, `uploadWebsiteMedia`, `softDeleteWebsiteMedia`, `deleteWebsiteMedia`, `purgeWebsiteMedia`, `countActiveWebsiteMedia`, `updateWebsiteMedia`, `replaceWebsiteMedia`, `listWebsiteMediaVersions`, `listWebsiteMediaTags` ast. Source baraye anjam masooliat-e khod `guessKind`, `sanitizeFilename`, `registerWebsiteMedia`, `assertWebsiteCmsAccess`, `WebsiteServiceError`, `transaction`, `async`, `appendGapAuditEvent`, `uploadWebsiteMedia`, `getStorageProvider`, `softDeleteWebsiteMedia`, `findActiveMediaById` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/providers/storage`, `@/lib/validations/website`, `@prisma/client`, `../errors`, `../permissions`, `../repository`, `./queries` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`registerWebsiteMedia`, `uploadWebsiteMedia`, `softDeleteWebsiteMedia`, `deleteWebsiteMedia`, `purgeWebsiteMedia`, `countActiveWebsiteMedia`, `updateWebsiteMedia`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/blog/page.tsx`, `app/(app)/admin/website/news/page.tsx`, `app/(app)/admin/website/media/page.tsx`, `app/api/admin/website/media/route.ts`, `app/api/admin/website/media/[id]/route.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/providers/storage`, `@/lib/validations/website`, `@prisma/client`, `../errors`, `../permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/media/mutations.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/media/queries.ts`

**Kar chie:**
`lib/services/website/media/queries.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listWebsiteMedia` ast. Source baraye anjam masooliat-e khod `listWebsiteMedia`, `assertWebsiteCmsAccess` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listWebsiteMedia`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/financial/reports/filters.ts`, `lib/services/website/settings/mutations.ts`, `lib/services/website/posts/mutations.ts`, `lib/services/website/revisions/mutations.ts`, `lib/services/website/pages/mutations.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/media/queries.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/media-loader.ts`

**Kar chie:**
`lib/services/website/media-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `resolvePublicMedia`, `resolvePublicMediaMany`, `PublicMediaRef`, `publicMediaUrl` ast. Source baraye anjam masooliat-e khod `resolveCdnMediaUrl`, `URL`, `resolvePublicMedia`, `resolvePublicMediaMany`, `Set`, `Map` ra seda mizand va ba import-haye `@/lib/db/prisma`, `./cdn` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`resolvePublicMedia`, `resolvePublicMediaMany`, `PublicMediaRef`, ` publicMediaUrl `. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/website/gallery-loader.ts`, `lib/services/website/certificates-loader.ts`, `lib/services/website/downloads-loader.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `./cdn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/media-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/menu-loader.ts`

**Kar chie:**
`lib/services/website/menu-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getPublicNavigation`, `getPublicFooterMenus`, `PublicNavLink`, `PublicNavigation`, `PublicFooterMenus` ast. Source baraye anjam masooliat-e khod `mapItems`, `loadMenuItems`, `getPublicNavigation`, `more`, `getPublicFooterMenus` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/website/nav`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getPublicNavigation`, `getPublicFooterMenus`, `PublicNavLink`, `PublicNavigation`, `PublicFooterMenus`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-shell.tsx`, `components/website/website-header.tsx`, `components/website/website-footer.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/website/nav`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/menu-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/seo-loader.ts`

**Kar chie:**
`lib/services/website/seo-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `resolvePageSeo`, `resolvePageCustomJsonLd`, `resolveOrganizationExtras`, `buildCmsMetadata`, `CmsMetadataInput` ast. Source baraye anjam masooliat-e khod `applicable`, `resolvePageSeo`, `loadPublishedPage`, `resolvePostSeo`, `resolvePostSeoByPath`, `page`, `resolvePageCustomJsonLd`, `WebsiteSetting`, `resolveOrganizationExtras`, `buildCmsMetadata`, `buildWebsiteMetadata` ra seda mizand va ba import-haye `next`, `@/lib/brand/constants`, `@/lib/constants/company`, `@prisma/client`, `@/lib/db/prisma`, `@/lib/website/seo`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`resolvePageSeo`, `resolvePageCustomJsonLd`, `resolveOrganizationExtras`, `buildCmsMetadata`, `CmsMetadataInput`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/page.tsx`, `app/(marketing)/site-search/page.tsx`, `app/(marketing)/contact/page.tsx`, `app/(marketing)/faq/page.tsx`, `app/(marketing)/gallery/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `@/lib/brand/constants`, `@/lib/constants/company`, `@prisma/client`, `@/lib/db/prisma`, `@/lib/website/seo`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/seo-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/seo-console.ts`

**Kar chie:**
`lib/services/website/seo-console.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `recordWebsiteNotFoundHit`, `runWebsiteSeoScan`, `getWebsiteSeoConsole`, `resolveWebsiteSeoIssue` ast. Source baraye anjam masooliat-e khod `monitor`, `recordWebsiteNotFoundHit`, `Date`, `runWebsiteSeoScan`, `assertWebsiteCmsAccess`, `Set`, `transaction`, `async`, `getWebsiteSeoConsole`, `resolveWebsiteSeoIssue` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/website/routes`, `./permissions`, `./repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`recordWebsiteNotFoundHit`, `runWebsiteSeoScan`, `getWebsiteSeoConsole`, `resolveWebsiteSeoIssue`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/seo-console/page.tsx`, `app/(marketing)/not-found.tsx`, `app/api/admin/website/seo-console/route.ts`, `lib/actions/website.ts`, `lib/services/website/qa.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/website/routes`, `./permissions`, `./repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/seo-console.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/qa.ts`

**Kar chie:**
`lib/services/website/qa.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getWebsiteQaDashboard`, `runWebsiteQaSchedule`, `WebsiteQaDiagnostic`, `WebsiteQaDashboard` ast. Source baraye anjam masooliat-e khod `diagnostics`, `getWebsiteQaDashboard`, `assertWebsiteCmsAccess`, `assertWebsiteCapability`, `Date`, `getWebsiteSeoConsole`, `runWebsiteQaSchedule`, `processWebsiteSchedule` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `./permissions`, `./repository`, `./schedule`, `./seo-console` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getWebsiteQaDashboard`, `runWebsiteQaSchedule`, `WebsiteQaDiagnostic`, `WebsiteQaDashboard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/qa/page.tsx`, `lib/actions/website.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/crm/visibility`, `./permissions`, `./repository`, `./schedule`, `./seo-console`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/qa.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/forms/builder.ts`

**Kar chie:**
`lib/services/website/forms/builder.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `parseFormFields`, `getPublicFormBySlug`, `buildWebsiteForm`, `listWebsiteFormDefinitions`, `validateSubmissionAgainstFields`, `FormFieldDef` ast. Source baraye anjam masooliat-e khod `helpers`, `parseFormFields`, `getPublicFormBySlug`, `findActiveFormBySlug`, `buildWebsiteForm`, `assertWebsiteCmsAccess`, `assertWebsiteCapability`, `WebsiteServiceError`, `upsertWebsiteForm`, `listWebsiteFormDefinitions`, `validateSubmissionAgainstFields` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../permissions`, `../repository`, `../settings/mutations` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`parseFormFields`, `getPublicFormBySlug`, `buildWebsiteForm`, `listWebsiteFormDefinitions`, `validateSubmissionAgainstFields`, `FormFieldDef`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/forms/[slug]/page.tsx`, `lib/actions/website.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../permissions`, `../repository`, `../settings/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/forms/builder.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/forms/mutations.ts`

**Kar chie:**
`lib/services/website/forms/mutations.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listWebsiteFormSubmissions`, `createWebsiteFormSubmission`, `updateWebsiteFormSubmission`, `softDeleteWebsiteFormSubmission` ast. Source baraye anjam masooliat-e khod `listWebsiteFormSubmissions`, `assertWebsiteCmsAccess`, `ACL`, `createWebsiteFormSubmission`, `WebsiteServiceError`, `findActiveFormById`, `findActiveFormBySlug`, `transaction`, `async`, `appendAuditEvent`, `Date`, `updateWebsiteFormSubmission` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/events`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../permissions`, `../repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listWebsiteFormSubmissions`, `createWebsiteFormSubmission`, `updateWebsiteFormSubmission`, `softDeleteWebsiteFormSubmission`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/forms/page.tsx`, `app/api/admin/website/forms/[id]/submissions/route.ts`, `lib/actions/website.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/events`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/forms/mutations.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/leads.ts`

**Kar chie:**
`lib/services/website/leads.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `createWebsiteLead`, `createWebsiteLeadFromIntake`, `listWebsiteLeads`, `updateWebsiteLead`, `getWebsiteLeadFunnel`, `websiteLeadStatusSchema`, `websiteLeadSourceSchema`, `websiteLeadCreateSchema`, `websiteLeadUpdateSchema` ast. Source baraye anjam masooliat-e khod `createWebsiteLead`, `WebsiteServiceError`, `assertWebsiteCmsAccess`, `transaction`, `async`, `appendGapAuditEvent`, `ACL`, `createWebsiteLeadFromIntake`, `listWebsiteLeads`, `updateWebsiteLead`, `getWebsiteLeadFunnel`, `Date` ra seda mizand va ba import-haye `@prisma/client`, `zod`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `./errors`, `./permissions`, `./repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`createWebsiteLead`, `createWebsiteLeadFromIntake`, `listWebsiteLeads`, `updateWebsiteLead`, `getWebsiteLeadFunnel`, `websiteLeadStatusSchema`, `websiteLeadSourceSchema`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/leads/page.tsx`, `app/api/admin/website/leads/route.ts`, `lib/actions/website.ts`, `lib/services/website/newsletter.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `zod`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `./errors`, `./permissions`, `./repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/leads.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/campaigns.ts`

**Kar chie:**
`lib/services/website/campaigns.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `buildCampaignUrl`, `listWebsiteCampaigns`, `upsertWebsiteCampaign`, `softDeleteWebsiteCampaign`, `getWebsiteCampaignStats`, `resolveCampaignByUtm`, `extractUtmMetadata`, `websiteCampaignStatusSchema`, `websiteCampaignUpsertSchema` ast. Source baraye anjam masooliat-e khod `buildCampaignUrl`, `URL`, `listWebsiteCampaigns`, `assertWebsiteCmsAccess`, `upsertWebsiteCampaign`, `WebsiteServiceError`, `transaction`, `async`, `appendGapAuditEvent`, `softDeleteWebsiteCampaign`, `Date`, `softDeletedSlug` ra seda mizand va ba import-haye `@prisma/client`, `zod`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `./errors`, `./permissions`, `./repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`buildCampaignUrl`, `listWebsiteCampaigns`, `upsertWebsiteCampaign`, `softDeleteWebsiteCampaign`, `getWebsiteCampaignStats`, `resolveCampaignByUtm`, `extractUtmMetadata`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/campaigns/page.tsx`, `app/api/admin/website/campaigns/route.ts`, `lib/actions/website.ts`, `lib/services/website/index.ts`, `lib/services/website/intake.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `zod`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `./errors`, `./permissions`, `./repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/campaigns.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/newsletter.ts`

**Kar chie:**
`lib/services/website/newsletter.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `subscribeWebsiteNewsletter`, `confirmWebsiteNewsletter`, `unsubscribeWebsiteNewsletter`, `listWebsiteNewsletterSubscribers`, `updateWebsiteNewsletterSubscriber`, `softDeleteWebsiteNewsletterSubscriber`, `newsletterSubscribeSchema`, `NEWSLETTER_EMAIL_TEMPLATES` ast. Source baraye anjam masooliat-e khod `unsubscribe`, `newConfirmToken`, `randomBytes`, `logged`, `subscribeWebsiteNewsletter`, `WebsiteServiceError`, `assertHoneypotEmpty`, `assertNewsletterRateLimit`, `websiteLog`, `Boolean`, `createWebsiteLeadFromIntake`, `recordWebsiteAnalyticsEvent` ra seda mizand va ba import-haye `node:crypto`, `zod`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/services/audit/gap`, `@/lib/website/log`, `./analytics`, `./leads`, `./errors`, `./permissions` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`subscribeWebsiteNewsletter`, `confirmWebsiteNewsletter`, `unsubscribeWebsiteNewsletter`, `listWebsiteNewsletterSubscribers`, `updateWebsiteNewsletterSubscriber`, `softDeleteWebsiteNewsletterSubscriber`, `newsletterSubscribeSchema`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/newsletter/page.tsx`, `app/(marketing)/newsletter/confirm/page.tsx`, `app/api/website/newsletter/unsubscribe/route.ts`, `app/api/website/newsletter/subscribe/route.ts`, `lib/actions/website.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`node:crypto`, `zod`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/services/audit/gap`, `@/lib/website/log`, `./analytics`, `./leads`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/newsletter.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/intake.ts`

**Kar chie:**
`lib/services/website/intake.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `submitPublicWebsiteForm`, `publicFormSubmitSchema` ast. Source baraye anjam masooliat-e khod `mapDepartmentSlug`, `resolveIntakeActor`, `WebsiteServiceError`, `asString`, `submitPublicWebsiteForm`, `assertHoneypotEmpty`, `assertFormRateLimit`, `findActiveFormBySlug`, `import`, `parseFormFields`, `validateSubmissionAgainstFields`, `Boolean` ra seda mizand va ba import-haye `@prisma/client`, `zod`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/services/tickets/tickets`, `@/lib/services/tickets/notify`, `@/lib/services/audit/events`, `./analytics`, `./leads`, `./campaigns` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`submitPublicWebsiteForm`, `publicFormSubmitSchema`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/website/forms/submit/route.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `zod`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/services/tickets/tickets`, `@/lib/services/tickets/notify`, `@/lib/services/audit/events`, `./analytics`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/intake.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/public-security.ts`

**Kar chie:**
`lib/services/website/public-security.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `hashWebsiteClientIp`, `assertHoneypotEmpty`, `assertFormRateLimit`, `assertNewsletterRateLimit`, `assertAnalyticsRateLimit`, `getRequestClientIp` ast. Source baraye anjam masooliat-e khod `pepper`, `hashWebsiteClientIp`, `createHash`, `assertHoneypotEmpty`, `WebsiteServiceError`, `assertFormRateLimit`, `Date`, `assertNewsletterRateLimit`, `assertAnalyticsRateLimit`, `getRequestClientIp` ra seda mizand va ba import-haye `crypto`, `@/lib/db/prisma`, `./errors` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`hashWebsiteClientIp`, `assertHoneypotEmpty`, `assertFormRateLimit`, `assertNewsletterRateLimit`, `assertAnalyticsRateLimit`, `getRequestClientIp`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/website/forms/submit/route.ts`, `app/api/website/newsletter/subscribe/route.ts`, `app/api/website/analytics/collect/route.ts`, `app/api/website/analytics/consent/route.ts`, `lib/services/website/analytics.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`crypto`, `@/lib/db/prisma`, `./errors`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/public-security.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
