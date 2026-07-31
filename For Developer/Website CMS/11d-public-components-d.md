# Website CMS — public components (d)

In section-ha component-haye source-e vaghei ra ba contract-e specific-e har file tozih midahand.

## `components/website/website-newsletter-form.tsx`

**Kar chie:**
`components/website/website-newsletter-form.tsx` component-e React ast ke export-haye `WebsiteNewsletterForm` ra be consumer-haye website midahad. Source-e component `WebsiteNewsletterForm`, `useTransition`, `useState`, `FormData`, `startTransition`, `async`, `fetch`, `String`, `setStatus`, `setMessage` ra seda mizand va UI-e khod ra ba `WebsiteButton` va import-haye `react`, `@/components/website/website-button` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteNewsletterForm`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-footer.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/components/website/website-button`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-newsletter-form.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-not-found-view.tsx`

**Kar chie:**
`components/website/website-not-found-view.tsx` component-e React ast ke export-haye `WebsiteNotFoundView` ra be consumer-haye website midahad. Source-e component `WebsiteNotFoundView` ra seda mizand va UI-e khod ra ba `Link` va import-haye `next/link` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteNotFoundView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/not-found.tsx`, `app/(marketing)/not-found.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-not-found-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-pagination.tsx`

**Kar chie:**
`components/website/website-pagination.tsx` component-e React ast ke export-haye `WebsitePagination` ra be consumer-haye website midahad. Source-e component `pageHref`, `indexes`, `WebsitePagination` ra seda mizand va UI-e khod ra ba `Link` va import-haye `next/link`, `@/lib/website/pagination`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsitePagination`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/blog/blog-index-view.tsx`, `components/website/news/news-index-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/lib/website/pagination`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-pagination.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-personalization-band.tsx`

**Kar chie:**
`components/website/website-personalization-band.tsx` component-e React ast ke export-haye `WebsitePersonalizationBand` ra be consumer-haye website midahad. Source-e component `subscribe`, `readVisitorKind`, `URLSearchParams`, `Number`, `String`, `ctaFor`, `encodeURIComponent`, `only`, `WebsitePersonalizationBand`, `useSyncExternalStore`, `var` ra seda mizand va UI-e khod ra ba `Link` va import-haye `next/link`, `react`, `@/lib/services/website/personalization` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsitePersonalizationBand`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `react`, `@/lib/services/website/personalization`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-personalization-band.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-placeholder-page.tsx`

**Kar chie:**
`components/website/website-placeholder-page.tsx` component-e React ast ke export-haye `WebsitePlaceholderPage` ra be consumer-haye website midahad. Source-e component `WebsitePlaceholderPage` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteCard` va import-haye `./website-breadcrumb`, `./website-hero`, `./website-section`, `./website-card` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsitePlaceholderPage`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./website-breadcrumb`, `./website-hero`, `./website-section`, `./website-card`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-placeholder-page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-project-card.tsx`

**Kar chie:**
`components/website/website-project-card.tsx` component-e React ast ke export-haye `WebsiteProjectCard` ra be consumer-haye website midahad. Source-e component `WebsiteProjectCard` ra seda mizand va UI-e khod ra ba `WebsiteButton`, `WebsiteCard` va import-haye `@/components/website/website-button`, `@/components/website/website-card`, `@/lib/website/projects-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteProjectCard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/projects/projects-filter-catalog.tsx`, `components/website/projects/projects-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-button`, `@/components/website/website-card`, `@/lib/website/projects-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-project-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-recently-viewed.tsx`

**Kar chie:**
`components/website/website-recently-viewed.tsx` component-e React ast ke export-haye `WebsiteRecentlyViewedTracker`, `WebsiteRecentlyViewedList` ra be consumer-haye website midahad. Source-e component `subscribe`, `onStoreChange`, `WebsiteRecentlyViewedTracker`, `useEffect`, `pushRecentlyViewed`, `Event`, `WebsiteRecentlyViewedList`, `useSyncExternalStore` ra seda mizand va UI-e khod ra ba `Link` va import-haye `react`, `next/link`, `@/lib/website/cx-storage` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteRecentlyViewedTracker`, `WebsiteRecentlyViewedList`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/favorites/page.tsx`, `components/website/website-article-cx-tools.tsx`, `components/website/index.ts`, `components/website/search/site-search-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/link`, `@/lib/website/cx-storage`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-recently-viewed.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-recommendations-grid.tsx`

**Kar chie:**
`components/website/website-recommendations-grid.tsx` component-e React ast ke export-haye `WebsiteRecommendationsGrid` ra be consumer-haye website midahad. Source-e component `grid`, `WebsiteRecommendationsGrid` ra seda mizand va UI-e khod ra ba `Link` va import-haye `next/link`, `@/lib/services/website/recommendations` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteRecommendationsGrid`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/projects/project-detail-view.tsx`, `components/website/blog/blog-article-view.tsx`, `components/website/search/site-search-page-view.tsx`, `components/website/news/news-article-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/lib/services/website/recommendations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-recommendations-grid.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-section.tsx`

**Kar chie:**
`components/website/website-section.tsx` component-e React ast ke export-haye `WebsiteSection` ra be consumer-haye website midahad. Source-e component `bleed`, `var`, `WebsiteSection` ra seda mizand va UI-e khod ra ba `HTMLElement`, `WebsiteContainer` va import-haye `react`, `@/lib/utils/cn`, `./website-container` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteSection`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/lp/[slug]/page.tsx`, `components/website/website-conversion-band.tsx`, `components/website/website-placeholder-page.tsx`, `components/website/index.ts`, `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/lib/utils/cn`, `./website-container`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-section.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-service-card.tsx`

**Kar chie:**
`components/website/website-service-card.tsx` component-e React ast ke export-haye `WebsiteServiceCard` ra be consumer-haye website midahad. Source-e component `WebsiteServiceCard` ra seda mizand va UI-e khod ra ba `ServiceIcon`, `WebsiteServiceCompareToggle`, `WebsiteButton`, `WebsiteCard` va import-haye `@/components/website/service-icon`, `@/components/website/website-button`, `@/components/website/website-card`, `@/components/website/website-service-compare-toggle`, `@/lib/website/services-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteServiceCard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/services/services-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/service-icon`, `@/components/website/website-button`, `@/components/website/website-card`, `@/components/website/website-service-compare-toggle`, `@/lib/website/services-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-service-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-service-compare-toggle.tsx`

**Kar chie:**
`components/website/website-service-compare-toggle.tsx` component-e React ast ke export-haye `WebsiteServiceCompareToggle` ra be consumer-haye website midahad. Source-e component `subscribe`, `WebsiteServiceCompareToggle`, `useSyncExternalStore`, `toggleCompareService`, `Event` ra seda mizand va UI-e khod ra ba `Link` va import-haye `react`, `next/link`, `@/lib/website/cx-storage`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteServiceCompareToggle`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-service-card.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/link`, `@/lib/website/cx-storage`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-service-compare-toggle.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-service-compare-view.tsx`

**Kar chie:**
`components/website/website-service-compare-view.tsx` component-e React ast ke export-haye `WebsiteServiceCompareView` ra be consumer-haye website midahad. Source-e component `comparison`, `WebsiteServiceCompareView`, `Boolean`, `var` ra seda mizand va UI-e khod ra ba `Link`, `WebsiteShareCenter` va import-haye `@/lib/website/services-content`, `next/link`, `@/components/website/website-share-center` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteServiceCompareView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/services/compare/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/services-content`, `next/link`, `@/components/website/website-share-center`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-service-compare-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-share-center.tsx`

**Kar chie:**
`components/website/website-share-center.tsx` component-e React ast ke export-haye `WebsiteShareCenter` ra be consumer-haye website midahad. Source-e component `intents`, `WebsiteShareCenter`, `useState`, `useMemo`, `encodeURIComponent`, `nativeShare`, `copy`, `setCopied`, `setTimeout` ra seda mizand va UI-e khod ra ba `Button` va import-haye `react`, `@/components/ui/button`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteShareCenter`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-service-compare-view.tsx`, `components/website/website-article-cx-tools.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/components/ui/button`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-share-center.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-shell.tsx`

**Kar chie:**
`components/website/website-shell.tsx` component-e React ast ke export-haye `WebsiteShell` ra be consumer-haye website midahad. Source-e component `and`, `WebsiteShell`, `getCurrentUser`, `canAccessWebsiteCmsAsync`, `getPublicNavigation`, `getPublicFooterMenus`, `getWebsiteMaintenanceState`, `listActiveAnnouncements` ra seda mizand va UI-e khod ra ba `WebsiteSkipLink`, `WebsiteAnnouncementBanner`, `WebsiteAnalyticsBeacon`, `WebsiteHeader`, `WebsiteMaintenanceView`, `WebsiteContextualCta`, `WebsiteFooter`, `WebsiteSupportWidget` va import-haye `react`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/maintenance`, `@/lib/services/website/menu-loader`, `@/lib/services/website/announcements`, `./website-analytics-beacon`, `./website-announcement-banner`, `./website-contextual-cta`, `./website-footer` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteShell`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/layout.tsx`, `app/(public)/layout.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/maintenance`, `@/lib/services/website/menu-loader`, `@/lib/services/website/announcements`, `./website-analytics-beacon`, `./website-announcement-banner`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-shell.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-site-search-advanced.tsx`

**Kar chie:**
`components/website/website-site-search-advanced.tsx` component-e React ast ke export-haye `WebsiteSiteSearchFormAdvanced` ra be consumer-haye website midahad. Source-e component `trending`, `WebsiteSiteSearchFormAdvanced`, `useRouter`, `useId`, `useState`, `useTransition`, `useCallback`, `AbortController`, `startTransition`, `async`, `fetch`, `encodeURIComponent` ra seda mizand va UI-e khod ra ba `SuggestResponse`, `AbortController` va import-haye `react`, `next/navigation`, `@/lib/utils/cn`, `@/components/website/website-analytics-beacon` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteSiteSearchFormAdvanced`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/search/site-search-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/lib/utils/cn`, `@/components/website/website-analytics-beacon`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-site-search-advanced.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-site-search.tsx`

**Kar chie:**
`components/website/website-site-search.tsx` component-e React ast ke export-haye `WebsiteSiteSearchForm`, `WebsiteSiteSearchResults`, `WebsiteSiteSearchStrip` ra be consumer-haye website midahad. Source-e component `WebsiteSiteSearchForm`, `var`, `WebsiteSiteSearchResults`, `WebsiteSiteSearchStrip` ra seda mizand va UI-e khod ra ba `Link`, `WebsiteCard`, `WebsiteContainer`, `WebsiteSiteSearchForm` va import-haye `next/link`, `@/lib/website/site-search`, `@/components/website/website-card`, `@/components/website/website-container`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteSiteSearchForm`, `WebsiteSiteSearchResults`, `WebsiteSiteSearchStrip`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/search/site-search-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/lib/website/site-search`, `@/components/website/website-card`, `@/components/website/website-container`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-site-search.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-skip-link.tsx`

**Kar chie:**
`components/website/website-skip-link.tsx` component-e React ast ke export-haye `WebsiteSkipLink` ra be consumer-haye website midahad. Source-e component `WebsiteSkipLink` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye import-e runtime-e mostaghim nadarad tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteSkipLink`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-shell.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-skip-link.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-stats-grid.tsx`

**Kar chie:**
`components/website/website-stats-grid.tsx` component-e React ast ke export-haye `WebsiteStatsGrid`, `WebsiteStatItem` ra be consumer-haye website midahad. Source-e component `strip`, `WebsiteStatsGrid` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteStatsGrid`, `WebsiteStatItem`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/home/home-stats-grid.tsx`, `components/website/projects/projects-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-stats-grid.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-sticky-cta.tsx`

**Kar chie:**
`components/website/website-sticky-cta.tsx` component-e React ast ke export-haye `WebsiteStickyCta` ra be consumer-haye website midahad. Source-e component `motion`, `WebsiteStickyCta`, `useState`, `useEffect`, `setVisible`, `onScroll`, `var` ra seda mizand va UI-e khod ra ba `WebsiteButton`, `Link` va import-haye `react`, `next/link`, `@/components/website/website-button`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteStickyCta`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/projects/project-detail-view.tsx`, `components/website/blog/blog-article-view.tsx`, `components/website/blog/blog-index-view.tsx`, `components/website/careers/careers-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/link`, `@/components/website/website-button`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-sticky-cta.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-timeline.tsx`

**Kar chie:**
`components/website/website-timeline.tsx` component-e React ast ke export-haye `WebsiteTimeline` ra be consumer-haye website midahad. Source-e component `WebsiteTimeline` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `@/lib/website/about-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteTimeline`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/about/about-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/about-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-timeline.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
