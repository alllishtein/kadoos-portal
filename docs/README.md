# Documentation index

Docs are grouped so living canon, ADRs, feature plans, and ops guides stay distinct.

| Folder | Purpose |
|--------|---------|
| [`canon/`](canon/) | Living system docs (spec, progress, handoff, DNA, usage guide) |
| [`architecture/`](architecture/) | ADR index + long-form ADRs |
| [`features/`](features/) | Per-feature implementation plans, milestone reports, QA checklists |
| [`ops/`](ops/) | Production build / Docker / VPS runbooks |

## Canon

- [project-spec.md](canon/project-spec.md)
- [progress.md](canon/progress.md)
- [handoff.md](canon/handoff.md)
- [master-project-handoff.md](canon/master-project-handoff.md)
- [project-dna.md](canon/project-dna.md)
- [functional-usage-guide.md](canon/functional-usage-guide.md)
- [implementation-plan.md](canon/implementation-plan.md)
- [product-roadmap-v2-candidates.md](canon/product-roadmap-v2-candidates.md)

## Architecture

- [architecture-decisions.md](architecture/architecture-decisions.md) — master ADR index
- Long-form ADRs in the same folder (`ADR-*.md`)

## Features (active / recent)

| Feature | Entry |
|---------|-------|
| Personal Tasks | [tasks-implementation-plan.md](tasks-implementation-plan.md) · ADR-046 · [tasks-m5-qa-checklist.md](tasks-m5-qa-checklist.md) · [tasks-m6-report.md](tasks-m6-report.md) |
| Team Tasks | [team-tasks-implementation-plan.md](team-tasks-implementation-plan.md) · [ADR-047](architecture/ADR-047-team-tasks-bounded-context.md) |
| Profile + avatar | [features/profile/](features/profile/) |
| Password login (secondary) | [features/password-login/](features/password-login/) |
| Messenger | [features/messenger/](features/messenger/) |
| RBAC | [features/rbac/](features/rbac/) |
| User admin | [features/user-admin/](features/user-admin/) |
| Website | [features/website/](features/website/) · [seo-hardening-milestones.md](features/website/seo-hardening-milestones.md) (M0–M5 COMPLETE) · [blog-editorial-seo.md](features/website/blog-editorial-seo.md) · [cms-media-pages-certificates.md](features/website/cms-media-pages-certificates.md) (blog images / certificates / custom `/{slug}` COMPLETE) |
| Website floating ticketing widget | [features/website-ticketing-widget/](features/website-ticketing-widget/) |
| Ticket SLA | [features/tickets/ticket-sla-implementation-plan.md](features/tickets/ticket-sla-implementation-plan.md) |
| Cashflow forecast | [features/finance/cashflow-forecast-implementation-plan.md](features/finance/cashflow-forecast-implementation-plan.md) |
| Finance P2 | [features/finance/finance-p2-implementation-plan.md](features/finance/finance-p2-implementation-plan.md) |
| … | See subfolders under `features/` |

## End-user guides (Persian)

- [`راهنمای کاربری/INDEX.md`](../راهنمای%20کاربری/INDEX.md) — Persian end-user guides per system AppRole (PDF hub for SUPER_ADMIN at `/admin/user-guides`; rebuild with `npm run guides:pdf`)

## Ops

- [local-dev-site-features.md](ops/local-dev-site-features.md) — local `finance`/`payroll` SiteFeatureFlag prerequisites
- [local-dev-turbopack-first-compile.md](ops/local-dev-turbopack-first-compile.md) — first-compile vs `fetch` headers timeout (not a product bug)
- [incident-pwa-manifest-sw-auth-redirect.md](ops/incident-pwa-manifest-sw-auth-redirect.md) — PWA manifest/SW redirected to login
- [production-build-run-finglish.md](ops/production-build-run-finglish.md)
- [production-docker-deploy-finglish.md](ops/production-docker-deploy-finglish.md)
- [production-docker-vps-plan.md](ops/production-docker-vps-plan.md)
