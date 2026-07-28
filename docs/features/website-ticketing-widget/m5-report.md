# Website floating ticketing widget — M5 report

> **Date:** 2026-07-28  
> **Status:** COMPLETE

## Delivered

- [m5-qa-checklist.md](./m5-qa-checklist.md)
- Plan status → **M0–M5 COMPLETE**
- Canon: `progress.md`, `handoff.md`
- ADR-041 index status → complete

## Code summary

| Piece | Path |
|-------|------|
| Widget | `components/website/website-support-widget.tsx` |
| Mount | `components/website/website-shell.tsx` |
| Motion CSS | `app/globals.css` (`support-widget-*`) |
| Plan | `docs/features/website-ticketing-widget/` |
| ADR | `docs/architecture/ADR-041-website-floating-ticketing-widget.md` |

## Automated verification

- `npx tsc --noEmit` — pass
- eslint on widget + shell — pass

## Manual QA

Remaining interactive checks (OTP SMS, ticket ownership in portal) are listed unchecked in the QA checklist for operator sign-off.
