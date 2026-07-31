# Website CMS — source documentation (07-admin-public-api)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `app/api/admin/website/campaigns/route.ts`

**Kar chie:**
`app/api/admin/website/campaigns/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST`, `DELETE` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `URL`, `getWebsiteCampaignStats`, `listWebsiteCampaigns`, `buildCampaignUrl`, `getWebsiteOrigin`, `websiteErrorResponse`, `POST`, `upsertWebsiteCampaign`, `DELETE`, `softDeleteWebsiteCampaign` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/campaigns`, `@/lib/website/seo` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`, `DELETE`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/campaigns`, `@/lib/website/seo`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/campaigns/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/forms/[id]/submissions/route.ts`

**Kar chie:**
`app/api/admin/website/forms/[id]/submissions/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `PATCH` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `URL`, `Number`, `listWebsiteFormSubmissions`, `websiteErrorResponse`, `PATCH`, `updateWebsiteFormSubmission` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/forms/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `PATCH`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/forms/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/forms/[id]/submissions/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/forms/route.ts`

**Kar chie:**
`app/api/admin/website/forms/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST`, `DELETE` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `listWebsiteForms`, `websiteErrorResponse`, `POST`, `upsertWebsiteForm`, `DELETE`, `URL`, `softDeleteWebsiteForm` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`, `DELETE`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/forms/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/leads/route.ts`

**Kar chie:**
`app/api/admin/website/leads/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST`, `PATCH` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `URL`, `listWebsiteLeads`, `Number`, `websiteErrorResponse`, `POST`, `createWebsiteLead`, `PATCH`, `updateWebsiteLead` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/leads` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`, `PATCH`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/leads`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/leads/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/media/[id]/route.ts`

**Kar chie:**
`app/api/admin/website/media/[id]/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `DELETE` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `assertWebsiteCmsAccess`, `findActiveMediaById`, `WebsiteServiceError`, `websiteErrorResponse`, `DELETE`, `softDeleteWebsiteMedia` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/media/mutations`, `@/lib/services/website/repository`, `@/lib/db/prisma`, `@/lib/services/website/permissions`, `@/lib/services/website/errors` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `DELETE`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/media/mutations`, `@/lib/services/website/repository`, `@/lib/db/prisma`, `@/lib/services/website/permissions`, `@/lib/services/website/errors`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/media/[id]/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/media/route.ts`

**Kar chie:**
`app/api/admin/website/media/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `URL`, `listWebsiteMedia`, `websiteErrorResponse`, `POST`, `registerWebsiteMedia` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/media/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/media/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/media/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/menus/route.ts`

**Kar chie:**
`app/api/admin/website/menus/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `listWebsiteMenus`, `websiteErrorResponse`, `POST`, `ensureWebsiteMenu`, `upsertWebsiteMenuItem` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations`, `@prisma/client` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations`, `@prisma/client`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/menus/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/pages/[id]/route.ts`

**Kar chie:**
`app/api/admin/website/pages/[id]/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `PATCH`, `DELETE` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `getWebsitePage`, `websiteErrorResponse`, `PATCH`, `upsertWebsitePage`, `DELETE`, `softDeleteWebsitePage` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/pages/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `PATCH`, `DELETE`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/pages/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/pages/[id]/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/pages/route.ts`

**Kar chie:**
`app/api/admin/website/pages/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `listWebsitePages`, `websiteErrorResponse`, `POST`, `upsertWebsitePage` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/pages/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/pages/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/pages/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/posts/[id]/route.ts`

**Kar chie:**
`app/api/admin/website/posts/[id]/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `PATCH`, `DELETE`, `PUT` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `getWebsitePost`, `websiteErrorResponse`, `PATCH`, `updateWebsitePost`, `DELETE`, `softDeleteWebsitePost`, `PUT`, `transitionWebsitePost` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/posts/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `PATCH`, `DELETE`, `PUT`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/posts/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/posts/[id]/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/posts/route.ts`

**Kar chie:**
`app/api/admin/website/posts/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `URL`, `Number`, `listWebsitePosts`, `websiteErrorResponse`, `POST`, `createWebsitePost` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/posts/mutations`, `@prisma/client` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/posts/mutations`, `@prisma/client`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/posts/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/redirects/route.ts`

**Kar chie:**
`app/api/admin/website/redirects/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST`, `DELETE` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `listWebsiteRedirects`, `websiteErrorResponse`, `POST`, `upsertWebsiteRedirect`, `DELETE`, `URL`, `softDeleteWebsiteRedirect` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`, `DELETE`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/redirects/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/revisions/[id]/restore/route.ts`

**Kar chie:**
`app/api/admin/website/revisions/[id]/restore/route.ts` route handler-e Website CMS ast; source handler-haye `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `POST`, `requireWebsiteActor`, `restoreWebsiteRevision`, `websiteErrorResponse` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/revisions/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/revisions/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/revisions/[id]/restore/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/revisions/route.ts`

**Kar chie:**
`app/api/admin/website/revisions/route.ts` route handler-e Website CMS ast; source handler-haye `GET` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `URL`, `Number`, `listWebsiteRevisions`, `websiteErrorResponse` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/revisions/queries` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/revisions/queries`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/revisions/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/seo/route.ts`

**Kar chie:**
`app/api/admin/website/seo/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `listWebsiteSeo`, `websiteErrorResponse`, `POST`, `upsertWebsiteSeo` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/seo/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/seo-console/route.ts`

**Kar chie:**
`app/api/admin/website/seo-console/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `getWebsiteSeoConsole`, `websiteErrorResponse`, `POST`, `resolveWebsiteSeoIssue`, `runWebsiteSeoScan` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/seo-console` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/seo-console`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/seo-console/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/admin/website/settings/route.ts`

**Kar chie:**
`app/api/admin/website/settings/route.ts` route handler-e Website CMS ast; source handler-haye `GET`, `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `requireWebsiteActor`, `listWebsiteSettings`, `websiteErrorResponse`, `POST`, `upsertWebsiteSetting` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`, `POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/settings/mutations`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/admin/website/settings/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/website/forms/submit/route.ts`

**Kar chie:**
`app/api/website/forms/submit/route.ts` route handler-e Website CMS ast; source handler-haye `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `POST`, `hashWebsiteClientIp`, `getRequestClientIp`, `submitPublicWebsiteForm`, `String`, `websiteErrorResponse` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/intake`, `@/lib/services/website/public-security` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/intake`, `@/lib/services/website/public-security`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/website/forms/submit/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/website/media/[id]/route.ts`

**Kar chie:**
`app/api/website/media/[id]/route.ts` route handler-e Website CMS ast; source handler-haye `GET` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `getStorageProvider`, `readFile`, `NextResponse`, `encodeURIComponent` ra seda mizand va ba import-haye `node:fs/promises`, `next/server`, `@/lib/db/prisma`, `@/lib/providers/storage` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`node:fs/promises`, `next/server`, `@/lib/db/prisma`, `@/lib/providers/storage`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/website/media/[id]/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/website/media/upload/route.ts`

**Kar chie:**
`app/api/website/media/upload/route.ts` route handler-e Website CMS ast; source handler-haye `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `POST`, `getStorageProvider`, `transaction`, `async`, `appendAuditEvent`, `Date`, `websiteErrorResponse` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/db/prisma`, `@/lib/providers/storage`, `@/lib/services/audit/events` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/db/prisma`, `@/lib/providers/storage`, `@/lib/services/audit/events`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/website/media/upload/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/website/newsletter/subscribe/route.ts`

**Kar chie:**
`app/api/website/newsletter/subscribe/route.ts` route handler-e Website CMS ast; source handler-haye `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `POST`, `hashWebsiteClientIp`, `getRequestClientIp`, `subscribeWebsiteNewsletter`, `websiteErrorResponse` ra seda mizand va ba import-haye `next/server`, `@/lib/api/website`, `@/lib/services/website/newsletter`, `@/lib/services/website/public-security` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/api/website`, `@/lib/services/website/newsletter`, `@/lib/services/website/public-security`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/website/newsletter/subscribe/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/website/newsletter/unsubscribe/route.ts`

**Kar chie:**
`app/api/website/newsletter/unsubscribe/route.ts` route handler-e Website CMS ast; source handler-haye `POST` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `POST`, `unsubscribeWebsiteNewsletter` ra seda mizand va ba import-haye `next/server`, `@/lib/services/website/newsletter`, `@/lib/services/website/errors` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`POST`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/services/website/newsletter`, `@/lib/services/website/errors`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/website/newsletter/unsubscribe/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/website/redirects/route.ts`

**Kar chie:**
`app/api/website/redirects/route.ts` route handler-e Website CMS ast; source handler-haye `GET` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `getPublicWebsiteRedirects` ra seda mizand va ba import-haye `next/server`, `@/lib/services/website/public/redirects` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/services/website/public/redirects`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/website/redirects/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `app/api/website/search/suggest/route.ts`

**Kar chie:**
`app/api/website/search/suggest/route.ts` route handler-e Website CMS ast; source handler-haye `GET` ra baraye HTTP request expose mikonad. Badan-e route mostaghiman `GET`, `URL`, `getSearchSuggestions` ra seda mizand va ba import-haye `next/server`, `@/lib/services/website/public-search` input, actor, response ya error mapping ra be service-haye domain vasl mikonad. Baraye in endpoint, route faghat orchestration ast: validation, authorization, rate-limit ya storage policy-e vaghei dar helper/service-e import-shode enforce mishavad. Har taghir dar method, status response, ya payload-e in handler caller-haye admin/public va cache behavior-e hamon URL ra asar midahad.

**Tabe va export haye asli:**
`GET`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: consumer-ha az import-path-e module ya route-e haman domain estefade mikonand. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/server`, `@/lib/services/website/public-search`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `app/api/website/search/suggest/route.ts` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
