# ADR-047 — Team Tasks Bounded Context

**Status:** Accepted (Stage 1–4 COMPLETE)  
**Date:** 2026-08-22  
**Scope:** Assigned internal work beside personal Tasks  
**Does not supersede:** ADR-046 (personal owner-only lock stays)  
**Related:** ADR-002/003/004, ADR-018/019/021, ADR-037, ADR-046

## Context

Stakeholders want managers (CEO, department heads) to assign to-dos to staff,
everyone on staff to see the board, and only the relevant manager to edit
fields — while the assignee changes status, writes comments, and attaches
files. Personal `/tasks` must stay private.

## Decision

### 1. Separate bounded context

Team Tasks lives under `lib/services/team-tasks/` with thin
`/api/team-tasks/**`. It does **not** write to personal `Task`. Mixing
`kind` onto `Task` is forbidden.

### 2. Audience and visibility

- Readers: authenticated **staff** with `tasks.team.read` (not
  `EXTERNAL_USER` / `COLLABORATING_ENGINEER`).
- Personal `Task` rows stay owner-scoped (ADR-046), including Super Admin.

### 3. Assign / edit scope

- Company-wide assign/edit: `tasks.team.assign` (CEO pack + Super Admin).
- Department scope: `Department.managerId` (not the role alone). Role
  `DEPARTMENT_LEADER` without `managerId` cannot assign.
- Targets: active staff only. Dept managers only assign people in their
  department (operator, payroll `EmployeeProfile.departmentId`, or that
  department’s manager).
- Edit (title/due/priority/recurrence/reassign/cancel/delete): company-wide
  assigners, the creator, or the manager of the assignee’s / task’s
  department (so a dept head can edit a CEO-assigned task in their dept).
- Assignee: complete / reopen, checklist toggle, snooze reminder, comment,
  attach files. Not cancel, not field edit.

### 4. Product surface (backend)

Same scheduling fields as personal Tasks (due, reminder, priority,
recurrence spawn-on-complete, checklist max 20, snooze). Additive comments
and files (existing storage). Recurrence child keeps the same assignee and
`createdById`.

Notifications (category `TEAM_TASKS`, IN_APP+EMAIL, no SMS): assign, status,
comment, reminder. Cron: same `POST /api/cron/tasks/remind` plus team scan.

### 5. Site feature

`team_tasks` gates `/api/team-tasks/**` and the team permission keys.
`/tasks` stays ungated so personal Tasks cannot be switched off.

### 6. Non-goals (v1)

Dashboard widget, multi-assignee, SMS, websocket, ticket/mission hard links,
EXTERNAL_USER on the board.

## Consequences

Personal lock remains testable in isolation. Team visibility is staff-wide
by design (comments/files included). Re-seed system AppRoles after deploy.
