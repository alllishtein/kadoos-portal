# RBAC M4 Verification Report

**Date:** 2026-07-22  
**Script:** `npx tsx scripts/verify-rbac-m4.ts`  
**Result:** **10/10 PASS**

## Scenario

1. Custom AppRole with `tickets.read_dept` + create/status/reassign → general-department list scope (no membership) + mutation flags true.
2. Custom AppRole with `tickets.read_own` only → `createdById` scope; reassign denied.
3. Legacy `EXTERNAL_USER` (null `appRoleId`) → create + own scope via dual-read map (deprecated warn logged).

## Also shipped

- Ticket helpers (`canCreateTicket` / `canMutateTicketStatus` / `canReassignTicket` / `ticketWhereForRole` / `canViewTicket`) are permission-based.
- API actors (`lib/api/*`) load live `appRoleId` via `loadActiveSessionUser`.
- Resolver warns when `appRoleId` is null (non–SUPER_ADMIN).
- Informational coverage script: `scripts/rbac-role-enum-coverage.ts`.

## Optional follow-ups (not blocking)

- Make `User.appRoleId` NOT NULL after backfill audit
- Drive `--strict` coverage to zero remaining unjustified `actor.role ===` in services
- Expand handoff / project-dna prose when convenient

## Conclusion

Configurable RBAC track **M0–M4 complete** for product enforcement paths. Dual-read legacy map remains until all users have `appRoleId`.
