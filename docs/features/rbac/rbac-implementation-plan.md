# Configurable RBAC — Implementation Plan

> **Status:** M0–M4 COMPLETE (verified)  
> **Date:** 2026-07-22  
> **Authority:** ADR-037; `docs/canon/project-spec.md`, `docs/canon/project-dna.md`, ADR-002/004/014/024/028  
> **Depends on:** User Admin M1–M3; live session freshness (`loadActiveSessionUser`);
> gap audit dual-write  
> **Do not:** Free-form permission strings; multi-role-per-user; ABAC/OPA;
> delete Prisma `Role` enum in M1; fold DepartmentOperator / ProjectAssignment
> into RBAC; rewrite all ACL in one PR

---

## 1. Product goal

Super Admin must be able to:

1. See every **system** role and what it can do.
2. **Create custom roles** with a Persian name and a selected set of capabilities.
3. **Assign** a role (system or custom) to a user without a deploy.
4. Trust that sensitive APIs still enforce access in **services** (not only UI).

Non-goal for this track: inventing brand-new capability keys from the UI.
Capabilities are a **code catalog**; roles are admin-configurable packs of those
keys (ADR-037).

---

## 2. Audit summary (current state)

| Area | Today | Gap |
|------|-------|-----|
| Authorization | Fixed `Role` enum on `User` | No admin-defined packs |
| Role UI | Assign / promote / static matrix page | No create / edit matrix |
| Enforcement | `actor.role === …` in services | No `hasPermission` |
| Session | Live DB role via `loadActiveSessionUser` | Must also load `appRoleId` |
| Membership | DepartmentOperator, ProjectAssignment | Stay separate (ADR-024) |

Built-in roles to seed as system `AppRole`s: all Prisma `Role` values including
`COLLABORATING_ENGINEER` and `EXTERNAL_USER`.

---

## 3. Target model

### 3.1 Schema (additive)

```
AppRole
  id, code @unique, nameFa, description?
  isSystem Boolean
  isActive Boolean @default(true)
  compatibilityRole Role   // bridge for unmigrated ACL
  createdAt, updatedAt

AppRolePermission
  appRoleId, permissionKey  // permissionKey validated against catalog
  @@id([appRoleId, permissionKey])

User.appRoleId String? → AppRole  (backfilled NOT NULL in practice after M1 seed)
```

No `Permission` table in M1 — keys live in code. Optional later table only if
we need DB-driven metadata (labels); not required for enforcement.

### 3.2 Permission catalog (draft groups)

Groups (exact keys finalized in M1 code):

| Group | Example keys |
|-------|----------------|
| `identity` | `users.read`, `users.manage`, `rbac.manage` |
| `tickets` | `tickets.read_own`, `tickets.read_dept`, `tickets.read_all`, `tickets.create`, `tickets.manage_status`, `tickets.reassign` |
| `recruitment` | `recruitment.review`, `recruitment.admin` |
| `organizations` | `org.companies`, `org.projects`, `org.departments` |
| `finance` | `finance.read`, `finance.write`, `finance.void`, `finance.export` |
| `payroll` | `payroll.admin`, `payroll.self` |
| `operations` | `ops.missions`, `ops.site_visits`, `ops.reports` |
| `notifications` | `notifications.self`, `notifications.admin` |
| `audit` | `audit.read`, `audit.export` |
| `search` | `search.global` |
| `website` | `website.admin` |
| `dashboard` | `dashboard.tickets`, `dashboard.finance`, … (widget-level) |

`SUPER_ADMIN` ⇒ all keys. Portal roles get narrow sets (own tickets, cooperate).

### 3.3 Resolver API

```ts
// lib/auth/permissions/resolve.ts
resolvePermissionSet(user): ReadonlySet<PermissionKey>
hasPermission(user, key): boolean
assertPermission(user, key): void  // throws Forbidden
```

Sidebar / page gates may use `hasPermission` from M2; M1 ships the API and
uses it for `rbac.manage` on the new admin surfaces.

---

## 4. Milestones

### M0 — Design lock (THIS DOC + ADR-037)

**Done when:**

- [x] ADR-037 accepted and linked from `architecture-decisions.md`
- [x] This plan exists with M1–M4 scope and non-goals
- [x] Progress entry marks RBAC track

### M1 — Foundation + admin UI

**Deliver:**

1. Migration: `AppRole`, `AppRolePermission`, `User.appRoleId`
2. Catalog + `LEGACY_ROLE_PERMISSIONS` map matching current product behavior
3. Seed / idempotent upsert of system AppRoles + permissions
4. Backfill: `User.appRoleId` from `User.role` via system role `compatibilityRole`
5. Services under `lib/services/rbac/` (list, get, create custom, update,
   setPermissions, deactivate, assignToUser)
6. Audit events: `RBAC_ROLE_CREATED`, `RBAC_ROLE_UPDATED`,
   `RBAC_PERMISSIONS_SET`, `RBAC_ROLE_DEACTIVATED`, `USER_APPROLE_ASSIGNED`
7. UI:
   - Replace/extend `/admin/users/roles` — list system + custom, create custom,
     edit permission matrix (custom only), deactivate custom
   - User detail: assign AppRole (sets `appRoleId` + syncs `User.role`)
8. `loadActiveSessionUser` includes `appRoleId` (and optional permission hash
   later); resolver works for session user

**Acceptance:**

- Create custom role “ناظر محدود”, grant site-visit read only + compatibility
  `FIELD_INSPECTOR`, assign to a user → `User.role` becomes `FIELD_INSPECTOR`,
  matrix shows selected keys, audit row exists
- Cannot delete system roles; cannot strip SUPER_ADMIN system permissions
- `npx tsc --noEmit` clean; migrate deploy on fresh DB

**Do not in M1:** migrate ticket/finance services off enum checks (except
`rbac.manage` gates).

### M2 — Shell + CRM path

Migrate to `hasPermission`:

- Sidebar visibility
- Tickets create/list/mutate/reassign
- Recruitment review admin
- User admin + RBAC admin entry
- Dashboard ticket widget gating

Keep dual-read. Add a short checklist file
`docs/features/rbac/rbac-migration-checklist.md` with path → status.

### M3 — Money / ops / platform

Migrate:

- Finance, payroll, operations
- CRM admin orgs
- Search / audit / notifications admin / website admin
- Remaining dashboard widgets

### M4 — Harden

- Coverage script or documented grep gate: no new `actor.role ===` in services
  without justification
- Optional: make `appRoleId` required at DB level
- Update `project-dna.md`, `master-project-handoff.md`, functional guide
- Mark legacy fallback deprecated (warn in resolver if `appRoleId` null)

---

## 5. Service & file layout

```
lib/auth/permissions/
  catalog.ts          # PermissionKey + groups + labels FA
  legacy-map.ts       # Role → PermissionKey[]
  resolve.ts          # resolvePermissionSet / hasPermission / assertPermission

lib/services/rbac/
  errors.ts
  permissions.ts      # assertCanManageRbac (needs rbac.manage or SUPER_ADMIN)
  repository.ts
  queries.ts
  create-role.ts
  update-role.ts
  set-permissions.ts
  deactivate-role.ts
  assign-user.ts

app/(app)/admin/users/roles/
  page.tsx            # list
  new/page.tsx        # create custom
  [id]/page.tsx       # matrix + edit

components/rbac/
  role-table.tsx
  role-form.tsx
  permission-matrix.tsx
  assign-role-dialog.tsx
```

---

## 6. Security rules (non-negotiable)

1. Every mutating RBAC path re-checks in the service (ADR-004).
2. Permission keys accepted on write ⊆ catalog (reject unknown).
3. System roles: no delete; SUPER_ADMIN matrix not emptied.
4. Assigning AppRole updates `User.role = compatibilityRole` in the **same**
   transaction as `appRoleId`.
5. Inactive AppRole cannot be newly assigned; existing holders keep access
   until reassigned (document; optional force-block in M3).
6. Audit fail-closed on RBAC mutations (ADR-028 gap pattern).

---

## 7. Test plan (manual M1)

1. Migrate + seed → each `Role` has a system AppRole; all users backfilled.
2. Open `/admin/users/roles` as SUPER_ADMIN → see system rows locked.
3. Create custom role → toggle permissions → save → reload matrix matches.
4. Assign custom role on user detail → user `role` equals compatibilityRole;
   next request `hasPermission` matches matrix.
5. Non–super-admin cannot open RBAC admin.
6. Attempt to deactivate system role → rejected.

---

## 8. Open questions (resolved)

| Question | Decision |
|----------|----------|
| Free-form permission keys? | **No** — catalog only |
| Multi-role users? | **No** in M1–M3 |
| Remove enum? | **Not in this track’s M1–M3**; revisit M4+ |
| Compatibility role required on custom? | **Yes** |

---

## 9. Progress log

| Date | Note |
|------|------|
| 2026-07-22 | M0: ADR-037 + this plan; M1 schema/catalog/resolver/admin UI + seed shipped |
| 2026-07-22 | M2: permission sidebar + finance/org/user/recruitment asserts; **verify 26/26 PASS** (`docs/features/rbac/rbac-m2-verification-report.md`) |
| 2026-07-22 | M3: payroll/ops/audit/notifications/website/dashboard/search; **verify 25/25 PASS** (`docs/features/rbac/rbac-m3-verification-report.md`) |
| 2026-07-22 | M4: tickets visibility + API appRoleId + resolver warn + coverage script; **verify 10/10 PASS** (`docs/features/rbac/rbac-m4-verification-report.md`) |
