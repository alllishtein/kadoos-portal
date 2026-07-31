# Website CMS — source documentation (01-schema-bootstrap-workflow)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `prisma/schema.prisma`

**Kar chie:**
`prisma/schema.prisma` schema-e asli Website CMS ast va model/enum-haye `WebsitePublishStatus`, `WebsiteCmsRole`, `WebsitePostKind`, `WebsiteMenuLocation`, `WebsiteMediaKind`, `WebsiteFormKind`, `WebsiteFormSubmissionStatus`, `WebsitePageKind`, `WebsiteLeadStatus`, `WebsiteLeadSource`, `WebsiteCampaignStatus`, `WebsiteSeoIssueKind`, `WebsitePage`, `WebsiteSection`, `WebsiteAuthor`, `WebsiteCategory`, `WebsiteTag`, `WebsitePost` ra ta'rif mikonad. In declaration-ha column, relation, enum, unique constraint va index-hayi ra moshakhas mikonand ke Prisma Client va migration az anha sakhte mishavand. Service-haye `lib/services/website/*` ba hamin esm-ha query/mutation anjam midahand; pas taghir dar field ya relation mostaghiman contract-e loader, admin CMS, audit va route-ha ra migardand. In file export-e TypeScript nadarad, vali khod-e model-ha public data contract hastand va soft-delete/status/slug policy bayad ba query-haye existing hamkhan bimanad.

**Tabe va export haye asli:**
`default module contract`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `prisma/schema.prisma — Website* models (Page, Post, Media, Menu, Form, Lead, Campaign, Newsletter, SEO, Revision, Setting, Locale, Announcement, Redirect, Membership, Category, Tag, Author, Section, …)` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/index.ts`

**Kar chie:**
`lib/services/website/index.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `canAccessWebsiteCms`, `canAccessWebsiteCmsAsync`, `assertWebsiteCmsAccess`, `assertWebsiteCapability`, `resolveWebsiteCapabilities`, `hasWebsiteCapability`, `WebsiteServiceError`, `bootstrapWebsiteCms`, `getWebsiteCmsDashboard`, `resolvePublishDates` ast. Source baraye anjam masooliat-e khod `resolvers` ra seda mizand va ba import-haye `./permissions`, `./errors`, `./bootstrap`, `./workflow`, `./notify`, `./repository`, `./resolve`, `./homepage-loader`, `./about-loader`, `./services-loader` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`canAccessWebsiteCms`, `canAccessWebsiteCmsAsync`, `assertWebsiteCmsAccess`, `assertWebsiteCapability`, `resolveWebsiteCapabilities`, `hasWebsiteCapability`, ` WebsiteServiceError `. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/providers/storage/download.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./permissions`, `./errors`, `./bootstrap`, `./workflow`, `./notify`, `./repository`, `./resolve`, `./homepage-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/index.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/bootstrap.ts`

**Kar chie:**
`lib/services/website/bootstrap.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `bootstrapWebsiteCms`, `getWebsiteCmsDashboard` ast. Source baraye anjam masooliat-e khod `Set`, `bootstrapWebsiteCms`, `assertWebsiteCmsAccess`, `transaction`, `async`, `Date`, `appendGapAuditEvent`, `getWebsiteCmsDashboard` ra seda mizand va ba import-haye `@/lib/constants/company`, `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/website/blog-content`, `@/lib/website/news-content`, `./content-seed`, `./permissions` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`bootstrapWebsiteCms`, `getWebsiteCmsDashboard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/page.tsx`, `lib/actions/website.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/constants/company`, `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/website/blog-content`, `@/lib/website/news-content`, `./content-seed`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/bootstrap.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/permissions.ts`

**Kar chie:**
`lib/services/website/permissions.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `canAccessWebsiteCms`, `canAccessWebsiteCmsSync`, `canEditWebsiteContent`, `getWebsiteMembership`, `resolveWebsiteCapabilities`, `hasWebsiteCapability`, `canAccessWebsiteCmsAsync`, `assertWebsiteCmsAccess`, `assertWebsiteCapability`, `capabilitiesForRole` ast. Source baraye anjam masooliat-e khod `roles`, `canAccessWebsiteCms`, `pages`, `WebsiteCmsMembership`, `canAccessWebsiteCmsSync`, `canEditWebsiteContent`, `getWebsiteMembership`, `resolveWebsiteCapabilities`, `hasPermission`, `hasWebsiteCapability`, `canAccessWebsiteCmsAsync`, `Boolean` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/auth/permissions/resolve`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `./errors` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`canAccessWebsiteCms`, `canAccessWebsiteCmsSync`, `canEditWebsiteContent`, `getWebsiteMembership`, `resolveWebsiteCapabilities`, `hasWebsiteCapability`, `canAccessWebsiteCmsAsync`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/layout.tsx`, `app/(app)/admin/website/layout.tsx`, `app/(app)/admin/website/page.tsx`, `app/(app)/admin/website/settings/page.tsx`, `app/(app)/admin/website/landing/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/auth/permissions/resolve`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `./errors`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/permissions.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/repository.ts`

**Kar chie:**
`lib/services/website/repository.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `publishedVisibleWhere`, `softDeletedSlug`, `findActivePostById`, `findActivePostByKindSlug`, `findActivePageByIdOrSlug`, `findActiveMediaById`, `findActiveFormById`, `findActiveFormBySlug`, `DbClient`, `notDeleted` ast. Source baraye anjam masooliat-e khod `import`, `Active`, `expired`, `publishedVisibleWhere`, `Date`, `softDeletedSlug`, `findActivePostById`, `findActivePostByKindSlug`, `findActivePageByIdOrSlug`, `findActiveMediaById`, `findActiveFormById`, `findActiveFormBySlug` ra seda mizand va ba import-haye `@prisma/client` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`publishedVisibleWhere`, `softDeletedSlug`, `findActivePostById`, `findActivePostByKindSlug`, `findActivePageByIdOrSlug`, `findActiveMediaById`, `findActiveFormById`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/admin/website/media/[id]/route.ts`, `lib/services/rbac/update-role.ts`, `lib/services/rbac/queries.ts`, `lib/services/rbac/deactivate-role.ts`, `lib/services/rbac/create-role.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/repository.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/errors.ts`

**Kar chie:**
`lib/services/website/errors.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `WebsiteErrorCode`, `WebsiteServiceError` ast. Source baraye anjam masooliat-e khod `constructor`, `super` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`WebsiteErrorCode`, `WebsiteServiceError`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/website/newsletter/unsubscribe/route.ts`, `app/api/website/analytics/consent/route.ts`, `app/api/admin/website/media/[id]/route.ts`, `lib/actions/website.ts`, `lib/api/website.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/errors.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/workflow.ts`

**Kar chie:**
`lib/services/website/workflow.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `resolvePublishDates`, `isPublishTransition`, `assertTransitionAllowed`, `capabilityForTransition`, `isPubliclyVisible` ast. Source baraye anjam masooliat-e khod `here`, `resolvePublishDates`, `Date`, `WebsiteServiceError`, `isPublishTransition`, `transitions`, `assertTransitionAllowed`, `capabilityForTransition`, `isPubliclyVisible` ra seda mizand va ba import-haye `@prisma/client`, `./errors`, `./permissions` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`resolvePublishDates`, `isPublishTransition`, `assertTransitionAllowed`, `capabilityForTransition`, `isPubliclyVisible`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/website/index.ts`, `lib/services/website/posts/mutations.ts`, `lib/services/website/pages/mutations.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `./errors`, `./permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/workflow.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/resolve.ts`

**Kar chie:**
`lib/services/website/resolve.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `loadPublishedPage`, `sectionMap`, `resolveSection`, `resolveItemsSection`, `getWebsiteSettingJson`, `PublishedPageWithSections` ast. Source baraye anjam masooliat-e khod `helpers`, `loadPublishedPage`, `Date`, `sectionMap` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`loadPublishedPage`, `sectionMap`, `resolveSection`, `resolveItemsSection`, `getWebsiteSettingJson`, `PublishedPageWithSections`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/settings/page.tsx`, `lib/services/website/projects-loader.ts`, `lib/services/website/gallery-loader.ts`, `lib/services/website/faq-loader.ts`, `lib/services/website/menu-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/resolve.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/schedule.ts`

**Kar chie:**
`lib/services/website/schedule.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `processWebsiteSchedule`, `ScheduleProcessResult` ast. Source baraye anjam masooliat-e khod `processor`, `processWebsiteSchedule`, `Date`, `assertWebsiteCmsAccess`, `assertWebsiteCapability`, `transaction`, `async`, `appendGapAuditEvent`, `notifyWebsiteContentPublished` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `./notify`, `./permissions`, `./repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`processWebsiteSchedule`, `ScheduleProcessResult`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/website/qa.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `./notify`, `./permissions`, `./repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/schedule.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/cdn.ts`

**Kar chie:**
`lib/services/website/cdn.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `originMediaUrl`, `resolveCdnMediaUrl`, `publicMediaUrl`, `clearCdnBaseCache` ast. Source baraye anjam masooliat-e khod `abstraction`, `WEBSITE_CDN_BASE_URL`, `envCdnBase`, `settingCdnBase`, `typeof`, `path`, `originMediaUrl`, `resolveCdnMediaUrl`, `known`, `publicMediaUrl`, `clearCdnBaseCache` ra seda mizand va ba import-haye `@/lib/db/prisma` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`originMediaUrl`, `resolveCdnMediaUrl`, `publicMediaUrl`, `clearCdnBaseCache`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/website/media-loader.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/cdn.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/i18n.ts`

**Kar chie:**
`lib/services/website/i18n.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listWebsiteLocales`, `getDefaultLocaleCode`, `resolveActiveLocale`, `upsertWebsiteLocale`, `linkWebsiteTranslations`, `listPageTranslations`, `listPostTranslations`, `DEFAULT_LOCALE` ast. Source baraye anjam masooliat-e khod `infrastructure`, `listWebsiteLocales`, `getDefaultLocaleCode`, `resolveActiveLocale`, `upsertWebsiteLocale`, `assertWebsiteCapability`, `WebsiteServiceError`, `transaction`, `async`, `appendGapAuditEvent`, `linkWebsiteTranslations`, `assertWebsiteCmsAccess` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `./errors`, `./permissions`, `./repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listWebsiteLocales`, `getDefaultLocaleCode`, `resolveActiveLocale`, `upsertWebsiteLocale`, `linkWebsiteTranslations`, `listPageTranslations`, `listPostTranslations`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/locales/page.tsx`, `lib/actions/website.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `./errors`, `./permissions`, `./repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/i18n.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/maintenance.ts`

**Kar chie:**
`lib/services/website/maintenance.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getWebsiteMaintenanceState`, `WebsiteMaintenanceState`, `isWebsiteMaintenanceEnvEnabled` ast. Source baraye anjam masooliat-e khod `getWebsiteMaintenanceState`, `isWebsiteMaintenanceEnvEnabled`, `getWebsiteMaintenanceEnvMessage` ra seda mizand va ba import-haye `./resolve`, `@/lib/website/maintenance-env` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getWebsiteMaintenanceState`, `WebsiteMaintenanceState`, ` isWebsiteMaintenanceEnvEnabled `. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-shell.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./resolve`, `@/lib/website/maintenance-env`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/maintenance.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/content-seed.ts`

**Kar chie:**
`lib/services/website/content-seed.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `HOME_SECTION_SEEDS`, `ABOUT_SECTION_SEEDS`, `SERVICES_SECTION_SEEDS`, `PROJECTS_SECTION_SEEDS`, `CAREERS_SECTION_SEEDS`, `CONTACT_SECTION_SEEDS`, `FAQ_SECTION_SEEDS`, `GALLERY_SECTION_SEEDS`, `CERTIFICATES_SECTION_SEEDS`, `DOWNLOADS_SECTION_SEEDS` ast. Source baraye anjam masooliat-e khod `modules`, `jsonData` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/website/about-content`, `@/lib/website/careers-content`, `@/lib/website/certificates-content`, `@/lib/website/contact-content`, `@/lib/website/downloads-content`, `@/lib/website/faq-content`, `@/lib/website/gallery-content`, `@/lib/website/home-content`, `@/lib/website/nav` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`HOME_SECTION_SEEDS`, `ABOUT_SECTION_SEEDS`, `SERVICES_SECTION_SEEDS`, `PROJECTS_SECTION_SEEDS`, `CAREERS_SECTION_SEEDS`, `CONTACT_SECTION_SEEDS`, `FAQ_SECTION_SEEDS`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/website/bootstrap.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/website/about-content`, `@/lib/website/careers-content`, `@/lib/website/certificates-content`, `@/lib/website/contact-content`, `@/lib/website/downloads-content`, `@/lib/website/faq-content`, `@/lib/website/gallery-content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/content-seed.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/notify.ts`

**Kar chie:**
`lib/services/website/notify.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `notifyWebsiteContentPublished` ast. Source baraye anjam masooliat-e khod `platform`, `listWebsitePublishRecipientIds`, `contentHref`, `SUPER_ADMINs`, `notifyWebsiteContentPublished`, `void`, `async`, `recipientIds`, `safeEmitNotification` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/services/notifications/safe-emit` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`notifyWebsiteContentPublished`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/tickets/replies.ts`, `lib/services/tickets/tickets.ts`, `lib/services/financial/transactions.ts`, `lib/services/website/schedule.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/crm/visibility`, `@/lib/services/notifications/safe-emit`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/notify.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/sync-company-contact.ts`

**Kar chie:**
`lib/services/website/sync-company-contact.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `syncCompanyContactToCms` ast. Source baraye anjam masooliat-e khod `deploy`, `syncCompanyContactToCms`, `jsonData` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/constants/company`, `@/lib/website/contact-content` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`syncCompanyContactToCms`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/constants/company`, `@/lib/website/contact-content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/sync-company-contact.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
