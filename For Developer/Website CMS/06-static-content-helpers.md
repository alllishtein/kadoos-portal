# Website CMS — source documentation (06-static-content-helpers)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `lib/website/about-content.ts`

**Kar chie:**
`lib/website/about-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `AboutHeroContent`, `AboutStoryContent`, `AboutTimelineItem`, `AboutMissionVision`, `AboutValueItem`, `AboutPhilosophyContent`, `AboutManagementContent`, `AboutMilestoneItem`, `aboutHero`, `aboutStory` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`AboutHeroContent`, `AboutStoryContent`, `AboutTimelineItem`, `AboutMissionVision`, `AboutValueItem`, `AboutPhilosophyContent`, `AboutManagementContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-timeline.tsx`, `lib/services/website/content-seed.ts`, `lib/services/website/about-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/about-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/blog-content.ts`

**Kar chie:**
`lib/website/blog-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getBlogArticle`, `getBlogSlugs`, `getRelatedBlogArticles`, `listBlogArticlesPage`, `getBlogDetailPath`, `BlogArticle`, `BlogHeroContent`, `BLOG_PAGE_SIZE`, `blogHero`, `websiteBlogArticles` ast. Source baraye anjam masooliat-e khod `articles`, `getBlogArticle`, `getBlogSlugs`, `getRelatedBlogArticles`, `Boolean`, `listBlogArticlesPage`, `paginateItems`, `getBlogDetailPath` ra seda mizand va ba import-haye `@/lib/website/pagination` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getBlogArticle`, `getBlogSlugs`, `getRelatedBlogArticles`, `listBlogArticlesPage`, `getBlogDetailPath`, `BlogArticle`, `BlogHeroContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/blog/blog-article-view.tsx`, `components/website/blog/blog-index-view.tsx`, `lib/services/website/bootstrap.ts`, `lib/services/website/public/content.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/pagination`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/blog-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/careers-content.ts`

**Kar chie:**
`lib/website/careers-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `CareersHeroContent`, `CareerWhyItem`, `CareerCultureItem`, `CareerBenefitItem`, `RecruitmentStep`, `careersHero`, `careersWhy`, `careersCulture`, `careersBenefits`, `careersProcess` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`CareersHeroContent`, `CareerWhyItem`, `CareerCultureItem`, `CareerBenefitItem`, `RecruitmentStep`, `careersHero`, `careersWhy`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/career-benefit-card.tsx`, `components/website/recruitment-timeline.tsx`, `lib/services/website/content-seed.ts`, `lib/services/website/careers-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/careers-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/certificates-content.ts`

**Kar chie:**
`lib/website/certificates-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `CertificateItem`, `CertificatesHeroContent`, `certificatesHero`, `certificatesIntro`, `websiteCertificates`, `certificatesFinalCta` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`CertificateItem`, `CertificatesHeroContent`, `certificatesHero`, `certificatesIntro`, `websiteCertificates`, `certificatesFinalCta`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/certificate-card.tsx`, `lib/services/website/content-seed.ts`, `lib/services/website/certificates-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/certificates-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/contact-content.ts`

**Kar chie:**
`lib/website/contact-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `ContactHeroContent`, `ContactOfficeInfo`, `ContactMethodItem`, `ContactCardItem`, `ContactMapContent`, `ContactHoursItem`, `contactHero`, `contactOffice`, `contactMethods`, `contactCards` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye `@/lib/constants/company` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`ContactHeroContent`, `ContactOfficeInfo`, `ContactMethodItem`, `ContactCardItem`, `ContactMapContent`, `ContactHoursItem`, `contactHero`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/contact-card.tsx`, `lib/services/website/content-seed.ts`, `lib/services/website/sync-company-contact.ts`, `lib/services/website/contact-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/constants/company`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/contact-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/contextual-cta.ts`

**Kar chie:**
`lib/website/contextual-cta.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `contextualCtaForPath`, `ContextualCta` ast. Source baraye anjam masooliat-e khod `experience`, `contextualCtaForPath` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`contextualCtaForPath`, `ContextualCta`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-contextual-cta.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/contextual-cta.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/cta-content.ts`

**Kar chie:**
`lib/website/cta-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `websiteConversionCta` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`websiteConversionCta`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-footer.tsx`, `components/website/blog/blog-index-view.tsx`, `components/website/search/site-search-page-view.tsx`, `components/website/news/news-index-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/cta-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/cx-storage.ts`

**Kar chie:**
`lib/website/cx-storage.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listRecentlyViewed`, `pushRecentlyViewed`, `listFavorites`, `isFavorite`, `toggleFavorite`, `listCompareServiceSlugs`, `toggleCompareService`, `clearCompareServices`, `isBannerDismissed`, `dismissBanner` ast. Source baraye anjam masooliat-e khod `helpers`, `listRecentlyViewed`, `readCachedJson`, `pushRecentlyViewed`, `Date`, `writeCachedJson`, `listFavorites`, `isFavorite`, `toggleFavorite`, `listCompareServiceSlugs`, `toggleCompareService`, `clearCompareServices` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listRecentlyViewed`, `pushRecentlyViewed`, `listFavorites`, `isFavorite`, `toggleFavorite`, `listCompareServiceSlugs`, `toggleCompareService`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-service-compare-toggle.tsx`, `components/website/website-favorite-button.tsx`, `components/website/website-favorites-page.tsx`, `components/website/website-recently-viewed.tsx`, `components/website/website-announcement-banner.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/cx-storage.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/downloads-content.ts`

**Kar chie:**
`lib/website/downloads-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getDownloadsByCategory`, `DownloadCategoryId`, `DownloadItem`, `DownloadCategoryGroup`, `DownloadsHeroContent`, `downloadsHero`, `downloadCategories`, `websiteDownloads`, `downloadsFinalCta` ast. Source baraye anjam masooliat-e khod `getDownloadsByCategory` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getDownloadsByCategory`, `DownloadCategoryId`, `DownloadItem`, `DownloadCategoryGroup`, `DownloadsHeroContent`, `downloadsHero`, `downloadCategories`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/download-card.tsx`, `components/website/downloads/downloads-page-view.tsx`, `lib/services/website/content-seed.ts`, `lib/services/website/downloads-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/downloads-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/faq-content.ts`

**Kar chie:**
`lib/website/faq-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `FaqCategoryId`, `FaqItem`, `FaqCategory`, `FaqHeroContent`, `faqHero`, `faqCategories`, `faqFinalCta` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`FaqCategoryId`, `FaqItem`, `FaqCategory`, `FaqHeroContent`, `faqHero`, `faqCategories`, `faqFinalCta`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-faq.tsx`, `lib/services/website/faq-loader.ts`, `lib/services/website/content-seed.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/faq-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/gallery-content.ts`

**Kar chie:**
`lib/website/gallery-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `filterGalleryByCategory`, `GalleryCategoryId`, `GalleryItem`, `GalleryCategoryFilter`, `GalleryHeroContent`, `galleryHero`, `galleryCategories`, `websiteGallery`, `galleryFinalCta` ast. Source baraye anjam masooliat-e khod `filterGalleryByCategory` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`filterGalleryByCategory`, `GalleryCategoryId`, `GalleryItem`, `GalleryCategoryFilter`, `GalleryHeroContent`, `galleryHero`, `galleryCategories`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/gallery-grid.tsx`, `lib/services/website/gallery-loader.ts`, `lib/services/website/content-seed.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/gallery-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/hero-webgl-gate.ts`

**Kar chie:**
`lib/website/hero-webgl-gate.ts` helper-e client-side baraye Home hero WebGL ast. `shouldSkipHeroWebgl` gate-haye stricter-e building hero ra check mikonad: reduced-motion, width&lt;1024, saveData, deviceMemory≤8. `canUseHeroOrbitControls` faghat `(pointer: fine)` ra true midahad ta touch scroll fight nakonad. `scheduleIdle` `requestIdleCallback` (ba timeout) ya `setTimeout(0)` ra baraye lazy mount schedule mikonad. Hich Three.js import nadarad — faghat gate/scheduling.

**Tabe va export haye asli:**
`NavigatorWithDeviceMemory`, `shouldSkipHeroWebgl`, `canUseHeroOrbitControls`, `scheduleIdle`.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-hero-atmosphere-overlay.tsx`. Taghir threshold mostaghiman mount/skip-e WebGL va orbit ra asar midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad (browser globals).

**Noktee mohem:**
Gate logic bayad ba `docs/features/website/homepage-hero-building-3d-2026-08-01.md` sync bemanad. Scene-haye sangin-tar az wireframe bayad threshold-e sakhttari dashte bashand.

---

## `lib/website/hero-building.ts`

**Kar chie:**
`lib/website/hero-building.ts` geometry/scene factory-e procedural industrial building baraye Home hero ast. Stage group-ha (foundation/frame/floors/walls/roof/scaffolding) ra az box + EdgesGeometry/line accents misazad; `applyConstructionProgress` reveal Y/opacity ra bar asas 0..1 progress update mikonad; `createHeroBuildingScene` / `disposeHeroBuilding` lifecycle WebGL ra manage mikonad. Runtime `import('three')` injast nist — caller dynamic import mikonad.

**Tabe va export haye asli:**
`HeroBuildingHandles`, `ConstructionStageGroups`, `applyConstructionProgress`, `createHeroBuildingScene`, `disposeHeroBuilding`, `CONSTRUCTION_MS`.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-hero-atmosphere-overlay.tsx`. Taghir geometry/dispose mostaghiman hero WebGL render/leak behavior ra asar midahad.

**Vabastegi ha:**
`three` (type-only imports + runtime object az caller).

**Noktee mohem:**
Dispose roye unmount elzami ast. Budget: unlit materials, no shadows/PBR, DPR cap dar overlay.

---

## `lib/website/structural-bay.ts`

**Kar chie:**
`lib/website/structural-bay.ts` geometry/scene factory-e Structural Bay wireframe-e legacy ast. Az overlay demote shode — file baraye reference/reuse-e ehtemali negah dashte shode vali production UI import nemikonad. Building hero dar `hero-building.ts` ast.

**Tabe va export haye asli:**
`buildStructuralBayGeometry`, `createStructuralBayScene`, `disposeStructuralBay`.

**Kojaha estefade mishe va che asari dare:**
Filan caller-e production nadarad (demoted). Agar mid-tier WebGL dobare darkhast shod, mitavan overlay ra conditional wire kard.

**Vabastegi ha:**
`three` (type-only imports + runtime object az caller).

**Noktee mohem:**
Dispose pattern haman `hero-building` ra follow mikonad.

---

## `lib/website/home-content.ts`

**Kar chie:**
`lib/website/home-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `HomeHeroContent`, `HomeIntroContent`, `HomeStatItem`, `HomeServiceItem`, `HomeProjectItem`, `HomeWhyItem`, `HomeNewsItem`, `HomeFaqItem`, `homeHero`, `homeIntro` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`HomeHeroContent`, `HomeIntroContent`, `HomeStatItem`, `HomeServiceItem`, `HomeProjectItem`, `HomeWhyItem`, `HomeNewsItem`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-faq-accordion.tsx`, `components/website/home/home-project-card.tsx`, `components/website/home/home-stats-grid.tsx`, `lib/services/website/content-seed.ts`, `lib/services/website/homepage-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/home-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/home-images.ts`

**Kar chie:**
`lib/website/home-images.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `HomeImage`, `HOME_HERO_IMAGE`, `HOME_INTRO_IMAGES`, `HOME_GALLERY_IMAGES`, `HOME_PROJECT_IMAGES` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`HomeImage`, `HOME_HERO_IMAGE`, `HOME_INTRO_IMAGES`, `HOME_GALLERY_IMAGES`, `HOME_PROJECT_IMAGES`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-hero-media.tsx`, `components/website/home/home-gallery-strip.tsx`, `components/website/home/home-project-card.tsx`, `components/website/home/home-intro-visual.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/home-images.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/legal-content.ts`

**Kar chie:**
`lib/website/legal-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `LegalSection`, `LegalPageContent`, `privacyPageContent`, `termsPageContent` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`LegalSection`, `LegalPageContent`, `privacyPageContent`, `termsPageContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/privacy/page.tsx`, `app/(marketing)/terms/page.tsx`, `components/website/legal/legal-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/legal-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/log.ts`

**Kar chie:**
`lib/website/log.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `websiteLog` ast. Source baraye anjam masooliat-e khod `websiteLog`, `Date` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`websiteLog`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/sitemap.ts`, `app/api/health/route.ts`, `lib/actions/website.ts`, `lib/services/website/newsletter.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/log.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/maintenance-env.ts`

**Kar chie:**
`lib/website/maintenance-env.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `isWebsiteMaintenanceEnvEnabled`, `getWebsiteMaintenanceEnvMessage` ast. Source baraye anjam masooliat-e khod `flag`, `isWebsiteMaintenanceEnvEnabled`, `getWebsiteMaintenanceEnvMessage` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`isWebsiteMaintenanceEnvEnabled`, `getWebsiteMaintenanceEnvMessage`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/robots.ts`, `app/api/health/route.ts`, `lib/services/website/maintenance.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/maintenance-env.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/middleware-redirects.ts`

**Kar chie:**
`lib/website/middleware-redirects.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `lookupWebsiteRedirect` ast. Source baraye anjam masooliat-e khod `lookupWebsiteRedirect`, `fetch` ra seda mizand va ba import-haye `@/lib/services/website/public/redirects` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`lookupWebsiteRedirect`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/services/website/public/redirects`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/middleware-redirects.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/nav.ts`

**Kar chie:**
`lib/website/nav.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `WebsiteNavLink`, `WEBSITE_PRIMARY_NAV`, `WEBSITE_MORE_NAV`, `WEBSITE_FOOTER_COMPANY`, `WEBSITE_FOOTER_CONTENT`, `WEBSITE_FOOTER_CONNECT`, `WEBSITE_ALL_NAV` ast. Source baraye anjam masooliat-e khod `nav` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`WebsiteNavLink`, `WEBSITE_PRIMARY_NAV`, `WEBSITE_MORE_NAV`, `WEBSITE_FOOTER_COMPANY`, `WEBSITE_FOOTER_CONTENT`, `WEBSITE_FOOTER_CONNECT`, `WEBSITE_ALL_NAV`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-header.tsx`, `components/website/website-footer.tsx`, `lib/services/website/content-seed.ts`, `lib/services/website/menu-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/nav.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/news-content.ts`

**Kar chie:**
`lib/website/news-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getNewsArticle`, `getNewsSlugs`, `getRelatedNewsArticles`, `listNewsArticlesPage`, `filterNewsByCategory`, `getNewsDetailPath`, `NewsCategoryId`, `NewsArticle`, `NewsCategoryFilter`, `NewsHeroContent` ast. Source baraye anjam masooliat-e khod `announcements`, `getNewsArticle`, `getNewsSlugs`, `getRelatedNewsArticles`, `Boolean`, `listNewsArticlesPage`, `paginateItems`, `filterNewsByCategory`, `getNewsDetailPath` ra seda mizand va ba import-haye `@/lib/website/pagination` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getNewsArticle`, `getNewsSlugs`, `getRelatedNewsArticles`, `listNewsArticlesPage`, `filterNewsByCategory`, `getNewsDetailPath`, `NewsCategoryId`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/news/news-index-view.tsx`, `components/website/news/news-article-view.tsx`, `lib/services/website/bootstrap.ts`, `lib/services/website/public/content.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/pagination`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/news-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/pagination.ts`

**Kar chie:**
`lib/website/pagination.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `paginateItems`, `PaginationResult`, `WebsiteCoverPlaceholder` ast. Source baraye anjam masooliat-e khod call-e function-e joda peyda nashod ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`paginateItems`, `PaginationResult`, `WebsiteCoverPlaceholder`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-pagination.tsx`, `lib/website/news-content.ts`, `lib/website/blog-content.ts`, `lib/services/website/public/content.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/pagination.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/projects-content.ts`

**Kar chie:**
`lib/website/projects-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getProjectDetailPath`, `filterProjectsByCategory`, `getFeaturedProjects`, `ProjectCategoryId`, `WebsiteProjectItem`, `ProjectCategoryFilter`, `ProjectsHeroContent`, `ProjectStatItem`, `projectsHero`, `projectCategories` ast. Source baraye anjam masooliat-e khod `getProjectDetailPath`, `filterProjectsByCategory`, `getFeaturedProjects` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getProjectDetailPath`, `filterProjectsByCategory`, `getFeaturedProjects`, `ProjectCategoryId`, `WebsiteProjectItem`, `ProjectCategoryFilter`, `ProjectsHeroContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-project-card.tsx`, `components/website/projects/projects-filter-catalog.tsx`, `components/website/projects/projects-page-view.tsx`, `components/website/projects/project-detail-view.tsx`, `lib/services/website/projects-loader.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/projects-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/routes.ts`

**Kar chie:**
`lib/website/routes.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `isMarketingPath`, `isWebsitePublicPath`, `MARKETING_PATHS`, `MARKETING_PREFIXES` ast. Source baraye anjam masooliat-e khod `middleware`, `isMarketingPath`, `redirect`, `isWebsitePublicPath`, `APIs` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`isMarketingPath`, `isWebsitePublicPath`, `MARKETING_PATHS`, `MARKETING_PREFIXES`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/website/seo-console.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/routes.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/seo.ts`

**Kar chie:**
`lib/website/seo.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getWebsiteOrigin`, `toAbsoluteUrl`, `buildWebsiteMetadata`, `buildArticleJsonLd`, `buildFaqPageJsonLd`, `buildOrganizationJsonLd`, `buildWebSiteJsonLd`, `buildBreadcrumbJsonLd`, `getWebsiteSitemapEntries`, `WebsitePageMetaInput` ast. Source baraye anjam masooliat-e khod `getWebsiteOrigin`, `toAbsoluteUrl`, `routes`, `buildWebsiteMetadata`, `String`, `buildArticleJsonLd`, `buildFaqPageJsonLd`, `buildOrganizationJsonLd`, `buildWebSiteJsonLd`, `buildBreadcrumbJsonLd`, `getWebsiteSitemapEntries` ra seda mizand va ba import-haye `next` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getWebsiteOrigin`, `toAbsoluteUrl`, `buildWebsiteMetadata`, `buildArticleJsonLd`, `buildFaqPageJsonLd`, `buildOrganizationJsonLd`, `buildWebSiteJsonLd`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/robots.ts`, `app/sitemap.ts`, `app/layout.tsx`, `app/(marketing)/privacy/page.tsx`, `app/(marketing)/projects/[slug]/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/seo.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/services-content.ts`

**Kar chie:**
`lib/website/services-content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getServiceDetailPath`, `ServiceIconId`, `WebsiteServiceItem`, `ServicesHeroContent`, `servicesHero`, `servicesIntro`, `websiteServices`, `servicesMethod`, `servicesFinalCta` ast. Source baraye anjam masooliat-e khod `getServiceDetailPath` ra seda mizand va ba import-haye import-e runtime-e mostaghim nadarad contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getServiceDetailPath`, `ServiceIconId`, `WebsiteServiceItem`, `ServicesHeroContent`, `servicesHero`, `servicesIntro`, `websiteServices`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/service-icon.tsx`, `components/website/website-service-compare-view.tsx`, `components/website/website-service-card.tsx`, `components/website/services/service-detail-view.tsx`, `lib/services/website/content-seed.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/services-content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/website/site-search.ts`

**Kar chie:**
`lib/website/site-search.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `normalize`, `buildWebsiteSearchIndex`, `getWebsiteSearchIndex`, `searchWebsiteContent`, `WebsiteSearchType`, `WebsiteSearchDocument`, `WebsiteSearchResult` ast. Source baraye anjam masooliat-e khod `normalize`, `loaders`, `buildWebsiteSearchIndex`, `listPublicBlogArticles`, `listPublicNewsArticles`, `getServicesContent`, `getProjectsContent`, `getFaqContent`, `getWebsiteSearchIndex`, `searchWebsiteContent` ra seda mizand va ba import-haye `@/lib/services/website/public/content`, `@/lib/services/website/faq-loader`, `@/lib/services/website/projects-loader`, `@/lib/services/website/services-loader` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`normalize`, `buildWebsiteSearchIndex`, `getWebsiteSearchIndex`, `searchWebsiteContent`, `WebsiteSearchType`, `WebsiteSearchDocument`, `WebsiteSearchResult`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-site-search.tsx`, `lib/services/website/public-search.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/services/website/public/content`, `@/lib/services/website/faq-loader`, `@/lib/services/website/projects-loader`, `@/lib/services/website/services-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/website/site-search.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
