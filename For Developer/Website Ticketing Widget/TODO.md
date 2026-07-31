# Website Ticketing Widget — source inventory

Thin cross-cut between Website CMS (mount) and Tickets (create).

## Owned UI
- [x] components/website/website-support-widget.tsx

## Depends on (do not re-document here — see those modules)
- Website CMS: `components/website/website-shell.tsx` (mount point)
- Tickets: create/list APIs + `TicketSource` website path (`lib/services/tickets/tickets.ts`, `app/api/tickets/route.ts`, `lib/constants/tickets.ts`)
- Auth: optional signed-in user identity for prefill
- Shared: launcher styles in `app/globals.css`
