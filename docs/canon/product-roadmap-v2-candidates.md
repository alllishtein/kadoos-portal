# Product Roadmap — Post-v1 Candidates (2026-07-28)

> Candidate features for making Kadoos Portal materially stronger after the
> **v1.0.0 ERP** + **Website v1.1** freeze.  
> **Not** an approved build plan. **Not** an ADR. Kickoff still requires an
> explicit plan (+ ADR when architecture beams move).  
> Living status stays in `docs/canon/progress.md`. Architecture intuition:
> `docs/canon/project-dna.md` §9.

| Field | Value |
|-------|--------|
| **Captured** | 2026-07-28 |
| **Basis** | Shipped domains (tickets, recruitment, finance, ops, payroll, notifications, RBAC, search/audit, dashboard, website CMS) + known gaps in handoff/spec |
| **Scoring** | Impact · Effort · Fit with DNA (soft links, service ACL, bounded contexts) |

---

## 1. Priority ranking — large features

Build order preference (highest leverage first):

| Rank | Feature | Impact | Effort | Fit | Notes |
|------|---------|--------|--------|-----|-------|
| **1** | ~~Ticket SLA + Escalation~~ **SHIPPED (ADR-044, 2026-07-31)** | ★★★★★ | ★★☆ | ★★★★★ | Replaced 7-day overdue proxy; due dates, priority, escalate to leader |
| **2** | Project Command Center (360°) | ★★★★★ | ★★★ | ★★★★★ | Soft composition of visits/missions/tickets/assignees — no hard FK required |
| **3** | ~~Cashflow Forecast + Check Calendar~~ **SHIPPED (ADR-045, 2026-07-31)** | ★★★★☆ | ★★☆ | ★★★★★ | Forecast page + check calendar + pending-checks due-date fix |
| **4** | Field Inspector PWA / mobile mode | ★★★★★ | ★★★★ | ★★★★☆ | Offline draft, camera upload, GPS, one-hand status transitions |
| **5** | Ops Live Board (Kanban) | ★★★★☆ | ★★☆ | ★★★★★ | Status board over existing mission/visit workflows |
| **6** | Employee Self-Service Hub | ★★★☆☆ | ★★★ | ★★★★☆ | Beyond PAID payslips: advance request, missions, profile |
| **7** | Smart Matching Talent → Project | ★★★★☆ | ★★★★ | ★★★☆☆ | Score cooperate profiles vs project needs; product design heavy |
| **8** | WhatsApp / SMS two-way tickets | ★★★★☆ | ★★★★ | ★★★☆☆ | Inbound channel + identity link on existing SMS gateways |
| **9** | AI Copilot (ACL-safe) | ★★★★☆ | ★★★★★ | ★★★☆☆ | Cmd+K / draft helpers over federated search adapters; cost/ops |
| **10** | Client / Owner Portal | ★★★★★ | ★★★★★ | ★★☆☆☆ | Phase 2 vision + `AccountKind`; new external surface |

### Suggested phase bands

| Band | Features | Horizon |
|------|----------|---------|
| **Now** | #5 Kanban (#1 SLA + #3 Forecast **shipped**) | ~2–4 weeks |
| **Next** | #2 Project Hub → #6 Self-service | Mid-term |
| **Later** | #4 PWA → #7 Matching → #8 Messaging | Larger programs |
| **Vision** | #9 AI → #10 Owner portal | Explicit ADR / Phase 2 |

### Large feature sketches

1. ~~**Ticket SLA + Escalation**~~ **SHIPPED (ADR-044)** — `dueAt`, priority,
   per-department SLA, auto-escalate, at-risk/breached KPIs.
2. **Project Command Center** — one project page composing site visits, missions, related tickets, assignees, timeline, files, health (dashboard-style soft composition).
3. ~~**Cashflow Forecast + Check Calendar**~~ **SHIPPED (ADR-045)** — deterministic 30/60/90 + overdue from CHECK dues + GENERATED+ payroll; Jalali check calendar; pending-check due-date fix; dashboard teaser. Recurring categories deferred.
4. **Field Inspector PWA** — mobile-first site visit/mission UX: offline drafts, camera, GPS tag, quick transitions.
5. **Ops Live Board** — real-time Kanban for missions/site visits with project filters (optional map pins later).
6. **Employee Self-Service Hub** — advance requests, mission visibility, leave/absence (if scoped), profile + activity beyond payslips.
7. **Smart Matching** — recommend cooperating engineers from recruitment attributes (discipline, tools, license, distance) for projects/missions.
8. **Two-way SMS/WhatsApp tickets** — external create/reply via messaging; agents reply in portal.
9. **AI Copilot** — natural-language query/draft over ACL-true domain adapters (must not become a privileged search brain).
10. **Owner / Client Portal** — project status, visit summaries, support tickets, report downloads for `OWNER_BUILDER`-style accounts.

---

## 2. Quick wins — smaller features

Ship between larger programs; low effort, high polish:

| # | Feature | Why |
|---|---------|-----|
| 1 | ~~Ticket due date + priority chips~~ **SHIPPED** (foundation for ADR-044) | Due/priority + SLA chips |
| 2 | Dashboard “My day” strip | Assigned tickets, today’s visits, overdue missions |
| 3 | Bulk ticket actions | Multi-select status / reassign / close — **shipped** (`docs/features/tickets/bulk-ticket-actions.md`) |
| 4 | Saved filters / views | Tickets, finance, ops (local or persisted) |
| 5 | Company reactivation UI | Soft deactivate exists; reactivate gap |
| 6 | Daily notification digest | One SMS/email summary instead of noise |
| 7 | Payslip-ready SMS (opt-in) | Prefs + emit; previously deferred for noise/cost |
| 8 | Audit event detail page | Feed → payload + related entity links |
| 9 | Website privacy/terms + slug detail pages | Accepted Website v1.1 debt |
| 10 | Search recent + pinned | Cmd+K recent entities / pin without FTS M3 |

---

## 3. Explicit non-goals (until ADR)

Aligned with `docs/canon/project-dna.md` conflicting directions:

- Hard-required FKs weaving tickets ↔ missions ↔ expenses into one case object
- Middleware as RBAC brain
- Analytics warehouse / remote search as ACL source of truth
- Merging payroll into finance services
- Password-primary auth replacing OTP
- Public durable URLs for private resumes/payslips

---

## 4. Doc index

| Doc | Role |
|-----|------|
| `docs/canon/progress.md` | Living status + recommended next step pointer |
| `docs/canon/project-spec.md` | Product scope / future modules table |
| `docs/canon/implementation-plan.md` | Recommended next modules pointer |
| `docs/canon/master-project-handoff.md` §10 | High-level version roadmap |
| `docs/canon/project-dna.md` §9 | What fits vs conflicts architecturally |
| **This file** | Candidate backlog detail (large + quick wins) |
