# Website CMS — source documentation (09-cms-admin-components)

Har section az source-e vaghei-e repository baznevisi shode ast.

## `components/website-admin/cms-toast.tsx`

**Kar chie:**
`components/website-admin/cms-toast.tsx` component-e React ast ke export-haye `CmsToastProvider`, `useCmsToast` ra be consumer-haye website midahad. Source-e component `CmsToastProvider`, `useCallback`, `setItems`, `useMemo`, `min`, `calc`, `useCmsToast`, `useContext` ra seda mizand va UI-e khod ra ba `ToastContextValue`, `ToastItem`, `ToastContext` va import-haye `react`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`CmsToastProvider`, `useCmsToast`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/layout.tsx`, `components/website-admin/website-newsletter-manager.tsx`, `components/website-admin/website-qa-dashboard.tsx`, `components/website-admin/website-redirects-manager.tsx`, `components/website-admin/website-campaigns-manager.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/cms-toast.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/cms-ui.tsx`

**Kar chie:**
`components/website-admin/cms-ui.tsx` component-e React ast ke export-haye `CmsConfirmButton`, `CmsStatusBadge`, `CmsEmptyState`, `CmsSkeleton`, `CmsPagination` ra be consumer-haye website midahad. Source-e component `CmsConfirmButton`, `useState`, `useTransition`, `setOpen`, `startTransition`, `async`, `onConfirm`, `CmsStatusBadge`, `CmsEmptyState`, `CmsSkeleton`, `CmsPagination`, `href` ra seda mizand va UI-e khod ra ba `Button` va import-haye `react`, `@/components/ui/button`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`CmsConfirmButton`, `CmsStatusBadge`, `CmsEmptyState`, `CmsSkeleton`, `CmsPagination`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website-admin/website-newsletter-manager.tsx`, `components/website-admin/website-redirects-manager.tsx`, `components/website-admin/website-page-sections-editor.tsx`, `components/website-admin/website-post-form.tsx`, `components/website-admin/website-announcements-manager.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/components/ui/button`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/cms-ui.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-admin-nav.tsx`

**Kar chie:**
`components/website-admin/website-admin-nav.tsx` component-e React ast ke export-haye `WebsiteAdminNav` ra be consumer-haye website midahad. Source-e component `shown`, `WebsiteAdminNav`, `usePathname` ra seda mizand va UI-e khod ra ba `Link` va import-haye `next/link`, `next/navigation`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteAdminNav`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/layout.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `next/navigation`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-admin-nav.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-announcements-manager.tsx`

**Kar chie:**
`components/website-admin/website-announcements-manager.tsx` component-e React ast ke export-haye `WebsiteAnnouncementsManager`, `AnnouncementRow` ra be consumer-haye website midahad. Source-e component `WebsiteAnnouncementsManager`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `startTransition`, `async`, `upsertWebsiteAnnouncementAction`, `toast`, `setSlug`, `setTitle`, `setBody` ra seda mizand va UI-e khod ra ba `Input`, `Button`, `CmsEmptyState`, `CmsConfirmButton` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteAnnouncementsManager`, `AnnouncementRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/announcements/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-announcements-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-campaigns-manager.tsx`

**Kar chie:**
`components/website-admin/website-campaigns-manager.tsx` component-e React ast ke export-haye `WebsiteCampaignsManager`, `CampaignRow` ra be consumer-haye website midahad. Source-e component `WebsiteCampaignsManager`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `setCreating`, `FormData`, `startTransition`, `async`, `upsertWebsiteCampaignAction`, `String`, `toast` ra seda mizand va UI-e khod ra ba `Button`, `Input` va import-haye `next/navigation`, `react`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteCampaignsManager`, `CampaignRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/campaigns/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/navigation`, `react`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-campaigns-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-form-builder.tsx`

**Kar chie:**
`components/website-admin/website-form-builder.tsx` component-e React ast ke export-haye `WebsiteFormBuilder` ra be consumer-haye website midahad. Source-e component `builder`, `WebsiteFormBuilder`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `updateField`, `setFields`, `startTransition`, `async`, `buildWebsiteFormAction`, `toast` ra seda mizand va UI-e khod ra ba `FieldDraft`, `Input`, `Button` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteFormBuilder`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/forms/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-form-builder.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-forms-manager.tsx`

**Kar chie:**
`components/website-admin/website-forms-manager.tsx` component-e React ast ke export-haye `WebsiteFormsManager`, `SubmissionRow` ra be consumer-haye website midahad. Source-e component `WebsiteFormsManager`, `useRouter`, `useCmsToast`, `useTransition`, `useMemo`, `csvRow`, `startTransition`, `async`, `upsertWebsiteFormAction`, `toast`, `FormData`, `String` ra seda mizand va UI-e khod ra ba `SubmissionRow`, `CmsEmptyState`, `Button`, `CmsConfirmButton`, `CmsPagination` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`, `@/lib/utils/csv-stream` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteFormsManager`, `SubmissionRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/forms/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`, `@/lib/utils/csv-stream`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-forms-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-leads-manager.tsx`

**Kar chie:**
`components/website-admin/website-leads-manager.tsx` component-e React ast ke export-haye `WebsiteLeadsManager`, `LeadRow` ra be consumer-haye website midahad. Source-e component `WebsiteLeadsManager`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `setCreating`, `FormData`, `startTransition`, `async`, `createWebsiteLeadAction`, `String`, `toast` ra seda mizand va UI-e khod ra ba `Button`, `Input`, `CmsStatusBadge` va import-haye `next/navigation`, `react`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteLeadsManager`, `LeadRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/leads/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/navigation`, `react`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-leads-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-locales-manager.tsx`

**Kar chie:**
`components/website-admin/website-locales-manager.tsx` component-e React ast ke export-haye `WebsiteLocalesManager`, `LocaleRow` ra be consumer-haye website midahad. Source-e component `WebsiteLocalesManager`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `startTransition`, `async`, `upsertWebsiteLocaleAction`, `toast`, `setCode`, `setName`, `setDirection` ra seda mizand va UI-e khod ra ba `Input`, `Button` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteLocalesManager`, `LocaleRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/locales/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-locales-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-maintenance-toggle.tsx`

**Kar chie:**
`components/website-admin/website-maintenance-toggle.tsx` component-e React ast ke export-haye `WebsiteMaintenanceToggle` ra be consumer-haye website midahad. Source-e component `mode`, `WebsiteMaintenanceToggle`, `useRouter`, `useCmsToast`, `useState`, `useTransition`, `setEnabled`, `setMessage`, `startTransition`, `async`, `upsertWebsiteSettingAction`, `toast` ra seda mizand va UI-e khod ra ba `Button` va import-haye `next/navigation`, `react`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteMaintenanceToggle`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/settings/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/navigation`, `react`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-maintenance-toggle.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-media-library.tsx`

**Kar chie:**
`components/website-admin/website-media-library.tsx` component-e React ast ke export-haye `WebsiteMediaLibrary`, `MediaItem` ra be consumer-haye website midahad. Source-e component `formatBytes`, `WebsiteMediaLibrary`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `useMemo`, `Set`, `upload`, `FormData`, `uploadWebsiteMediaAction`, `toast` ra seda mizand va UI-e khod ra ba `Input`, `CmsEmptyState`, `Button`, `CmsConfirmButton` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteMediaLibrary`, `MediaItem`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/media/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-media-library.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-members-manager.tsx`

**Kar chie:**
`components/website-admin/website-members-manager.tsx` component-e React ast ke export-haye `WebsiteMembersManager`, `MembershipRow` ra be consumer-haye website midahad. Source-e component `WebsiteMembersManager`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `startTransition`, `async`, `upsertWebsiteCmsMembershipAction`, `toast`, `setUserId`, `setRole`, `deleteWebsiteCmsMembershipAction` ra seda mizand va UI-e khod ra ba `Input`, `Button`, `CmsEmptyState`, `CmsConfirmButton` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteMembersManager`, `MembershipRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/members/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-members-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-menu-builder.tsx`

**Kar chie:**
`components/website-admin/website-menu-builder.tsx` component-e React ast ke export-haye `WebsiteMenuBuilder`, `MenuItemRow`, `MenuRow` ra be consumer-haye website midahad. Source-e component `WebsiteMenuBuilder`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `useMemo`, `childrenOf`, `persistOrder`, `upsertWebsiteMenuItemAction`, `toast`, `setActiveMenuId`, `setDragId` ra seda mizand va UI-e khod ra ba `CmsEmptyState`, `MenuItemForm`, `MenuItemCard`, `CmsConfirmButton`, `Input`, `Button` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteMenuBuilder`, `MenuItemRow`, `MenuRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/menus/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-menu-builder.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-newsletter-manager.tsx`

**Kar chie:**
`components/website-admin/website-newsletter-manager.tsx` component-e React ast ke export-haye `WebsiteNewsletterManager`, `NewsletterRow` ra be consumer-haye website midahad. Source-e component `WebsiteNewsletterManager`, `useRouter`, `useCmsToast`, `useTransition`, `useMemo`, `csvRow`, `String`, `Blob`, `startTransition`, `async`, `updateWebsiteNewsletterSubscriberAction`, `toast` ra seda mizand va UI-e khod ra ba `Button`, `CmsEmptyState`, `CmsConfirmButton`, `CmsPagination` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`, `@/lib/utils/csv-stream` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteNewsletterManager`, `NewsletterRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/newsletter/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`, `@/lib/utils/csv-stream`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-newsletter-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-page-sections-editor.tsx`

**Kar chie:**
`components/website-admin/website-page-sections-editor.tsx` component-e React ast ke export-haye `WebsitePageSectionsEditor`, `PageSectionRow` ra be consumer-haye website midahad. Source-e component `CMS`, `WebsitePageSectionsEditor`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `setCreating`, `setSelectedKey`, `startTransition`, `async`, `upsertWebsiteSectionAction`, `toast` ra seda mizand va UI-e khod ra ba `Button`, `CmsEmptyState`, `SectionForm`, `Input` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsitePageSectionsEditor`, `PageSectionRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website-admin/website-pages-manager.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-page-sections-editor.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-pages-manager.tsx`

**Kar chie:**
`components/website-admin/website-pages-manager.tsx` component-e React ast ke export-haye `WebsitePagesManager`, `PageRow` ra be consumer-haye website midahad. Source-e component `previewPath`, `WebsitePagesManager`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `Set`, `useMemo`, `toggle`, `setSelected`, `toggleAll`, `setStatusForIds` ra seda mizand va UI-e khod ra ba `Set`, `PageRow`, `Input`, `Button`, `CmsConfirmButton`, `PageEditorForm`, `WebsitePageSectionsEditor`, `CmsEmptyState`, `CmsStatusBadge`, `Link` va import-haye `next/link`, `next/navigation`, `react`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`, `@/components/website-admin/website-page-sections-editor`, `@/components/website-admin/website-revision-history` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsitePagesManager`, `PageRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/pages/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `next/navigation`, `react`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-pages-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-post-form.tsx`

**Kar chie:**
`components/website-admin/website-post-form.tsx` component-e React ast ke export-haye `WebsiteBootstrapButton`, `WebsitePostForm`, `WebsitePostDeleteButton` ra be consumer-haye website midahad. Source-e component `WebsiteBootstrapButton`, `useRouter`, `useCmsToast`, `useTransition`, `startTransition`, `async`, `bootstrapWebsiteCmsAction`, `toast`, `readFormSnapshot`, `FormData`, `String`, `snapshotToPayload` ra seda mizand va UI-e khod ra ba `Button`, `HTMLFormElement`, `WebsiteUnsavedGuard`, `Link`, `Input`, `DateTimePickerInput`, `Alert`, `WebsiteRevisionHistory`, `CmsConfirmButton` va import-haye `next/link`, `next/navigation`, `react`, `@/components/ui/alert`, `@/components/ui/button`, `@/components/ui/datetime-picker`, `@/components/ui/input`, `@/lib/utils/date-input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteBootstrapButton`, `WebsitePostForm`, `WebsitePostDeleteButton`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/page.tsx`, `app/(app)/admin/website/blog/page.tsx`, `app/(app)/admin/website/news/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `next/navigation`, `react`, `@/components/ui/alert`, `@/components/ui/button`, `@/components/ui/datetime-picker`, `@/components/ui/input`, `@/lib/utils/date-input`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-post-form.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-posts-manager.tsx`

**Kar chie:**
`components/website-admin/website-posts-manager.tsx` component-e React ast ke export-haye `WebsitePostsManager`, `PostListItem` ra be consumer-haye website midahad. Source-e component `WebsitePostsManager`, `useRouter`, `useCmsToast`, `useTransition`, `startTransition`, `async`, `publishWebsitePostAction`, `toast`, `transitionWebsitePostAction`, `deleteWebsitePostAction` ra seda mizand va UI-e khod ra ba `Input`, `Button`, `Link`, `CmsEmptyState`, `CmsStatusBadge`, `CmsConfirmButton`, `CmsPagination` va import-haye `next/link`, `next/navigation`, `react`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsitePostsManager`, `PostListItem`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/blog/page.tsx`, `app/(app)/admin/website/news/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/link`, `next/navigation`, `react`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-posts-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-preview-frame.tsx`

**Kar chie:**
`components/website-admin/website-preview-frame.tsx` component-e React ast ke export-haye `WebsitePreviewFrame`, `PreviewMode` ra be consumer-haye website midahad. Source-e component `previews`, `WebsitePreviewFrame`, `setMode` ra seda mizand va UI-e khod ra ba `PreviewMode` va import-haye `react`, `@/lib/utils/cn` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsitePreviewFrame`, `PreviewMode`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/preview/page/[id]/page.tsx`, `app/(app)/admin/website/preview/post/[id]/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `@/lib/utils/cn`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-preview-frame.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-qa-dashboard.tsx`

**Kar chie:**
`components/website-admin/website-qa-dashboard.tsx` component-e React ast ke export-haye `WebsiteQaDashboardPanel`, `QaDiagnostic` ra be consumer-haye website midahad. Source-e component `WebsiteQaDashboardPanel`, `useRouter`, `useCmsToast`, `useTransition`, `Date`, `startTransition`, `async`, `runWebsiteQaScheduleAction`, `toast`, `String` ra seda mizand va UI-e khod ra ba `Button`, `Link` va import-haye `react`, `next/navigation`, `next/link`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteQaDashboardPanel`, `QaDiagnostic`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/qa/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `next/link`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-qa-dashboard.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-redirects-manager.tsx`

**Kar chie:**
`components/website-admin/website-redirects-manager.tsx` component-e React ast ke export-haye `WebsiteRedirectsManager`, `RedirectRow` ra be consumer-haye website midahad. Source-e component `isValidPath`, `WebsiteRedirectsManager`, `useRouter`, `useCmsToast`, `useTransition`, `FormData`, `String`, `toast`, `startTransition`, `async`, `upsertWebsiteRedirectAction`, `Number` ra seda mizand va UI-e khod ra ba `RedirectRow`, `Input`, `Button`, `CmsEmptyState`, `CmsConfirmButton` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteRedirectsManager`, `RedirectRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/redirects/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-redirects-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-revision-history.tsx`

**Kar chie:**
`components/website-admin/website-revision-history.tsx` component-e React ast ke export-haye `WebsiteRevisionHistory` ra be consumer-haye website midahad. Source-e component `open`, `WebsiteRevisionHistory`, `useRouter`, `useCmsToast`, `useState`, `useTransition`, `useCallback`, `async`, `setLoading`, `URLSearchParams`, `fetch`, `toast` ra seda mizand va UI-e khod ra ba `RevisionRow`, `Button`, `CmsConfirmButton` va import-haye `next/navigation`, `react`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteRevisionHistory`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website-admin/website-post-form.tsx`, `components/website-admin/website-pages-manager.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/navigation`, `react`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-revision-history.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-seo-console-panel.tsx`

**Kar chie:**
`components/website-admin/website-seo-console-panel.tsx` component-e React ast ke export-haye `WebsiteSeoConsolePanel` ra be consumer-haye website midahad. Source-e component `WebsiteSeoConsolePanel`, `useRouter`, `useCmsToast`, `useTransition`, `startTransition`, `async`, `runWebsiteSeoScanAction`, `toast`, `resolveWebsiteSeoIssueAction`, `Date` ra seda mizand va UI-e khod ra ba `Button` va import-haye `next/navigation`, `react`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteSeoConsolePanel`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/seo-console/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`next/navigation`, `react`, `@/components/ui/button`, `@/components/website-admin/cms-toast`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-seo-console-panel.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-seo-manager.tsx`

**Kar chie:**
`components/website-admin/website-seo-manager.tsx` component-e React ast ke export-haye `WebsiteSeoManager`, `SeoRow` ra be consumer-haye website midahad. Source-e component `WebsiteSeoManager`, `useRouter`, `useCmsToast`, `useTransition`, `useState`, `useMemo`, `openEdit`, `setCreating`, `setEditing`, `setMetaTitle`, `setMetaDescription`, `FormData` ra seda mizand va UI-e khod ra ba `SeoRow`, `Button`, `Input`, `CmsEmptyState` va import-haye `react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteSeoManager`, `SeoRow`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `app/(app)/admin/website/seo/page.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`, `next/navigation`, `@/components/ui/button`, `@/components/ui/input`, `@/components/website-admin/cms-toast`, `@/components/website-admin/cms-ui`, `@/lib/actions/website`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-seo-manager.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.

---

## `components/website-admin/website-unsaved-guard.tsx`

**Kar chie:**
`components/website-admin/website-unsaved-guard.tsx` component-e React ast ke export-haye `WebsiteUnsavedGuard` ra be consumer-haye website midahad. Source-e component `WebsiteUnsavedGuard`, `useEffect` ra seda mizand va UI-e khod ra ba element-haye HTML/React va import-haye `react` tarkib mikonad; inha hamon primitive-ha va interaction-haye real-e file hastand. Agar file `use client` dashte bashad, state/event browser dar hamin component anjam mishavad; agar nadaste bashad, render server-compatible mimanad va data-ye amade-shode ra masraf mikonad. Consumer bayad props/DTO-e public ra ba shape-e in source pass konad, chon taghir export ya dependency-e nam-borde render, accessibility, navigation, form, ya conversion-e haman component ra asar midahad.

**Tabe va export haye asli:**
`WebsiteUnsavedGuard`. Export-ha az source file extract shode-and; agar `default export` vojood dashte bashad, haman entrypoint-e asli-ye route/component ast.

**Kojaha estefade mishe va che asari dare:**
Caller-haye peyda-shode: `components/website-admin/website-post-form.tsx`, `components/website-admin/website-pages-manager.tsx`. In consumer-ha output-e in module ra be route, view, ya service-e bala-dast vasl mikonand; pas taghir contract-e export-ha render, response, ya flow-e haman feature ra taghir midahad.

**Vabastegi ha:**
`react`. In dependency-ha az import-haye mostaghim-e source miayand va boundary-e technical-e `components/website-admin/website-unsaved-guard.tsx` ra neshan midahand.

**Noktee mohem:**
In documentation bar asas source-e vaghei neveshte shode: export-ha, import-ha, va caller-haye repository check shode-and. Policy-e security, validation, ya publish visibility agar lazem bashad bayad dar dependency/service-e nam-borde va na faghat UI-e caller enforce shavad.
