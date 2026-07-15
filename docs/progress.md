# Kadoos Portal — Project Progress Report

> **Source of truth synchronized to the repository (working tree + local DB)**  
> Last audited: 2026-07-16  
> Repo root: `kadoos-portal/`  
> Branch: `main` (tracks `origin/main`)  
> HEAD: `a9d329e` (`a9d329e49f976444155024bbf204b06d7990d12d`) — “Milestone 2: OTP authentication”  
> Working tree at audit time (not committed):
>
> | Path | Git state |
> |---|---|
> | `docs/project-spec.md` | **Modified** — HEAD has **0 bytes**; full spec exists only in working tree |
> | `docs/implementation-plan.md` | **Modified** — HEAD has **0 bytes**; full plan exists only in working tree |
> | `docs/progress.md` | **Untracked** (`??`) |
> | `cookies.txt` | **Tracked** in HEAD (session cookie dump — see §10) |

**Rules for this document:** Only state what exists in the tree, `package.json`, git, or a verified local DB query. Do not mark modules complete unless implementation files exist. Re-audit after every milestone.

---

## 1. Project Overview

| Field | Value |
|---|---|
| **Project name** | `kadoos-portal` (`package.json` → `"version": "0.1.0"`, `"private": true`) |
| **Purpose** | Full-stack rebuild of a WordPress CRM/portal for Kadoos Engineering Group. Intended Phase 1 scope is described in working-tree `docs/project-spec.md` (OTP auth, recruitment, ticketing, finance, daily ops, role dashboards, Persian RTL public site). **That scope is largely not built yet** — see §3. |
| **Architecture style (as coded today)** | Next.js App Router monolith: default scaffold UI under `app/`; auth domain code under `lib/auth` + root `auth.ts` / `auth.config.ts`; Prisma + PostgreSQL; Auth.js v5 JWT sessions; SMS **interface + console implementation** only. `lib/providers/email` and `lib/providers/storage` are **empty scaffolds** (`.gitkeep` only) — not real abstractions yet. `lib/services/` is empty. |
| **Locale in UI today** | `app/layout.tsx` uses `lang="en"`, Geist + Geist Mono fonts, Create Next App metadata. **No** `dir="rtl"`, Vazirmatn, Jalali, or blueprint design tokens. |

### Tech stack (installed — from `package.json` / lock)

| Layer | Package | Declared version | Resolved (installed) |
|---|---|---|---|
| Framework | `next` | `16.2.10` | `16.2.10` |
| UI | `react` / `react-dom` | `19.2.4` | `19.2.4` |
| Language | `typescript` | `^5` | (devDependency) |
| Styling | `tailwindcss` + `@tailwindcss/postcss` | `^4` | (devDependency) |
| ORM | `prisma` / `@prisma/client` | `^6.19.3` | Prisma CLI reports schema against this line |
| Auth | `next-auth` | `^5.0.0-beta.31` | **`5.0.0-beta.31`** |
| Validation | `zod` | `^4.4.3` | |
| Env | `dotenv` | `^17.4.2` | |
| Seed runner | `tsx` | `^4.23.1` | |

Database engine: **PostgreSQL** (Prisma `datasource` + `migration_lock.toml` → `provider = "postgresql"`). Not bundled in-repo.

### Planned dependencies **not** installed

Absent from `package.json`: SMS gateway SDKs, `nodemailer`, Jalali date libraries, chart libraries, AWS/S3 clients. Do not assume present.

---

## 2. Environment Setup

### Required software (audit machine)

| Tool | Observed |
|---|---|
| Node.js | `v23.7.0` |
| npm | `10.9.2` |
| PostgreSQL | Reachable via `.env` `DATABASE_URL` → database `kadoos_portal` at `localhost:5432` |
| Git | Repo at `kadoos-portal/.git` |

Note: `npm install` may emit `EBADENGINE` for some transitive packages that declare engines `^20.19.0 \|\| ^22.13.0 \|\| >=24` (Node 23 is outside that set).

### Docker

| Item | Status |
|---|---|
| `Dockerfile` | **Not present** |
| `docker-compose.yml` / `compose.yaml` | **Not present** |
| `.github/workflows/*` | **Not present** (no CI config in repo) |

### Environment variables

| Source | Status |
|---|---|
| `.env.example` | Present, tracked |
| `.env` | Present locally; ignored by `.gitignore` (`.env*` with `!.env.example`) |

| Variable | In `.env.example` | Read by application TypeScript today |
|---|---|---|
| `DATABASE_URL` | Yes | Prisma CLI / client (schema `env("DATABASE_URL")`) |
| `AUTH_SECRET` | Yes | `lib/auth/otp.ts` (`getPepper`); Auth.js |
| `NEXTAUTH_SECRET` | No | Fallback only in `lib/auth/otp.ts` if `AUTH_SECRET` missing |
| `AUTH_URL` / `NEXTAUTH_URL` | Yes | Auth.js env inference (not referenced in app `.ts` files) |
| `SEED_SUPER_ADMIN_MOBILE` / `SEED_SUPER_ADMIN_NAME` | Yes | `prisma/seed.ts` only |
| `SMS_PROVIDER` | Yes | `lib/providers/sms/index.ts` |
| `SMS_SENDER_NUMBER` | Yes | **Not referenced in any `.ts` file** |
| Melipayamak / FarazSMS / IPPanel vars | Yes | **Not referenced** (names only fall through to console provider) |
| `SMTP_*` | Yes | **Not referenced** (`lib/providers/email/` is `.gitkeep` only) |
| `STORAGE_*` / `S3_*` | Yes | **Not referenced** (`lib/providers/storage/` is `.gitkeep` only) |

### Commands

```bash
cd kadoos-portal
cp .env.example .env   # set DATABASE_URL + AUTH_SECRET

npm install
npm run db:generate    # prisma generate
npm run db:migrate     # prisma migrate dev
npm run db:seed        # tsx prisma/seed.ts (via package.json "prisma": { "seed": ... })
npm run dev            # next dev → http://localhost:3000
npm run db:studio
npm run lint
npm run build
```

**OTP smoke (route exists):**

```bash
curl -X POST http://localhost:3000/api/auth/otp/request \
  -H 'Content-Type: application/json' \
  -d '{"mobile":"09120000000"}'
```

With `SMS_PROVIDER=console`, OTP is logged by `lib/providers/sms/console.ts` (`console.info`).

**Prisma CLI note (observed 2026-07-16):** `npx prisma migrate status` warns that `package.json#prisma` seed config is deprecated toward Prisma 7 / `prisma.config.ts`. Schema is still on Prisma 6.x.

---

## 3. Current Implementation Status

### 3.1 Foundation

| Field | Value |
|---|---|
| **Status** | **In Progress** |
| **Completion (estimate)** | ~70% of milestone-0 scaffold goals |
| **Existing** | `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts` (empty options object), `eslint.config.mjs`, `postcss.config.mjs`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `app/favicon.ico`, `README.md` (Create Next App boilerplate), `AGENTS.md`, `CLAUDE.md`, folder scaffolds via `.gitkeep`, `public/*.svg` assets from scaffold |
| **Routes** | `/` → default Create Next App page only |
| **Components** | No custom React components under `components/` (all `.gitkeep`) |
| **Missing vs intended M0** | Blueprint tokens; RTL/`lang="fa"`; product README; design-system components |

### 3.2 Database

| Field | Value |
|---|---|
| **Status** | **Completed** for Phase 1 schema/migration/seed **scripts** |
| **Completion (estimate)** | ~95% |
| **Existing files** | `prisma/schema.prisma`, `prisma/seed.ts`, `prisma/migrations/20260715000116_initial/migration.sql`, `prisma/migrations/migration_lock.toml`, `lib/db/prisma.ts`, `lib/constants/{roles,departments,recruitment,finance}.ts` |
| **Tables** | 17 models → see §4 |
| **Missing** | Client-confirmed legal company names (seed uses placeholders); no automated CI migrate check |

### 3.3 Authentication

| Field | Value |
|---|---|
| **Status** | **In Progress** — backend implemented; **no login UI** |
| **Completion (estimate)** | ~75% of M2 backend goals |
| **Existing files** | `auth.ts`, `auth.config.ts`, `middleware.ts`, `types/next-auth.d.ts`, `lib/auth/otp.ts`, `lib/auth/session.ts`, `lib/auth/rbac.ts`, `lib/utils/mobile.ts`, `lib/validations/auth.ts`, `lib/providers/sms/{types,console,index}.ts`, `app/api/auth/[...nextauth]/route.ts`, `app/api/auth/otp/request/route.ts`, `app/api/auth/otp/verify/route.ts` |
| **DB** | Uses `User`, `OtpChallenge` |
| **APIs** | See §5 |
| **UI routes** | Middleware references `/login` and `/dashboard`; **no `app/login` or dashboard page files exist** |
| **Components** | `components/auth/.gitkeep` only |
| **Missing** | Login page; sign-out UI; role checks in middleware; real SMS adapters; `/admin/users` |

### 3.4 Design System

| Field | Value |
|---|---|
| **Status** | **Not Started** |
| **Completion** | ~0% of product DS |
| **Existing** | Default Tailwind + Geist theme in `app/globals.css` / `app/layout.tsx`; `components/design-system/.gitkeep` |
| **Missing** | Spec CSS variables; sheet frame components; Vazirmatn / JetBrains Mono; static HTML ports (`site-home.html` etc. **not in repo**) |

### 3.5 Recruitment

| Field | Value |
|---|---|
| **Status** | **Not Started** (constants + schema only) |
| **Completion (estimate)** | ~8% |
| **Existing** | `lib/constants/recruitment.ts`; Prisma cooperation models; `components/recruitment/.gitkeep`; `app/cooperate/.gitkeep` |
| **APIs / pages / components** | **None** |
| **Missing** | Four discipline forms; upload handling; `/admin/recruitment` filter UI; services |

### 3.6 Ticketing

| Field | Value |
|---|---|
| **Status** | **Not Started** (schema only) |
| **Completion (estimate)** | ~5% |
| **Existing** | Prisma `Ticket`, `TicketReply`, `Department`, `DepartmentOperator`; `components/tickets/.gitkeep` |
| **APIs / pages / components** | **None** |

### 3.7 Financial

| Field | Value |
|---|---|
| **Status** | **Not Started** (schema + label constants) |
| **Completion (estimate)** | ~5% |
| **Existing** | Prisma `Transaction`; `lib/constants/finance.ts` (also mission/visit labels); `components/financial/.gitkeep` |
| **APIs / pages / components** | **None** |

### 3.8 Daily Logs

| Field | Value |
|---|---|
| **Status** | **Not Started** (schema only) |
| **Completion (estimate)** | ~5% |
| **Existing** | Prisma `FieldMission`, `SiteVisitReport`, `SiteVisitAttachment`, `Project`, `ProjectAssignment`; `components/ops/.gitkeep` |
| **APIs / pages / components** | **None** |

### 3.9 Notifications

| Field | Value |
|---|---|
| **Status** | **Not Started** beyond console SMS used by OTP |
| **Completion (estimate)** | ~10% |
| **Existing** | `lib/providers/sms/*` (console + factory). Email provider directory empty. No notification dispatcher service. |
| **Missing** | Melipayamak / FarazSMS / IPPanel implementations; SMTP; ticket-event notifications |

### 3.10 Deployment

| Field | Value |
|---|---|
| **Status** | **Not Started** |
| **Completion** | ~0% |
| **Existing** | Stock README “Deploy on Vercel” text; empty `next.config.ts` |
| **Missing** | Docker; CI; production runbook; durable upload strategy |

---

## 4. Database Status

### Prisma models in `schema.prisma` (17)

`User`, `OtpChallenge`, `Company`, `Department`, `DepartmentOperator`, `Project`, `ProjectAssignment`, `Ticket`, `TicketReply`, `CooperationSubmission`, `CooperationSubmissionType`, `CooperationSubmissionSpecialty`, `CooperationSoftwareSkill`, `Transaction`, `FieldMission`, `SiteVisitReport`, `SiteVisitAttachment`

### Enums (18)

`Role`, `AccountKind`, `TicketStatus`, `Discipline`, `OfficeDistance`, `CooperationType`, `LicenseCompetence`, `LicenseGrade`, `SpecialtyCode`, `SoftwareTool`, `Proficiency`, `TransactionType`, `PaymentMethod`, `IncomeCategory`, `ExpenseCategory`, `MissionAgency`, `VisitDiscipline`, `CompanyKind`

### Relationships (from schema)

- `User` ↔ tickets (creator/assignee), replies, department operators, project assignments, transactions, field missions, site visits, cooperation submissions, OTP challenges  
- `Department` ↔ `DepartmentOperator` ↔ `User`  
- `Project` ↔ `ProjectAssignment` ↔ `User`; `Project` → site visits  
- `Ticket` → replies; optional `Company`  
- `CooperationSubmission` → type / specialty / software-skill join rows; optional `User`  
- `SiteVisitReport` → attachments  
- Optional `Company` on ticket, transaction, mission, project  
- Phase-2-oriented nullable fields present: `User.accountKind`, `Project.caseNumber`, `Project.zone` — **unused in app TS**

### Migrations

| Item | Fact |
|---|---|
| Migration folder | `prisma/migrations/20260715000116_initial/migration.sql` (creates 17 tables + enums) |
| Lock file | `prisma/migrations/migration_lock.toml` → `postgresql` |
| Extra empty marker | `prisma/migrations/.gitkeep` still present alongside real migration |
| `prisma migrate status` (2026-07-16, local `.env`) | **“Database schema is up to date!”** — 1 migration found |
| Pending migration files in repo | **None** beyond initial |

### Seed script vs verified local DB (2026-07-16 query)

Seed script (`prisma/seed.ts`) upserts: 2 departments, 8 companies, 1 `SUPER_ADMIN`, project `DEMO-001`.

**Live DB counts verified via Prisma Client against local `kadoos_portal`:**

| Metric | Count / value |
|---|---|
| `Department` | **2** |
| `Company` | **8** |
| `User` | **1** (`SUPER_ADMIN`, mobile `09120000000`, name `مدیر ارشد دمو`) |
| `Project` | **1** (`DEMO-001`, `پروژه نمونه دمو`) |
| `OtpChallenge` | **1** (from prior OTP testing) |
| Other business tables | Untouched by seed (expected empty unless manually filled) |

Company names in seed are **demo placeholders** (not client-confirmed legal names).

---

## 5. API Status

Custom route handlers under `app/api` are **only** auth-related. No `app/api/uploads` (or any other module API) exists.

| Endpoint | Method | Status | Description | File |
|---|---|---|---|---|
| `/api/auth/otp/request` | `POST` | **Implemented** | Body `{ mobile }`; creates OTP challenge; console SMS | `app/api/auth/otp/request/route.ts` |
| `/api/auth/otp/verify` | `POST` | **Implemented** | Body `{ mobile, code }`; ensure user; `signIn("credentials")` | `app/api/auth/otp/verify/route.ts` |
| `/api/auth/[...nextauth]` | `GET`, `POST` | **Implemented** | Exports Auth.js `handlers` | `app/api/auth/[...nextauth]/route.ts` |
| Auth.js built-ins (e.g. session/csrf/signout) | via catch-all | **Framework-provided** | Served by Auth.js through `[...nextauth]` — **no separate route files** | same catch-all |
| `/api/uploads` | — | **Not present** | Planned only in working-tree implementation plan | — |
| Recruitment / tickets / finance / ops | — | **Not present** | No route handlers or server actions | — |

Server helpers (not HTTP routes): `signIn` / `signOut` / `auth` exported from `auth.ts`; `requireAuth` / `requireRoles` in `lib/auth/*`.

---

## 6. Folder Status

### Present (purpose / contents)

| Path | Purpose | Contents today |
|---|---|---|
| `app/` | Routes | Default home + auth API; `favicon.ico` |
| `app/(app)/` | Future authed shell | `.gitkeep` only |
| `app/cooperate/` | Future forms | `.gitkeep` only |
| `app/api/auth/` | Auth APIs | Implemented |
| `components/{auth,design-system,financial,layout,ops,recruitment,tickets,ui}/` | Future UI | **Only `.gitkeep`** |
| `lib/auth/` | Auth domain | `otp.ts`, `session.ts`, `rbac.ts` |
| `lib/db/` | Prisma singleton | `prisma.ts` |
| `lib/constants/` | Labels / Zod mirrors | 4 TS files |
| `lib/providers/sms/` | SMS | Implemented (console) |
| `lib/providers/email/` | Email | `.gitkeep` only |
| `lib/providers/storage/` | Storage | `.gitkeep` only |
| `lib/services/` | Domain services | `.gitkeep` only |
| `lib/validations/` | Zod | `auth.ts` only |
| `lib/utils/` | Utils | `mobile.ts` only |
| `lib/hooks/`, `lib/types/` | Future | `.gitkeep` only |
| `prisma/` | DB | Schema, seed, 1 migration |
| `public/uploads/` | Local uploads root | `.gitkeep`; contents gitignored |
| `public/*.svg` | Scaffold assets | Present |
| `types/` | Ambient types | `next-auth.d.ts` (+ `@auth/core/jwt` augmentation) |
| `docs/` | Documentation | Spec/plan full text in **working tree only**; `progress.md` untracked |

### Not present as pages (middleware still treats some as public)

No directories/files for: `app/about`, `app/contact`, `app/login`, `app/(app)/dashboard`, `app/(app)/tickets`, `app/(app)/admin/*`.

### Technical debt (tree)

- Empty `.gitkeep` scaffolds vs real code — easy to misread as implemented  
- `cookies.txt` tracked and **not** listed in `.gitignore`  
- HEAD commit stores empty `docs/project-spec.md` + `docs/implementation-plan.md` while working tree has full content — **docs not durable until committed**  
- `README.md` still Create Next App default  

---

## 7. Authentication Status

### OTP flow (code in `lib/auth/otp.ts` + API routes)

1. `POST /api/auth/otp/request` → `requestOtp` → normalize IR mobile → rate limits → insert `OtpChallenge` with SHA-256 hash (`AUTH_SECRET`/`NEXTAUTH_SECRET` pepper) → `getSmsProvider().send`  
2. Hardcoded constants: 6-digit OTP, 5 min TTL, 60s resend cooldown, max 5 requests/hour/mobile, max 5 verify attempts  
3. `POST /api/auth/otp/verify` → `verifyOtpAndEnsureUser` → create `EXTERNAL_USER` if new → reject `!isActive` → `signIn("credentials", { mobile, otpChallengeId, redirect: false })`  
4. Credentials `authorize` (`auth.ts`) → `redeemOtpSessionTicket` (consumed challenge, 60s window, then `codeHash` set to `SESSION_ISSUED`)

### Session flow

- JWT strategy, `maxAge: 30 * 24 * 60 * 60` in `auth.config.ts`  
- Session fields: `id`, `mobile`, `role`, `name`  
- Helpers: `getSession`, `getCurrentUser`, `requireAuth`  
- `requireRoles` / `hasRole` **exist but are not imported by middleware or any page**

### Middleware (`middleware.ts`)

Uses edge-safe `NextAuth(authConfig)` (not the Prisma Credentials `auth.ts` export).

| Condition | Behavior |
|---|---|
| `/api/auth/*` | Pass through |
| Logged in + path `/login` | Redirect → `/dashboard` |
| Logged out + not public | Redirect → `/login` |
| Public allowlist | `/`, `/about`, `/contact`, `/login`, `/cooperate*`, `/api/auth*` |

**No role-based middleware rules.** `/login` and `/dashboard` pages are **missing** → redirects currently land on Next.js 404 for those paths.

### Roles

Prisma enum `Role` (6 values). Persian labels in `lib/constants/roles.ts`. Seed creates one `SUPER_ADMIN`. No admin UI to create staff users.

### Missing auth features

- Login / OTP UI components  
- Middleware or layout role ACL for `/admin/*`  
- Sign-out UI (server `signOut` export exists)  
- Production SMS providers  
- Automated tests  
- Pages required by middleware redirects  

---

## 8. Completed Milestones

### Git reality

| Milestone | Dedicated commit? | Evidence |
|---|---|---|
| Create Next App scaffold | **Yes** — `5bbf932` | “Initial commit from Create Next App” |
| M0 + M1 + M2 backend | **Single commit** — `a9d329e` | “Milestone 2: OTP authentication” (48 files; includes prisma, auth, scaffolds, empty docs placeholders, **`cookies.txt`**) |
| Progress doc | **Not committed** | `?? docs/progress.md` |
| Spec / plan content | **Not in HEAD** | Files exist as 0-byte in `a9d329e`; content only in working tree |

### Milestone 0 — Foundations (partial in code)

| Item | Fact |
|---|---|
| Objective | Scaffold, env template, folders, tooling |
| Present | Folder tree, `.env.example`, `db:*` scripts, Next/Tailwind scaffold |
| Deferred by prior implementation rules | RTL, fonts, blueprint tokens (still deferred) |
| Validation | Project builds/runs locally (`npm run dev` used in this environment) |

### Milestone 1 — Schema + seed (complete in code + local DB)

| Item | Fact |
|---|---|
| Objective | Phase 1 Prisma schema, migration, seed, constants |
| Present | Files listed in §3.2 / §4 |
| Validation | `prisma migrate status` → up to date; seed data counts verified (§4) |

### Milestone 2 — Auth backend (complete in code; UI incomplete)

| Item | Fact |
|---|---|
| Objective | Auth.js v5 OTP + session + middleware auth gate + console SMS |
| Present | Files in §3.3 / §5 / §7 |
| DB schema changes in M2 | None (reused `User` / `OtpChallenge`) |
| Validation | Types compiled during implementation; OTP request exercised (local `OtpChallenge` row count ≥ 1); session cookie previously dumped to tracked `cookies.txt` |
| Git | `a9d329e` |

**Suggested next commit contents (recommendation, not done):** commit filled `docs/project-spec.md`, `docs/implementation-plan.md`, `docs/progress.md`; delete `cookies.txt` from git; gitignore cookie dumps; refresh README.

---

## 9. Next Milestones

Order aligned with working-tree `docs/implementation-plan.md` roadmap (when that file is committed).

| Priority | Item | Complexity | Depends on | Notes |
|---|---|---|---|---|
| P0 | Commit docs + remove `cookies.txt` | Low | — | Hygiene / onboarding accuracy |
| P0 | Minimal `/login` page | Low | M2 APIs | Stops middleware → 404 |
| P0 | M3 Design system + public pages | Medium | Fonts; client HTML **or** reconstruct from spec | RTL first |
| P1 | M4 Recruitment | High | Storage stub | Filterable admin |
| P1 | M5 Ticketing | High | Departments seed (done) | Auto-assign + visibility |
| P2 | M6 Dashboards | Medium | Partial M5 | Role variants |
| P2 | M7 Financial + reports | Medium | Chart lib | Split ACL |
| P2 | M8 Daily ops | Medium | Uploads + assignments | Inspector scope |
| P3 | M9 Notifications | Medium | SMS credentials | Ticket events |
| P3 | M10 Hardening / deploy | Medium–High | CI optional | Production |

### Immediate slice

1. Untrack/delete `cookies.txt`; add gitignore rule; rotate `AUTH_SECRET` if this commit was pushed with the cookie file  
2. Commit durable docs (`project-spec`, `implementation-plan`, `progress`)  
3. Add `/login` (and at least a stub `/dashboard` or change middleware targets)  
4. Start M3 design tokens + RTL  

---

## 10. Risks and Technical Debt

### Incomplete product surface

- No product UI beyond Create Next App home  
- No domain services for CRM modules  
- Role helpers unused  

### Concrete bugs / traps

- Middleware redirects to non-existent `/login` and `/dashboard`  
- `next-auth@5.0.0-beta.31` — prerelease API risk  
- Console SMS logs full OTP codes  
- `SESSION_ISSUED` overwrites `OtpChallenge.codeHash` (intentional; no schema column for ticket state)  

### Security

- **`cookies.txt` is git-tracked** and contains an `authjs.session-token` for `localhost` — treat as credential material; remove from tree; rotate `AUTH_SECRET` if the repo was pushed/shared  
- `.env` exists locally (ignored) — must never be committed  
- OTP rate limits are per-mobile in DB only (no IP throttle / CAPTCHA)  

### Tooling debt

- Prisma warning: migrate seed config via `package.json#prisma` deprecated for Prisma 7  
- No automated tests  
- No CI  
- Spec/plan content not saved in HEAD  

---

## 11. Project Health Score

Judgment from **current tree + verified local DB** (Phase 1 intent).

| Dimension | Score | Rationale |
|---|---|---|
| **Architecture** | **8 / 10** | Clear Auth.js split, full schema, SMS seam started |
| **Code readiness** | **4 / 10** | Auth + DB solid; almost no product features/UI |
| **Production readiness** | **2 / 10** | Beta auth, console SMS, missing pages, tracked cookie file, no CI/Docker |
| **Estimated Phase 1 completion** | **~22%** | M1 done; M2 backend done; M3–M10 not started |

### Module completion estimates

| Module | % |
|---|---|
| Foundation | 70 |
| Database | 95 |
| Authentication | 75 |
| Design System | 0 |
| Recruitment | 8 |
| Ticketing | 5 |
| Financial | 5 |
| Daily Logs | 5 |
| Notifications | 10 |
| Deployment | 0 |

---

## Appendix A — Application TypeScript / Prisma files (excluding `.gitkeep`)

```
auth.ts
auth.config.ts
middleware.ts
types/next-auth.d.ts
lib/db/prisma.ts
lib/auth/otp.ts
lib/auth/session.ts
lib/auth/rbac.ts
lib/utils/mobile.ts
lib/validations/auth.ts
lib/constants/roles.ts
lib/constants/departments.ts
lib/constants/recruitment.ts
lib/constants/finance.ts
lib/providers/sms/types.ts
lib/providers/sms/console.ts
lib/providers/sms/index.ts
app/api/auth/[...nextauth]/route.ts
app/api/auth/otp/request/route.ts
app/api/auth/otp/verify/route.ts
app/layout.tsx
app/page.tsx
prisma/schema.prisma
prisma/seed.ts
prisma/migrations/20260715000116_initial/migration.sql
prisma/migrations/migration_lock.toml
```

## Appendix B — Maintenance checklist

| Trigger | Update |
|---|---|
| Milestone merge | §§3–9, §11, HEAD hash, git status note |
| Schema/migration | §4 |
| New HTTP route | §5 |
| Commit docs / delete cookies | Header table + §6/§8/§10 |
| Before onboarding | Re-run `git status`, `prisma migrate status`, dependency versions |

**Verification commands used this audit:** `find` inventory, `git status` / `git show HEAD:docs/*`, `npm`/`node` versions, `npx prisma migrate status`, Prisma Client counts against local DB, `git ls-files cookies.txt`.
