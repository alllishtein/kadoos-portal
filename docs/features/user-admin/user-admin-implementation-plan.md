# User Administration — Implementation Plan

> **Status:** M1–M3 COMPLETE · M4 OPTIONAL · CODE WRITTEN: M1–M3 YES  
> **Date:** 2026-07-17  
> **Authority:** Fresh post–Dashboard audit; `docs/canon/project-spec.md`, `docs/canon/progress.md`,
> `docs/canon/implementation-plan.md`, `docs/canon/handoff.md`, ADR-001…025  
> **Depends on:** Existing `User` / `Role` / `isActive`; Auth.js OTP; CRM Admin membership
> surfaces; Payroll `EmployeeProfile` capability  
> **Do not:** Global search/audit platform, Finance CSV, N4b, marketing site, password auth,
> hard-delete users, rewrite ticket/ops/payroll ACL, duplicate operator/assignment UIs

---

## 1. Audit summary

### 1.1 Platform readiness

| Module | Status | Relevance to User Admin |
|--------|--------|-------------------------|
| Authentication (OTP + Auth.js) | COMPLETE | Identity path; JWT holds `id/mobile/role/name` |
| Recruitment | COMPLETE | `promotedUserId` exists; no promote-to-staff UI yet |
| CRM / Ticketing | COMPLETE | Operators + assignee ACL consume `User` + `Role` |
| Daily Operations P1–P5 | COMPLETE | Inspector scope via `ProjectAssignment` |
| Finance Phase 1 | COMPLETE | Role-gated; no user CRUD |
| Payroll P1–P5 | COMPLETE | `EmployeeProfile` is a **capability**, not a Role |
| Notifications N1–N4 | COMPLETE | Self-service prefs; lazy default = enabled |
| CRM Admin M1–M4 | COMPLETE | Assignments/operators assume staff users already exist |
| Dashboard M1–M4 | COMPLETE | Role-composed widgets; no user management |

### 1.2 Current identity model (schema already sufficient)

`User` (`prisma/schema.prisma`):

| Field | Notes |
|-------|-------|
| `id` | cuid |
| `mobile` | unique; OTP identity |
| `name?`, `email?` | optional profile |
| `role` | single `Role` enum (default `EXTERNAL_USER`) |
| `accountKind?` | Optional metadata: `ENGINEER` / `OWNER_BUILDER` / `EMPLOYEE` (کارمند); not RBAC |
| `isActive` | soft lifecycle flag (default `true`) |
| timestamps | `createdAt` / `updatedAt` |

`Role` values: `SUPER_ADMIN`, `ACCOUNTANT`, `CRM_SUPPORT_AGENT`,
`DEPARTMENT_LEADER`, `FIELD_INSPECTOR`, `EXTERNAL_USER`, `OPERATIONS_MANAGER`,
`HR_MANAGER`, `FINANCE_MANAGER`.

Staff vs external: `lib/constants/roles.ts` → `STAFF_ROLES` = every role except
`EXTERNAL_USER`.

Related capability / membership models (owned elsewhere — do not re-implement):

| Model | Owner module | User-admin interaction |
|-------|--------------|------------------------|
| `EmployeeProfile` | Payroll | Link/create stays in payroll; detail page may deep-link |
| `DepartmentOperator` | CRM Admin / tickets | Read-only summary on user detail |
| `ProjectAssignment` | CRM Admin / ops | Read-only summary on user detail |
| `NotificationPreference` | Notifications | Self-service only; admin may **view** matrix |

### 1.3 Auth & session facts

| Fact | Evidence |
|------|----------|
| OTP request/verify + auto-create `EXTERNAL_USER` | `lib/auth/otp.ts` |
| Inactive users blocked at OTP redeem | `USER_INACTIVE` |
| JWT session 30 days; fields set only at login | `auth.config.ts` callbacks |
| `requireAuth()` trusts JWT — **no live DB re-check** | `lib/auth/session.ts` |
| Login UI + OTP routes exist | `app/(public)/login`, `app/api/auth/otp/*` |

**Critical gap:** role change or deactivation does **not** revoke or refresh an
existing JWT for up to 30 days. User Admin M1 must fix this (zero-migration
path preferred — see §2 A5).

### 1.4 Sidebar & lifecycle today

- Sidebar placeholder: `/admin/users` · code `G-01` · **`enabled: false`**
  (`components/layout/app-sidebar.tsx`).
- Staff users: created via **User Admin** (AppRole dropdown includes system + custom packs; Super Admin is not assignable). Seed may create a bootstrap SUPER_ADMIN; demo staff (ops/inspector/HR/finance) only when `SEED_DEMO_USERS` allows (skipped in production by default). Cleanup: `npx tsx scripts/deactivate-demo-users.ts`.
- No `/admin/users` pages, APIs, actions, or `lib/services/user-admin/**`.
- No application path to change `role` or `isActive` (except seed / scripts).
- Payroll can attach `EmployeeProfile` to existing active non-external users.
- CRM Admin can assign operators (active staff) and project members (active
  payroll-active employees).

### 1.5 Audit / event coverage

Domain `*Event` tables exist for tickets, recruitment, finance, ops, payroll —
**no `UserEvent` / user-lifecycle audit**. Operator and assignment mutations are
also unaudited (CRM Admin deferred that to a future platform track).

### 1.6 Gap list (what User Admin must deliver)

1. SUPER_ADMIN services/APIs/UI for list → detail → create staff → edit profile
2. Role change with safety invariants (last SUPER_ADMIN, self-lockout)
3. Activate / deactivate / reactivate via `User.isActive`
4. Session freshness so JWT cannot outlive role/status changes
5. Optional append-only user lifecycle audit (prefer additive `UserEvent` only if
   required for “audited” acceptance; otherwise structured service logging in M1
   and migrate in M4)
6. Sidebar enablement + Persian blueprint UI
7. Clear boundary: do **not** replace CRM operator/assignment or payroll employee
   CRUD

### 1.7 Verdict of this audit

User Administration is the correct next module. Schema and adjacent admin
patterns are in place. The only hard prerequisite is addressing **stale JWT
authorization** in the same track as role/status mutations. Prefer **zero
migrations** for core CRUD; an additive `UserEvent` migration is optional for
M4 audit closeout.

---

## 2. Recommended architecture

### 2.1 Bounded context

| Layer | Location |
|-------|----------|
| Services | `lib/services/user-admin/` |
| Permissions | `lib/services/user-admin/permissions.ts` |
| Errors | `lib/services/user-admin/errors.ts` (same codes as CRM Admin) |
| Validations | `lib/validations/users.ts` |
| Constants | `lib/constants/roles.ts` (reuse); optional `lib/constants/users.ts` |
| Server actions | `lib/actions/users.ts` |
| API helper | `lib/api/users.ts` |
| REST | `app/api/admin/users/**` |
| UI pages | `app/(app)/admin/users/**` |
| Components | `components/users/**` |

Follow ADR-002/004/005/014: thin routes/actions; ACL in services; middleware
auth-only.

### 2.2 Architecture decisions (proposed → ADR-026 on ship)

| # | Decision |
|---|----------|
| A1 | User Admin is a separate bounded context; does not absorb CRM membership or payroll employee master |
| A2 | **Mutation ACL: SUPER_ADMIN only.** HR_MANAGER keeps payroll/org tools; does not change roles |
| A3 | Soft lifecycle only: `isActive` flip — **no hard delete** in v1 |
| A4 | Staff creation: explicit create with mobile + role ∈ `STAFF_ROLES`; never auto-promote from OTP alone |
| A5 | **Session freshness (required, zero migration):** `jwt` callback and/or `requireAuth` re-load `role` + `isActive` from DB (at least on each request or ≤ short TTL). Inactive → treat as unauthenticated |
| A6 | Promote `EXTERNAL_USER` → staff role is an explicit service (`promoteExternalUser`), not a silent side effect |
| A7 | Demotion / deactivation does **not** auto-delete `DepartmentOperator` / `ProjectAssignment` / `EmployeeProfile`; surface CONFLICT or WARN counts and deep-link to CRM/Payroll for cleanup |
| A8 | Last active `SUPER_ADMIN` cannot be demoted or deactivated |
| A9 | Actor cannot deactivate self or demote own `SUPER_ADMIN` role |
| A10 | Notification preferences remain self-service; user detail may show read-only matrix |
| A11 | `accountKind` editable as optional metadata only (no Phase-2 wizard) |
| A12 | Prefer **zero migrations**. Optional M4 additive `UserEvent` + enum if product requires append-only audit matching ADR-006 |
| A13 | Blueprint UI; list/detail patterns matching organizations/payroll admin |
| A14 | Out of scope: global audit bus, search, password login, bulk import, recruitment auto-promote, N4b |

### 2.3 Relationship to adjacent modules

```
User Admin (role, isActive, profile fields)
    │
    ├──► CRM Admin already manages DepartmentOperator / ProjectAssignment
    ├──► Payroll already manages EmployeeProfile / compensation
    ├──► Notifications already manages own NotificationPreference
    └──► Auth OTP continues to mint EXTERNAL_USER for unknown mobiles
```

User Admin **creates identity + role**; other modules attach capabilities.

---

## 3. Features

### In scope (v1)

| Feature | Notes |
|---------|-------|
| List users | Search `q` (name/mobile), filter `role`, `isActive`, pagination |
| User detail | Profile, role, status, employee link summary, operator/project counts, optional pref matrix (read-only) |
| Create staff | Mobile (Iran), name?, email?, role ∈ STAFF_ROLES |
| Update profile | name, email, accountKind (not mobile change in M1 unless uniqueness + OTP rebind designed) |
| Change role | SUPER_ADMIN only; safety invariants A8/A9 |
| Activate / deactivate | Soft; blocks new OTP sessions; A5 clears live sessions |
| Promote external | Explicit action EXTERNAL → chosen staff role |
| Sidebar | Enable `G-01` for SUPER_ADMIN only |

### Out of scope

- Hard delete / GDPR wipe
- Mobile change / merge accounts (needs dedicated design)
- Admin override of another user’s notification prefs
- Creating operators/assignments/employee profiles inside this UI
- Recruitment “promote to staff” automation (schema hook exists; separate track)
- Impersonation
- Global audit/search/observability platform

---

## 4. Permissions matrix

| Action | SUPER_ADMIN | HR_MANAGER | Other staff | EXTERNAL_USER |
|--------|:-----------:|:----------:|:-----------:|:-------------:|
| List / get users | ✅ | ❌ | ❌ | ❌ |
| Create staff | ✅ | ❌ | ❌ | ❌ |
| Update profile fields | ✅ | ❌ | ❌ | ❌ |
| Change role | ✅ | ❌ | ❌ | ❌ |
| Activate / deactivate | ✅ | ❌ | ❌ | ❌ |
| Promote EXTERNAL → staff | ✅ | ❌ | ❌ | ❌ |
| View own notification prefs | ✅ (self UI) | ✅ | ✅ | ✅ |
| Manage org operators/projects | via CRM Admin | via CRM Admin | ❌ | ❌ |
| Manage EmployeeProfile | via Payroll | via Payroll | limited | ❌ |

**Rationale:** Role escalation is the highest-risk admin surface. HR already has
employee master + org membership. Keeping role lifecycle SUPER_ADMIN-only avoids
accidental privilege grants and matches “audited SUPER_ADMIN surface” in
`progress.md`.

Service gate: `assertUserAdminAccess(actor)` → `role === SUPER_ADMIN`.

---

## 5. API design

Base: `/api/admin/users`  
Auth: session required; service re-checks SUPER_ADMIN.  
Errors: `UNAUTHORIZED` / `FORBIDDEN` / `NOT_FOUND` / `VALIDATION` / `CONFLICT`
(same shape as `lib/api/organizations.ts`).

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/admin/users` | Paginated list (`page`, `pageSize`, `q`, `role`, `isActive`) |
| `POST` | `/api/admin/users` | Create staff user |
| `GET` | `/api/admin/users/[id]` | Detail + membership/employee summaries |
| `PATCH` | `/api/admin/users/[id]` | Update name/email/accountKind |
| `POST` | `/api/admin/users/[id]/change-role` | Change role body `{ role }` |
| `POST` | `/api/admin/users/[id]/deactivate` | Soft deactivate |
| `POST` | `/api/admin/users/[id]/activate` | Reactivate |
| `POST` | `/api/admin/users/[id]/promote` | EXTERNAL → staff `{ role }` |

Server actions in `lib/actions/users.ts` mirror mutations for RSC forms
(revalidate `/admin/users` and detail path; also expire `dashboard` tag when role
changes affect widget eligibility).

### Service functions (suggested)

```
lib/services/user-admin/
  permissions.ts      assertUserAdminAccess
  errors.ts
  repository.ts       select shapes / finders
  queries.ts          listUsers, getUserAdminDetail
  create.ts           createStaffUser
  update.ts           updateUserProfile
  role.ts             changeUserRole, promoteExternalUser
  lifecycle.ts        deactivateUser, activateUser
  session-freshness   (hook into auth.config / requireAuth — see M1)
```

### Conflict / validation rules

| Rule | Code |
|------|------|
| Duplicate mobile | CONFLICT |
| Create with EXTERNAL_USER | VALIDATION (use promote path or OTP) |
| Demote/deactivate last SUPER_ADMIN | CONFLICT |
| Self deactivate / self demote from SUPER_ADMIN | CONFLICT |
| Promote non-EXTERNAL | CONFLICT |
| Inactive user role change | CONFLICT or require activate first |
| Target not found | NOT_FOUND |

---

## 6. UI design

### Routes

| Path | Purpose |
|------|---------|
| `/admin/users` | List + filters + create (`?create=1`) |
| `/admin/users/[id]` | Detail: profile edit, role change, activate/deactivate, membership summaries |

### Components (`components/users/`)

- `user-filters.tsx` — q / role / isActive
- `user-table.tsx` — name, mobile, role label (FA), active badge, created
- `user-form.tsx` — create staff
- `user-header.tsx` — identity + status actions
- `user-role-form.tsx` — role select with confirm
- `user-membership-summary.tsx` — operator depts, project assignments, employee number deep-links

### Sidebar

Enable existing item for **SUPER_ADMIN only**:

```ts
{ href: "/admin/users", label: "کاربران", code: "G-01", enabled: true, roles: ["SUPER_ADMIN"] }
```

### UX notes

- Persian copy; `ROLE_LABELS_FA` for display
- Confirm dialogs for deactivate and role change (show privilege implications)
- On deactivate with open memberships: show counts + links to
  `/admin/organizations/...` and `/admin/payroll/...` — do not auto-remove
- Blueprint sheet motif; no card-heavy SaaS chrome

---

## 7. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Stale JWT keeps old role/active for 30 days | **Critical** | A5 session freshness in M1 (hard exit criterion) |
| Lock out all SUPER_ADMINs | High | A8 last-SUPER_ADMIN guard + no self-demote |
| Privilege escalation via HR or API | High | SUPER_ADMIN-only service assertions |
| Orphan operators after demote to EXTERNAL | Medium | Warn + deep-link; operators assign already rejects EXTERNAL |
| FIELD_INSPECTOR loses role but keeps assignments | Low/Med | Assignments harmless until role restored; ops ACL still role-gates |
| Deactivated user still in round-robin cursor | Medium | Ticket assignment already filters `user.isActive`; clear cursor if matches (optional small ticket touch — prefer leave unchanged if already safe) |
| Scope creep into global audit/search | Medium | Explicit out-of-scope; optional UserEvent only |
| Mobile rewrite / account merge bugs | High | Defer mobile change |
| Duplicate staff create vs OTP race | Medium | Unique mobile + CONFLICT handling |

---

## 8. Milestone breakdown

### M1 — Services, APIs, session freshness · ✅ COMPLETE · CODE WRITTEN: YES

**Delivered**

- `lib/validations/users.ts`
- `lib/services/user-admin/**` — `queries`, `create-user`, `update-user`,
  `activate-user`, `deactivate-user`, `change-role`, `promote-external`,
  plus `errors` / `permissions` / `repository`
- `assertUserAdminAccess` (SUPER_ADMIN only)
- REST under `/api/admin/users/**` + thin `lib/api/users.ts`
- **Session freshness (zero migration):**
  - `auth.ts` JWT callback reloads `role`/`isActive` via `loadActiveSessionUser`;
    returns `null` when inactive (invalidates JWT on session access)
  - `getCurrentUser` / `requireAuth` re-check DB (belt-and-suspenders)
  - App layout + login use live user; middleware no longer bounces `/login` on
    edge JWT alone (avoids deactivated redirect loop)
- Guards: self-deactivate, self-demote SUPER_ADMIN, last active SUPER_ADMIN
- No UI, no sidebar enablement, no `UserEvent`, no migration

**Exit**

- [x] SUPER_ADMIN can create staff and change role via API
- [x] Inactive user cannot authenticate or use existing session
- [x] Role change reflected on next request without re-login
- [x] Last SUPER_ADMIN / self-lockout guards return CONFLICT
- [x] `tsc --noEmit` + scoped eslint

### M2 — Admin UI + sidebar · ✅ COMPLETE · CODE WRITTEN: YES

**Delivered**

- Pages `/admin/users`, `/admin/users/[id]` (SUPER_ADMIN gate + redirect)
- Components under `components/users/*` — filters, table, pagination, form,
  header, detail panel, role/promote dialogs, role/status badges
- Server actions `lib/actions/users.ts` (revalidate users paths + dashboard tag)
- Sidebar `G-01` enabled for SUPER_ADMIN only
- Create via `?create=1`; Persian confirms for role/status mutations
- Warnings for self actions and SUPER_ADMIN lifecycle; membership counts
  deep-link to organizations/payroll (read-only)

**Exit**

- [x] Staff onboarded without seed/DB
- [x] List filters + pagination work
- [x] Non–SUPER_ADMIN cannot open UI (redirect) or call APIs (403)

### M3 — Safety polish & membership surfacing · ✅ COMPLETE · CODE WRITTEN: YES

**Audit findings**

- Already complete before M3: promote UI, self/last-admin warnings, count-based
  deactivation warning, membership deep-links, and dashboard cache expiry from
  every user mutation action
- Missing: named operator/project memberships and richer employee capability
  context
- Regression risk found: last-active-SUPER_ADMIN count + mutation were separate
  operations, allowing concurrent demotions/deactivations to race

**Delivered**

- Existing user detail query now returns named `DepartmentOperator` and
  `ProjectAssignment` relations; no new route/API
- Detail UI shows department/project names, active state, dates, project company
  and direct organization links
- Employee capability shows department, employee number, payroll state,
  hire date and termination date
- Role-change dialog explicitly warns that memberships persist after role change
- Last-active-SUPER_ADMIN demotion/deactivation uses serializable transactions
  with retry, matching the existing CRM Admin concurrency pattern
- Session freshness code was not changed; dashboard cache expiry remains active
- No migration

**Exit**

- [x] Admin understands cleanup path without silent FK deletes
- [x] Promote path remains available end-to-end
- [x] Named membership details preserve ticket/operations ownership boundaries
- [x] `tsc --noEmit` + scoped eslint pass

### M4 — Audit closeout + docs · CODE: NO

**Deliver (choose one)**

| Option | Migration | When |
|--------|-----------|------|
| **B (preferred if audit required)** | Additive `UserEvent` + `UserEventType` | Role/status/profile mutations write event in same `$transaction` |
| **A (zero migration)** | None | Document that lifecycle audit awaits Search/Audit platform; ship structured server logs only |

Also: ADR-026 accepted; update `progress.md`, `handoff.md`, `implementation-plan.md`,
`project-spec.md` future row → implemented.

**Exit**

- [ ] Docs mark User Admin COMPLETE
- [ ] ADR-026 recorded
- [ ] Chosen audit option documented and implemented

---

## 9. Migration requirements

| Need | Required? | Approach |
|------|-----------|----------|
| Core list/create/role/`isActive` | No | Existing `User` columns |
| Session revocation | No | Live DB check in auth/session (A5) |
| Membership management | No | Existing join tables via CRM Admin |
| Employee capability | No | Existing `EmployeeProfile` via Payroll |
| Notification prefs | No | Existing self-service |
| Append-only user audit | Optional | Additive `UserEvent` in M4 **only if** product insists on ADR-006-style timeline |

**Plan default:** **zero migrations** through M3. M4 Option B is the only approved
additive migration candidate.

---

## 10. Implementation readiness

| Question | Answer |
|----------|--------|
| Schema blockers? | **None** for core CRUD |
| Auth/OTP path exists? | **YES** |
| Permission pattern exists? | **YES** (crm-admin / payroll style) |
| UI patterns to copy? | **YES** (organizations list/detail) |
| Sidebar placeholder? | **YES** (`enabled: false`) |
| Critical dependency to ship in-track? | Session freshness (A5) |
| Migration required to start? | **NO** |
| Adjacent modules complete? | **YES** (Payroll, Ops, CRM Admin, Dashboard) |

### READY or NOT READY

**M1–M3 COMPLETE / M4 OPTIONAL**

Core User Administration is usable and regression-hardened. M4 is worthwhile
only if append-only actor/reason history is required before the broader
Search / Audit platform.

---

## 11. Manual smoke checklist (post-ship)

1. SUPER_ADMIN creates ACCOUNTANT → user appears in list; can open finance.
2. Change role ACCOUNTANT → CRM_SUPPORT_AGENT → sidebar/widgets update without
   re-login (session freshness).
3. Deactivate user → OTP login fails; existing session rejected.
4. Reactivate → login works again.
5. Attempt deactivate last SUPER_ADMIN → CONFLICT.
6. Attempt self-demote SUPER_ADMIN → CONFLICT.
7. Promote EXTERNAL_USER → FIELD_INSPECTOR → assign project in CRM Admin →
   inspector sees scoped visits.
8. HR_MANAGER cannot call user-admin APIs (403).
9. Regression: payroll employee create, org operators, notifications prefs,
   dashboard composition still work.

---

## 12. Suggested commit plan

1. M1 — validations + services + APIs + session freshness  
2. M2 — admin UI + sidebar  
3. M3 — membership summaries + promote UX + cache invalidation  
4. M4 — optional UserEvent + ADR/docs closeout  

Stop after each milestone for review.
