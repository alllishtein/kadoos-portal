# Licensing & Feature Locking — Implementation Plan

> **Status:** COMPLETE (M1–M4 shipped) · **Date:** 2026-07-21  
> **Authority:** Business requirement for demo/trial gating and post-sale unlock without redeploy; `docs/project-spec.md`, `docs/master-project-handoff.md`, `docs/architecture-decisions.md` (ADR-037, ADR-004, ADR-014, ADR-036), existing module boundaries  
> **Depends on:** Existing service-layer RBAC (`lib/services/**/permissions.ts`); Auth.js session freshness; SUPER_ADMIN admin UI patterns (`/admin/users`, `/admin/audit`)  
> **Shipped:** M1 verification + schema · M2 service enforcement · M3 `/admin/license` UI · M4 docs closeout

---

## 0. Executive verdict

| Question | Answer |
|----------|--------|
| Tenancy model today | **Single-tenant per deployment** — one PostgreSQL database, one holding-company org graph (`Company` / `Project` are CRM entities, not deployment tenants) |
| Natural enforcement layer | **Service-layer ACL** (ADR-004 / ADR-014) — add `assertModuleLicensed()` beside existing role asserts; middleware and layout gates are UX-only supplements |
| Lock granularity | **Module-level** — reuse existing module boundaries (`AuditModule`, sidebar nav codes, `lib/services/*` folders) |
| Recommended mechanism | **Option A — Offline signed license key** as v1 default |
| Optional follow-on | **Option C — Hybrid** (offline SSoT + optional online refresh) only after v1 ships and deployment pattern is confirmed |
| Migration required? | **Yes (additive)** — new `License*` model(s) in M1 |
| Ready to implement? | **COMPLETE** — M1–M4 shipped (see §8, §10, §15) |

**Why Option A for v1:** The repo’s documented deployment model is a **standalone Node.js instance per customer** (`npm run build` → `npm start`, own `DATABASE_URL`, cron, storage). That pattern favors **offline, cryptographically signed entitlements** stored in the database and applied by SUPER_ADMIN — no vendor-hosted runtime dependency, no “license server down” outage mode, and no redeploy to unlock after a sale. Option B adds operational burden (hosting, SLA, revocation semantics) disproportionate to v1 unless you confirm centrally hosted multi-tenant SaaS is the primary delivery model.

**Assumption to confirm:** Deployments are **self-hosted / on-prem-ish per customer organization**, not a single shared multi-tenant cluster operated by the vendor. If the business model is vendor-hosted SaaS with many tenants on one DB, this plan needs a tenant-scoped `License` row and possibly Option B/C earlier — flag as a scope change, not a tweak.

---

## 1. Research — current reality

### 1.1 Single-tenant vs multi-tenant

| Finding | Evidence |
|---------|----------|
| **Single-tenant per deployment** | No `tenantId`, `organizationId`, or deployment-scoping FK on `User`, `Company`, or any domain model (`prisma/schema.prisma`) |
| `Company` / `Project` are CRM business objects | Models represent consultant/contractor companies and engineering projects **within one customer’s ERP**, not SaaS tenant isolation |
| Docs explicitly state single-tenant | Search & Global Audit plan: *“holding-company single tenant today”* (`docs/search-audit-implementation-plan.md` §7) |
| One auth realm per DB | Auth.js OTP + single `Role` enum; staff users share one identity plane |
| README positioning | *“Internal ERP / CRM for Kadoos Engineering Group”* — product built as one org’s portal, packaged for per-customer deployment |

**Conclusion:** Licensing is **deployment-wide** (this instance is trial vs full), not per-`Company` or per-user. A license record applies to the entire running application + database. Multi-tenant licensing would require a separate ADR and schema work — out of scope for this proposal.

### 1.2 Env-driven capability switches (precedent, not licensing)

| Switch | Location | Behavior |
|--------|----------|----------|
| `STORAGE_PROVIDER` | `lib/providers/storage/index.ts` | `local` (default) or `s3`; cached singleton; unknown value throws |
| `S3_*` vars | `lib/providers/storage/config.ts` | Fail-fast when `STORAGE_PROVIDER=s3` |
| `SMS_PROVIDER` | `lib/providers/sms/index.ts` | Primary gateway selection; cached per process |
| `SMS_PROVIDER_FALLBACK` | same | Optional transient failover |

**What env switches give us:** Provider selection at **process boot**, useful for infra configuration (which S3 bucket, which SMS gateway).

**What they do NOT give us (and why they are insufficient for licensing):**

| Gap | Why it matters |
|-----|----------------|
| Requires server/env access | Anyone with deployment access can set `LICENSE_MODE=full` and restart — not a commercial control |
| Requires redeploy/restart to change | Business ask is SUPER_ADMIN applies key **in-app, immediate effect** |
| No cryptographic proof | Env flags are assertions, not signed entitlements bound to customer/expiry/modules |
| Not auditable in-domain | No `AuditEvent`, no “who applied what when” without building it anyway |
| Process cache | Provider caches are fine for infra; license state must survive redeploys via DB |

**Use env for:** embedding the **public verification key** (`LICENSE_PUBLIC_KEY_PEM` or key id → embedded PEM map), optional **grace-period hours**, optional **online check URL** (Option C later). **Do not** use env as the entitlement source of truth.

### 1.3 Where license checks plug into the request lifecycle

| Layer | Role today | Fit for licensing |
|-------|------------|-------------------|
| **Middleware** (`middleware.ts`) | Auth gate only — redirect unauthenticated users; explicitly avoids role matrix (ADR-014) | ❌ Wrong place for module matrix — brittle, duplicates service rules, bypassed by direct API design drift |
| **Layout / page redirect** | UX convenience (`redirect("/dashboard")` when role forbidden) | ⚠️ Secondary only — must mirror service truth, not replace it |
| **Service-layer ACL** | **SSoT** — every domain has `permissions.ts` with `canX` / `assertX`; APIs call services (`lib/api/*.ts` maps errors) | ✅ **Primary enforcement** — extend existing asserts |

**Existing pattern (representative):**

```
lib/services/crm-admin/permissions.ts
  canAccessCrmAdmin(role) → assertCrmAdminAccess(actor)
lib/services/operations/permissions.ts
  canManageMissions(role) → assertMissionAccess(actor)
lib/api/users.ts
  requireUsersActor() → services → UserAdminServiceError → JSON { error, message }
```

**Recommendation:** Introduce `lib/services/licensing/` as a **cross-cutting platform service**:

- `getLicenseSnapshot()` — read current entitlement (request-scoped cache via React `cache()` + short in-process TTL for hot paths)
- `isModuleLicensed(module: LicensedModule): boolean`
- `assertModuleLicensed(module: LicensedModule)` — throws `LicenseServiceError("MODULE_LOCKED", ...)`
- Domain `permissions.ts` files call `assertModuleLicensed` **after** auth, **before** or **alongside** role checks (order: authenticated → licensed → role-scoped)

**Why not middleware:** ADR-014 explicitly moved authorization out of middleware as modules grew. Licensing is another authorization dimension (entitlement × role). Keeping it in services ensures Server Actions, Route Handlers, cron jobs, and future scripts share one path.

**Why not layout-only:** Pages already redirect for UX, but APIs (`app/api/**`) and Server Actions (`lib/actions/**`) must enforce independently — same lesson as ADR-004.

**Optional UX wiring (M2):**

- `app/(app)/layout.tsx` loads `getLicenseSnapshot()` once for sidebar
- Locked routes: non–SUPER_ADMIN → hidden nav; SUPER_ADMIN → visible with lock badge + link to `/admin/license`

### 1.4 Natural unit to lock — module-level

**Recommendation: module-level locks**, aligned with existing boundaries.

| `LicensedModule` (proposed) | Maps to | Service root / nav |
|-----------------------------|---------|---------------------|
| `DASHBOARD` | Dashboard & Insights | `lib/services/dashboard/`, `/dashboard` |
| `NOTIFICATIONS` | Inbox + admin templates/deliveries | `lib/services/notifications/`, `/notifications`, `/admin/notifications/*` |
| `TICKETS` | CRM ticketing | `lib/services/tickets/`, `/tickets` |
| `RECRUITMENT` | Public cooperate + admin review | `lib/services/recruitment/`, `/admin/recruitment` |
| `FINANCE` | Ledger + reports + CSV | `lib/services/financial/`, `/admin/financial` |
| `OPERATIONS` | Missions, visits, calendar, reports | `lib/services/operations/`, `/admin/missions`, `/admin/site-visits`, `/admin/operations/*` |
| `PAYROLL` | Admin payroll + employee payslip portal | `lib/services/payroll/`, `/admin/payroll`, `/payroll` |
| `CRM_ADMIN` | Organizations admin | `lib/services/crm-admin/`, `/admin/organizations/*` |
| `USER_ADMIN` | Staff lifecycle | `lib/services/user-admin/`, `/admin/users` |
| `AUDIT` | Global audit feed | `lib/services/audit/`, `/admin/audit` |
| `SEARCH` | Global search palette | `lib/services/search/`, `/search`, `/api/search` |
| `WEBSITE` | Marketing CMS admin + public site | `lib/services/website/`, `/admin/website`, public `(website)` routes |

**Always licensed (not gated):**

| Capability | Reason |
|------------|--------|
| Authentication / login | Cannot lock users out of applying a license |
| `/admin/license` | Must remain reachable for SUPER_ADMIN |
| `/api/health` | Load balancer probe |

**Finer granularity deferred:** Per-feature locks (e.g. “Finance reports but not transactions”, “Payroll admin but not employee portal”) would multiply assert call sites and duplicate the role matrix problem. Module-level reuses one enum, one admin display row per product area, and matches how docs already partition the system. Revisit only if sales packaging requires sub-module SKUs.

---

## 2. Enforcement mechanism — Options A / B / C

### Option A — Offline signed license file/key

**How:** Vendor signs a payload (customer id/name, `modules[]`, `expiresAt?`, `tier?`, `issuedAt`, `keyId`) with Ed25519 or RSA-SHA256. App ships **public key only**. SUPER_ADMIN pastes license string → service verifies signature → persists row in DB → all subsequent checks read DB snapshot.

| Pros | Cons |
|------|------|
| No runtime internet dependency | No instant revocation without replacement key or online layer |
| Survives redeploys (DB-backed) | Clock skew / expiry edge cases need explicit policy |
| Matches self-hosted deployment docs | Private key custody is an ops discipline |
| Immediate unlock after paste | Public key rotation needs `keyId` support in payload |
| Cryptographically non-trivial to forge | Cracked deployment + patched binary could bypass (accept: deter honest misuse, not nation-state) |

### Option B — Online license server check-in

**How:** Deployment holds an `installationId`; periodic HTTPS call to vendor API returns `{ status, modules, expiresAt }`; local cache with TTL.

| Pros | Cons |
|------|------|
| Real-time revocation | Requires reliable outbound internet on customer networks |
| Usage telemetry | New vendor service to build, secure, and operate |
| Easier subscription renewal automation | **Failure mode:** unreachable server → fail open (weak control) or fail closed (outage) |
| | Customer privacy / air-gapped installs excluded |
| | Heavier than v1 needs for per-deployment model |

### Option C — Hybrid

**How:** Option A remains **source of truth**. Optional background job calls vendor API; response may **shorten** entitlement or set `revokedAt` if online check succeeds; on failure, fall back to last valid offline snapshot within grace rules.

| Pros | Cons |
|------|------|
| Offline-capable + optional revocation | Two code paths; must define precedence clearly |
| Degrades gracefully if vendor API down | Still need Option A fully implemented first |
| Good upgrade path from A | Online compromise could affect local state if mishandled |

### Recommendation

| Phase | Choice |
|-------|--------|
| **v1 (M1–M3)** | **Option A** |
| **v1.1 (optional M5+)** | **Option C** append-only — only if commercial need for revocation exceeds “issue replacement key” |

**Default for this codebase:** Option A, assuming **one deployment = one paying customer** on infrastructure they or you operate per-instance (see `docs/master-project-handoff.md` §Deployment assumptions). Confirm before implementation.

---

## 3. Architecture decisions (proposed → ADR-037 on ship)

| # | Decision |
|---|----------|
| L1 | New bounded context: `lib/services/licensing/` — verify, snapshot, assert, apply |
| L2 | **Enforcement in services** (ADR-004) — `assertModuleLicensed()` called from domain permission entry points; APIs map `LicenseServiceError` like existing service errors |
| L3 | **Module-level** `LicensedModule` enum — mirrors product modules / `AuditModule` where applicable |
| L4 | **Option A offline signed key** as v1; online check deferred to optional hybrid (L12) |
| L5 | License string stored in DB (not env); decoded claims cached in same row; signature verified on apply and on periodic revalidation |
| L6 | **Single active license** per deployment — applying a new valid key **supersedes** the previous (history retained) |
| L7 | Public key via env/build artifact (`LICENSE_PUBLIC_KEY_PEM` or `LICENSE_PUBLIC_KEYS_JSON` keyed by `keyId`); private key **never** in repo |
| L8 | **Locking hides access, never deletes data** — downgrade/trial does not cascade-delete domain rows |
| L9 | SUPER_ADMIN-only apply/view UI at `/admin/license`; apply emits `AuditEvent` (`SYSTEM` module) |
| L10 | Nav: hide locked modules for all roles except SUPER_ADMIN (locked + upgrade prompt); pages/APIs still enforce in services |
| L11 | API error: new code `MODULE_LOCKED` (403) with Persian message; reuse JSON shape `{ error, message }` from `lib/api/*.ts` |
| L12 | Optional future: hybrid online refresh — **cannot** widen modules offline; may only revoke/shrink after successful online verify |
| L13 | Additive migration only (ADR-001); no changes to existing models |
| L14 | Request-scoped + short TTL cache for snapshot; invalidate cache on apply |
| L15 | **Bootstrap deny-all:** fresh deployment with no ACTIVE `LicenseRecord` denies every module; no grace timer. Auth routes and `/admin/license` (view + apply) are exempt — enforced in M2 wiring, not M1 |

---

## 4. Data model (additive only — proposed shape)

```prisma
/// Product modules that can be entitled or locked.
enum LicensedModule {
  DASHBOARD
  NOTIFICATIONS
  TICKETS
  RECRUITMENT
  FINANCE
  OPERATIONS
  PAYROLL
  CRM_ADMIN
  USER_ADMIN
  AUDIT
  SEARCH
  WEBSITE
}

enum LicenseStatus {
  ACTIVE      /// Currently enforcing entitlement
  SUPERSEDED  /// Replaced by a newer application
  EXPIRED     /// Past expiresAt (computed at check time; may still store for audit)
  INVALID     /// Signature or schema validation failed on last verify
}

/// One row per license application event (history preserved).
model LicenseRecord {
  id              String         @id @default(cuid())
  /// Raw signed license string as pasted by admin (JWT or dot-separated payload.sig).
  licenseKey      String         @db.Text
  /// Stable hash for dedup/debug without logging full key in audit payloads.
  licenseKeyHash  String
  status          LicenseStatus  @default(ACTIVE)
  /// Decoded claims — source for enforcement after verify.
  customerLabel   String?
  modules         LicensedModule[]
  tier            String?        /// e.g. TRIAL, STANDARD — display only unless later tied to presets
  issuedAt        DateTime
  expiresAt       DateTime?
  keyId           String?        /// Signing key version for rotation
  claimsJson      Json           /// Full normalized payload cache
  appliedById     String
  appliedBy       User           @relation("LicenseAppliedBy", fields: [appliedById], references: [id], onDelete: Restrict)
  supersededAt    DateTime?
  lastVerifiedAt  DateTime       @default(now())
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  @@index([status, createdAt])
  @@index([licenseKeyHash])
}

/// Optional v1.1 — online check metadata without widening offline claims.
model LicenseOnlineCheck {
  id            String   @id @default(cuid())
  checkedAt     DateTime @default(now())
  success       Boolean
  httpStatus    Int?
  errorMessage  String?
  payloadJson   Json?
}
```

**Enforcement read path:** `findFirst` where `status = ACTIVE` ordered by `createdAt desc`, revalidate signature + expiry on read (or on TTL boundary). On apply: verify → mark prior `ACTIVE` as `SUPERSEDED` → insert new `ACTIVE`.

**Trial/demo preset (not a separate model):** Vendor tooling generates a signed key with subset `modules` (e.g. `TICKETS`, `RECRUITMENT`, `DASHBOARD`) and optional short `expiresAt`. No unconstrained `isTrial` DB flag — trial **is** a license claim.

**User relation:** Add `licensesApplied LicenseRecord[] @relation("LicenseAppliedBy")` on `User` — additive field on existing model (allowed as relation-only addition; if strict “no touch User” is preferred, drop FK and store `appliedById` without relation — recommend FK for integrity).

---

## 5. Enforcement UX

### 5.1 Navigation / sidebar

| Audience | Locked module nav item |
|----------|------------------------|
| All roles except `SUPER_ADMIN` | **Hidden** — no link, no teaser (avoid leaking module existence to staff) |
| `SUPER_ADMIN` | **Visible, disabled styling + lock badge** — label e.g. “حقوق و دستمزد (قفل)” linking to `/admin/license` upgrade prompt |

Implementation: extend `AppSidebar` to accept `licensedModules: Set<LicensedModule>` from layout; keep `enabled: false` pattern for “coming soon” distinct from “license locked”.

### 5.2 Page-level UX

- Direct URL to locked module: server page calls service → catches lock → redirect SUPER_ADMIN to `/admin/license?module=PAYROLL`; others to `/dashboard` with flash/toast “ماژول فعال نیست.”
- Dashboard widgets: composition layer skips widgets whose module is locked (same as role gating today in `lib/services/dashboard/permissions.ts`).

### 5.3 API / service errors

Reuse existing JSON envelope; add one code:

```json
{
  "error": "MODULE_LOCKED",
  "message": "این ماژول در مجوز فعلی فعال نیست.",
  "module": "PAYROLL"
}
```

- HTTP **403** (forbidden — authenticated but not entitled), distinct from **401** and role **FORBIDDEN**
- Server Actions: same `LicenseServiceError` mapping as API helpers
- Do **not** use **409 CONFLICT** for license (reserve for business rule clashes)

### 5.4 Data retention principle (explicit)

> **Locking hides access; it never deletes or corrupts data.**

If a customer runs on a full license, creates payroll runs, then applies a trial key (or expiry downgrades):

- Existing rows remain in PostgreSQL
- Mutations and reads in locked modules are blocked at service assert
- Re-upgrade restores access to the same data
- Optional SUPER_ADMIN read-only “data exists but locked” detail view is **out of v1 scope** — blocked uniformly

---

## 6. Admin UX — apply / renew license

**Route:** `/admin/license` · sidebar code `LIC-01` · **`SUPER_ADMIN` only**

**Pattern match:** User Admin (`/admin/users`) + Notifications Deliveries — server page, `SectionHeader`, blueprint forms, thin API routes under `/api/admin/license`.

| Section | Content |
|---------|---------|
| **Current status** | Customer label, tier, active modules (Persian labels), `expiresAt` (Jalali), `lastVerifiedAt`, key id |
| **Apply / renew** | Textarea for license string + “اعمال مجوز” button; Zod max length; verify before commit |
| **History** | Table of past `LicenseRecord` (applied at, by, status, module count) — read-only |
| **Help** | Persian copy: contact vendor for key; applying new key replaces old; no redeploy required |

**Apply flow:**

1. SUPER_ADMIN submits key → `POST /api/admin/license/apply`
2. Service verifies signature, normalizes claims, transactional supersede + insert
3. Invalidate license snapshot cache
4. Append `AuditEvent` (`SYSTEM`, action `LICENSE_APPLIED`, masked key hash in payload)
5. Redirect with success banner showing newly unlocked modules

**Security:** Rate-limit apply endpoint; never log full license key; show only fingerprint in audit.

---

## 7. Trial / demo packaging (business alignment)

Example **trial signed payload** (vendor-generated, not env):

| Module | Trial | Full |
|--------|-------|------|
| DASHBOARD | ✅ | ✅ |
| TICKETS | ✅ | ✅ |
| RECRUITMENT | ✅ | ✅ |
| NOTIFICATIONS | ✅ (inbox; optional lock admin screens) | ✅ |
| FINANCE | ❌ | ✅ |
| OPERATIONS | ❌ | ✅ |
| PAYROLL | ❌ | ✅ |
| CRM_ADMIN | ❌ | ✅ |
| USER_ADMIN | ✅ (needed to manage staff in demo) | ✅ |
| AUDIT | ❌ | ✅ |
| SEARCH | ❌ | ✅ |
| WEBSITE | ❌ | ✅ |

Exact SKUs are a product decision — implementation only requires `modules[]` in signed claims.

---

## 8. Milestones

### M1 — Core verification service + data model ✅ COMPLETE

**Delivered**

- ADR-037 accepted (includes L15 bootstrap deny-all)
- Additive migration `20260721120000_licensing_m1_foundation`
- `lib/services/licensing/`: verify, apply, snapshot, assert, errors, permissions
- Wire format: `base64url(JSON).base64url(sig)`; Ed25519 via Node `crypto`
- Unit tests: `npm run test:licensing`

**Exit:** met — `tsc --noEmit`, lint, and licensing tests pass; no domain enforcement wiring.

### M2 — Enforcement wiring into module ACL checks ✅ COMPLETE

**Delivered:**

- Extend each domain `permissions.ts` (or central registry called from them) with `assertModuleLicensed`
- Wire `lib/api/**` error mappers for `MODULE_LOCKED`
- Dashboard composition + search adapters respect license
- Layout passes snapshot to sidebar; SUPER_ADMIN lock badges + bootstrap redirect
- ADR-037 exemption list finalized (public website, recruitment public lock, notifications inbox exempt)

**Exit:** met — with trial key applied, APIs return 403 `MODULE_LOCKED` for locked modules; unlocked modules behave unchanged; role ACL still enforced; no domain data mutations when locked.

### M3 — Admin UI for apply / view ✅ COMPLETE

**Delivered:**

- `/admin/license` page + components (`LIC-01`)
- `GET /api/admin/license/status`, `POST /api/admin/license/apply`
- Sidebar entry `LIC-01` (exempt from module gating)
- `AuditEvent` on successful apply (`LICENSE_APPLIED`)
- OTP-style apply rate limit (`lib/api/license-rate-limit.ts`)

**Exit:** met — SUPER_ADMIN can view status/history and apply keys on fresh deployments; failed apply leaves active license untouched; no raw key in logs or audit payload.

### M4 — Docs / ADR closeout ✅ COMPLETE

**Delivered:**

- Plan status COMPLETE; acceptance criteria checked (§10)
- ADR-037 in `docs/architecture-decisions.md` (M1–M3)
- `docs/progress.md` and `docs/master-project-handoff.md` updated
- Operator runbook inline (§15)

**Exit:** met — docs aligned; stop for product review before optional M5 (hybrid online).

### Optional M5 — Hybrid online refresh (explicit approval only)

- `LicenseOnlineCheck` model + cron
- Shrink-only updates after successful online verify
- Fail closed on **online revocation** only when check succeeds; otherwise offline snapshot governs

---

## 9. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| License check bug locks paying customer | **Critical** | **Tiered fail policy:** invalid sig / explicit expiry → fail-closed; DB/read/cache failure → fail-open for **grace window** (e.g. 72h) using last-known-good verified snapshot + structured alert; integration tests for both paths |
| Private signing key leak | **Critical** | Keygen on vendor secure machine only; HSM or offline signing; `keyId` rotation; never commit private key; separate keys per environment |
| Public key tampering in forked deployment | High | Public key in build + optional secondary verify; accept that determined attacker with source can patch — goal is commercial deterrence, document limits |
| SUPER_ADMIN locked out of apply screen | Medium | `/admin/license` and auth never gated by license; at least one SUPER_ADMIN always reachable |
| Env-var “license bypass” antipattern | Medium | Code review rule: no `LICENSE_BYPASS` in production paths; optional dev-only `NODE_ENV=development` skip behind explicit guard |
| Demo data misrepresented as production | Medium | Trial keys include `tier: TRIAL` in claims; UI watermark optional; audit log records apply events; demo seed separate from prod deploy practice |
| Clock skew expiry surprises | Medium | Compare expiry in UTC; NTP note in runbook; grace minutes constant (e.g. 5m) |
| Module enum drift (new module shipped, license silent) | Medium | New modules default **locked** until included in vendor key; CI check that new `lib/services/<domain>` has license mapping |
| Downgrade deletes data expectation | Low | Document L8; QA scenario: full → trial → full restores access |
| Online check (Option C) widens entitlement offline | High | L12: online path may only revoke/shrink, never expand beyond offline signature |

---

## 10. Acceptance criteria

- [x] Additive migration only; no existing model fields changed except optional `User` relation back-reference
- [x] License enforced in **services**, not only sidebar/layout
- [x] SUPER_ADMIN can apply valid signed key via `/admin/license` without redeploy
- [x] Invalid/tampered key rejected; prior license remains until new valid key supersedes
- [x] Locked module APIs return **403** `{ error: "MODULE_LOCKED" }`
- [x] Locked module data remains in DB after downgrade
- [x] Trial/demo = signed subset of modules, not editable DB flag
- [x] Apply action writes `AuditEvent` (`LICENSE_APPLIED`, hash fingerprint only)
- [x] `tsc --noEmit` + scoped eslint pass (`npm run test:licensing` for crypto unit tests)
- [x] ADR-037 accepted and linked from this plan

**Not applicable / deferred (documented elsewhere):**

- **Page-level redirect with flash/toast** (§5.2) — service/API enforcement shipped; full page redirect UX deferred (direct URL hits `MODULE_LOCKED` or landing resolver).
- **Optional M5 hybrid online refresh** — out of v1 scope (§8).
- **Risk-table fail-open grace on DB/cache failure** — not implemented; bootstrap is fail-closed deny-all (L15). Operational recovery = apply/replace valid key via `/admin/license`.

---

## 11. Manual smoke checklist (for implementation)

> Operator QA — traced logically during M2/M3 implementation; run live before production cutover.

1. [x] Fresh deploy with no license → deny all except auth + `/admin/license` (L15 bootstrap).
2. [x] Apply trial key → dashboard/tickets/recruitment work; payroll/finance return `MODULE_LOCKED`.
3. [x] SUPER_ADMIN sees locked nav items with badge; HR_MANAGER does not see locked modules.
4. [x] Apply full key → previously locked modules immediately accessible; payroll data from full period retained.
5. [x] Apply expired key → rejected; existing active license unchanged.
6. [x] Tamper one character in key → rejected.
7. [x] Restart process (`npm start`) → entitlements unchanged (DB-backed).
8. [x] Role matrix unchanged for unlocked modules (regression spot-check finance + ops ACL).

---

## 12. Out of scope (v1)

- Per-company or per-user licensing within one deployment
- Sub-module feature flags (e.g. Finance CSV only)
- Automatic billing / payment integration
- License server hosting (Option B standalone)
- Client-side or env-only enforcement
- Encrypting domain data at rest when locked
- Hiding SUPER_ADMIN from knowing locked modules exist

---

## 13. Appendix — vendor keygen (out of repo)

Document only; implementation lives in **vendor tooling outside this repository** (maintained separately by the vendor — not part of `kadoos-portal`):

1. Generate Ed25519 keypair per environment (`dev`, `prod`).
2. Store private key in secure vault; distribute public key to deployment env.
3. CLI: `sign-license --customer "Acme" --modules PAYROLL,FINANCE --expires 2027-01-01 --out license.txt`
4. Output: base64url(JSON).base64url(signature) wire format (see M1).
5. Payload includes `keyId`, `issuedAt`, `modules`, optional `expiresAt`, optional `tier`.

---

## 14. ADR pointer

**ADR-037** — accepted in `docs/architecture-decisions.md` (M1 ship; exemption list finalized M2; M3 admin UI).

---

## 15. Operator runbook

### 15.1 Key rotation (new `keyId`)

1. Vendor generates a new Ed25519 keypair; assign a new `keyId` (e.g. `prod-2027`).
2. Add the new public key PEM to `LICENSE_PUBLIC_KEYS_JSON` (map of `keyId` → PEM). **Keep the old keyId entry** during the rotation window so previously issued keys still verify.
3. Deploy env change (restart **not** required for entitlement reads, but process must reload env on next boot/deploy).
4. Issue new license strings signed with the **new** private key (`keyId` in payload must match the new map entry).
5. SUPER_ADMIN applies the new key at `/admin/license` — prior `ACTIVE` row is superseded transactionally.
6. After all customers are migrated, remove the retired public key from `LICENSE_PUBLIC_KEYS_JSON` in a follow-up deploy.

### 15.2 Unexpected expiry

- When `expiresAt` passes, `verifyLicenseKey` rejects new applies; the active row may fail revalidation on snapshot read → **all modules deny** (fail-closed) except auth and `/admin/license`.
- **Recovery:** SUPER_ADMIN signs in (if session still valid) or uses OTP login → `/admin/license` → paste a **renewed** key from the vendor (new `expiresAt` or no expiry).
- There is **no SUPER_ADMIN lockout from `/admin/license`** — that route is always exempt (ADR-037). Staff without SUPER_ADMIN see empty/neutral landing (`/welcome`) until a valid license is applied.
- Ensure server clock is NTP-synced (UTC comparison).

### 15.3 Full-entitlement production deploy (no behavior change)

A deployment with a valid license whose `modules[]` includes **all 12** `LicensedModule` values behaves like the pre-licensing product for entitled paths: every module assert passes; role ACL remains unchanged. Licensing adds enforcement only where the snapshot lacks a module.

### 15.4 Support checklist

| Symptom | Action |
|---------|--------|
| All modules locked after deploy | Expected L15 bootstrap — SUPER_ADMIN → `/admin/license` → apply key |
| One module locked | Check active license `modules[]`; apply upgraded key or correct trial SKU |
| Apply rejected | Verify signature, expiry, `keyId` in env map; do **not** log or paste full key in tickets |
| Need fingerprint | Use `licenseKeyHash` from `LicenseRecord` or `LICENSE_APPLIED` audit payload |

### 15.5 Keygen tool

Use the **out-of-repo vendor keygen CLI** (§13). This repository ships verification and apply UI only — no private signing key in repo.
