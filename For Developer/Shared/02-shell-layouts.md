# Shared - App shell, layout, va global style

In file faghat source-haye Shared inventory document shodeand. Har heading yek source-e mostaghel ast.

## App shell / layouts / global styles

## `app/layout.tsx`

**Kar chie:**
`app/layout.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `metadata`, `RootLayout`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next`, `next/font/google`, `@/lib/website/seo`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/globals.css`

**Kar chie:**
`app/globals.css` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-e module-i sarih nadarad; convention-e Next.js/toolchain/script file ra discover va execute mikonad.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/error.tsx`

**Kar chie:**
`app/error.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `AppError`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `@/components/website/website-error-fallback`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/global-error.tsx`

**Kar chie:**
`app/global-error.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `GlobalError`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/not-found.tsx`

**Kar chie:**
`app/not-found.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `RootNotFound`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `@/components/website/website-not-found-view`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/robots.ts`

**Kar chie:**
`app/robots.ts` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `robots`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next`, `@/lib/website/maintenance-env`, `@/lib/website/seo`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/sitemap.ts`

**Kar chie:**
`app/sitemap.ts` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `sitemap`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next`, `@/lib/db/prisma`, `@/lib/services/website/projects-loader`, `@/lib/services/website/services-loader`, `@/lib/website/seo`, `@/lib/website/log`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/(app)/layout.tsx`

**Kar chie:**
`app/(app)/layout.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `AppLayout`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next/navigation`, `@/components/layout/app-header`, `@/components/layout/app-sidebar`, `@/components/ui/sheet-frame`, `@/lib/constants/roles`, `@/lib/constants/site-features`, `@/lib/auth/session`, `@/lib/auth/permissions/resolve`, `@/lib/services/website/permissions`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/(app)/loading.tsx`

**Kar chie:**
`app/(app)/loading.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `AppLoading`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-e import-i sarih nadarad; runtime/toolchain/OS va environment variable-ha mitavanand dependency bashand.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `app/(public)/layout.tsx`

**Kar chie:**
`app/(public)/layout.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `PublicLayout`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `@/components/website/website-shell`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `components/layout/app-header.tsx`

**Kar chie:**
`components/layout/app-header.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `AppHeader`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `@/components/layout/back-to-website-link`, `@/components/notifications/notification-bell`, `@/components/search/search-palette`, `@/components/ui/title-block`, `./user-menu`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `components/layout/app-sidebar.tsx`

**Kar chie:**
`components/layout/app-sidebar.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `AppSidebar`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next/link`, `next/navigation`, `@/components/layout/back-to-website-link`, `@/components/brand/company-logo`, `@/components/messenger/messenger-unread-badge`, `@/lib/constants/app-nav`, `@/lib/utils/cn`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `components/layout/user-menu.tsx`

**Kar chie:**
`components/layout/user-menu.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `UserMenu`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next/link`, `@/lib/actions/auth`, `@/components/ui/button`, `@/components/ui/user-avatar`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `components/layout/back-to-website-link.tsx`

**Kar chie:**
`components/layout/back-to-website-link.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `BackToWebsiteLink`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next/link`, `@/lib/utils/cn`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `components/layout/public-header.tsx`

**Kar chie:**
`components/layout/public-header.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `PublicHeader`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next/link`, `@/components/brand/company-logo`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `components/layout/public-footer.tsx`

**Kar chie:**
`components/layout/public-footer.tsx` part-e shell/layout-e App Router ast va structure-e visible, navigation, loading/error fallback, ya metadata-e route-ha ra markazi mikonad. Ba convention-e file location, Next.js in layer ra baraye segment-e marboot discover mikonad; page-haye domaini contract-e children/props/context-e an ra migirand. In source jaye enforcement-e authorization-e server nist, harchand UI mitavanad nav ya identity-e user ra neshan dahad. Taghir dar link, metadata, wrapper, a11y, loading/error behavior, ya style mitone route-haye bisyari ra asar bedahad. Dependency-haye widget-e shared (notification/search/messenger/brand) owner-e domain-e khod mimanand.

**Tabe va export haye asli:**
Export-haye sarih: `PublicFooter`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `next/link`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---

## `lib/constants/app-nav.ts`

**Kar chie:**
`lib/constants/app-nav.ts` source-e shared ast ke contract-e cross-cutting ra markazi mikonad ta domain-ha implementation-e duplicate nasazand. Framework/toolchain ya module-ha file ra discover/import mikonand va caller-ha be behavior-e sabet-e an eteka darand. Content bayad boundary-e shared ra hefz konad: policy-e business-e yek domain nabayad bedune dalil inja gharar begirad. Taghir dar an momkene consumer-haye motaadedi ra asar bedahad; pas input/output, runtime, environment dependency, va compatibility-e existing ra ghabl az edit check konid. API/config bayad backward compatible ya explicit migration-shode bemanad.

**Tabe va export haye asli:**
Export-haye sarih: `NavItem`, `APP_NAV_ITEMS`. Inha API-e module baraye caller-ha hastand.

**Kojaha estefade mishe va che asari dare:**
In source dar layer-e `App shell / layouts / global styles` ast va consumer-haye shared/domaini be contract-e an eteka darand. Taghir dar an be caller-ha va runtime-e marboot asar migzarad; import/route/toolchain-e marboot ra ghabl az taghir check konid.

**Vabastegi ha:**
Vabastegi-haye direct: `@/lib/auth/permissions/catalog`, `@/lib/constants/site-features`.

**Noktee mohem:**
Taghir-e contract mitone consumer-haye mokhtalef ra beshkanad; type/build va use-case-haye asar-pazir ra verify konid.

---
