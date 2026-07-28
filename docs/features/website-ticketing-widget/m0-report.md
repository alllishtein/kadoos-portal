# Website floating ticketing widget — M0 report

> **Date:** 2026-07-28  
> **Status:** COMPLETE

## Delivered

- Feature folder + [implementation-plan.md](./implementation-plan.md) with locked decisions and M0–M5 milestones
- [ADR-041](../../architecture/ADR-041-website-floating-ticketing-widget.md) + index entry in `architecture-decisions.md`
- Docs index row under `docs/README.md`

## Locked (summary)

| Item | Choice |
|------|--------|
| Where | `WebsiteShell` only |
| Auth | OTP reuse |
| Ticket | `SUPPORT`, session-owned |
| Motion | CSS 3D, no WebGL stack |
| Portal | Untouched |

## Next

M1 — floating launcher + panel chrome + 3D CSS animation.
