# ADR-037 — Configurable RBAC (App Roles + Permission Catalog)

**Status:** Accepted  
**Date:** 2026-07-22  
**Scope:** Identity / authorization evolution; constraints for RBAC M0–M4  
**Supersedes (partial):** The assumption in ADR-004 / project-spec that
authorization is **only** the fixed Prisma `Role` enum end-state. The enum
remains as a **compatibility layer** during migration; effective access is
permission-based.

## Context

v1 ships a fixed Prisma `Role` enum (`SUPER_ADMIN`, `ACCOUNTANT`, …,
`COLLABORATING_ENGINEER`, `EXTERNAL_USER`). Access is enforced by hundreds of
`actor.role === …` / `Record<Role, …>` checks in services, sidebar, and
dashboard composition. Admins can **assign** roles (User Admin) and view a
static matrix (`/admin/users/roles`), but they cannot:

- create a new named role,
- toggle module capabilities without a code deploy,
- give “half” of a built-in role (e.g. tickets without recruitment).

Product demand: Super Admin must define roles and access in the product UI.
A naïve approach (delete the enum, invent free-form permission strings in the
DB, rewrite every ACL overnight) would break ADR-002/004 discipline and create
unsafe “permission theater.”

## Decision

### 1. Hybrid model — catalog + admin roles

1. **Permission keys are code-owned.** A typed catalog in
   `lib/auth/permissions/catalog.ts` lists every enforceable capability
   (e.g. `tickets.create`, `finance.read`, `users.manage`). Admins cannot
   invent keys the codebase does not check. Adding a new permission requires
   a code change (catalog + at least one service guard) — by design.
2. **`AppRole` is admin-managed.** Rows store `code`, `nameFa`, `description?`,
   `isSystem`, `isActive`, and a required **`compatibilityRole`** (`Role` enum)
   used by **unmigrated** ACL paths during the dual-read period.
3. **`AppRolePermission`** joins `AppRole` ↔ permission keys (string FK to
   catalog values; validated in services against the catalog).
4. **`User.appRoleId`** is the primary assignment target. After backfill, every
   active user has an `AppRole`. Creating/changing access means assigning an
   `AppRole` (and syncing `User.role = appRole.compatibilityRole` for bridge).

### 2. Dual-read authorization (bridge)

```
resolvePermissions(user) =
  if user.appRoleId → permissions from AppRolePermission
  else → LEGACY_ROLE_PERMISSIONS[user.role]   // fail-safe during rollout

hasPermission(user, key) =
  SUPER_ADMIN compatibility / all-permissions short-circuit
  OR key ∈ resolvePermissions(user)
```

- **Migrated** services call `hasPermission` / `assertPermission` (ADR-004).
- **Unmigrated** services keep `Role` checks; they stay correct only because
  `User.role` is kept equal to `AppRole.compatibilityRole` on assign.
- M4 removes the legacy fallback only when a coverage checklist proves every
  sensitive path uses permissions.

### 3. System vs custom roles

| Kind | `isSystem` | Editable | Delete |
|------|------------|----------|--------|
| Seeded mirrors of each Prisma `Role` | `true` | Permissions matrix **locked** (or only description) | Never |
| Admin-created | `false` | Name + permission toggles + compatibilityRole | Soft-deactivate only |

System roles are seeded idempotently from
`LEGACY_ROLE_PERMISSIONS` so built-in behavior matches v1. Custom roles pick a
`compatibilityRole` (required) so ticket/ops code that still keys off the enum
does not silently open or lock the wrong world.

### 4. SUPER_ADMIN invariant

- The system `SUPER_ADMIN` AppRole always resolves to the full catalog.
- Last active SUPER_ADMIN / self-demotion guards from User Admin remain.
- Permission editor cannot remove all permissions from the system SUPER_ADMIN
  role (service-level reject).

### 5. What we explicitly do **not** do in this track

- No free-form permission strings typed by admins.
- No multi-role-per-user in M1–M3 (single `appRoleId`; revisit later).
- No row-level policy engine / ABAC / OPA.
- No overnight deletion of the Prisma `Role` enum.
- No moving DepartmentOperator / ProjectAssignment into RBAC — those stay
  membership models (ADR-024).

### 6. Audit

Role create/update/deactivate, permission matrix changes, and user AppRole
assignment write `AuditEvent` via existing gap dual-write
(`USER_ADMIN` / `RBAC_*` event types) in the same transaction (ADR-028).

## Consequences

**Positive**

- Admins can create “مهندس همکار + X” style packs without migrations per role.
- Permission catalog stays reviewable in PRs; security stays code-auditable.
- Incremental service migration; no big-bang rewrite.

**Negative / cost**

- Dual-read complexity until M4.
- Custom roles with a weak `compatibilityRole` can still surprise unmigrated
  paths — mitigated by docs + preferring migrated `hasPermission` quickly for
  high-risk modules.
- Catalog growth requires discipline (one key ↔ one real guard).

## Milestones (summary)

| Milestone | Intent |
|-----------|--------|
| **M0** | ADR + implementation plan + permission catalog draft |
| **M1** | Schema, seed system AppRoles, backfill `User.appRoleId`, resolver, admin UI (CRUD custom + matrix), assign on user detail |
| **M2** | Migrate shell + high-traffic ACL (sidebar, tickets, recruitment, user-admin gates) to `hasPermission` |
| **M3** | Migrate finance, payroll, ops, CRM admin, search/audit, dashboard widgets |
| **M4** | Coverage audit; deprecate legacy-only fallback; docs / DNA / handoff update |

## Status

Accepted — **M0–M4 COMPLETE** (2026-07-22). See
`docs/features/rbac/rbac-implementation-plan.md`, `docs/features/rbac/rbac-migration-checklist.md`, and
`docs/features/rbac/rbac-m4-verification-report.md`.
