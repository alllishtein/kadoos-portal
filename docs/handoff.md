# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`, `architecture-decisions.md`.

**Last updated:** 2026-07-16  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`

---

## 1. What This Project Is

Full-stack rebuild of Kadoos Engineering Group’s WordPress CRM/portal:

- Persian RTL, blueprint visual system
- OTP (SMS) auth via Auth.js v5
- Modules: CRM, Tickets, Recruitment (+ review), Finance Phase 1, **Daily Operations**

---

## 2. Current Architecture

```
app/
  (public)/login, cooperate/*
  (app)/dashboard, tickets/*, admin/recruitment/*, admin/financial*, admin/missions/*, admin/site-visits/*
  api/auth/*, api/tickets/*, api/recruitment/*, api/admin/*
lib/
  actions/          # tickets, financial, missions, site-visits, …
  api/              # financial, recruitment, operations helpers
  services/
    crm/, tickets/, recruitment/, recruitment/review/, financial/, operations/
  providers/storage/
prisma/ + migrations (6)
storage/uploads/    # private; site-visits/{id}/…
docs/
```

**Patterns:** thin pages/APIs → services; `$transaction` + `*Event`; middleware auth-only; RBAC in services.

---

## 3. Completed Modules

| Module | Notes |
|--------|--------|
| Foundation / Auth / CRM | Seed SUPER_ADMIN `09120000000` |
| Tickets | Full UI + events |
| Recruitment + review | Public + admin pipeline |
| Finance Phase 1 | Manual ledger + reports |
| **Daily Operations** | Missions + site visits (Phases 1–4) |

### Ops roles

| Role | Access |
|------|--------|
| SUPER_ADMIN | Full |
| OPERATIONS_MANAGER | Full missions + site visits (`09120000001`) |
| FIELD_INSPECTOR | Site visits on assigned projects only (`09120000002` → DEMO-001) |
| CRM / ACCOUNTANT / EXTERNAL | No ops access |

---

## 4. Pending Modules

1. Payroll  
2. Notifications (real SMS/email)  
3. Analytics  
4. Exports  
5. Ops **calendar** (explicitly deferred)  
6. `/admin/users`, marketing pages  

---

## 5. Latest Migrations

1. `20260715000116_initial`  
2. `20260715231557_crm_ticket_source_events_round_robin`  
3. `20260716040000_recruitment_status_files`  
4. `20260716120000_recruitment_review_workflow`  
5. `20260716170000_finance_phase1`  
6. `20260716190000_daily_operations`  

---

## 6. Important Business Rules (ops)

- Keep model name **`FieldMission`** (do not rename to Mission).
- Option A: **no** ticketId / transactionId / cross-module writes.
- Mission transitions: DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED; CANCELLED terminal from non-terminal; no reopen.
- Visit transitions: SCHEDULED → IN_PROGRESS → REPORTED → CLOSED; REPORTED requires report; CANCELLED terminal; no reopen.
- Private files only via authenticated download API.
- Comments editable, not deletable (missions).

---

## 7. Known Limitations

- SMS console-only  
- No ops calendar UI  
- Lint has some pre-existing errors outside ops  
- Demo ops users via seed upserts  

---

## 8. Recommended Next Milestone

Product choice among Payroll / Notifications / Analytics / Exports / Calendar.

---

## 9. Rules for the Next AI Session

1. Read `architecture-decisions.md`.  
2. Additive migrations only.  
3. Logic in `lib/services/*`.  
4. Do not reverse ops isolation (Option A) without explicit approval.  
5. Update progress + handoff when shipping.  
6. Commit only when asked (or per phased milestone instructions).
