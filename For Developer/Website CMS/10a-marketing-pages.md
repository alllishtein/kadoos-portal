# Website CMS — source documentation (10a-marketing-pages)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `app/(marketing)/about/page.tsx`

**Kar chie:**
`app/(marketing)/about/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `loader`, `AboutPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/about/about-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/about/about-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/about/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/blog/[slug]/page.tsx`

**Kar chie:**
`app/(marketing)/blog/[slug]/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateStaticParams`, `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateStaticParams`, `getPublicBlogSlugs`, `generateMetadata`, `getPublicBlogArticle`, `buildWebsiteMetadata`, `buildCmsMetadata`, `BlogArticlePage`, `notFound` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website/blog/blog-article-view`, `@/lib/services/website/public/content`, `@/lib/services/website/seo-loader`, `@/lib/website/seo` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateStaticParams`, `generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website/blog/blog-article-view`, `@/lib/services/website/public/content`, `@/lib/services/website/seo-loader`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/blog/[slug]/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/blog/page.tsx`

**Kar chie:**
`app/(marketing)/blog/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `index`, `BlogPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/blog/blog-index-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/blog/blog-index-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/blog/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/careers/page.tsx`

**Kar chie:**
`app/(marketing)/careers/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `hub`, `CareersPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/careers/careers-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/careers/careers-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/careers/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/certificates/page.tsx`

**Kar chie:**
`app/(marketing)/certificates/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `CertificatesPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/certificates/certificates-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/certificates/certificates-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/certificates/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/consultation/page.tsx`

**Kar chie:**
`app/(marketing)/consultation/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `ConsultationPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/consultation/consultation-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/consultation/consultation-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/consultation/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/contact/page.tsx`

**Kar chie:**
`app/(marketing)/contact/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `Contact`, `ContactPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/contact/contact-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/contact/contact-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/contact/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/downloads/page.tsx`

**Kar chie:**
`app/(marketing)/downloads/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `downloads`, `DownloadsPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/downloads/downloads-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/downloads/downloads-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/downloads/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/error.tsx`

**Kar chie:**
`app/(marketing)/error.tsx` page/layout-e App Router ast ke entrypoint-e `default export` ra dar source darad. Render-e file ba `MarketingError` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/website-error-fallback` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `lib/services/rbac/assign-user.ts`, `lib/services/rbac/update-role.ts`, `lib/services/rbac/permissions.ts`, `lib/services/rbac/deactivate-role.ts`, `lib/services/rbac/create-role.ts`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-error-fallback`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/error.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/faq/page.tsx`

**Kar chie:**
`app/(marketing)/faq/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `FaqPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/faq/faq-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/faq/faq-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/faq/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/favorites/page.tsx`

**Kar chie:**
`app/(marketing)/favorites/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `FavoritesPage`, `var` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/website-favorites-page`, `@/components/website/website-recently-viewed`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-favorites-page`, `@/components/website/website-recently-viewed`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/favorites/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/forms/[slug]/page.tsx`

**Kar chie:**
`app/(marketing)/forms/[slug]/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `getPublicFormBySlug`, `PublicDynamicFormPage`, `notFound` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website/dynamic-public-form`, `@/lib/services/website/forms/builder` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website/dynamic-public-form`, `@/lib/services/website/forms/builder`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/forms/[slug]/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/gallery/page.tsx`

**Kar chie:**
`app/(marketing)/gallery/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `GalleryPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/gallery/gallery-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/gallery/gallery-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/gallery/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/layout.tsx`

**Kar chie:**
`app/(marketing)/layout.tsx` page/layout-e App Router ast ke entrypoint-e `default export` ra dar source darad. Render-e file ba `MarketingLayout` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/website-shell` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-shell`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/layout.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/loading.tsx`

**Kar chie:**
`app/(marketing)/loading.tsx` page/layout-e App Router ast ke entrypoint-e `default export` ra dar source darad. Render-e file ba `MarketingLoading` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/website-container` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-container`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/loading.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/lp/[slug]/page.tsx`

**Kar chie:**
`app/(marketing)/lp/[slug]/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `getLandingPageContent`, `buildCmsMetadata`, `LandingPage`, `notFound` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website/website-button`, `@/components/website/website-container`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/landing-loader`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website/website-button`, `@/components/website/website-container`, `@/components/website/website-hero`, `@/components/website/website-section`, `@/lib/services/website/landing-loader`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/lp/[slug]/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/news/[slug]/page.tsx`

**Kar chie:**
`app/(marketing)/news/[slug]/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateStaticParams`, `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateStaticParams`, `getPublicNewsSlugs`, `generateMetadata`, `getPublicNewsArticle`, `buildWebsiteMetadata`, `buildCmsMetadata`, `NewsArticlePage`, `notFound` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website/news/news-article-view`, `@/lib/services/website/public/content`, `@/lib/services/website/seo-loader`, `@/lib/website/seo` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateStaticParams`, `generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website/news/news-article-view`, `@/lib/services/website/public/content`, `@/lib/services/website/seo-loader`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/news/[slug]/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/news/page.tsx`

**Kar chie:**
`app/(marketing)/news/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `index`, `NewsPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/news/news-index-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/news/news-index-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/news/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/newsletter/confirm/page.tsx`

**Kar chie:**
`app/(marketing)/newsletter/confirm/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `buildWebsiteMetadata`, `NewsletterConfirmPage`, `confirmWebsiteNewsletter` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/link`, `@/components/website/website-container`, `@/lib/services/website/newsletter`, `@/lib/website/seo` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/link`, `@/components/website/website-container`, `@/lib/services/website/newsletter`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/newsletter/confirm/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/newsletter/unsubscribe/page.tsx`

**Kar chie:**
`app/(marketing)/newsletter/unsubscribe/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `buildWebsiteMetadata`, `NewsletterUnsubscribePage` data ya state-e lazem ra amade mikonad va import-haye `next`, `@/components/website/newsletter-unsubscribe-form`, `@/lib/website/seo` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `@/components/website/newsletter-unsubscribe-form`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/newsletter/unsubscribe/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/not-found.tsx`

**Kar chie:**
`app/(marketing)/not-found.tsx` page/layout-e App Router ast ke entrypoint-e `default export` ra dar source darad. Render-e file ba `MarketingNotFound`, `headers`, `URL`, `recordWebsiteNotFoundHit` data ya state-e lazem ra amade mikonad va import-haye `next/headers`, `@/components/website/website-not-found-view`, `@/lib/services/website/seo-console` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/headers`, `@/components/website/website-not-found-view`, `@/lib/services/website/seo-console`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/not-found.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/page.tsx`

**Kar chie:**
`app/(marketing)/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `loader`, `HomePage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/home/home-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/home/home-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/privacy/page.tsx`

**Kar chie:**
`app/(marketing)/privacy/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `buildWebsiteMetadata`, `Page` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/legal/legal-page-view`, `@/lib/website/seo`, `@/lib/website/legal-content` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/legal/legal-page-view`, `@/lib/website/seo`, `@/lib/website/legal-content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/privacy/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/projects/[slug]/page.tsx`

**Kar chie:**
`app/(marketing)/projects/[slug]/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateStaticParams`, `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateStaticParams`, `getPublicProjectSlugs`, `generateMetadata`, `getPublicProjectBySlug`, `buildWebsiteMetadata`, `buildCmsMetadata`, `ProjectDetailPage`, `getProjectsContent`, `notFound` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website/projects/project-detail-view`, `@/lib/services/website/projects-loader`, `@/lib/services/website/seo-loader`, `@/lib/website/seo` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateStaticParams`, `generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website/projects/project-detail-view`, `@/lib/services/website/projects-loader`, `@/lib/services/website/seo-loader`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/projects/[slug]/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/projects/page.tsx`

**Kar chie:**
`app/(marketing)/projects/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `only`, `ProjectsPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/projects/projects-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/projects/projects-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/projects/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/services/[slug]/page.tsx`

**Kar chie:**
`app/(marketing)/services/[slug]/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateStaticParams`, `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateStaticParams`, `getPublicServiceSlugs`, `generateMetadata`, `getPublicServiceBySlug`, `buildWebsiteMetadata`, `buildCmsMetadata`, `ServiceDetailPage`, `notFound` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website/services/service-detail-view`, `@/lib/services/website/services-loader`, `@/lib/services/website/seo-loader`, `@/lib/website/seo` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateStaticParams`, `generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website/services/service-detail-view`, `@/lib/services/website/services-loader`, `@/lib/services/website/seo-loader`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/services/[slug]/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/services/compare/page.tsx`

**Kar chie:**
`app/(marketing)/services/compare/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `ServiceComparePage`, `getServicesContent` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/website-service-compare-view`, `@/lib/services/website/services-loader`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/website-service-compare-view`, `@/lib/services/website/services-loader`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/services/compare/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/services/page.tsx`

**Kar chie:**
`app/(marketing)/services/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `loader`, `ServicesPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/services/services-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/services/services-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/services/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/site-search/page.tsx`

**Kar chie:**
`app/(marketing)/site-search/page.tsx` page/layout-e App Router ast ke entrypoint-e `generateMetadata`, `default export` ra dar source darad. Render-e file ba `generateMetadata`, `buildCmsMetadata`, `search`, `SiteSearchPage` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/search/site-search-page-view`, `@/lib/services/website/seo-loader` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`generateMetadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/search/site-search-page-view`, `@/lib/services/website/seo-loader`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/site-search/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(marketing)/terms/page.tsx`

**Kar chie:**
`app/(marketing)/terms/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `buildWebsiteMetadata`, `Page` data ya state-e lazem ra amade mikonad va import-haye `@/components/website/legal/legal-page-view`, `@/lib/website/seo`, `@/lib/website/legal-content` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`@/components/website/legal/legal-page-view`, `@/lib/website/seo`, `@/lib/website/legal-content`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(marketing)/terms/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
