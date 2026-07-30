# Bulk ticket actions (quick win #13)

> Multi-select operations on `/tickets` for staff with `tickets.manage_status` or
> `tickets.reassign`.

## Capabilities

| Action | Permission | Behavior |
|--------|------------|----------|
| Set status | `tickets.manage_status` | Applies chosen status per ticket; invalid lifecycle transitions are skipped and reported |
| Close | `tickets.manage_status` | Shortcut to `CLOSED` |
| Reassign | `tickets.reassign` | Target department + optional assignee applied per ticket (same rules as single reassign) |

## Limits

- Max **50** tickets per request (matches list page `take`).
- Each ticket is processed individually — partial success is normal.
- ACL, lifecycle, and notifications reuse `updateTicketStatus` / `reassignTicket`.

## Code map

| Layer | Path |
|-------|------|
| Validation | `lib/validations/tickets.ts` → `bulkTicketActionSchema` |
| Service | `lib/services/tickets/bulk.ts` |
| Server action | `lib/actions/tickets.ts` → `bulkTicketActionAction` |
| UI | `components/tickets/ticket-list-bulk.tsx` |
| Page | `app/(app)/tickets/page.tsx` |

## Manual smoke

1. Log in as CRM / role with ticket manage permissions.
2. Open `/tickets`, select two or more rows.
3. Apply status or close — list refreshes; failures show count in banner.
4. Reassign: pick department + assignee → confirm group reassign.
