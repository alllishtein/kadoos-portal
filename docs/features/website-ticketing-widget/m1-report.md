# Website floating ticketing widget — M1 report

> **Date:** 2026-07-28  
> **Status:** COMPLETE

## Delivered

- CSS 3D launcher motion in `app/globals.css` (`support-widget-*`, reduced-motion safe)
- Client chrome: `components/website/website-support-widget.tsx`
  - Fixed bottom-right (`z-50`)
  - Open/close panel (`role="dialog"`, Escape, focus return)
  - Placeholder flow copy (OTP → name → ticket)
- Mounted in `WebsiteShell` when not in maintenance mode
- Portal `(app)` untouched

## Verification

- `npx tsc --noEmit` — pass
- Manual: open any marketing page → floating `?` orb animates bottom-right → opens panel

## Next

M2 — wire OTP request/verify inside the panel.
