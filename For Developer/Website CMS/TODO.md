# Website CMS — source inventory

Large module — document in sub-group passes.

## Schema / models
- [x] prisma/schema.prisma

## Note — owned elsewhere
- Analytics capture/consent services & beacon → see `Analytics/`
- Support widget → see `Website Ticketing Widget/`

## Sub-group A — Bootstrap / permissions / repository / workflow
### Services
- [x] lib/services/website/index.ts
- [x] lib/services/website/bootstrap.ts
- [x] lib/services/website/permissions.ts
- [x] lib/services/website/repository.ts
- [x] lib/services/website/errors.ts
- [x] lib/services/website/workflow.ts
- [x] lib/services/website/resolve.ts
- [x] lib/services/website/schedule.ts
- [x] lib/services/website/cdn.ts
- [x] lib/services/website/i18n.ts
- [x] lib/services/website/maintenance.ts
- [x] lib/services/website/content-seed.ts
- [x] lib/services/website/notify.ts
- [x] lib/services/website/sync-company-contact.ts

## Sub-group B — Pages / posts / revisions / settings
### Services
- [x] lib/services/website/pages/mutations.ts
- [x] lib/services/website/pages/queries.ts
- [x] lib/services/website/posts/mutations.ts
- [x] lib/services/website/posts/queries.ts
- [x] lib/services/website/revisions/mutations.ts
- [x] lib/services/website/revisions/queries.ts
- [x] lib/services/website/settings/mutations.ts
- [x] lib/services/website/settings/queries.ts
- [x] lib/services/website/page-loader.ts
- [x] lib/services/website/announcements.ts
- [x] lib/services/website/memberships.ts

## Sub-group C — Media / menus / SEO / QA
### Services
- [x] lib/services/website/media/mutations.ts
- [x] lib/services/website/media/queries.ts
- [x] lib/services/website/media-loader.ts
- [x] lib/services/website/menu-loader.ts
- [x] lib/services/website/seo-loader.ts
- [x] lib/services/website/seo-console.ts
- [x] lib/services/website/qa.ts

## Sub-group D — Forms / leads / campaigns / newsletter
### Services
- [x] lib/services/website/forms/builder.ts
- [x] lib/services/website/forms/mutations.ts
- [x] lib/services/website/leads.ts
- [x] lib/services/website/campaigns.ts
- [x] lib/services/website/newsletter.ts
- [x] lib/services/website/intake.ts
- [x] lib/services/website/public-security.ts

## Sub-group E — Public loaders / personalization / search / redirects
### Services
- [x] lib/services/website/public/content.ts
- [x] lib/services/website/public/redirects.ts
- [x] lib/services/website/homepage-loader.ts
- [x] lib/services/website/about-loader.ts
- [x] lib/services/website/blog-loader.ts
- [x] lib/services/website/news-loader.ts
- [x] lib/services/website/careers-loader.ts
- [x] lib/services/website/certificates-loader.ts
- [x] lib/services/website/contact-loader.ts
- [x] lib/services/website/downloads-loader.ts
- [x] lib/services/website/faq-loader.ts
- [x] lib/services/website/gallery-loader.ts
- [x] lib/services/website/landing-loader.ts
- [x] lib/services/website/projects-loader.ts
- [x] lib/services/website/services-loader.ts
- [x] lib/services/website/personalization.ts
- [x] lib/services/website/recommendations.ts
- [x] lib/services/website/public-search.ts

## Sub-group F — Static content helpers (`lib/website`)
- [x] lib/website/about-content.ts
- [x] lib/website/blog-content.ts
- [x] lib/website/careers-content.ts
- [x] lib/website/certificates-content.ts
- [x] lib/website/contact-content.ts
- [x] lib/website/contextual-cta.ts
- [x] lib/website/cta-content.ts
- [x] lib/website/cx-storage.ts
- [x] lib/website/downloads-content.ts
- [x] lib/website/faq-content.ts
- [x] lib/website/gallery-content.ts
- [x] lib/website/home-content.ts
- [x] lib/website/home-images.ts
- [x] lib/website/legal-content.ts
- [x] lib/website/log.ts
- [x] lib/website/maintenance-env.ts
- [x] lib/website/middleware-redirects.ts
- [x] lib/website/nav.ts
- [x] lib/website/news-content.ts
- [x] lib/website/pagination.ts
- [x] lib/website/projects-content.ts
- [x] lib/website/routes.ts
- [x] lib/website/seo.ts
- [x] lib/website/services-content.ts
- [x] lib/website/site-search.ts

## Actions / API client / validations
- [x] lib/actions/website.ts
- [x] lib/api/website.ts
- [x] lib/validations/website.ts

## Sub-group G — Admin API routes
- [x] app/api/admin/website/campaigns/route.ts
- [x] app/api/admin/website/forms/[id]/submissions/route.ts
- [x] app/api/admin/website/forms/route.ts
- [x] app/api/admin/website/leads/route.ts
- [x] app/api/admin/website/media/[id]/route.ts
- [x] app/api/admin/website/media/route.ts
- [x] app/api/admin/website/menus/route.ts
- [x] app/api/admin/website/pages/[id]/route.ts
- [x] app/api/admin/website/pages/route.ts
- [x] app/api/admin/website/posts/[id]/route.ts
- [x] app/api/admin/website/posts/route.ts
- [x] app/api/admin/website/redirects/route.ts
- [x] app/api/admin/website/revisions/[id]/restore/route.ts
- [x] app/api/admin/website/revisions/route.ts
- [x] app/api/admin/website/seo/route.ts
- [x] app/api/admin/website/seo-console/route.ts
- [x] app/api/admin/website/settings/route.ts

## Sub-group H — Public website API (non-analytics)
- [x] app/api/website/forms/submit/route.ts
- [x] app/api/website/media/[id]/route.ts
- [x] app/api/website/media/upload/route.ts
- [x] app/api/website/newsletter/subscribe/route.ts
- [x] app/api/website/newsletter/unsubscribe/route.ts
- [x] app/api/website/redirects/route.ts
- [x] app/api/website/search/suggest/route.ts

## Sub-group I — CMS admin pages
- [x] app/(app)/admin/website/announcements/page.tsx
- [x] app/(app)/admin/website/blog/page.tsx
- [x] app/(app)/admin/website/campaigns/page.tsx
- [x] app/(app)/admin/website/forms/page.tsx
- [x] app/(app)/admin/website/landing/page.tsx
- [x] app/(app)/admin/website/layout.tsx
- [x] app/(app)/admin/website/leads/page.tsx
- [x] app/(app)/admin/website/locales/page.tsx
- [x] app/(app)/admin/website/media/page.tsx
- [x] app/(app)/admin/website/members/page.tsx
- [x] app/(app)/admin/website/menus/page.tsx
- [x] app/(app)/admin/website/news/page.tsx
- [x] app/(app)/admin/website/newsletter/page.tsx
- [x] app/(app)/admin/website/page.tsx
- [x] app/(app)/admin/website/pages/page.tsx
- [x] app/(app)/admin/website/preview/page/[id]/page.tsx
- [x] app/(app)/admin/website/preview/post/[id]/page.tsx
- [x] app/(app)/admin/website/qa/page.tsx
- [x] app/(app)/admin/website/redirects/page.tsx
- [x] app/(app)/admin/website/seo/page.tsx
- [x] app/(app)/admin/website/seo-console/page.tsx
- [x] app/(app)/admin/website/settings/page.tsx

## Sub-group J — CMS admin components
- [x] components/website-admin/cms-toast.tsx
- [x] components/website-admin/cms-ui.tsx
- [x] components/website-admin/website-admin-nav.tsx
- [x] components/website-admin/website-announcements-manager.tsx
- [x] components/website-admin/website-campaigns-manager.tsx
- [x] components/website-admin/website-form-builder.tsx
- [x] components/website-admin/website-forms-manager.tsx
- [x] components/website-admin/website-leads-manager.tsx
- [x] components/website-admin/website-locales-manager.tsx
- [x] components/website-admin/website-maintenance-toggle.tsx
- [x] components/website-admin/website-media-library.tsx
- [x] components/website-admin/website-members-manager.tsx
- [x] components/website-admin/website-menu-builder.tsx
- [x] components/website-admin/website-newsletter-manager.tsx
- [x] components/website-admin/website-page-sections-editor.tsx
- [x] components/website-admin/website-pages-manager.tsx
- [x] components/website-admin/website-post-form.tsx
- [x] components/website-admin/website-posts-manager.tsx
- [x] components/website-admin/website-preview-frame.tsx
- [x] components/website-admin/website-qa-dashboard.tsx
- [x] components/website-admin/website-redirects-manager.tsx
- [x] components/website-admin/website-revision-history.tsx
- [x] components/website-admin/website-seo-console-panel.tsx
- [x] components/website-admin/website-seo-manager.tsx
- [x] components/website-admin/website-unsaved-guard.tsx

## Sub-group K — Marketing route group pages
- [x] app/(marketing)/about/page.tsx
- [x] app/(marketing)/blog/[slug]/page.tsx
- [x] app/(marketing)/blog/page.tsx
- [x] app/(marketing)/careers/page.tsx
- [x] app/(marketing)/certificates/page.tsx
- [x] app/(marketing)/consultation/page.tsx
- [x] app/(marketing)/contact/page.tsx
- [x] app/(marketing)/downloads/page.tsx
- [x] app/(marketing)/error.tsx
- [x] app/(marketing)/faq/page.tsx
- [x] app/(marketing)/favorites/page.tsx
- [x] app/(marketing)/forms/[slug]/page.tsx
- [x] app/(marketing)/gallery/page.tsx
- [x] app/(marketing)/layout.tsx
- [x] app/(marketing)/loading.tsx
- [x] app/(marketing)/lp/[slug]/page.tsx
- [x] app/(marketing)/news/[slug]/page.tsx
- [x] app/(marketing)/news/page.tsx
- [x] app/(marketing)/newsletter/confirm/page.tsx
- [x] app/(marketing)/newsletter/unsubscribe/page.tsx
- [x] app/(marketing)/not-found.tsx
- [x] app/(marketing)/page.tsx
- [x] app/(marketing)/privacy/page.tsx
- [x] app/(marketing)/projects/[slug]/page.tsx
- [x] app/(marketing)/projects/page.tsx
- [x] app/(marketing)/services/[slug]/page.tsx
- [x] app/(marketing)/services/compare/page.tsx
- [x] app/(marketing)/services/page.tsx
- [x] app/(marketing)/site-search/page.tsx
- [x] app/(marketing)/terms/page.tsx

## Sub-group L — Public website components
- [x] components/website/about/about-page-view.tsx
- [x] components/website/blog/blog-article-view.tsx
- [x] components/website/blog/blog-index-view.tsx
- [x] components/website/career-benefit-card.tsx
- [x] components/website/careers/careers-page-view.tsx
- [x] components/website/certificate-card.tsx
- [x] components/website/certificates/certificates-page-view.tsx
- [x] components/website/consultation/consultation-page-view.tsx
- [x] components/website/contact/contact-page-view.tsx
- [x] components/website/contact-card.tsx
- [x] components/website/download-card.tsx
- [x] components/website/downloads/downloads-page-view.tsx
- [x] components/website/dynamic-public-form.tsx
- [x] components/website/faq/faq-page-view.tsx
- [x] components/website/gallery/gallery-page-view.tsx
- [x] components/website/gallery-grid.tsx
- [x] components/website/home/home-faq-accordion.tsx
- [x] components/website/home/home-gallery-strip.tsx
- [x] components/website/home/home-hero-blueprint-art.tsx
- [x] components/website/home/home-hero-atmosphere-overlay.tsx
- [x] components/website/home/home-hero-media.tsx
- [x] components/website/home/home-intro-visual.tsx
- [x] components/website/home/home-page-view.tsx
- [x] components/website/home/home-project-card.tsx
- [x] components/website/home/home-stats-grid.tsx
- [x] components/website/index.ts
- [x] components/website/legal/legal-page-view.tsx
- [x] components/website/news/news-article-view.tsx
- [x] components/website/news/news-index-view.tsx
- [x] components/website/newsletter-unsubscribe-form.tsx
- [x] components/website/projects/project-detail-view.tsx
- [x] components/website/projects/projects-filter-catalog.tsx
- [x] components/website/projects/projects-page-view.tsx
- [x] components/website/recruitment-timeline.tsx
- [x] components/website/search/site-search-page-view.tsx
- [x] components/website/service-icon.tsx
- [x] components/website/services/service-detail-view.tsx
- [x] components/website/services/services-page-view.tsx
- [x] components/website/website-announcement-banner.tsx
- [x] components/website/website-article-card.tsx
- [x] components/website/website-article-cx-tools.tsx
- [x] components/website/website-breadcrumb.tsx
- [x] components/website/website-button.tsx
- [x] lib/website/hero-webgl-gate.ts
- [x] lib/website/hero-building.ts
- [x] lib/website/structural-bay.ts
- [x] components/website/website-card.tsx
- [x] components/website/website-consultation-form.tsx
- [x] components/website/website-contact-form.tsx
- [x] components/website/website-container.tsx
- [x] components/website/website-contextual-cta.tsx
- [x] components/website/website-conversion-band.tsx
- [x] components/website/website-cover-placeholder.tsx
- [x] components/website/website-error-fallback.tsx
- [x] components/website/website-faq.tsx
- [x] components/website/website-favorite-button.tsx
- [x] components/website/website-favorites-page.tsx
- [x] components/website/website-footer.tsx
- [x] components/website/website-header.tsx
- [x] components/website/website-hero.tsx
- [x] components/website/website-image.tsx
- [x] components/website/website-json-ld.tsx
- [x] components/website/website-maintenance-view.tsx
- [x] components/website/website-newsletter-form.tsx
- [x] components/website/website-not-found-view.tsx
- [x] components/website/website-pagination.tsx
- [x] components/website/website-personalization-band.tsx
- [x] components/website/website-placeholder-page.tsx
- [x] components/website/website-project-card.tsx
- [x] components/website/website-recently-viewed.tsx
- [x] components/website/website-recommendations-grid.tsx
- [x] components/website/website-section.tsx
- [x] components/website/website-service-card.tsx
- [x] components/website/website-service-compare-toggle.tsx
- [x] components/website/website-service-compare-view.tsx
- [x] components/website/website-share-center.tsx
- [x] components/website/website-shell.tsx
- [x] components/website/website-site-search-advanced.tsx
- [x] components/website/website-site-search.tsx
- [x] components/website/website-skip-link.tsx
- [x] components/website/website-stats-grid.tsx
- [x] components/website/website-sticky-cta.tsx
- [x] components/website/website-timeline.tsx

## Scripts
- [x] scripts/sync-company-contact.ts
- [x] scripts/website-qa-links.mjs

