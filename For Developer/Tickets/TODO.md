# Tickets — source inventory

Large module — document in sub-group passes.

## Schema / models
- [x] prisma/schema.prisma — `Ticket`, `TicketReply`, `TicketEvent` (+ enums `TicketStatus`, `TicketPriority`, `TicketSource`, `TicketEventType`, `TicketDueAtSource`)

## Sub-group A — Core CRUD / lifecycle / assignment
### Services
- [x] lib/services/tickets/tickets.ts
- [x] lib/services/tickets/lifecycle.ts
- [x] lib/services/tickets/assignment.ts
- [x] lib/services/tickets/reassign-options.ts
- [x] lib/services/tickets/repository.ts
- [x] lib/services/tickets/errors.ts
- [x] lib/services/tickets/events.ts
- [x] lib/services/tickets/events.repository.ts
- [x] lib/services/tickets/notify.ts
### Actions / API / validations / constants / client
- [x] lib/actions/tickets.ts
- [x] lib/validations/tickets.ts
- [x] lib/constants/tickets.ts
- [x] lib/api/tickets.ts
- [x] app/api/tickets/route.ts
- [x] app/api/tickets/[id]/route.ts
- [x] app/api/tickets/[id]/status/route.ts
- [x] app/api/tickets/[id]/reassign/route.ts
### UI
- [x] app/(app)/tickets/page.tsx
- [x] app/(app)/tickets/new/page.tsx
- [x] app/(app)/tickets/[id]/page.tsx
- [x] components/tickets/create-ticket-form.tsx
- [x] components/tickets/ticket-list.tsx
- [x] components/tickets/ticket-list-filters.tsx
- [x] components/tickets/ticket-meta-form.tsx
- [x] components/tickets/status-form.tsx
- [x] components/tickets/reassign-form.tsx
- [x] components/tickets/ticket-status-badge.tsx
- [x] components/tickets/ticket-priority-badge.tsx
- [x] components/tickets/ticket-timeline.tsx
- [x] components/tickets/ticket-utils.ts

## Sub-group B — Replies
- [x] lib/services/tickets/replies.ts
- [x] app/api/tickets/[id]/replies/route.ts
- [x] components/tickets/reply-form.tsx
- [x] components/tickets/ticket-replies.tsx

## Sub-group C — Bulk actions
- [x] lib/services/tickets/bulk.ts
- [x] components/tickets/ticket-list-bulk.tsx

## Sub-group D — SLA / escalation / cron
- [x] lib/services/tickets/sla.ts
- [x] lib/services/tickets/sla-sweep.ts
- [x] lib/constants/ticket-sla.ts
- [x] app/api/cron/tickets/sla-sweep/route.ts

## Cross-links
- Website Ticketing Widget creates tickets (public source)
- Recruitment handoff can open tickets
- Search adapter: Global Search `adapters/tickets.ts`
- Dashboard ticket widgets consume ticket services
