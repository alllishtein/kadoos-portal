# Kadoos Portal — Project DNA

> Engineering intuition transfer for v1.0.0 and beyond.  
> **Not** a product catalog. **Not** an ADR reprint. **Not** a handoff summary.  
> Read `docs/canon/master-project-handoff.md` for facts. Read **this** for how to *think* while changing the system.

| | |
|--|--|
| **Audience** | Senior engineers and AI pair-programmers joining after the v1 freeze |
| **Lifespan** | Intended to remain useful through v3.x |
| **Companion** | ADRs decide *what* is locked; this document explains *why the locking feels the way it does* |

---

## 1. Architecture Philosophy

### The mindset

This codebase is built as a **collection of bounded business contexts that share a shell**, not as a single “app with screens.” The shell (auth layout, sidebar, search, bell, dashboard) is deliberately thin. The domains (tickets, finance, payroll, ops, recruitment, notifications, audit, …) own truth, permissions, and workflows.

The engineering bias is:

> **Correctness under direct API abuse beats elegance under happy-path UI.**

Anyone can call a route or action. Therefore the UI is treated as an untrusted presenter. If a rule matters, it lives where every caller is forced through it: the service layer.

### Why it is structured this way

The product is an Iranian engineering company’s internal ERP/CRM: money, payroll, field work, recruitment files, and admin power coexist. Those concerns do not share the same failure modes.

- **Finance** cares about irreversible voids and report/export parity.  
- **Payroll** cares about status machines and a narrow bridge into the ledger.  
- **Operations** cares about project-scoped inspectors and terminal workflow states.  
- **Notifications** must never roll back a successful business write.  
- **Audit** must survive even when someone deletes or voids a business parent.

A monolithic “god service” or “everything is an event” design would couple those failure modes. The chosen structure keeps blast radius local.

### What the architecture intentionally prevents

1. **Permission theater** — hiding a sidebar link and calling it security.  
2. **Half-applied workflows** — status changed without timeline, pay posted without ledger, handoff that duplicates tickets.  
3. **Premature megacoupling** — requiring ticket/mission/expense FKs “because someday.”  
4. **Second sources of truth** — dashboard analytics warehouse, search engine as ACL oracle, notification payload as business state.  
5. **Migration folklore** — rewriting history so environments diverge.  
6. **Client-side policy** — Zod/Prisma enums and role matrices leaking into bundles that anyone can ignore.

### What should NEVER be changed lightly

Treat these as load-bearing beams, not style preferences:

- Services as the authority for ACL and workflow.  
- Middleware as auth gate only.  
- Additive migrations.  
- Soft cross-module links (nullable / handoff / source enum) until a real product need forces a harder contract.  
- Notifications Option A (emit after success, fail-open).  
- Domain timelines vs global audit ledger as *different jobs*.  
- Payroll as a separate context that *bridges* finance rather than becoming finance.  
- Dashboard as composition over domain services, not a new datastore.  
- Federated search that reuses domain ACL rather than a privileged index.  
- Private storage with authenticated downloads.  
- Blueprint visual system as product identity, not temporary theming.

If you feel the urge to “simplify” by collapsing two of those beams, stop and write an ADR. The discomfort you feel is usually the architecture doing its job.

---

## 2. Engineering Principles

These are the unwritten rules you would absorb after months in the repo. They are the *mindset* behind the ADRs—not a paraphrase of ADR text.

### How a new module should look

A mature module feels like a vertical slice with a boring shape:

- A service folder that owns verbs (`create`, `transition`, `listForActor`, …).  
- Optional query/repository files for Prisma shapes—not a second framework.  
- Validations next to the server, labels in constants that stay client-safe.  
- Thin actions and/or routes that translate HTTP/UI into service calls.  
- Components that render and collect; pages that compose.  
- Domain events for “what happened on this record.”  
- Notification emit from a small `notify.ts` after success.  
- Audit dual-write where the global ledger policy requires it.

If your new module invents a novel layering story, you are probably fighting the grain.

### How services should be written

Services read like careful clerks:

1. Parse/validate input.  
2. Resolve the actor.  
3. Assert permission for *this* action on *this* resource.  
4. Perform the write(s), usually in a transaction when more than one row must agree.  
5. Append timeline/audit as part of the same consistency story the ADR demands.  
6. Return a DTO the UI can trust.  
7. Emit notifications *after* the business commit succeeds (via the safe helper), never from nested helpers that might still roll back.

Services should be callable from an action, a route, a cron, or a future job without rewriting rules.

### Where business logic belongs

If it decides **who may**, **what state is legal**, **what number is posted**, or **what event must be recorded**, it belongs in a service.

If it decides **how a button looks** or **how a form is laid out**, it belongs in UI.

If you find `if (role === …)` in a component for anything other than cosmetic gating, you are creating a second policy.

### How permissions are expected to work

Think in three layers stacked deliberately:

1. **Session exists?** → middleware.  
2. **Is this actor allowed to do this?** → service (role + ownership + membership + assignee + project assignment as required).  
3. **Should we bother showing the nav item?** → UI (optional, never sufficient).

One role per user keeps matrices honest. Capabilities that are not roles (for example employee profile) stay as data relationships, not fake enum members.

### Transaction philosophy

Transactions protect **invariants across rows**, not “every write.”

Use them when the product would be lying if only half landed: status + event, void + event, pay + ledger bridge, handoff ticket + link, audit dual-write that must fail closed with the domain write.

Do not wrap notification sends in the business transaction. That is the opposite of Option A.

### Coupling philosophy

Prefer **acquaintance over marriage**.

Modules may know a handoff function, a nullable foreign key, or a source enum. They should not require each other’s tables to exist for basic CRUD. When a future link is uncertain, omit it or keep it nullable with no UI—never force related rows “just in case.”

Idempotent handoffs matter because admin UIs double-submit.

### Notification philosophy

Notifications are a **side channel**, not the workflow engine.

- Business success is defined without SMS/email succeeding.  
- Destinations in storage stay privacy-safe; raw contact data is resolved at dispatch.  
- Templates and preferences shape delivery; they do not redefine domain rules.  
- New domain events get a small notify helper, not scattered emit calls inside nested transaction helpers.

If a feature “needs” notifications to complete a state transition, redesign the feature—do not harden the side channel into a coordinator.

### Audit philosophy

There are two clocks of history on purpose:

- **Domain timelines** answer: “What happened on *this* ticket/mission/run?”  
- **Global ledger** answers: “What did *admins and systems* do across the company?” for Super Admin investigation.

Do not collapse them. Do not cascade-delete global ledger rows when a business parent dies. Do not treat search over audit as a way to authorize access to entities.

Fail-closed dual-write means: if the ledger write is required and cannot complete, the business write should not pretend it succeeded under the audit policy.

### Performance philosophy (implicit)

Measure first. Prefer boring wins (batching, boundaries, bundle hygiene) over architectural rewrites. Performance work that changes behavior is not performance work—it is a product change wearing a stopwatch.

### Documentation philosophy (implicit)

Facts live in the handoff and progress. Decisions live in ADRs. Intuition lives here. When you change a beam, update the decision record—not only the code comment in your head.

---

## 3. Codebase Patterns

Recurring shapes you should copy until you have a strong reason not to.

### Service composition

Public service functions are the API of the domain. Internal helpers stay private to the folder. Cross-domain calls go through another domain’s public surface or an explicit handoff—not by reaching into its Prisma tables casually.

Dashboard and search are the clearest “composition” examples: they call into domains and must not widen ACL while aggregating.

### Repositories / query modules

These are **Prisma access organizers**, not DDD ceremony. They select fields, encode filters, and keep service files readable. Authorization still happens in the service that called them. If you put ACL only in a repository and skip it in an alternate code path, you will ship a hole.

### Server actions

Actions are adapters:

- accept form/JSON  
- validate  
- call service  
- map errors to Persian user messages  
- trigger revalidation tags/paths when the UI cache must move  

They should be boring. Cleverness in actions usually means logic escaped the service.

### Route handlers

Same story as actions, plus HTTP semantics: status codes, `no-store` on sensitive payloads, bearer secrets for cron, streaming for exports. Downloads always re-check domain ACL; a storage key is not a capability.

### Validation

Zod on the server is the gate for shapes and enums. Constants for labels should remain type-only with respect to Prisma so client components can import Persian labels without dragging the ORM into the browser. If you need `z.nativeEnum(SomePrismaEnum)`, keep that module on the server side of the graph.

### Constants

Label maps, staff role lists, specialty groupings, department slugs—static product vocabulary. Prefer string literals that satisfy types over runtime enum objects in shared files. This is not pedantry; it is how the client bundle stayed honest.

### Caching

Caches are **short and suspicious**.

- Dashboard composition: brief TTL, tagged, keyed with role and user identity; inspector payloads refuse shared caching.  
- Unread badge: per-request helper, not a global poller.  
- Payslip PDFs: private file cache, not a CDN public URL.  
- Sensitive APIs: `no-store`.

When you mutate something a dashboard shows, invalidate the way existing actions already do. Inventing a second cache without an invalidation story creates ghost KPIs.

### Reporting

Reports live with the domain that owns the rows. Shared helpers exist for CSV streaming and day bounds so Excel behavior and date windows stay consistent. Where HTML and CSV must match totals, they share one filter/aggregation pipeline—do not “fix” one format and leave the other drifting.

Jalali is a presentation and labeling concern layered on UTC-authoritative storage for scheduling/eligibility. Do not store “Jalali-only” truth if the domain already treats UTC bounds as authoritative.

### Notifications pattern

Domain `notify.ts` resolves recipients and template variables. Emit uses the platform helper after commit. Dispatch claims rows atomically and sends sequentially. Admin ops (retry/cancel/recover) mutate delivery rows—not business documents.

### Search pattern

Registry of adapters + exact resolvers. Deterministic ranking. Per-domain caps. Client type filters only narrow. Exact identifiers beat fuzzy noise. Search returns links and display DTOs; it does not become a bypass for detail ACL.

### UI pattern

Server Components by default. Client islands for true interactivity (wizards, dialogs, bells, forms with local state). Lazy-load heavy overlays (search dialog) so the shell stays light. Blueprint tokens and sheet motif stay intact—do not “modernize” into generic SaaS chrome.

---

## 4. Things Future Developers Should Notice

Odd-looking pieces that are intentional.

### Edge config vs Node session freshness

Auth splits edge-safe config from Node helpers that reload role/`isActive`. It can look redundant. It exists because JWT claims go stale relative to admin deactivation and role changes. Trusting edge claims alone recreates zombie access.

### Employee is not a Role

Employee capability hangs off a profile linked to a user. Adding an `EMPLOYEE` role would fight payroll’s model and confuse RBAC. The “weirdness” protects a clean role enum.

### Payroll posts one aggregate expense

People expect line-by-line GL. The bridge posts net total once per paid run. That is a deliberate product/architecture ceiling: structured pay without becoming accounting software.

### Irreversible finance void

Void keeps the row for history and removes it from operational counters. “Edit history” would feel softer and would destroy ledger trust. The harshness is the feature.

### Notifications fail-open

A failed SMS after a successful ticket assign looks like a bug the first week you watch logs. It is the alternative to coupling customer-facing workflow availability to a third-party gateway.

### Masked destinations in delivery rows

Storing full phones/emails on every delivery would simplify debugging and violate the privacy posture. Dispatch re-resolves from `User` on purpose.

### Last department operator cannot be removed

Annoying when you want a quick cleanup. Without it, new tickets silently lose automatic assignment and notifications. The invariant is protecting operations, not HR convenience.

### Field inspectors never see missions

Not an oversight. Mission participation rules and inspector project scope are different products sharing a calendar projection.

### Dashboard without a chart library

Chart-ready DTOs without rendering can feel unfinished. It was a deliberate freeze to avoid locking UI libraries before the composition/cache/ACL story was proven.

### Federated search instead of Elastic

“Why not a search engine?” Because ACL, freshness, and ops cost dominate v1. Remote indexes become a second authorization brain unless carefully designed—an ADR-sized decision, not a weekend add-on.

### No ADR-026 / no UserEvent table

User admin lifecycle rides the global audit ledger. Adding a parallel user event table would recreate the dual-history problem the ledger solved.

### Constants without Prisma value imports

After performance work, shared label files look “over-typed” with string unions. That pattern prevents Prisma/Zod from re-entering client graphs. Reverting to `import { Role } from "@prisma/client"` in a file imported by a client component is a classic regression.

### Soft deactivation over hard delete

Companies, projects, users: deactivate. Hard delete invites orphaned assignments and broken history. When something “won’t go away,” check `isActive` mental models before inventing delete cascades.

### Tradeoffs you inherit

| Choice | You gain | You pay |
|--------|----------|---------|
| Service-centric ACL | Safe APIs | More boilerplate per feature |
| Soft coupling | Independent delivery | Occasional manual joins in ops thinking |
| Option A notify | Resilient writes | Eventual messaging consistency |
| Dual histories | Clear timelines + global investigation | Two places to write carefully |
| Federated search | Correct ACL | Harder mega-search relevance |
| Additive migrations | Replayability | Schema evolves only forward |

### Common mistakes that break the architecture

1. Authorizing only in a page `redirect` and trusting the action.  
2. Emitting notifications inside a transaction helper that may retry/rollback.  
3. Putting business rules in React “because it’s faster.”  
4. Creating a required FK between domains for a hypothetical report.  
5. Using search or dashboard cache as an ACL shortcut.  
6. Editing old migrations instead of adding new ones.  
7. Collapsing payroll into `lib/services/financial`.  
8. Teaching middleware a full RBAC matrix.  
9. Storing public URLs for private files.  
10. Treating notification delivery admin tools as a way to mutate tickets/payroll.

---

## 5. Safe Extension Strategy

Suppose you must add a **completely new module** (a new bounded context), not a widget on an existing one.

### Mental prerequisites

1. Name the domain in business language.  
2. Decide what it owns that no other domain should own.  
3. List the soft links you are tempted to hard-code—and resist most of them.  
4. If any beam in §1 must move, draft an ADR **before** schema.

### Safest implementation order

1. **ADR / short plan** — boundaries, roles, events, notify keys, audit needs.  
2. **Schema (additive)** — models, enums, indexes; migrate forward only.  
3. **Validations** — Zod input/query schemas.  
4. **Constants** — labels with client-safe typing.  
5. **Services** — permissions + transactions + domain events first; happy path reads second.  
6. **Audit dual-write** if the ledger policy applies; gap-domain event types if admin-only.  
7. **notify.ts** — after successful public mutations.  
8. **Actions / API routes** — thin adapters; downloads if files exist.  
9. **UI** — pages and components; sidebar entry gated cosmetically.  
10. **Search adapter** (optional) — reuse service ACL, register in the federated registry.  
11. **Dashboard widget** (optional) — composition only; respect cache keying rules.  
12. **Docs** — progress status; ADR acceptance; handoff touch if release boundary changes; usage guide if operators need it.

### Schema → UI workflow (expected feel)

- Schema expresses current-state truth + append-only events.  
- Services enforce transitions.  
- UI offers only legal actions the service would accept anyway.  
- Reports stay inside the domain folder.  
- Cross-module effects use handoffs or nullable hooks, not deep imports into foreign tables.

### Where documentation should be updated

| Change type | Update |
|-------------|--------|
| New/changed decision | ADR (+ optional full ADR file) |
| Shipped milestone | `docs/canon/progress.md` |
| Product scope language | `docs/canon/project-spec.md` |
| Release/onboarding facts | `docs/canon/master-project-handoff.md` when boundaries move |
| Operator behavior | `docs/canon/functional-usage-guide.md` |
| Engineering intuition shift | **this file** (`docs/canon/project-dna.md`) |

Do not leave “tribal knowledge” only in PR descriptions.

---

## 6. Risk Areas

Places where careless edits reliably create bugs.

### Authentication

OTP rate limits, hashing pepper, callback URL safety, and session freshness interact. Breaking console SMS logging in development looks minor and blocks QA. Trusting JWT role forever after admin deactivation creates silent security holes.

### Permissions

The classic failure is asymmetric paths: page checks role A, API forgets, export forgets, search adapter forgets. Any new read surface must call the same mental permission helper family the domain already uses.

### Finance

Void irreversibility, check/cash due-date rules, report filter caps, and HTML/CSV parity are easy to “improve” into inconsistency. Payroll-sourced rows are not playground data—treat them as bridge artifacts.

### Payroll

Status machines and immutability after lock/pay are load-bearing. Generating twice, paying twice conceptually, or exposing unpaid slips in self-service will be felt by real employees. The ledger bridge’s single aggregate is easy to “fix” into multiple posts and double-count expenses.

### Notifications

Emit-in-transaction, dispatch re-checking emit flags incorrectly, storing raw destinations, or retrying SUCCEEDED rows creates duplicates or privacy issues. Template edits can break variable expectations across channels.

### Audit

Skipping dual-write on a new admin mutation creates blind spots. Cascading ledger deletes with business deletes destroys investigation capability. Exporting raw metadata reintroduces PII the allowlist tried to stop. Retention without dry-run discipline is irreversible ops risk.

### Operations

Inspector scope bugs look like “missing data” to users and “ACL holes” to attackers. Allowing reopen of terminal states breaks reporting predicates shared with dashboards. Coupling ops to tickets/finance in v1-style code recreates the premature integration the isolation avoided.

### Search

An adapter that filters in memory after fetching privileged rows, or that ignores actor scope, is a data leak with a friendly UI. Raising limits casually can DOS the database across ten domains at once.

### Caching

Caching inspector-specific payloads under a shared key is the nightmare scenario. Long TTLs without invalidation produce wrong executive decisions. Forgetting `revalidateTag` after mutations makes the dashboard lie for 45 seconds—or longer if you “tune” TTL upward carelessly.

### Reports

Divergent filters between HTML and CSV destroy trust (“which total is real?”). Streaming helpers exist so Excel and formula injection behavior stay consistent—rewriting exports ad hoc usually regresses encoding or safety.

---

## 7. Project Strengths

The strongest engineering decisions, judged by maintainability under growth:

1. **Service-first authority** — One place to fix a rule; UI and HTTP stay replaceable.  
2. **AuthN ≠ AuthZ split** — Middleware stays simple while domains express rich policy.  
3. **Bounded contexts with soft links** — Teams can ship payroll without rewriting tickets.  
4. **Timeline vs ledger separation** — Operators and investigators get the right tool without event-sourcing theater.  
5. **Option A notifications** — Business availability is not hostage to SMS gateways.  
6. **Dashboard as composition** — KPIs cannot drift from domain truth without someone noticing.  
7. **Federated search with domain ACL** — Discovery does not become a privilege escalation engine.  
8. **Additive migrations** — Environments remain explainable months later.  
9. **Private storage discipline** — Sensitive files never become static CDN accidents.  
10. **Measured performance culture** — Bundle and query wins landed without rewriting the product.

These choices make the project maintainable because they reduce *ambiguous ownership*. When something breaks, you usually know which folder is guilty.

---

## 8. Project Weaknesses

Realistic limitations—not invitations to redesign.

- **Manual testing bias** — No full automated suite; money/ACL regressions depend on human diligence. Acceptable for v1 freeze; still a tax on every release.  
- **Boilerplate cost** — Every feature repeats validate → authorize → transaction → event → notify. Verbose, but the verbosity is the safety rail.  
- **Eventual messaging** — Users may see business success before SMS arrives or fails. Acceptable because the alternative is worse outages.  
- **CSV materialization debt** — Some exports still load rows before streaming. Fine at current volumes; watch growth.  
- **Edge/session dual path** — Easy to misunderstand; requires discipline on freshness.  
- **Federated search ceilings** — Relevance and scale have natural limits without M3-style indexing.  
- **S3 not wired** — Local disk is operationally simple and deployment-sensitive.  
- **Dependency advisories deferred** — Conscious freeze tradeoff; not “unknown.”  
- **Chart rendering deferred** — DTOs without full visualization can confuse stakeholders expecting BI polish.

These are acceptable for v1 because the product prioritized **correct multi-domain operations** over platform completeness. Weaknesses are mostly *incomplete automation and deferred scale paths*, not confused core models.

---

## 9. Future Evolution

Imagine the project at **v3**. Based only on the current architecture, what fits?

### Features that can grow naturally

- New domain modules following the same service/event/notify/audit shape.  
- New notification event keys and templates.  
- Additional report projections inside existing domains.  
- Chart libraries consuming existing dashboard DTOs without new datastores.  
- Storage provider implementations behind the existing interface.  
- Search adapters for new entities, still ACL-true.  
- Optional FTS/`SearchDocument` *after measurement*, as a dual path—not a surprise rewrite.  
- Richer Super Admin ops tooling for deliveries and audit retention.  
- More soft handoffs (idempotent) between domains when product finally needs them.

### Directions that fit well

- Deeper HR/payroll rules still ending in a narrow finance bridge.  
- More field-ops projections (calendars, workloads) over existing rows.  
- Accessibility and UX polish inside the blueprint system.  
- Stronger observability around dispatch and audit without changing Option A.  
- Soft-composed surfaces (Project Command Center, “My day”, Kanban) over
  existing domain services — same pattern as the dashboard.  
- Ticket SLA / due dates as ticket-domain extensions (no cross-BC hard FKs).  
- Finance projections (check calendar / cashflow) as report projections inside
  the finance BC.

Candidate backlog (prioritized, not approved): `docs/canon/product-roadmap-v2-candidates.md`.

### Directions that conflict (require explicit ADRs / likely pain)

- Making middleware the RBAC brain.  
- Full event sourcing / CQRS rebuild of current-state tables.  
- Remote search/analytics warehouse as the ACL source of truth.  
- Merging payroll into finance services.  
- Hard-required FKs weaving tickets ↔ missions ↔ expenses into one case object without a migration/product program.  
- Synchronous multi-gateway messaging inside business transactions.  
- Public object storage URLs for resumes/payslips.  
- Password-primary auth replacing OTP without a deliberate identity program.  
- “Temporary” client-side permission checks that diverge from services.

If a v3 idea needs two or more conflicting bullets, it is not an incremental feature—it is a platform fork.

---

## 10. AI Development Guidelines

Permanent instructions for AI assistants pair-programming on this repository.

### How AI should reason

1. **Locate the bounded context** before writing code.  
2. Ask: does this change policy, workflow, money, privacy, or only presentation?  
3. Read the relevant ADR *and* mirror an existing sibling module’s shape.  
4. Prefer the smallest diff that preserves invariants.  
5. State non-goals explicitly (“not changing payroll bridge,” “not widening search ACL”).  
6. Treat direct API/action invocation as the threat model for every permission change.

### What AI should avoid

- Drive-by refactors unrelated to the task.  
- New abstractions “for cleanliness” without an ADR.  
- Moving business rules into components or middleware.  
- Emitting notifications inside transactions or nested helpers that can roll back.  
- Introducing Prisma/Zod **value** imports into files reachable from `"use client"`.  
- Editing historical migrations.  
- Expanding search limits or disabling ACL “to make demos work.”  
- Caching per-user inspector data under shared keys.  
- Silent architecture reversals justified only by speed.

### How AI should modify files

- Touch the service layer first for behavior changes.  
- Keep actions/routes as adapters.  
- Match naming, error mapping, and Persian user messaging style already used nearby.  
- Update validations and constants with the client-bundle constraint in mind.  
- Add dual-write/notify only in the same patterns neighboring mutations use.  
- Do not scatter related changes across unrelated domains “while here.”

### How AI should review architecture

Before coding, answer:

- Which beam in §1 is affected?  
- Does this create a second source of truth?  
- Does this harden a soft link into a required coupling?  
- Does every new read/write path authorize in a service?  
- Would HTML and CSV still match if reporting changed?  
- Would a failed SMS still leave business state correct?

If any answer is uncomfortable, stop and propose an ADR.

### How AI should propose ADRs

Write Decision / Why / Implications / Status. Compare against existing beams. Prefer **Proposed** until a human accepts. Never claim an ADR is accepted because the code already drifted—that is how architecture dies quietly.

### How AI should measure impact before coding

- For performance: define the metric and baseline first; no speculative rewrites.  
- For security: list the identities that must be denied.  
- For money/payroll: list state transitions and ledger effects.  
- For search/dashboard: list ACL and cache-key consequences.  
- For bundle/client work: check import graphs for server-only modules.

### Session startup ritual for AI

1. Read `docs/canon/project-dna.md` (this file) for mindset.  
2. Read `docs/canon/master-project-handoff.md` for current facts if release boundaries matter.  
3. Open the specific ADR for the domain you will touch.  
4. Skim a sibling feature’s service + action + page as a template.  
5. Implement.  
6. Run lint / typecheck / build.  
7. Update progress/ADR/docs if the world actually changed.  
8. In the PR summary: invariants preserved, risks, and what you deliberately did not change.

### One-sentence AI prime directive

> **Extend the system the way an existing domain would have grown—never the way a greenfield rewrite would prefer.**

---

*End of Project DNA. When intuition and facts disagree, fix the docs; when intuition and ADRs disagree, fix the decision record—not the code in secret.*
