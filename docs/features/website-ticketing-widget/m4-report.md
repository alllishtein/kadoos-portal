# Website floating ticketing widget — M4 report

> **Date:** 2026-07-28  
> **Status:** COMPLETE

## Delivered

- `z-50` above sticky CTA (`z-40`); physical bottom-right placement
- `env(safe-area-inset-bottom)` padding for notched phones
- CSS 3D animations disabled under `prefers-reduced-motion`
- Dialog a11y: `role="dialog"`, Escape closes, focus returns to launcher
- Resend OTP + change mobile; post-success reopen resets flow
- Portal `(app)` still untouched

## Verification

- `npx tsc --noEmit` — pass
- `eslint` widget + shell — pass
- Visual: launcher does not cover sticky CTA center bar; panel usable on narrow viewport

## Next

M5 — QA checklist + canon closeout.
