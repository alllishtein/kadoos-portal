# Website CMS — public components (c)

In section-ha component-haye source-e vaghei ra ba contract-e specific-e har file tozih midahand.

## `components/website/website-breadcrumb.tsx`

**Kar chie:**
`components/website/website-breadcrumb.tsx` component-e React ast ke export-haye `WebsiteBreadcrumb`, `WebsiteBreadcrumbItem` ra be consumer-haye website midahad. Source-e component `WebsiteBreadcrumb` ra seda mizand va UI-e khod ra ba `WebsiteContainer`, `Link` va import-haye `next/link`, `@/lib/utils/cn`, `./website-container` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteBreadcrumb`, `WebsiteBreadcrumbItem`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-placeholder-page.tsx`, `components/website/contact/contact-page-view.tsx`, `components/website/faq/faq-page-view.tsx`, `components/website/gallery/gallery-page-view.tsx`, `components/website/projects/projects-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/lib/utils/cn`, `./website-container`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-breadcrumb.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-button.tsx`

**Kar chie:**
`components/website/website-button.tsx` component-e React ast ke export-haye `WebsiteButton`, `WebsiteButtonVariant`, `WebsiteButtonSize`, `WebsiteButtonSurface`, `WebsiteButtonProps` ra be consumer-haye website midahad. Source-e component `WebsiteButton`, `var` ra seda mizand va UI-e khod ra ba `ButtonHTMLAttributes`, `HTMLButtonElement`, `WebsiteButtonVariant`, `WebsiteButtonSize`, `Link` va import-haye `react`, `next/link`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteButton`, `WebsiteButtonVariant`, `WebsiteButtonSize`, `WebsiteButtonSurface`, `WebsiteButtonProps`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/lp/[slug]/page.tsx`, `components/website/contact-card.tsx`, `components/website/website-contact-form.tsx`, `components/website/website-consultation-form.tsx`, `components/website/website-conversion-band.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/link`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-button.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-card.tsx`

**Kar chie:**
`components/website/website-card.tsx` component-e React ast ke export-haye `WebsiteCard` ra be consumer-haye website midahad. Source-e component `container`, `WebsiteCard`, `var` ra seda mizand va UI-e khod ra ba `Link` va import-haye `react`, `next/link`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteCard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/contact-card.tsx`, `components/website/website-article-card.tsx`, `components/website/website-site-search.tsx`, `components/website/career-benefit-card.tsx`, `components/website/website-placeholder-page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/link`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-consultation-form.tsx`

**Kar chie:**
`components/website/website-consultation-form.tsx` component-e React ast ke export-haye `WebsiteConsultationForm` ra be consumer-haye website midahad. Source-e component `Ticket`, `WebsiteConsultationForm`, `useTransition`, `useState`, `FormData`, `startTransition`, `async`, `fetch`, `String`, `setStatus`, `setMessage` ra seda mizand va UI-e khod ra ba `WebsiteButton` va import-haye `react`, `@/components/website/website-button` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteConsultationForm`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/consultation/consultation-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/components/website/website-button`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-consultation-form.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-contact-form.tsx`

**Kar chie:**
`components/website/website-contact-form.tsx` component-e React ast ke export-haye `WebsiteContactForm` ra be consumer-haye website midahad. Source-e component `Ticket`, `WebsiteContactForm`, `useTransition`, `useState`, `FormData`, `startTransition`, `async`, `setStatus`, `fetch`, `Error`, `String`, `setMessage` ra seda mizand va UI-e khod ra ba `FileList`, `WebsiteButton` va import-haye `react`, `@/components/website/website-button` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteContactForm`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/contact/contact-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/components/website/website-button`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-contact-form.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-container.tsx`

**Kar chie:**
`components/website/website-container.tsx` component-e React ast ke export-haye `WebsiteContainer` ra be consumer-haye website midahad. Source-e component `var`, `WebsiteContainer` ra seda mizand va UI-e khod ra ba `HTMLDivElement` va import-haye `react`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteContainer`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/loading.tsx`, `app/(marketing)/lp/[slug]/page.tsx`, `app/(marketing)/newsletter/confirm/page.tsx`, `components/website/website-site-search.tsx`, `components/website/website-breadcrumb.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-container.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-contextual-cta.tsx`

**Kar chie:**
`components/website/website-contextual-cta.tsx` component-e React ast ke export-haye `WebsiteContextualCta` ra be consumer-haye website midahad. Source-e component `band`, `WebsiteContextualCta`, `usePathname`, `contextualCtaForPath`, `var` ra seda mizand va UI-e khod ra ba `Link` va import-haye `next/link`, `next/navigation`, `@/lib/website/contextual-cta` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteContextualCta`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-shell.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `next/navigation`, `@/lib/website/contextual-cta`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-contextual-cta.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-conversion-band.tsx`

**Kar chie:**
`components/website/website-conversion-band.tsx` component-e React ast ke export-haye `WebsiteConversionBand`, `WebsiteInlineCta` ra be consumer-haye website midahad. Source-e component `WebsiteConversionBand`, `strip`, `WebsiteInlineCta` ra seda mizand va UI-e khod ra ba `WebsiteSection`, `WebsiteCtaGroup`, `WebsiteButton` va import-haye `@/components/website/website-button`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteConversionBand`, `WebsiteInlineCta`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/blog/blog-article-view.tsx`, `components/website/blog/blog-index-view.tsx`, `components/website/search/site-search-page-view.tsx`, `components/website/news/news-index-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-button`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-conversion-band.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-cover-placeholder.tsx`

**Kar chie:**
`components/website/website-cover-placeholder.tsx` component-e React ast ke export-haye `WebsiteCoverPlaceholder` ra be consumer-haye website midahad. Source-e component `WebsiteCoverPlaceholder` ra seda mizand va UI-e khod ra ba `WebsiteImage` va import-haye `@/lib/utils/cn`, `./website-image` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteCoverPlaceholder`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-article-card.tsx`, `components/website/index.ts`, `components/website/blog/blog-article-view.tsx`, `components/website/news/news-article-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/utils/cn`, `./website-image`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-cover-placeholder.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-error-fallback.tsx`

**Kar chie:**
`components/website/website-error-fallback.tsx` component-e React ast ke export-haye `WebsiteErrorFallback` ra be consumer-haye website midahad. Source-e component `WebsiteErrorFallback`, `useRef`, `useEffect`, `Date` ra seda mizand va UI-e khod ra ba `Button`, `Link` va import-haye `next/link`, `react`, `@/components/ui/button` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteErrorFallback`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/error.tsx`, `app/(marketing)/error.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `react`, `@/components/ui/button`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-error-fallback.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-faq.tsx`

**Kar chie:**
`components/website/website-faq.tsx` component-e React ast ke export-haye `WebsiteFaq` ra be consumer-haye website midahad. Source-e component `WebsiteFaq`, `var` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `@/lib/website/faq-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteFaq`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/home/home-faq-accordion.tsx`, `components/website/faq/faq-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/faq-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-faq.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-favorite-button.tsx`

**Kar chie:**
`components/website/website-favorite-button.tsx` component-e React ast ke export-haye `WebsiteFavoriteButton` ra be consumer-haye website midahad. Source-e component `subscribe`, `onStoreChange`, `emit`, `Event`, `WebsiteFavoriteButton`, `useSyncExternalStore`, `isFavorite`, `toggleFavorite` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `react`, `@/lib/website/cx-storage`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteFavoriteButton`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-article-cx-tools.tsx`, `components/website/website-favorites-page.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/lib/website/cx-storage`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-favorite-button.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-favorites-page.tsx`

**Kar chie:**
`components/website/website-favorites-page.tsx` component-e React ast ke export-haye `WebsiteFavoritesPageView` ra be consumer-haye website midahad. Source-e component `favSubscribe`, `compareSubscribe`, `WebsiteFavoritesPageView`, `useSyncExternalStore`, `var` ra seda mizand va UI-e khod ra ba `Link`, `WebsiteFavoriteButton` va import-haye `next/link`, `react`, `@/lib/website/cx-storage`, `@/components/website/website-favorite-button` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteFavoritesPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/favorites/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `react`, `@/lib/website/cx-storage`, `@/components/website/website-favorite-button`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-favorites-page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-footer.tsx`

**Kar chie:**
`components/website/website-footer.tsx` component-e React ast ke export-haye `WebsiteFooter` ra be consumer-haye website midahad. Source-e component `FooterColumn`, `WebsiteFooter`, `var` ra seda mizand va UI-e khod ra ba `Link`, `WebsiteContainer`, `WebsiteButton`, `WebsiteNewsletterForm`, `FooterColumn` va import-haye `next/link`, `@/lib/constants/company`, `@/lib/services/website/menu-loader`, `@/lib/website/nav`, `@/lib/website/cta-content`, `./website-newsletter-form`, `./website-button`, `./website-container` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteFooter`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-shell.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/lib/constants/company`, `@/lib/services/website/menu-loader`, `@/lib/website/nav`, `@/lib/website/cta-content`, `./website-newsletter-form`, `./website-button`, `./website-container`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-footer.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-header.tsx`

**Kar chie:**
`components/website/website-header.tsx` component-e React ast ke export-haye `WebsiteHeader`, `WebsiteHeaderUser` ra be consumer-haye website midahad. Source-e component `isActivePath`, `WebsiteHeader`, `usePathname`, `useState`, `useId`, `useEffect`, `setScrolled`, `onScroll`, `setMenuOpen`, `setMoreOpen`, `min`, `var` ra seda mizand va UI-e khod ra ba `WebsiteContainer`, `CompanyLogo`, `Link`, `SearchIcon`, `WebsiteButton`, `CloseIcon`, `MenuIcon`, `MobileLink` va import-haye `react`, `next/link`, `next/navigation`, `@/components/brand/company-logo`, `@/lib/actions/auth`, `@/lib/services/website/menu-loader`, `@/lib/website/nav`, `@/lib/utils/cn`, `./website-button`, `./website-container` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteHeader`, `WebsiteHeaderUser`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-shell.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/link`, `next/navigation`, `@/components/brand/company-logo`, `@/lib/actions/auth`, `@/lib/services/website/menu-loader`, `@/lib/website/nav`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-header.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-hero.tsx`

**Kar chie:**
`components/website/website-hero.tsx` component-e React ast ke export-haye `WebsiteCtaGroup`, `WebsiteHero`, `WebsiteCtaItem` ra be consumer-haye website midahad. Source-e component `WebsiteCtaGroup`, `slot`, `title`, `WebsiteHero`, `var` ra seda mizand va UI-e khod ra ba `WebsiteButton`, `WebsiteContainer`, `Link`, `WebsiteCtaGroup` va import-haye `react`, `next/link`, `@/lib/utils/cn`, `./website-button`, `./website-container` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteCtaGroup`, `WebsiteHero`, `WebsiteCtaItem`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/lp/[slug]/page.tsx`, `components/website/website-conversion-band.tsx`, `components/website/website-placeholder-page.tsx`, `components/website/index.ts`, `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/link`, `@/lib/utils/cn`, `./website-button`, `./website-container`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-hero.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-image.tsx`

**Kar chie:**
`components/website/website-image.tsx` component-e React ast ke export-haye `WebsiteImage` ra be consumer-haye website midahad. Source-e component `AVIF`, `WebsiteImage` ra seda mizand va UI-e khod ra ba `ImageProps`, `Image` va import-haye `next/image`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteImage`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/gallery-grid.tsx`, `components/website/website-cover-placeholder.tsx`, `components/website/index.ts`, `components/website/certificate-card.tsx`, `components/website/home/home-hero-media.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/image`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-image.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-json-ld.tsx`

**Kar chie:**
`components/website/website-json-ld.tsx` component-e React ast ke export-haye `WebsiteJsonLd` ra be consumer-haye website midahad. Source-e component `pages`, `WebsiteJsonLd` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteJsonLd`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/home/home-page-view.tsx`, `components/website/faq/faq-page-view.tsx`, `components/website/projects/project-detail-view.tsx`, `components/website/consultation/consultation-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-json-ld.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/website-maintenance-view.tsx`

**Kar chie:**
`components/website/website-maintenance-view.tsx` component-e React ast ke export-haye `WebsiteMaintenanceView` ra be consumer-haye website midahad. Source-e component `site`, `WebsiteMaintenanceView` ra seda mizand va UI-e khod ra ba `WebsiteContainer` va import-haye `./website-container` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteMaintenanceView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/website-shell.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./website-container`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/website-maintenance-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
