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
| Profile + avatar | [features/profile/](features/profile/) |
| Password login (secondary) | [features/password-login/](features/password-login/) |
| Messenger | [features/messenger/](features/messenger/) |
| RBAC | [features/rbac/](features/rbac/) |
| User admin | [features/user-admin/](features/user-admin/) |
| Website | [features/website/](features/website/) |
| Website floating ticketing widget | [features/website-ticketing-widget/](features/website-ticketing-widget/) |
| … | See subfolders under `features/` |

## Ops

- [production-build-run-finglish.md](ops/production-build-run-finglish.md)
- [production-docker-deploy-finglish.md](ops/production-docker-deploy-finglish.md)
- [production-docker-vps-plan.md](ops/production-docker-vps-plan.md)
