# Website CMS — source documentation (02-pages-posts-settings)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `lib/services/website/pages/mutations.ts`

**Kar chie:**
`lib/services/website/pages/mutations.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `upsertWebsitePage`, `upsertWebsiteSection`, `softDeleteWebsitePage`, `listWebsitePages`, `getWebsitePage` ast. Source baraye anjam masooliat-e khod `upsertWebsitePage`, `assertWebsiteCmsAccess`, `WebsiteServiceError`, `assertPageSlugAvailable`, `assertTransitionAllowed`, `resolvePublishDates`, `transaction`, `async`, `isPublishTransition`, `appendGapAuditEvent`, `notifyWebsiteContentPublished`, `upsertWebsiteSection` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../notify`, `../permissions`, `../repository`, `../workflow` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`upsertWebsitePage`, `upsertWebsiteSection`, `softDeleteWebsitePage`, `listWebsitePages`, `getWebsitePage`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/seo/page.tsx`, `app/(app)/admin/website/pages/page.tsx`, `app/api/admin/website/pages/route.ts`, `app/api/admin/website/pages/[id]/route.ts`, `lib/actions/website.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../notify`, `../permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/pages/mutations.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/pages/queries.ts`

**Kar chie:**
`lib/services/website/pages/queries.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listWebsitePages`, `getWebsitePage`, `assertPageSlugAvailable` ast. Source baraye anjam masooliat-e khod `listWebsitePages`, `assertWebsiteCmsAccess`, `getWebsitePage`, `WebsiteServiceError`, `assertPageSlugAvailable` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../errors`, `../repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listWebsitePages`, `getWebsitePage`, `assertPageSlugAvailable`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/landing/page.tsx`, `app/(app)/admin/website/preview/page/[id]/page.tsx`, `lib/services/financial/reports/filters.ts`, `lib/services/website/settings/mutations.ts`, `lib/services/website/posts/mutations.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../errors`, `../repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/pages/queries.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/posts/mutations.ts`

**Kar chie:**
`lib/services/website/posts/mutations.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `createWebsitePost`, `updateWebsitePost`, `transitionWebsitePost`, `publishWebsitePost`, `softDeleteWebsitePost`, `deleteWebsitePost`, `listWebsitePosts`, `getWebsitePost` ast. Source baraye anjam masooliat-e khod `slugifyTag`, `ensureTags`, `createWebsitePost`, `assertWebsiteCmsAccess`, `WebsiteServiceError`, `assertPostSlugAvailable`, `resolvePublishDates`, `transaction`, `async`, `appendGapAuditEvent`, `notifyWebsiteContentPublished`, `updateWebsitePost` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../notify`, `../permissions`, `../repository`, `../workflow` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`createWebsitePost`, `updateWebsitePost`, `transitionWebsitePost`, `publishWebsitePost`, `softDeleteWebsitePost`, `deleteWebsitePost`, `listWebsitePosts`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/blog/page.tsx`, `app/(app)/admin/website/news/page.tsx`, `app/(app)/admin/website/seo/page.tsx`, `app/api/admin/website/posts/route.ts`, `app/api/admin/website/posts/[id]/route.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../notify`, `../permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/posts/mutations.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/posts/queries.ts`

**Kar chie:**
`lib/services/website/posts/queries.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listWebsitePosts`, `getWebsitePost`, `assertPostSlugAvailable` ast. Source baraye anjam masooliat-e khod `listWebsitePosts`, `assertWebsiteCmsAccess`, `getWebsitePost`, `WebsiteServiceError`, `assertPostSlugAvailable` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../errors`, `../repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listWebsitePosts`, `getWebsitePost`, `assertPostSlugAvailable`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/preview/post/[id]/page.tsx`, `lib/services/financial/reports/filters.ts`, `lib/services/website/settings/mutations.ts`, `lib/services/website/posts/mutations.ts`, `lib/services/website/revisions/mutations.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../errors`, `../repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/posts/queries.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/revisions/mutations.ts`

**Kar chie:**
`lib/services/website/revisions/mutations.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `restoreWebsiteRevision` ast. Source baraye anjam masooliat-e khod `asPublishStatus`, `asString`, `restoreWebsiteRevision`, `assertWebsiteCmsAccess`, `getWebsiteRevision`, `WebsiteServiceError`, `transaction`, `async`, `appendGapAuditEvent` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `../errors`, `../permissions`, `../repository`, `./queries` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`restoreWebsiteRevision`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/admin/website/revisions/[id]/restore/route.ts`, `lib/actions/website.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `../errors`, `../permissions`, `../repository`, `./queries`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/revisions/mutations.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/revisions/queries.ts`

**Kar chie:**
`lib/services/website/revisions/queries.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listWebsiteRevisions`, `getWebsiteRevision`, `WebsiteRevisionListItem` ast. Source baraye anjam masooliat-e khod `listWebsiteRevisions`, `assertWebsiteCmsAccess`, `WebsiteServiceError`, `getWebsiteRevision` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../errors` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listWebsiteRevisions`, `getWebsiteRevision`, `WebsiteRevisionListItem`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/admin/website/revisions/route.ts`, `lib/actions/website.ts`, `lib/services/financial/reports/filters.ts`, `lib/services/website/settings/mutations.ts`, `lib/services/website/posts/mutations.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../errors`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/revisions/queries.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/settings/mutations.ts`

**Kar chie:**
`lib/services/website/settings/mutations.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `upsertWebsiteSetting`, `upsertWebsiteSeo`, `ensureWebsiteMenu`, `upsertWebsiteMenuItem`, `softDeleteWebsiteMenuItem`, `upsertWebsiteRedirect`, `softDeleteWebsiteRedirect`, `upsertWebsiteForm`, `softDeleteWebsiteForm`, `listWebsiteSettings` ast. Source baraye anjam masooliat-e khod `upsertWebsiteSetting`, `assertWebsiteCmsAccess`, `WebsiteServiceError`, `transaction`, `async`, `appendGapAuditEvent`, `upsertWebsiteSeo`, `ensureWebsiteMenu`, `upsertWebsiteMenuItem`, `softDeleteWebsiteMenuItem`, `Date`, `upsertWebsiteRedirect` ra seda mizand va ba import-haye `@prisma/client`, `next/cache`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../permissions`, `../public/redirects`, `../repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`upsertWebsiteSetting`, `upsertWebsiteSeo`, `ensureWebsiteMenu`, `upsertWebsiteMenuItem`, `softDeleteWebsiteMenuItem`, `upsertWebsiteRedirect`, `softDeleteWebsiteRedirect`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/settings/page.tsx`, `app/(app)/admin/website/forms/page.tsx`, `app/(app)/admin/website/redirects/page.tsx`, `app/(app)/admin/website/menus/page.tsx`, `app/(app)/admin/website/seo/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `next/cache`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `../errors`, `../permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/settings/mutations.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/settings/queries.ts`

**Kar chie:**
`lib/services/website/settings/queries.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listWebsiteSettings`, `listWebsiteMenus`, `getWebsiteMenuByLocation`, `listWebsiteRedirects`, `listWebsiteForms`, `listWebsiteSeo` ast. Source baraye anjam masooliat-e khod `listWebsiteSettings`, `assertWebsiteCmsAccess`, `listWebsiteMenus`, `getWebsiteMenuByLocation`, `listWebsiteRedirects`, `listWebsiteForms`, `listWebsiteSeo` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listWebsiteSettings`, `listWebsiteMenus`, `getWebsiteMenuByLocation`, `listWebsiteRedirects`, `listWebsiteForms`, `listWebsiteSeo`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/financial/reports/filters.ts`, `lib/services/website/settings/mutations.ts`, `lib/services/website/posts/mutations.ts`, `lib/services/website/revisions/mutations.ts`, `lib/services/website/pages/mutations.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`, `@/lib/services/crm/visibility`, `../permissions`, `../repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/settings/queries.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/page-loader.ts`

**Kar chie:**
`lib/services/website/page-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `loadPublishedPage`, `sectionMap`, `resolveSection`, `resolveItemsSection`, `type PublishedPageWithSections`, `getPublishedPageSections` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye `./resolve`, `./public/content` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`loadPublishedPage`, `sectionMap`, `resolveSection`, `resolveItemsSection`, `type PublishedPageWithSections`, ` getPublishedPageSections `. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./resolve`, `./public/content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/page-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/announcements.ts`

**Kar chie:**
`lib/services/website/announcements.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listActiveAnnouncements`, `listWebsiteAnnouncements`, `upsertWebsiteAnnouncement`, `softDeleteWebsiteAnnouncement`, `PublicAnnouncement` ast. Source baraye anjam masooliat-e khod `banners`, `listActiveAnnouncements`, `Date`, `listWebsiteAnnouncements`, `assertWebsiteCmsAccess`, `upsertWebsiteAnnouncement`, `assertWebsiteCapability`, `WebsiteServiceError`, `transaction`, `async`, `appendGapAuditEvent`, `softDeleteWebsiteAnnouncement` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `./errors`, `./permissions`, `./repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listActiveAnnouncements`, `listWebsiteAnnouncements`, `upsertWebsiteAnnouncement`, `softDeleteWebsiteAnnouncement`, `PublicAnnouncement`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/announcements/page.tsx`, `components/website/website-shell.tsx`, `components/website/website-announcement-banner.tsx`, `lib/actions/website.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `./errors`, `./permissions`, `./repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/announcements.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/memberships.ts`

**Kar chie:**
`lib/services/website/memberships.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listWebsiteCmsMemberships`, `upsertWebsiteCmsMembership`, `softDeleteWebsiteCmsMembership`, `searchUsersForWebsiteMembership` ast. Source baraye anjam masooliat-e khod `CRUD`, `listWebsiteCmsMemberships`, `assertWebsiteCapability`, `upsertWebsiteCmsMembership`, `WebsiteServiceError`, `transaction`, `async`, `appendGapAuditEvent`, `capabilitiesForRole`, `softDeleteWebsiteCmsMembership`, `Date`, `searchUsersForWebsiteMembership` ra seda mizand va ba import-haye `@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `./errors`, `./permissions`, `./repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listWebsiteCmsMemberships`, `upsertWebsiteCmsMembership`, `softDeleteWebsiteCmsMembership`, `searchUsersForWebsiteMembership`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/members/page.tsx`, `lib/actions/website.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@prisma/client`, `@/lib/db/prisma`, `@/lib/services/audit/gap`, `@/lib/services/crm/visibility`, `@/lib/validations/website`, `./errors`, `./permissions`, `./repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/memberships.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
