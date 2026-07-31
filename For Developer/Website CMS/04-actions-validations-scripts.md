# Website CMS — source documentation (04-actions-validations-scripts)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `lib/actions/website.ts`

**Kar chie:**
`lib/actions/website.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `bootstrapWebsiteCmsAction`, `getWebsiteCmsDashboardAction`, `createWebsitePostAction`, `updateWebsitePostAction`, `publishWebsitePostAction`, `transitionWebsitePostAction`, `deleteWebsitePostAction`, `upsertWebsitePageAction`, `deleteWebsitePageAction`, `upsertWebsiteSectionAction` ast. Source baraye anjam masooliat-e khod `mapError`, `websiteLog`, `actor`, `requireAuth`, `revalidateContentPaths`, `revalidatePath`, `bootstrapWebsiteCmsAction`, `bootstrapWebsiteCms`, `getWebsiteCmsDashboardAction`, `getWebsiteCmsDashboard`, `createWebsitePostAction`, `createWebsitePost` ra seda mizand va ba import-haye `next/cache`, `@/lib/auth/session`, `@/lib/services/website/bootstrap`, `@/lib/services/website/errors`, `@/lib/services/website/forms/mutations`, `@/lib/services/website/newsletter`, `@/lib/services/website/media/mutations`, `@/lib/services/website/pages/mutations`, `@/lib/services/website/posts/mutations`, `@/lib/services/website/settings/mutations` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`bootstrapWebsiteCmsAction`, `getWebsiteCmsDashboardAction`, `createWebsitePostAction`, `updateWebsitePostAction`, `publishWebsitePostAction`, `transitionWebsitePostAction`, `deleteWebsitePostAction`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website-admin/website-newsletter-manager.tsx`, `components/website-admin/website-qa-dashboard.tsx`, `components/website-admin/website-redirects-manager.tsx`, `components/website-admin/website-campaigns-manager.tsx`, `components/website-admin/website-page-sections-editor.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/cache`, `@/lib/auth/session`, `@/lib/services/website/bootstrap`, `@/lib/services/website/errors`, `@/lib/services/website/forms/mutations`, `@/lib/services/website/newsletter`, `@/lib/services/website/media/mutations`, `@/lib/services/website/pages/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/actions/website.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/api/website.ts`

**Kar chie:**
`lib/api/website.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `requireWebsiteActor`, `websiteErrorResponse` ast. Source baraye anjam masooliat-e khod `requireWebsiteActor`, `auth`, `loadActiveSessionUser`, `websiteErrorResponse` ra seda mizand va ba import-haye `next/server`, `@/auth`, `@/lib/auth/active-user`, `@/lib/services/crm/visibility`, `@/lib/services/website/errors` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`requireWebsiteActor`, `websiteErrorResponse`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/website/forms/submit/route.ts`, `app/api/website/newsletter/subscribe/route.ts`, `app/api/website/analytics/collect/route.ts`, `app/api/website/analytics/consent/route.ts`, `app/api/website/media/upload/route.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/auth`, `@/lib/auth/active-user`, `@/lib/services/crm/visibility`, `@/lib/services/website/errors`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/api/website.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/validations/website.ts`

**Kar chie:**
`lib/validations/website.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `websitePublishStatusSchema`, `websitePostKindSchema`, `websiteLocaleSchema`, `websiteSlugSchema`, `websitePostCreateSchema`, `websitePostUpdateSchema`, `websitePostPublishSchema`, `websitePageUpsertSchema`, `websiteSectionUpsertSchema`, `websiteSeoUpsertSchema` ast. Source baraye anjam masooliat-e khod `array`, `Boolean` ra seda mizand va ba import-haye `zod` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`websitePublishStatusSchema`, `websitePostKindSchema`, `websiteLocaleSchema`, `websiteSlugSchema`, `websitePostCreateSchema`, `websitePostUpdateSchema`, `websitePostPublishSchema`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/gallery-grid.tsx`, `components/website/website-breadcrumb.tsx`, `components/website/website-placeholder-page.tsx`, `components/website/website-hero.tsx`, `components/website/website-cover-placeholder.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`zod`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/validations/website.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `scripts/sync-company-contact.ts`

**Kar chie:**
`scripts/sync-company-contact.ts` script-e operational ast ke entrypoint/call-haye Prisma model/enum definition-ha va `main`, `syncCompanyContactToCms`, `async`, `import`, `disconnect` ra dar source darad. Import-haye `@/lib/services/website/sync-company-contact` neshan midahand script be che service ya runtime-e project vasl mishavad. Run-e an process-level ast, pas output/exit code/cleanup-e connection ra hamin file va service-e farakhani-shode ta'yin mikonand, na UI. Taghir dar command flow ya error handling mitavanad runbook/CI ya dade-ye CMS-i ke script sync/check mikonad ra mostaghiman asar bedahad.

**Tabe va export haye asli:**
`default module contract`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/services/website/sync-company-contact`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `scripts/sync-company-contact.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `scripts/website-qa-links.mjs`

**Kar chie:**
`scripts/website-qa-links.mjs` script-e operational ast ke entrypoint/call-haye Prisma model/enum definition-ha va `check`, `fileURLToPath`, `pageFileFor`, `existsSync`, `file` ra dar source darad. Import-haye `node:fs`, `node:path`, `node:url` neshan midahand script be che service ya runtime-e project vasl mishavad. Run-e an process-level ast, pas output/exit code/cleanup-e connection ra hamin file va service-e farakhani-shode ta'yin mikonand, na UI. Taghir dar command flow ya error handling mitavanad runbook/CI ya dade-ye CMS-i ke script sync/check mikonad ra mostaghiman asar bedahad.

**Tabe va export haye asli:**
`default module contract`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`node:fs`, `node:path`, `node:url`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `scripts/website-qa-links.mjs` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
