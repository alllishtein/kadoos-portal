# Blog SEO batch — reference

## Already-used slugs (do not recreate)

`what-is-epc-project-guide`, `civil-mech-elec-preconstruction-checklist`, `when-do-you-need-engineering-consultant`, `contractor-vs-engineering-consultant`, `questions-before-industrial-construction`, `young-engineers-industrial-projects-path`, `how-to-choose-contractor`, `why-construction-projects-get-delayed`, `industrial-shed-construction-cost`, `site-supervision-guide`, `construction-change-order-guide`, `project-handover-checklist`, `industrial-shed-design-guide`, `construction-quantity-takeoff-guide`, `contractor-progress-invoice-guide`, `industrial-floor-design-guide`, `construction-site-safety-checklist`, `industrial-construction-permits-guide`, `industrial-shed-foundation-guide`, `sandwich-panel-industrial-shed`, `overhead-crane-shed-design`, `geotechnical-soil-test-guide`, `construction-management-mc-guide`, `construction-contract-types-guide`, `construction-claim-guide`, `epoxy-industrial-floor-guide`, `industrial-shed-ventilation-guide`, `industrial-shed-fire-protection`, `steel-vs-concrete-industrial-building`, `industrial-shed-electrical-design`, `excavation-shoring-guide`, `concrete-testing-site-guide`, `bim-construction-projects-guide`, `construction-tender-documents-guide`, `construction-site-mobilization-guide`, `factory-layout-design-guide`, `contractor-delay-penalty-guide`, `construction-quality-control-plan`, `shop-drawing-steel-structure-guide`, `portal-frame-vs-truss-shed`, `steel-painting-fireproofing-guide`, `industrial-mezzanine-design-guide`, `shed-skylight-natural-light-guide`, `industrial-door-dock-leveler-guide`, `warehouse-rack-floor-load-guide`, `industrial-yard-drainage-paving`, `lightning-protection-industrial-shed`, `construction-rfi-process-guide`, `construction-daily-site-report`, `retention-performance-bond-guide`, `construction-all-risk-insurance`, `value-engineering-construction-guide`, `list-baha-vs-lump-sum`, `steel-bolt-vs-weld-connections`, `concrete-curing-site-guide`, `expansion-joint-industrial-slab`, `construction-kickoff-checklist`, `subcontractor-management-guide`.

Re-list from disk before each batch — this file can lag.

## Frontmatter (batch default)

```yaml
status: SCHEDULED
scheduledAt: 2026-09-12T08:00:00.000Z
publishDateIso: 2026-09-12T08:00:00.000Z
featured: true   # pillars only; rest false
```

Manual queue:

```yaml
status: DRAFT
```

## Body shape (match existing posts)

1. Problem + audience (کارفرما)
2. Definition H2 + figure
3. Practical checklist / mistakes H2 + figure
4. FAQ H2 with `###` questions
5. جمع‌بندی + `/services` `/contact`
6. `## منابع و مراجع` numbered real links

Related slugs: mix of existing pillars + other new posts in the same batch.

## Images

- Cover filename **must** equal slug: `public/blog/covers/<slug>.jpg`
- Figure filenames unique across the whole `public/blog/figures/` tree
- Prompt: photorealistic construction/industrial documentary, natural light, no overlay text

## CMS / VPS

- Parser: `lib/website/blog-markdown.ts`
- Upsert: `scripts/publish-blog-editorial.ts` (explicit paths only)
- Validate: `scripts/validate-blog-editorial.ts`
- Production after tarball extract: `deploy/publish-blog-on-vps.sh` (publishes **all** markdown — warn the user; prefer explicit local upsert of new files only, then deploy images+md)
- Admin: `/admin/website/blog`
