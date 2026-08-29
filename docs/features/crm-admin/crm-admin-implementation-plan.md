# CRM Admin (Organizations) — Implementation Plan

> **Status:** COMPLETE · M1–M4 SHIPPED · **Portal ops 2026-08-29:** multi-kind companies + project tracking fields · **Project media Stage 1–2 (2026-08-29):** `ProjectAttachment` + APIs; create-form pending picker + detail `ProjectMediaPanel` with inline image/video preview  
> **Date:** 2026-07-17 (ops delta 2026-08-29)  
> **Authority:** Post–Payroll/Ops audit (2026-07-17); `docs/canon/project-spec.md`, `docs/canon/progress.md`, `docs/canon/handoff.md`  
> **Depends on:** Existing CRM schema (`Company`, `Department`, `DepartmentOperator`, `Project`, `ProjectAssignment`); ticket/ops/finance consumers already live  
> **Do not:** User role/admin UI (separate track), Insights charts, Finance CSV, N4b, search/audit, marketing site, ticket workflow changes
>
> **Role lock:** SUPER_ADMIN + HR_MANAGER only (all other roles forbidden).  
> **Paths:** `lib/services/crm-admin/**`, `/api/admin/organizations/**`
>
> ### Project media (Stage 1–2)
> - Model `ProjectAttachment` (path, fileName, mimeType, sizeBytes, uploadedById); cascades on project hard-delete; storage cleaned in `deleteProject`.
> - Allowlist: jpg/jpeg/png/webp/pdf/doc/docx/mp4/webm; max **100MB**.
> - Services: `lib/services/crm-admin/projects/files.ts`
> - APIs: `POST/GET …/projects/[id]/files`, `DELETE …/projects/[id]/files/[fileId]`, `GET …/projects/files/[fileId]?disposition=inline|attachment`
> - Actions: `uploadProjectFileAction`, `deleteProjectFileAction`, `createProjectReturningIdAction` (create-then-upload without redirect)
> - UI: `PendingLocalMediaPicker` on create; `ProjectMediaPanel` + shared `PrivateMediaGallery` on detail (inline preview)
> - Live verify: `npx tsx scripts/live-verify-project-visit-media.ts` → `PROJECT_VISIT_MEDIA_LIVE_VERIFY_OK`

---

## 1. Audit summary (checkpoint)

### 1.1 Confirmed COMPLETE

| Module | Verdict | Evidence |
|--------|---------|----------|
| Authentication | COMPLETE | OTP + Auth.js login |
| Recruitment | COMPLETE | Public cooperate + admin review pipeline |
| CRM / Ticketing | COMPLETE | Tickets CRUD, assignment, timeline |
| Finance Phase 1 | COMPLETE | Ledger + HTML reports (no CSV) |
| Notifications N1–N4 | COMPLETE | Platform + domain emits + dispatch |
| Payroll P1–P5 | COMPLETE | Foundation → payslips/PDF/CSV |
| Daily Operations P1–P5 | COMPLETE | Missions/visits + calendar + reports + CSV |
| Domain reporting | COMPLETE | Payroll reports/CSV; Ops reports/CSV; Finance HTML |

### 1.2 Post-CRM-Admin modules

| Module | Status | Notes |
|--------|--------|-------|
| **CRM Org Admin** | **COMPLETE** | M1–M4 services, APIs and admin UI |
| Dashboard / Insights | **COMPLETE** | M1–M4 composition, KPIs, cache, chart DTOs, summary API |
| User admin `/admin/users` | NOT STARTED | Sidebar `enabled: false` |
| Finance CSV exports | NOT STARTED | Explicit Phase 1 omission |
| Notifications N4b | NOT STARTED | Optional deferred |
| Search / audit / observability | NOT STARTED | Domain events only |
| Public marketing | NOT STARTED | Spec future |

### 1.3 Technical debt (relevant)

| # | Debt | Impact |
|---|------|--------|
| D1 | No company/project reactivation UI | Deliberately deferred |
| D2 | ~~Dashboard badges hardcoded “فعال”~~ | Resolved by Dashboard M1–M4 |
| D3 | ~~No payroll/ticket strips on dashboard~~ | Resolved by Dashboard M1–M2 |
| D4 | Finance no CSV | Accountants export manually from HTML |
| D5 | No organization mutation audit events | Actor-level audit remains a future platform track |
| D6 | No User admin UI | Operator/project pickers depend on existing staff users |

### 1.4 Why CRM Admin now (vs Dashboard)

Docs list Analytics ahead of CRM enhancements as a *suggested* milestone order, but production reality favors org admin:

1. Site visits, ops calendar filters, missions (company), finance filters, and inspector ACL all require live `Company` / `Project` / `ProjectAssignment` rows.
2. Schema already exists — no speculative domain design.
3. Dashboard Insights can consume existing report services **after** org data is maintainable in-app.
4. User admin pairs well later (assign roles, then assign to projects/operators).

**Recommended next module:** CRM Admin (Organizations).

---

## 2. Objectives

**Primary:** SUPER_ADMIN and HR_MANAGER can manage companies, projects,
department operators, and project assignments without seed/DB access.

**Secondary:** Soft deactivate (`isActive`) rather than hard delete when FKs exist; keep ticket/ops/finance consumers working.

**Success means:**

1. Admin can create/edit companies and projects from UI.
2. Admin can assign FIELD_INSPECTOR (and other staff) to projects.
3. Admin can manage department operators for ticket round-robin.
4. Existing dropdowns and ACL continue to work against the same tables.
5. No schema rewrite; additive-only if a field is missing (prefer zero migration).

---

## 3. Current state — schema & consumers

### 3.1 Models (already in `prisma/schema.prisma`)

| Model | Key fields |
|-------|------------|
| `Company` | `name`, `nameEn?`, `kind` (CONSULTANT/CONTRACTOR), `sortOrder`, `isActive` |
| `Department` | `slug` unique, `nameFa`, `isActive`, `lastAssignedUserId?` |
| `DepartmentOperator` | composite `[departmentId, userId]` |
| `Project` | `name`, `code?` unique, `caseNumber?`, `zone?`, `companyId?`, `isActive` |
| `ProjectAssignment` | composite `[projectId, userId]` |

### 3.2 Existing consumers (do not break)

- Financial forms/filters — companies, projects
- Mission forms — companies
- Site visits — projects; inspector ACL via `ProjectAssignment`
- Ops calendar/report filters — projects
- Tickets — departments + operators (round-robin)
- Payroll employee profiles — department FK on `EmployeeProfile`

### 3.3 Existing services

- `lib/services/crm/visibility.ts` — ticket ACL + shared `Actor` type only

---

## 4. Architecture decisions (proposed → ADR-024 on ship)

| # | Decision |
|---|----------|
| A1 | Organization services live under `lib/services/crm-admin/{companies,projects,assignments,departments}/`; keep `crm/visibility.ts` for ticket/shared actor concerns |
| A2 | **CRM Admin access:** SUPER_ADMIN + HR_MANAGER only; all sensitive reads and mutations re-check this in services |
| A3 | Prefer **soft deactivate** (`isActive=false`) when related tickets/transactions/missions/visits exist; **guarded hard delete** allowed only with no Restricting FKs |
| A4 | Hard delete allowed only when no blocking FK rows (or cascade-safe join tables like assignments/operators) |
| A5 | Department `slug` immutable after create (or SUPER_ADMIN-only rename with validation against `DEPARTMENT_SLUGS`) |
| A6 | Project `code` unique when present; blank → null |
| A7 | Assignment APIs are add/remove membership, not full user admin |
| A8 | No Insights charts, no finance export, no `/admin/users` in this track |
| A9 | Blueprint UI; list/detail/forms matching payroll/ops admin patterns |
| A10 | Additive migration only when an enforceable invariant is otherwise impossible; M4 adds `Department.isActive` |

---

## 5. Scope by entity

### In scope

- Companies: list, create, edit, soft deactivate, **guarded hard delete**
- Projects: list, create, edit, soft deactivate, link company, **guarded hard delete**
- Departments: list, create, edit, soft deactivate, **guarded hard delete**
- Project assignments: list by project, add/remove users
- Departments: list (read), edit display name if needed
- Department operators: list/add/remove operators per department

### Out of scope

- Creating/editing `User` roles or OTP identity (`/admin/users`)
- Changing ticket workflows or recruitment
- Dashboard Insights charts
- Finance CSV
- Case/zone identification matrix (Phase 2 vision)

---

## 6. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Deleting company/project/department with FK children | High | Soft deactivate; guarded hard delete returns CONFLICT when blockers exist |
| Breaking ticket round-robin by removing all operators | Medium | Warn / require ≥1 operator for GENERAL dept |
| Duplicate project codes | Medium | Unique constraint + service validation |
| OPERATIONS_MANAGER editing companies | Low | Role matrix A2 |
| Scope creep into User admin | Medium | Assignments pick existing staff users only |
| Inactive project still assignable | Low | Filter inactive from create-visit dropdowns (already mostly `isActive: true`) |

---

## 7. Dependencies

| Dependency | Status |
|------------|--------|
| CRM schema | ✅ Exists |
| Seed demo org data | ✅ Exists |
| Ops/finance/ticket consumers | ✅ Exist |
| User admin UI | ❌ Not required for M1–M4 (pick from existing users) |
| Insights module | ❌ Deferred after this track |

---

## 8. Milestones

### M1 — Companies + Projects services & APIs ✅ COMPLETE

**Delivered**

- Zod schemas: `lib/validations/organizations.ts`
- Services: `lib/services/crm-admin/companies/*`, `projects/*`
- Permissions: SUPER_ADMIN + HR_MANAGER (`crm-admin/permissions.ts`)
- APIs under `/api/admin/organizations/companies|projects` (+ `/deactivate`)
- Soft-deactivate CONFLICT rules (active projects; assignments / active visits)

**Exit:** met — `tsc --noEmit` + scoped eslint; no UI; no migration.

### M2 — Companies & Projects admin UI ✅ COMPLETE

**Delivered**

- Pages: `/admin/organizations`, `/companies`, `/companies/[id]`, `/projects`, `/projects/[id]`
- Components under `components/organizations/*`
- Sidebar: Organizations / Companies / Projects (SUPER_ADMIN, HR_MANAGER)
- Create via `?create=1` on list pages; edit + deactivate on detail
- CONFLICT deactivate messages surfaced in Persian

**Exit:** met — create company/project without seed; site-visit dropdown can use new projects.

### M3 — Project assignments ✅ COMPLETE

**Delivered**

- Services under `lib/services/crm-admin/assignments/` — list by project or
  employee, list eligible employees, assign, and unassign
- APIs under `/api/admin/organizations/projects/[id]/assignments`
- Project-detail assignment panel with employee number, department, Jalali
  assignment date, add form, and confirmed removal
- Active project + active employee-profile enforcement; duplicate assignment
  returns CONFLICT
- Removal blocked only while the assigned employee participates in an
  `IN_PROGRESS` site visit for that project
- Existing operations assignment ACL remains unchanged
- `ProjectAssignment` has no standalone id; its `userId` is exposed as the
  assignment identifier inside the project-scoped DELETE route

**Exit:** met — assignment rows immediately feed the existing inspector project
scope. `tsc --noEmit` and organizations-scoped eslint pass; no migration.

### M4 — Departments & operators + docs ✅ COMPLETE

**Delivered**

- Department list + operator management UI under
  `/admin/organizations/departments`
- Services under `lib/services/crm-admin/operators/` and project-consistent
  thin APIs/actions
- Active staff-only assignment, duplicate CONFLICT, and active-department guard
- Serializable removal with retry prevents concurrent deletion of the final
  operator, including self-removal as the final operator
- Existing ticket assignment, round-robin, notification-recipient, and
  visibility implementations remain unchanged
- Additive migration `20260717181000_crm_admin_department_active`
- Docs closeout and accepted ADR-024

**Exit:** met — CRM Admin track COMPLETE; ticket round-robin membership is
editable without changing routing behavior.

### Optional M5 (explicit approval)

- Bundle light User admin (activate/deactivate, role change) — or keep as separate track
- Company/project CSV export
- Project identification matrix (Phase 2 — do not start without ADR)

---

## 9. Suggested commit plan

1. M1 — validations + permissions + company/project services + APIs  
2. M2 — CRM hub + company/project pages + sidebar  
3. M3 — assignment service/API/UI  
4. M4 — departments/operators + documentation  

Stop after each milestone for review (same cadence as Payroll/Ops).

---

## 10. Acceptance criteria

- [x] SUPER_ADMIN / HR_MANAGER can CRUD companies (soft deactivate)
- [x] SUPER_ADMIN / HR_MANAGER can CRUD projects (soft deactivate)
- [x] Project assignments add/remove works; inspector ACL reflects changes
- [x] Department operators add/remove works
- [x] Cannot hard-delete company/project/department when Restricting FKs exist (tickets/finance/ops/visits/projects); empty entities may hard-delete via `delete*` services
- [x] Existing mission/visit/finance/ticket code remains unchanged
- [x] No User admin, Insights, Finance CSV, or N4b in this track
- [x] `tsc --noEmit` + organizations-scoped eslint pass
- [x] Docs mark CRM Admin COMPLETE

---

## 11. Manual smoke checklist

1. Create company → appears in mission/finance company dropdown.  
2. Create project linked to company → appears in site-visit create.  
3. Assign FIELD_INSPECTOR to project → inspector sees visits for that project only.  
4. Remove assignment → inspector loses access.  
5. Deactivate project → hidden from active dropdowns; historical visits still open.  
6. Add CRM_SUPPORT_AGENT as GENERAL department operator → round-robin can select them.  
7. Non-admin roles cannot hit mutation APIs (403).  
8. Regression: tickets, recruitment, payroll, ops calendar still work.

---

## 12. Final readiness

| Question | Answer |
|----------|--------|
| Payroll complete? | **YES** |
| Daily Operations complete? | **YES** |
| CRM Admin M1–M4 complete? | **YES** |
| Schema blockers remaining? | **None** |
| Migration used? | **YES — additive `Department.isActive` for M4 invariant** |
| Existing ticket/operations consumers changed? | **NO** |
| Final readiness | **COMPLETE / READY FOR PRODUCTION SMOKE** |

---

## 12b. Portal ops delta (2026-08-29)

- `Company.kinds CompanyKind[]` multi-select (مشاور، طراح ناظر، مجری، مقاوم‌سازی، ژئوتکنیک، آزمایشگاه); scalar `kind` = primary; legacy `CONTRACTOR` maps to `EXECUTOR`.
- `Project` additive: `referrerName`, `approvedAreaM2`, `executedAreaM2`, `referredAt`, `ownerApplicantName`; UI labels کد رهگیری / شماره پرونده شهرسازی.
- Migrations: `20260829120000_portal_ops_company_kind_enum`, `20260829120100_portal_ops_company_project_visit`.
- Verify: `npx tsx scripts/live-verify-portal-ops.ts`.

---

## 13. Alternatives (deferred)

Living ranking after Dashboard M1–M4 closeout (`docs/canon/progress.md`):

1. **User admin** — enables staff lifecycle and role management.  
2. **Search / audit** — needs an explicit cross-domain ADR first.  
3. **Finance CSV** — small follow-on using payroll/ops export pattern.  
4. **Public marketing / N4b** — lower internal-ops priority.
