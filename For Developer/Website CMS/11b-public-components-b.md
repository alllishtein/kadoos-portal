# Website CMS — public components (b)

In section-ha component-haye source-e vaghei ra ba contract-e specific-e har file tozih midahand.

## `components/website/home/home-page-view.tsx`

**Kar chie:**
`components/website/home/home-page-view.tsx` component-e React ast ke export-haye `HomePageView` ra be consumer-haye website midahad. Source-e component `loader`, `HomePageView`, `getHomeContent`, `resolveOrganizationExtras`, `resolvePageCustomJsonLd`, `getPersonalizedHomeBlocks`, `buildOrganizationJsonLd`, `buildWebSiteJsonLd`, `String` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteHero`, `HomeHeroMedia`, `WebsitePersonalizationBand`, `WebsiteSection`, `HomeIntroVisual`, `HomeGalleryStrip`, `HomeStatsGrid`, `WebsiteCard`, `WebsiteButton` va import-haye `next/link`, `@/components/website/website-button`, `@/components/website/website-card`, `@/components/website/website-hero`, `@/components/website/website-json-ld`, `@/components/website/website-section`, `@/lib/services/website/homepage-loader`, `@/lib/services/website/seo-loader`, `@/lib/services/website/personalization`, `@/lib/website/seo` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`HomePageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/components/website/website-button`, `@/components/website/website-card`, `@/components/website/website-hero`, `@/components/website/website-json-ld`, `@/components/website/website-section`, `@/lib/services/website/homepage-loader`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/home/home-project-card.tsx`

**Kar chie:**
`components/website/home/home-project-card.tsx` component-e React ast ke export-haye `HomeProjectCard` ra be consumer-haye website midahad. Source-e component `HomeProjectCard` ra seda mizand va UI-e khod ra ba `WebsiteCard`, `WebsiteImage` va import-haye `@/lib/website/home-content`, `@/lib/website/home-images`, `@/components/website/website-card`, `@/components/website/website-image` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`HomeProjectCard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/home-content`, `@/lib/website/home-images`, `@/components/website/website-card`, `@/components/website/website-image`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-project-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/home/home-stats-grid.tsx`

**Kar chie:**
`components/website/home/home-stats-grid.tsx` component-e React ast ke export-haye `HomeStatsGrid` ra be consumer-haye website midahad. Source-e component `HomeStatsGrid` ra seda mizand va UI-e khod ra ba `WebsiteStatsGrid` va import-haye `@/lib/website/home-content`, `@/components/website/website-stats-grid` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`HomeStatsGrid`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/home-content`, `@/components/website/website-stats-grid`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-stats-grid.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/index.ts`

**Kar chie:**
`components/website/index.ts` component-e React ast ke export-haye `DynamicPublicForm`, `WebsiteButton`, `WebsiteCard`, `WebsiteContainer`, `WebsiteCtaGroup`, `WebsiteFooter`, `WebsiteHeader`, `WebsiteHero`, `WebsitePlaceholderPage`, `WebsiteSection` ra be consumer-haye website midahad. Source-e component call-e function-e joda peyda nashod ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `./dynamic-public-form`, `./website-button`, `./website-card`, `./website-container`, `./website-hero`, `./website-footer`, `./website-header`, `./website-placeholder-page`, `./website-section`, `./website-shell` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
` DynamicPublicForm `, ` WebsiteButton `, ` WebsiteCard `, ` WebsiteContainer `, ` WebsiteCtaGroup `, ` WebsiteFooter `, ` WebsiteHeader `. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/providers/storage/download.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./dynamic-public-form`, `./website-button`, `./website-card`, `./website-container`, `./website-hero`, `./website-footer`, `./website-header`, `./website-placeholder-page`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/index.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/legal/legal-page-view.tsx`

**Kar chie:**
`components/website/legal/legal-page-view.tsx` component-e React ast ke export-haye `LegalPageView` ra be consumer-haye website midahad. Source-e component `copy`, `LegalPageView`, `String`, `var` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `Link` va import-haye `next/link`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/website/legal-content` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`LegalPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/privacy/page.tsx`, `app/(marketing)/terms/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/website/legal-content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/legal/legal-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/news/news-article-view.tsx`

**Kar chie:**
`components/website/news/news-article-view.tsx` component-e React ast ke export-haye `NewsArticleView` ra be consumer-haye website midahad. Source-e component `NewsArticleView`, `getPublicRelatedNewsArticles`, `getSmartRecommendations`, `buildBreadcrumbJsonLd`, `buildArticleJsonLd`, `var` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteContainer`, `WebsiteArticleCxTools`, `WebsiteSection`, `WebsiteCoverPlaceholder`, `WebsiteArticleBody`, `WebsiteInlineCta`, `WebsiteRelatedArticles`, `WebsiteRecommendationsGrid` va import-haye `@/components/website/website-article-card`, `@/components/website/website-cover-placeholder`, `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-breadcrumb`, `@/components/website/website-container`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/components/website/website-article-cx-tools`, `@/components/website/website-recommendations-grid` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`NewsArticleView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/preview/post/[id]/page.tsx`, `app/(marketing)/news/[slug]/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-article-card`, `@/components/website/website-cover-placeholder`, `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-breadcrumb`, `@/components/website/website-container`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/news/news-article-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/news/news-index-view.tsx`

**Kar chie:**
`components/website/news/news-index-view.tsx` component-e React ast ke export-haye `NewsIndexView` ra be consumer-haye website midahad. Source-e component `NewsIndexView`, `listPublicNewsArticles`, `buildOrganizationJsonLd`, `buildBreadcrumbJsonLd` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteArticleCard`, `WebsitePagination`, `WebsiteConversionBand`, `WebsiteStickyCta` va import-haye `@/components/website/website-article-card`, `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-pagination`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/lib/services/website/public/content`, `@/lib/website/cta-content` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`NewsIndexView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/news/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-article-card`, `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-pagination`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/news/news-index-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/newsletter-unsubscribe-form.tsx`

**Kar chie:**
`components/website/newsletter-unsubscribe-form.tsx` component-e React ast ke export-haye `NewsletterUnsubscribeForm` ra be consumer-haye website midahad. Source-e component `NewsletterUnsubscribeForm`, `useState`, `useTransition`, `startTransition`, `async`, `fetch`, `setMessage`, `setEmail` ra seda mizand va UI-e khod ra ba `WebsiteContainer`, `WebsiteButton` va import-haye `react`, `@/components/website/website-button`, `@/components/website/website-container` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`NewsletterUnsubscribeForm`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/newsletter/unsubscribe/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/components/website/website-button`, `@/components/website/website-container`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/newsletter-unsubscribe-form.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/projects/project-detail-view.tsx`

**Kar chie:**
`components/website/projects/project-detail-view.tsx` component-e React ast ke export-haye `ProjectDetailView` ra be consumer-haye website midahad. Source-e component `categoryLabel`, `ProjectDetailView`, `getSmartRecommendations`, `buildBreadcrumbJsonLd`, `var` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteContainer`, `WebsiteSection`, `WebsiteRecommendationsGrid`, `WebsiteCtaGroup`, `WebsiteStickyCta` va import-haye `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-container`, `@/components/website/website-json-ld`, `@/components/website/website-recommendations-grid`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/lib/services/website/recommendations`, `@/lib/website/projects-content`, `@/lib/website/seo` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ProjectDetailView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/projects/[slug]/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-container`, `@/components/website/website-json-ld`, `@/components/website/website-recommendations-grid`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/lib/services/website/recommendations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/projects/project-detail-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/projects/projects-filter-catalog.tsx`

**Kar chie:**
`components/website/projects/projects-filter-catalog.tsx` component-e React ast ke export-haye `ProjectsFilterCatalog` ra be consumer-haye website midahad. Source-e component `ProjectsFilterCatalog`, `useMemo`, `filterProjectsByCategory`, `setActive`, `var` ra seda mizand va UI-e khod ra ba `ProjectCategoryId`, `WebsiteProjectCard` va import-haye `react`, `@/components/website/website-project-card`, `@/lib/website/projects-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ProjectsFilterCatalog`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/projects/projects-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/components/website/website-project-card`, `@/lib/website/projects-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/projects/projects-filter-catalog.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/projects/projects-page-view.tsx`

**Kar chie:**
`components/website/projects/projects-page-view.tsx` component-e React ast ke export-haye `ProjectsPageView` ra be consumer-haye website midahad. Source-e component `only`, `ProjectsPageView`, `getProjectsContent`, `getFeaturedProjects` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteStatsGrid`, `WebsiteProjectCard`, `ProjectsFilterCatalog`, `WebsiteCtaGroup` va import-haye `@/components/website/projects/projects-filter-catalog`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-project-card`, `@/components/website/website-section`, `@/components/website/website-stats-grid`, `@/lib/services/website/projects-loader`, `@/lib/website/projects-content` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ProjectsPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/projects/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/projects/projects-filter-catalog`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-project-card`, `@/components/website/website-section`, `@/components/website/website-stats-grid`, `@/lib/services/website/projects-loader`, `@/lib/website/projects-content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/projects/projects-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/recruitment-timeline.tsx`

**Kar chie:**
`components/website/recruitment-timeline.tsx` component-e React ast ke export-haye `RecruitmentTimeline` ra be consumer-haye website midahad. Source-e component `RecruitmentTimeline` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `@/lib/website/careers-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`RecruitmentTimeline`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/careers/careers-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/careers-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/recruitment-timeline.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/search/site-search-page-view.tsx`

**Kar chie:**
`components/website/search/site-search-page-view.tsx` component-e React ast ke export-haye `SiteSearchPageView` ra be consumer-haye website midahad. Source-e component `only`, `SiteSearchPageView`, `searchWebsiteContentAdvanced`, `getSmartRecommendations`, `getTrendingSearchQueries`, `recordWebsiteAnalyticsEvent`, `buildWebSiteJsonLd`, `buildBreadcrumbJsonLd`, `encodeURIComponent` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteSiteSearchFormAdvanced`, `WebsiteSiteSearchResults`, `WebsiteRecommendationsGrid`, `WebsiteRecentlyViewedList`, `WebsiteConversionBand` va import-haye `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-site-search-advanced`, `@/components/website/website-site-search`, `@/components/website/website-recently-viewed`, `@/components/website/website-recommendations-grid`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/analytics` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`SiteSearchPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/site-search/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-site-search-advanced`, `@/components/website/website-site-search`, `@/components/website/website-recently-viewed`, `@/components/website/website-recommendations-grid`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/search/site-search-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/service-icon.tsx`

**Kar chie:**
`components/website/service-icon.tsx` component-e React ast ke export-haye `ServiceIcon` ra be consumer-haye website midahad. Source-e component `services`, `ServiceIcon` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `@/lib/website/services-content` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ServiceIcon`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/website-service-card.tsx`, `components/website/services/service-detail-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/services-content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/service-icon.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/services/service-detail-view.tsx`

**Kar chie:**
`components/website/services/service-detail-view.tsx` component-e React ast ke export-haye `ServiceDetailView` ra be consumer-haye website midahad. Source-e component `scopeBullets`, `ServiceDetailView`, `getSmartRecommendations`, `buildBreadcrumbJsonLd`, `var` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteContainer`, `ServiceIcon`, `WebsiteButton`, `WebsiteSection`, `WebsiteRecommendationsGrid`, `WebsiteCtaGroup`, `WebsiteStickyCta` va import-haye `@/components/website/service-icon`, `@/components/website/website-breadcrumb`, `@/components/website/website-button`, `@/components/website/website-hero`, `@/components/website/website-container`, `@/components/website/website-json-ld`, `@/components/website/website-recommendations-grid`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/lib/services/website/services-loader` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ServiceDetailView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/services/[slug]/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/service-icon`, `@/components/website/website-breadcrumb`, `@/components/website/website-button`, `@/components/website/website-hero`, `@/components/website/website-container`, `@/components/website/website-json-ld`, `@/components/website/website-recommendations-grid`, `@/components/website/website-section`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/services/service-detail-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/services/services-page-view.tsx`

**Kar chie:**
`components/website/services/services-page-view.tsx` component-e React ast ke export-haye `ServicesPageView` ra be consumer-haye website midahad. Source-e component `loader`, `ServicesPageView`, `getServicesContent` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteServiceCard`, `WebsiteCtaGroup`, `WebsiteStickyCta` va import-haye `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-service-card`, `@/components/website/website-sticky-cta`, `@/lib/services/website/services-loader` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ServicesPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/services/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-service-card`, `@/components/website/website-sticky-cta`, `@/lib/services/website/services-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/services/services-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-announcement-banner.tsx`

**Kar chie:**
`components/website/website-announcement-banner.tsx` component-e React ast ke export-haye `WebsiteAnnouncementBanner` ra be consumer-haye website midahad. Source-e component `subscribe`, `onStoreChange`, `dismiss`, `WebsiteAnnouncementBanner`, `useSyncExternalStore`, `isBannerDismissed`, `var`, `dismissBanner`, `Event` ra seda mizand va UI-e khod ra ba `Link` va import-haye `next/link`, `react`, `@/lib/services/website/announcements`, `@/lib/website/cx-storage`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteAnnouncementBanner`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-shell.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `react`, `@/lib/services/website/announcements`, `@/lib/website/cx-storage`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-announcement-banner.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-article-card.tsx`

**Kar chie:**
`components/website/website-article-card.tsx` component-e React ast ke export-haye `WebsiteArticleCard`, `WebsiteArticleBody`, `WebsiteRelatedArticles`, `WebsiteArticleCardModel` ra be consumer-haye website midahad. Source-e component `WebsiteArticleCard`, `WebsiteArticleBody`, `WebsiteRelatedArticles`, `var` ra seda mizand va UI-e khod ra ba `WebsiteCard`, `WebsiteCoverPlaceholder`, `Link` va import-haye `next/link`, `@/components/website/website-cover-placeholder`, `@/components/website/website-card`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteArticleCard`, `WebsiteArticleBody`, `WebsiteRelatedArticles`, `WebsiteArticleCardModel`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/blog/blog-article-view.tsx`, `components/website/blog/blog-index-view.tsx`, `components/website/news/news-index-view.tsx`, `components/website/news/news-article-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/components/website/website-cover-placeholder`, `@/components/website/website-card`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-article-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-article-cx-tools.tsx`

**Kar chie:**
`components/website/website-article-cx-tools.tsx` component-e React ast ke export-haye `WebsiteArticleCxTools` ra be consumer-haye website midahad. Source-e component `pages`, `WebsiteArticleCxTools` ra seda mizand va UI-e khod ra ba `WebsiteRecentlyViewedTracker`, `WebsiteFavoriteButton`, `WebsiteShareCenter` va import-haye `@/components/website/website-favorite-button`, `@/components/website/website-recently-viewed`, `@/components/website/website-share-center` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteArticleCxTools`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/blog/blog-article-view.tsx`, `components/website/news/news-article-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-favorite-button`, `@/components/website/website-recently-viewed`, `@/components/website/website-share-center`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-article-cx-tools.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
