# Website CMS — source documentation (05-public-loaders-search)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `lib/services/website/public/content.ts`

**Kar chie:**
`lib/services/website/public/content.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listPublicBlogArticles`, `getPublicBlogArticle`, `getPublicRelatedBlogArticles`, `listPublicNewsArticles`, `getPublicNewsArticle`, `getPublicRelatedNewsArticles`, `getPublicBlogSlugs`, `getPublicNewsSlugs`, `getPublishedPageSections` ast. Source baraye anjam masooliat-e khod `asStringArray`, `formatJalaliFallback`, `Date`, `hasPublishedPosts`, `mapDbPostToBlog`, `mapDbPostToNews`, `listPublicBlogArticles`, `listStaticBlogPage`, `getPublicBlogArticle`, `getStaticBlogArticle`, `getPublicRelatedBlogArticles`, `getStaticRelatedBlog` ra seda mizand va ba import-haye `@/lib/website/pagination`, `@/lib/website/blog-content`, `@/lib/website/news-content`, `@/lib/db/prisma`, `../repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listPublicBlogArticles`, `getPublicBlogArticle`, `getPublicRelatedBlogArticles`, `listPublicNewsArticles`, `getPublicNewsArticle`, `getPublicRelatedNewsArticles`, `getPublicBlogSlugs`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/blog/[slug]/page.tsx`, `app/(marketing)/news/[slug]/page.tsx`, `components/website/blog/blog-article-view.tsx`, `components/website/blog/blog-index-view.tsx`, `components/website/news/news-index-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/pagination`, `@/lib/website/blog-content`, `@/lib/website/news-content`, `@/lib/db/prisma`, `../repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/public/content.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/public/redirects.ts`

**Kar chie:**
`lib/services/website/public/redirects.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `findWebsiteRedirectForPath`, `WEBSITE_REDIRECTS_TAG`, `PublicWebsiteRedirect`, `getPublicWebsiteRedirects` ast. Source baraye anjam masooliat-e khod `unstable_cache`, `async`, `findWebsiteRedirectForPath` ra seda mizand va ba import-haye `next/cache`, `@/lib/db/prisma`, `../repository` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`findWebsiteRedirectForPath`, `WEBSITE_REDIRECTS_TAG`, `PublicWebsiteRedirect`, `getPublicWebsiteRedirects`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/website/redirects/route.ts`, `lib/website/middleware-redirects.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/cache`, `@/lib/db/prisma`, `../repository`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/public/redirects.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/homepage-loader.ts`

**Kar chie:**
`lib/services/website/homepage-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getHomeContent`, `HomeContent` ast. Source baraye anjam masooliat-e khod `getHomeContent`, `loadPublishedPage`, `sectionMap`, `resolveItemsSection`, `listPublicNewsArticles`, `resolveSection` ra seda mizand va ba import-haye `@/lib/website/home-content`, `./public/content`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getHomeContent`, `HomeContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/home-content`, `./public/content`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/homepage-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/about-loader.ts`

**Kar chie:**
`lib/services/website/about-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getAboutContent`, `AboutContent` ast. Source baraye anjam masooliat-e khod `getAboutContent`, `loadPublishedPage`, `sectionMap`, `resolveSection`, `resolveItemsSection` ra seda mizand va ba import-haye `@/lib/website/about-content`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getAboutContent`, `AboutContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/about/about-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/about-content`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/about-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/blog-loader.ts`

**Kar chie:**
`lib/services/website/blog-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listBlogArticles`, `getBlogArticle`, `getRelatedBlogArticles`, `getBlogSlugs` ast. Source baraye anjam masooliat-e khod `fallback` ra seda mizand va ba import-haye `./public/content` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listBlogArticles`, `getBlogArticle`, `getRelatedBlogArticles`, `getBlogSlugs`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./public/content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/blog-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/news-loader.ts`

**Kar chie:**
`lib/services/website/news-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `listNewsArticles`, `getNewsArticle`, `getRelatedNewsArticles`, `getNewsSlugs` ast. Source baraye anjam masooliat-e khod `fallback` ra seda mizand va ba import-haye `./public/content` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`listNewsArticles`, `getNewsArticle`, `getRelatedNewsArticles`, `getNewsSlugs`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./public/content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/news-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/careers-loader.ts`

**Kar chie:**
`lib/services/website/careers-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getCareersContent`, `CareersContent` ast. Source baraye anjam masooliat-e khod `getCareersContent`, `loadPublishedPage`, `sectionMap`, `resolveSection` ra seda mizand va ba import-haye `@/lib/website/careers-content`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getCareersContent`, `CareersContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/careers/careers-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/careers-content`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/careers-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/certificates-loader.ts`

**Kar chie:**
`lib/services/website/certificates-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getCertificatesContent`, `CertificateGroup`, `CertificateItemResolved`, `CertificatesContent` ast. Source baraye anjam masooliat-e khod `resolveCertificateMedia`, `Boolean`, `resolvePublicMediaMany`, `publicMediaUrl`, `getCertificatesContent`, `loadPublishedPage`, `sectionMap`, `resolveItemsSection`, `resolveSection` ra seda mizand va ba import-haye `@/lib/website/certificates-content`, `./media-loader`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getCertificatesContent`, `CertificateGroup`, `CertificateItemResolved`, `CertificatesContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/certificates/certificates-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/certificates-content`, `./media-loader`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/certificates-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/contact-loader.ts`

**Kar chie:**
`lib/services/website/contact-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getContactContent`, `ContactContent` ast. Source baraye anjam masooliat-e khod `getContactContent`, `loadPublishedPage`, `sectionMap`, `resolveSection`, `resolveItemsSection` ra seda mizand va ba import-haye `@/lib/website/contact-content`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getContactContent`, `ContactContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/contact/contact-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/contact-content`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/contact-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/downloads-loader.ts`

**Kar chie:**
`lib/services/website/downloads-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getDownloadsContent`, `DownloadItemResolved`, `DownloadsContent` ast. Source baraye anjam masooliat-e khod `resolveDownloadMedia`, `Boolean`, `resolvePublicMediaMany`, `publicMediaUrl`, `getDownloadsContent`, `loadPublishedPage`, `sectionMap`, `resolveItemsSection`, `resolveSection` ra seda mizand va ba import-haye `@/lib/website/downloads-content`, `./media-loader`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getDownloadsContent`, `DownloadItemResolved`, `DownloadsContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/downloads/downloads-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/downloads-content`, `./media-loader`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/downloads-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/faq-loader.ts`

**Kar chie:**
`lib/services/website/faq-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getFaqContent`, `FaqContent` ast. Source baraye anjam masooliat-e khod `getFaqContent`, `loadPublishedPage`, `sectionMap`, `resolveSection`, `resolveItemsSection` ra seda mizand va ba import-haye `@/lib/website/faq-content`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getFaqContent`, `FaqContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/faq/faq-page-view.tsx`, `lib/website/site-search.ts`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/faq-content`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/faq-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/gallery-loader.ts`

**Kar chie:**
`lib/services/website/gallery-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getGalleryContent`, `GalleryItemResolved`, `GalleryContent` ast. Source baraye anjam masooliat-e khod `URL`, `resolveGalleryMedia`, `Boolean`, `resolvePublicMediaMany`, `publicMediaUrl`, `getGalleryContent`, `loadPublishedPage`, `sectionMap`, `resolveItemsSection`, `resolveSection` ra seda mizand va ba import-haye `@/lib/website/gallery-content`, `./media-loader`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getGalleryContent`, `GalleryItemResolved`, `GalleryContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/gallery/gallery-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/gallery-content`, `./media-loader`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/gallery-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/landing-loader.ts`

**Kar chie:**
`lib/services/website/landing-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getLandingPageContent`, `listPublishedLandingSlugs`, `LandingPageContent` ast. Source baraye anjam masooliat-e khod `slug`, `getLandingPageContent`, `loadPublishedPage`, `sectionMap`, `resolveSection`, `listPublishedLandingSlugs` ra seda mizand va ba import-haye `@/lib/db/prisma`, `./repository`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getLandingPageContent`, `listPublishedLandingSlugs`, `LandingPageContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/lp/[slug]/page.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `./repository`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/landing-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/projects-loader.ts`

**Kar chie:**
`lib/services/website/projects-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getProjectsContent`, `getPublicProjects`, `getPublicProjectSlugs`, `getPublicProjectBySlug`, `ProjectsContent` ast. Source baraye anjam masooliat-e khod `getProjectsContent`, `loadPublishedPage`, `sectionMap`, `resolveItemsSection`, `resolveSection`, `getPublicProjects`, `filterProjectsByCategory`, `getFeaturedProjects`, `getPublicProjectSlugs`, `getPublicProjectBySlug` ra seda mizand va ba import-haye `@/lib/website/projects-content`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getProjectsContent`, `getPublicProjects`, `getPublicProjectSlugs`, `getPublicProjectBySlug`, `ProjectsContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/sitemap.ts`, `app/(marketing)/projects/[slug]/page.tsx`, `components/website/projects/projects-page-view.tsx`, `lib/website/site-search.ts`, `lib/services/website/recommendations.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/projects-content`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/projects-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/services-loader.ts`

**Kar chie:**
`lib/services/website/services-loader.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getServicesContent`, `getPublicServiceSlugs`, `getPublicServiceBySlug`, `ServicesContent` ast. Source baraye anjam masooliat-e khod `getServicesContent`, `loadPublishedPage`, `sectionMap`, `resolveSection`, `resolveItemsSection`, `getPublicServiceSlugs`, `getPublicServiceBySlug` ra seda mizand va ba import-haye `@/lib/website/services-content`, `./resolve` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getServicesContent`, `getPublicServiceSlugs`, `getPublicServiceBySlug`, `ServicesContent`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/sitemap.ts`, `app/(marketing)/services/compare/page.tsx`, `app/(marketing)/services/[slug]/page.tsx`, `components/website/services/service-detail-view.tsx`, `components/website/services/services-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/services-content`, `./resolve`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/services-loader.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/personalization.ts`

**Kar chie:**
`lib/services/website/personalization.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getPersonalizedHomeBlocks`, `VisitorKind`, `PersonalizedHomeBlocks` ast. Source baraye anjam masooliat-e khod `cookies`, `getPersonalizedHomeBlocks`, `getSmartRecommendations`, `publishedVisibleWhere` ra seda mizand va ba import-haye `@/lib/services/website/recommendations`, `@/lib/services/website/repository`, `@/lib/db/prisma` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getPersonalizedHomeBlocks`, `VisitorKind`, `PersonalizedHomeBlocks`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-personalization-band.tsx`, `components/website/home/home-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/services/website/recommendations`, `@/lib/services/website/repository`, `@/lib/db/prisma`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/personalization.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/recommendations.ts`

**Kar chie:**
`lib/services/website/recommendations.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `getSmartRecommendations`, `getTrendingContentPaths`, `getFeaturedPublishedPosts`, `RecommendationItem`, `RecommendationBundle` ast. Source baraye anjam masooliat-e khod `projects`, `overlapScore`, `Set`, `getSmartRecommendations`, `listPublicBlogArticles`, `listPublicNewsArticles`, `getServicesContent`, `getProjectsContent`, `getTrendingContentPaths`, `Date`, `getFeaturedPublishedPosts` ra seda mizand va ba import-haye `@/lib/services/website/public/content`, `@/lib/services/website/projects-loader`, `@/lib/services/website/services-loader`, `@/lib/services/website/repository`, `@/lib/db/prisma` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`getSmartRecommendations`, `getTrendingContentPaths`, `getFeaturedPublishedPosts`, `RecommendationItem`, `RecommendationBundle`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-recommendations-grid.tsx`, `components/website/projects/project-detail-view.tsx`, `components/website/blog/blog-article-view.tsx`, `components/website/search/site-search-page-view.tsx`, `components/website/news/news-article-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/services/website/public/content`, `@/lib/services/website/projects-loader`, `@/lib/services/website/services-loader`, `@/lib/services/website/repository`, `@/lib/db/prisma`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/recommendations.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `lib/services/website/public-search.ts`

**Kar chie:**
`lib/services/website/public-search.ts` module-e domain/helper-e Website CMS ast ke surface-e actual-ash `searchWebsiteContentAdvanced`, `autocompleteWebsiteSearch`, `getTrendingSearchQueries`, `getSearchSuggestions`, `AutocompleteItem`, `SearchSuggestionBundle` ast. Source baraye anjam masooliat-e khod `search`, `normalizeLocal`, `normalize`, `levenshtein`, `fuzzyScore`, `searchWebsiteContentAdvanced`, `searchWebsiteContent`, `getWebsiteSearchIndex`, `autocompleteWebsiteSearch`, `getTrendingSearchQueries`, `Date`, `getSearchSuggestions` ra seda mizand va ba import-haye `@/lib/db/prisma`, `@/lib/website/site-search` contract-e data, validation, cache, storage, ya service-e bala-dast ra estefade mikonad. In export-ha entrypoint-haye real-e consumer-haye repository hastand; behavior-e file az badan-e source va dependency-haye nam-borde miayad, na az yek placeholder-e UI. Taghir dar return shape, filter, URL, ya side effect-e in module caller-haye website/admin ra asar midehad, pas policy-e permission, publish-state, locale, ya privacy bayad dar hamin chain-e dependency hifz shavad.

**Tabe va export haye asli:**
`searchWebsiteContentAdvanced`, `autocompleteWebsiteSearch`, `getTrendingSearchQueries`, `getSearchSuggestions`, `AutocompleteItem`, `SearchSuggestionBundle`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/api/website/search/suggest/route.ts`, `components/website/search/site-search-page-view.tsx`, `lib/services/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/db/prisma`, `@/lib/website/site-search`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `lib/services/website/public-search.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
