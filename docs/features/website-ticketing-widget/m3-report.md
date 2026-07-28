# Website floating ticketing widget — M3 report

> **Date:** 2026-07-28  
> **Status:** COMPLETE

## Delivered

- Ask phase: نام + نام خانوادگی + سؤال
- Persist name via `PATCH /api/profile` as `"نام نام‌خانوادگی"`
- Create session-owned ticket via `POST /api/tickets` with:
  - `source: SUPPORT`
  - `departmentSlug: general`
  - subject = truncated question
- Done phase shows ticket id + portal login link
- Re-open after success resets to a fresh ask/OTP flow

## Verification

- `npx tsc --noEmit` — pass
- Manual: after OTP, submit name + question → ticket appears for that user in portal tickets (EXTERNAL_USER / own)

## Next

M4 — polish (safe-area, reduced-motion already in CSS, sticky CTA z-index).
