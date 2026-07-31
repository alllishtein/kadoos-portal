# For Developer — Documentation Inventory

Master checklist for per-module developer documentation. **No prose docs yet** — folders and source-file TODO checklists only.

Status values: `Not started` | `In progress` | `Done`

| Module | Status | One-line description | Folder |
|--------|--------|----------------------|--------|
| Auth | Done | Session gate, OTP + secondary password login, NextAuth wiring | [Auth/](Auth/) |
| RBAC | Done | Configurable AppRole catalog, permission resolve, role admin UI | [RBAC/](RBAC/) |
| User Admin | Done | Staff/external user CRUD, activate/deactivate, promote, admin password | [User Admin/](User%20Admin/) |
| Profile | Done | Staff profile, avatar, profile files, self-service password change, activity | [Profile/](Profile/) |
| Tickets | Done | CRM tickets: create/list/reply/status/reassign, bulk actions, SLA + escalation | [Tickets/](Tickets/) |
| Finance | Done | Transaction ledger, notes/files, void, counters, financial reports/export | [Finance/](Finance/) |
| Payroll | Done | Periods/runs/lines, compensation, advances, approval workflow, payslips, ledger bridge | [Payroll/](Payroll/) |
| Operations | Done | Field missions, site visits/reports, ops calendar, workload/overdue reports | [Operations/](Operations/) |
| Recruitment | Done | Public cooperation intake + admin review pipeline (notes, interviews, onboard) | [Recruitment/](Recruitment/) |
| Notifications | Done | In-app inbox/preferences + delivery queue, templates, dispatch cron, admin console | [Notifications/](Notifications/) |
| Audit | Done | Global audit event ledger, feed/detail/export, retention | [Audit/](Audit/) |
| Dashboard | Done | Composed home overview widgets/charts over domain services (no own datastore) | [Dashboard/](Dashboard/) |
| Messenger | Done | Chat rooms, messages, receipts, presence, department sync, admin room mgmt | [Messenger/](Messenger/) |
| CRM Admin | Done | Companies, departments, operators, projects, project assignments | [CRM Admin/](CRM%20Admin/) |
| Global Search | Done | Federated ERP search palette reusing domain ACL adapters | [Global Search/](Global%20Search/) |
| Analytics | Done | Website event capture/consent + ERP analytics overview (KPIs, trends) | [Analytics/](Analytics/) |
| Website CMS | Done | Public marketing site + CMS admin (pages, posts, media, SEO, forms, leads, …) | [Website CMS/](Website%20CMS/) |
| Website Ticketing Widget | Done | Floating public support widget that creates tickets from the marketing site | [Website Ticketing Widget/](Website%20Ticketing%20Widget/) |
| Site Features | Done | Managing-director site feature flags console | [Site Features/](Site%20Features/) |
| Shared | Done | Cross-cutting shell, UI primitives, providers, DB client, utils (not domain-owned) | [Shared/](Shared/) |


## Inventory completeness (Stage 0.5)

**Exclusion rule** (documentable source set):
- Include: `app/`, `lib/`, `components/`, `prisma/` (schema, seed, all `migration.sql` + lock), `scripts/`, `hooks/`, `types/`, `deploy/`, `docker/`, and root config (`middleware.ts`, `auth.ts`, `auth.config.ts`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `tsconfig.json`, `package.json`, Docker compose files, `.editorconfig`, `.gitignore`, `.gitattributes`, `.dockerignore`).
- Exclude: `node_modules/`, `.next/`, `docs/`, top-level `public/` assets, top-level `storage/` uploads, `assets/`, `For Developer/` itself, `.env*`, build artifacts (`*.tsbuildinfo`, logs, tarballs), empty `.gitkeep` placeholders, and meta docs (`AGENTS.md`, `CLAUDE.md`, `README.md`).
- `tests/`: no real test sources yet (only placeholders) — excluded until real tests exist.
- Path-segment caveat: only **top-level** `public/` and `storage/` are excluded; `lib/services/website/public/` and `lib/providers/storage/` are included.

**Coverage note:** `prisma/schema.prisma` is listed in Shared (schema root) and again in each domain module for model ownership orientation. Migration SQL files are listed once under Shared.
