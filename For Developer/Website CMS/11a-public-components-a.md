# Website CMS — public components (a)

In section-ha component-haye source-e vaghei ra ba contract-e specific-e har file tozih midahand.

## `components/website/about/about-page-view.tsx`

**Kar chie:**
`components/website/about/about-page-view.tsx` component-e React ast ke export-haye `AboutPageView` ra be consumer-haye website midahad. Source-e component `loader`, `AboutPageView`, `getAboutContent`, `String` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteTimeline`, `WebsiteCtaGroup` va import-haye `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-timeline`, `@/lib/services/website/about-loader` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`AboutPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/about/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-timeline`, `@/lib/services/website/about-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/about/about-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/blog/blog-article-view.tsx`

**Kar chie:**
`components/website/blog/blog-article-view.tsx` component-e React ast ke export-haye `BlogArticleView` ra be consumer-haye website midahad. Source-e component `related`, `BlogArticleView`, `getPublicRelatedBlogArticles`, `getSmartRecommendations`, `buildBreadcrumbJsonLd`, `buildArticleJsonLd`, `var` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteContainer`, `WebsiteArticleCxTools`, `WebsiteSection`, `WebsiteCoverPlaceholder`, `WebsiteArticleBody`, `WebsiteInlineCta`, `WebsiteRelatedArticles`, `WebsiteRecommendationsGrid` va import-haye `@/components/website/website-article-card`, `@/components/website/website-cover-placeholder`, `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-breadcrumb`, `@/components/website/website-container`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/components/website/website-article-cx-tools`, `@/components/website/website-recommendations-grid` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`BlogArticleView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/preview/post/[id]/page.tsx`, `app/(marketing)/blog/[slug]/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-article-card`, `@/components/website/website-cover-placeholder`, `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-breadcrumb`, `@/components/website/website-container`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/blog/blog-article-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/blog/blog-index-view.tsx`

**Kar chie:**
`components/website/blog/blog-index-view.tsx` component-e React ast ke export-haye `BlogIndexView` ra be consumer-haye website midahad. Source-e component `BlogIndexView`, `listPublicBlogArticles`, `buildOrganizationJsonLd`, `buildBreadcrumbJsonLd` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteArticleCard`, `WebsitePagination`, `WebsiteConversionBand`, `WebsiteStickyCta` va import-haye `@/components/website/website-article-card`, `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-pagination`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/lib/services/website/public/content`, `@/lib/website/blog-content` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`BlogIndexView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/blog/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-article-card`, `@/components/website/website-conversion-band`, `@/components/website/website-json-ld`, `@/components/website/website-pagination`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/blog/blog-index-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/career-benefit-card.tsx`

**Kar chie:**
`components/website/career-benefit-card.tsx` component-e React ast ke export-haye `CareerBenefitCard` ra be consumer-haye website midahad. Source-e component `CareerBenefitCard` ra seda mizand va UI-e khod ra ba `WebsiteCard` va import-haye `@/components/website/website-card`, `@/lib/website/careers-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`CareerBenefitCard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/careers/careers-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-card`, `@/lib/website/careers-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/career-benefit-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/careers/careers-page-view.tsx`

**Kar chie:**
`components/website/careers/careers-page-view.tsx` component-e React ast ke export-haye `CareersPageView` ra be consumer-haye website midahad. Source-e component `loader`, `CareersPageView`, `getCareersContent` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `CareerBenefitCard`, `RecruitmentTimeline`, `Link`, `WebsiteCtaGroup`, `WebsiteStickyCta` va import-haye `next/link`, `@/components/website/career-benefit-card`, `@/components/website/recruitment-timeline`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/lib/services/website/careers-loader` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`CareersPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/careers/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `@/components/website/career-benefit-card`, `@/components/website/recruitment-timeline`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/components/website/website-sticky-cta`, `@/lib/services/website/careers-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/careers/careers-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/certificate-card.tsx`

**Kar chie:**
`components/website/certificate-card.tsx` component-e React ast ke export-haye `CertificateCard` ra be consumer-haye website midahad. Source-e component `CertificateCard` ra seda mizand va UI-e khod ra ba `WebsiteCard`, `WebsiteImage`, `WebsiteButton` va import-haye `@/components/website/website-button`, `@/components/website/website-card`, `@/components/website/website-image`, `@/lib/website/certificates-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`CertificateCard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/certificates/certificates-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-button`, `@/components/website/website-card`, `@/components/website/website-image`, `@/lib/website/certificates-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/certificate-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/certificates/certificates-page-view.tsx`

**Kar chie:**
`components/website/certificates/certificates-page-view.tsx` component-e React ast ke export-haye `CertificatesPageView` ra be consumer-haye website midahad. Source-e component `CertificatesPageView`, `getCertificatesContent` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `CertificateCard`, `WebsiteCtaGroup` va import-haye `@/components/website/certificate-card`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/certificates-loader` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`CertificatesPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/certificates/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/certificate-card`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/certificates-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/certificates/certificates-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/consultation/consultation-page-view.tsx`

**Kar chie:**
`components/website/consultation/consultation-page-view.tsx` component-e React ast ke export-haye `ConsultationPageView` ra be consumer-haye website midahad. Source-e component `Ticket`, `ConsultationPageView`, `buildBreadcrumbJsonLd` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteConsultationForm` va import-haye `@/components/website/website-breadcrumb`, `@/components/website/website-consultation-form`, `@/components/website/website-hero`, `@/components/website/website-json-ld`, `@/components/website/website-section`, `@/lib/website/seo` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ConsultationPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/consultation/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-breadcrumb`, `@/components/website/website-consultation-form`, `@/components/website/website-hero`, `@/components/website/website-json-ld`, `@/components/website/website-section`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/consultation/consultation-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/contact/contact-page-view.tsx`

**Kar chie:**
`components/website/contact/contact-page-view.tsx` component-e React ast ke export-haye `ContactPageView` ra be consumer-haye website midahad. Source-e component `ContactPageView`, `getContactContent`, `var` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteContactForm`, `ContactCard`, `WebsiteCtaGroup` va import-haye `@/components/website/contact-card`, `@/components/website/website-breadcrumb`, `@/components/website/website-contact-form`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/contact-loader` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ContactPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/contact/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/contact-card`, `@/components/website/website-breadcrumb`, `@/components/website/website-contact-form`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/contact-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/contact/contact-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/contact-card.tsx`

**Kar chie:**
`components/website/contact-card.tsx` component-e React ast ke export-haye `ContactCard` ra be consumer-haye website midahad. Source-e component `ContactCard` ra seda mizand va UI-e khod ra ba `WebsiteCard`, `WebsiteButton` va import-haye `@/components/website/website-button`, `@/components/website/website-card`, `@/lib/website/contact-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`ContactCard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/contact/contact-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-button`, `@/components/website/website-card`, `@/lib/website/contact-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/contact-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/download-card.tsx`

**Kar chie:**
`components/website/download-card.tsx` component-e React ast ke export-haye `DownloadCard` ra be consumer-haye website midahad. Source-e component `DownloadCard` ra seda mizand va UI-e khod ra ba `WebsiteCard`, `WebsiteButton` va import-haye `@/components/website/website-button`, `@/components/website/website-card`, `@/lib/website/downloads-content`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`DownloadCard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/downloads/downloads-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-button`, `@/components/website/website-card`, `@/lib/website/downloads-content`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/download-card.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/downloads/downloads-page-view.tsx`

**Kar chie:**
`components/website/downloads/downloads-page-view.tsx` component-e React ast ke export-haye `DownloadsPageView` ra be consumer-haye website midahad. Source-e component `loader`, `DownloadsPageView`, `getDownloadsContent`, `getDownloadsByCategory` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `DownloadCard`, `WebsiteCtaGroup` va import-haye `@/components/website/download-card`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/downloads-loader`, `@/lib/website/downloads-content` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`DownloadsPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/downloads/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/download-card`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/downloads-loader`, `@/lib/website/downloads-content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/downloads/downloads-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/dynamic-public-form.tsx`

**Kar chie:**
`components/website/dynamic-public-form.tsx` component-e React ast ke export-haye `DynamicPublicForm` ra be consumer-haye website midahad. Source-e component `DynamicPublicForm`, `useRouter`, `useTransition`, `setError`, `startTransition`, `async`, `fetch`, `setValues`, `alert`, `String`, `Boolean` ra seda mizand va UI-e khod ra ba `Record`, `Input`, `Button` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`DynamicPublicForm`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/forms/[slug]/page.tsx`, `components/website/index.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/dynamic-public-form.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/faq/faq-page-view.tsx`

**Kar chie:**
`components/website/faq/faq-page-view.tsx` component-e React ast ke export-haye `FaqPageView` ra be consumer-haye website midahad. Source-e component `FaqPageView`, `getFaqContent`, `buildBreadcrumbJsonLd`, `buildFaqPageJsonLd` ra seda mizand va UI-e khod ra ba `WebsiteJsonLd`, `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `WebsiteFaq`, `WebsiteCtaGroup` va import-haye `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-faq`, `@/components/website/website-json-ld`, `@/components/website/website-section`, `@/lib/services/website/faq-loader`, `@/lib/website/seo` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`FaqPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/faq/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-faq`, `@/components/website/website-json-ld`, `@/components/website/website-section`, `@/lib/services/website/faq-loader`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/faq/faq-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/gallery/gallery-page-view.tsx`

**Kar chie:**
`components/website/gallery/gallery-page-view.tsx` component-e React ast ke export-haye `GalleryPageView` ra be consumer-haye website midahad. Source-e component `loader`, `GalleryPageView`, `getGalleryContent` ra seda mizand va UI-e khod ra ba `WebsiteBreadcrumb`, `WebsiteHero`, `WebsiteSection`, `GalleryGrid`, `WebsiteCtaGroup` va import-haye `@/components/website/gallery-grid`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/gallery-loader` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`GalleryPageView`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(marketing)/gallery/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/gallery-grid`, `@/components/website/website-breadcrumb`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/gallery-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/gallery/gallery-page-view.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/gallery-grid.tsx`

**Kar chie:**
`components/website/gallery-grid.tsx` component-e React ast ke export-haye `GalleryGrid` ra be consumer-haye website midahad. Source-e component `GalleryGrid`, `useMemo`, `filterGalleryByCategory`, `setActive`, `var` ra seda mizand va UI-e khod ra ba `GalleryCategoryId`, `WebsiteImage` va import-haye `react`, `@/lib/website/gallery-content`, `@/lib/utils/cn`, `./website-image` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`GalleryGrid`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/index.ts`, `components/website/gallery/gallery-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/lib/website/gallery-content`, `@/lib/utils/cn`, `./website-image`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/gallery-grid.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/home/home-faq-accordion.tsx`

**Kar chie:**
`components/website/home/home-faq-accordion.tsx` component-e React ast ke export-haye `HomeFaqAccordion` ra be consumer-haye website midahad. Source-e component `HomeFaqAccordion` ra seda mizand va UI-e khod ra ba `WebsiteFaq` va import-haye `@/lib/website/home-content`, `@/components/website/website-faq` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`HomeFaqAccordion`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/lib/website/home-content`, `@/components/website/website-faq`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-faq-accordion.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/home/home-gallery-strip.tsx`

**Kar chie:**
`components/website/home/home-gallery-strip.tsx` component-e React ast ke export-haye `HomeGalleryStrip` ra be consumer-haye website midahad. Source-e component `HomeGalleryStrip` ra seda mizand va UI-e khod ra ba `WebsiteImage` va import-haye `@/components/website/website-image`, `@/lib/website/home-images` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`HomeGalleryStrip`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-image`, `@/lib/website/home-images`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-gallery-strip.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/home/home-hero-blueprint-art.tsx`

**Kar chie:**
`components/website/home/home-hero-blueprint-art.tsx` component-e React ast ke export-haye `HomeHeroBlueprintArt` ra be consumer-haye website midahad. Source-e component `hero`, `HomeHeroBlueprintArt` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye import-e runtime-e mostaghim nadarad tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`HomeHeroBlueprintArt`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-hero-media.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
hich import-e runtime-e mostaghimi nadarad. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-hero-blueprint-art.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website/home/home-hero-media.tsx`

**Kar chie:**
`components/website/home/home-hero-media.tsx` hero atmosphere-e Home ra misazad: photo (`HOME_HERO_IMAGE` + `WebsiteImage` priority baraye LCP), dark wash, va overlay-e `HomeHeroAtmosphereOverlay` (SVG fallback / lazy WebGL bay). Server-compatible mimanad; WebGL dar client island anjam mishavad.

**Tabe va export haye asli:**
`HomeHeroMedia`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-image`, `@/lib/website/home-images`, `./home-hero-atmosphere-overlay`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-hero-media.tsx` ra neshan midahand.

**Noktee mohem:**
Photo priority bayad bemanad; WebGL hargez LCP text/CTA ra block nakonad. Skip-threshold dar `lib/website/hero-webgl-gate.ts` document shode (building hero: width&lt;1024, deviceMemory≤8).

---

## `components/website/home/home-hero-atmosphere-overlay.tsx`

**Kar chie:**
`components/website/home/home-hero-atmosphere-overlay.tsx` client island-e decorative baraye hero overlay ast. Default: `HomeHeroBlueprintArt` (SVG). Bad az idle + gate pass, `three` ra dynamic import mikonad va procedural industrial building (`createHeroBuildingScene`) ra mount mikonad. Construction yekbar roye intersection; ba'd OrbitControls (faghat pointer fine) + autoRotate. Canvas `tabIndex={-1}` + host `aria-hidden`; pause ba IntersectionObserver; dispose kamel roye unmount. Agar gate fail shavad ya WebGL nabashad, SVG mimanad. Structural bay digar wire nist.

**Tabe va export haye asli:**
`HomeHeroAtmosphereOverlay`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-hero-media.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`./home-hero-blueprint-art`, `@/lib/website/hero-webgl-gate`, `@/lib/website/hero-building`, dynamic `three`, dynamic `three/addons/controls/OrbitControls.js`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-hero-atmosphere-overlay.tsx` ra neshan midahand.

**Noktee mohem:**
Gate-ha: reduced-motion, width&lt;1024, saveData, deviceMemory≤8, failed WebGL. Bundle `three` lazy ast — initial LCP ra inflate nakonad. Docs: `docs/features/website/homepage-hero-building-3d-2026-08-01.md`.

---

## `components/website/home/home-intro-visual.tsx`

**Kar chie:**
`components/website/home/home-intro-visual.tsx` component-e React ast ke export-haye `HomeIntroVisual` ra be consumer-haye website midahad. Source-e component `HomeIntroVisual` ra seda mizand va UI-e khod ra ba `WebsiteImage` va import-haye `@/components/website/website-image`, `@/lib/website/home-images` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`HomeIntroVisual`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website/home/home-page-view.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-image`, `@/lib/website/home-images`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website/home/home-intro-visual.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
