# Website CMS — source documentation (08-cms-admin-pages)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `app/(app)/admin/website/announcements/page.tsx`

**Kar chie:**
`app/(app)/admin/website/announcements/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteAnnouncementsAdminPage`, `requireAuth`, `canAccessWebsiteCmsAsync`, `redirect`, `listWebsiteAnnouncements` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-announcements-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/announcements`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-announcements-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/announcements`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/announcements/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/blog/page.tsx`

**Kar chie:**
`app/(app)/admin/website/blog/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteBlogAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `Number`, `listWebsiteMedia`, `listWebsitePosts`, `getWebsitePost` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/link`, `next/navigation`, `@/components/website-admin/website-post-form`, `@/components/website-admin/website-posts-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/media/mutations`, `@/lib/services/website/permissions`, `@/lib/services/website/posts/mutations` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/link`, `next/navigation`, `@/components/website-admin/website-post-form`, `@/components/website-admin/website-posts-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/media/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/blog/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/campaigns/page.tsx`

**Kar chie:**
`app/(app)/admin/website/campaigns/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteCampaignsAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsiteCampaigns` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-campaigns-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/campaigns`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-campaigns-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/campaigns`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/campaigns/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/forms/page.tsx`

**Kar chie:**
`app/(app)/admin/website/forms/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteFormsAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `Number`, `listWebsiteForms`, `listWebsiteFormSubmissions` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-forms-manager`, `@/components/website-admin/website-form-builder`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/forms/mutations`, `@/lib/services/website/permissions`, `@/lib/services/website/settings/mutations` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-forms-manager`, `@/components/website-admin/website-form-builder`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/forms/mutations`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/forms/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/landing/page.tsx`

**Kar chie:**
`app/(app)/admin/website/landing/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteLandingAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsitePages`, `CMS` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/link`, `next/navigation`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/pages/queries`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/link`, `next/navigation`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/pages/queries`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/landing/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/layout.tsx`

**Kar chie:**
`app/(app)/admin/website/layout.tsx` page/layout-e App Router ast ke entrypoint-e `default export` ra dar source darad. Render-e file ba `WebsiteAdminLayout`, `requireAuth`, `canAccessWebsiteCmsAsync`, `redirect`, `hasPermission` data ya state-e lazem ra amade mikonad va import-haye `next/navigation`, `@/components/website-admin/cms-toast`, `@/components/website-admin/website-admin-nav`, `@/lib/auth/permissions/resolve`, `@/lib/auth/session`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/navigation`, `@/components/website-admin/cms-toast`, `@/components/website-admin/website-admin-nav`, `@/lib/auth/permissions/resolve`, `@/lib/auth/session`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/layout.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/leads/page.tsx`

**Kar chie:**
`app/(app)/admin/website/leads/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteLeadsAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsiteLeads` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-leads-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/leads`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-leads-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/leads`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/leads/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/locales/page.tsx`

**Kar chie:**
`app/(app)/admin/website/locales/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteLocalesAdminPage`, `requireAuth`, `canAccessWebsiteCmsAsync`, `redirect`, `listWebsiteLocales` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-locales-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/i18n`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-locales-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/i18n`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/locales/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/media/page.tsx`

**Kar chie:**
`app/(app)/admin/website/media/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteMediaAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsiteMedia` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-media-library`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/media/mutations`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-media-library`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/media/mutations`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/media/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/members/page.tsx`

**Kar chie:**
`app/(app)/admin/website/members/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteMembersAdminPage`, `requireAuth`, `canAccessWebsiteCmsAsync`, `redirect`, `listWebsiteCmsMemberships` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-members-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/memberships`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-members-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/memberships`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/members/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/menus/page.tsx`

**Kar chie:**
`app/(app)/admin/website/menus/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteMenusAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsiteMenus` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-menu-builder`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/settings/mutations` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-menu-builder`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/settings/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/menus/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/news/page.tsx`

**Kar chie:**
`app/(app)/admin/website/news/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteNewsAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `Number`, `listWebsiteMedia`, `listWebsitePosts`, `getWebsitePost` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/link`, `next/navigation`, `@/components/website-admin/website-post-form`, `@/components/website-admin/website-posts-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/media/mutations`, `@/lib/services/website/permissions`, `@/lib/services/website/posts/mutations` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/link`, `next/navigation`, `@/components/website-admin/website-post-form`, `@/components/website-admin/website-posts-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/media/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/news/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/newsletter/page.tsx`

**Kar chie:**
`app/(app)/admin/website/newsletter/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteNewsletterAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `Number`, `listWebsiteNewsletterSubscribers` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-newsletter-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/newsletter`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-newsletter-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/newsletter`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/newsletter/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/page.tsx`

**Kar chie:**
`app/(app)/admin/website/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `formatWhen`, `WebsiteCmsDashboardPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `getWebsiteCmsDashboard` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/link`, `next/navigation`, `@/components/website-admin/website-post-form`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/bootstrap`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/link`, `next/navigation`, `@/components/website-admin/website-post-form`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/bootstrap`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/pages/page.tsx`

**Kar chie:**
`app/(app)/admin/website/pages/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsitePagesAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsitePages` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-pages-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/pages/mutations`, `@/lib/services/website/permissions` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-pages-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/pages/mutations`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/pages/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/preview/page/[id]/page.tsx`

**Kar chie:**
`app/(app)/admin/website/preview/page/[id]/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsitePagePreviewPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `getWebsitePage`, `notFound`, `String` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/link`, `next/navigation`, `@/lib/auth/session`, `@/components/website-admin/website-preview-frame`, `@/lib/services/website/permissions`, `@/lib/services/website/pages/queries` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/link`, `next/navigation`, `@/lib/auth/session`, `@/components/website-admin/website-preview-frame`, `@/lib/services/website/permissions`, `@/lib/services/website/pages/queries`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/preview/page/[id]/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/preview/post/[id]/page.tsx`

**Kar chie:**
`app/(app)/admin/website/preview/post/[id]/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `posts`, `loaders`, `WebsitePostPreviewPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `getWebsitePost`, `notFound`, `Date` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/link`, `next/navigation`, `@/components/website/blog/blog-article-view`, `@/components/website/news/news-article-view`, `@/components/website-admin/website-preview-frame`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/posts/queries` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/link`, `next/navigation`, `@/components/website/blog/blog-article-view`, `@/components/website/news/news-article-view`, `@/components/website-admin/website-preview-frame`, `@/lib/auth/session`, `@/lib/services/website/permissions`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/preview/post/[id]/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/qa/page.tsx`

**Kar chie:**
`app/(app)/admin/website/qa/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteQaAdminPage`, `requireAuth`, `canAccessWebsiteCmsAsync`, `redirect`, `getWebsiteQaDashboard` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-qa-dashboard`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/qa` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-qa-dashboard`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/qa`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/qa/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/redirects/page.tsx`

**Kar chie:**
`app/(app)/admin/website/redirects/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteRedirectsAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsiteRedirects` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-redirects-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/settings/mutations` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-redirects-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/settings/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/redirects/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/seo/page.tsx`

**Kar chie:**
`app/(app)/admin/website/seo/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteSeoAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsiteSeo`, `listWebsitePages`, `listWebsitePosts`, `Map` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-seo-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/pages/mutations`, `@/lib/services/website/permissions`, `@/lib/services/website/posts/mutations`, `@/lib/services/website/settings/mutations` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-seo-manager`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/pages/mutations`, `@/lib/services/website/permissions`, `@/lib/services/website/posts/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/seo/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/seo-console/page.tsx`

**Kar chie:**
`app/(app)/admin/website/seo-console/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteSeoConsoleAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `getWebsiteSeoConsole` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-seo-console-panel`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/seo-console` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-seo-console-panel`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/seo-console`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/seo-console/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/(app)/admin/website/settings/page.tsx`

**Kar chie:**
`app/(app)/admin/website/settings/page.tsx` page/layout-e App Router ast ke entrypoint-e `metadata`, `default export` ra dar source darad. Render-e file ba `WebsiteSettingsAdminPage`, `requireAuth`, `canAccessWebsiteCms`, `redirect`, `listWebsiteSettings`, `Boolean` data ya state-e lazem ra amade mikonad va import-haye `next`, `next/navigation`, `@/components/website-admin/website-maintenance-toggle`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/resolve`, `@/lib/services/website/settings/mutations` ra be tree-e route vasl mikonad. In file marz-e route ast: `generateMetadata`, `notFound`, `redirect`, ya component-e default agar vojood darad behavior-e request/SEO/navigation ra dar haman path ta'yin mikonad. Pas content, permission, ya lifecycle-i ke in page neshan midehad az service/component-e nam-borde miayad va taghir contract-e anha output-e route ra mostaghiman avaz mikonad.

**Tabe va export haye asli:**
`metadata`, `default export`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next`, `next/navigation`, `@/components/website-admin/website-maintenance-toggle`, `@/components/ui/section-header`, `@/lib/auth/session`, `@/lib/services/website/permissions`, `@/lib/services/website/resolve`, `@/lib/services/website/settings/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/(app)/admin/website/settings/page.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
