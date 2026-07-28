# Website floating ticketing widget — M5 QA checklist

> **Date:** 2026-07-28  
> **Feature:** ADR-041 / `docs/features/website-ticketing-widget/`

## Automated

- [x] `npx tsc --noEmit`
- [x] `eslint` on `website-support-widget.tsx` + `website-shell.tsx`

## Marketing surfaces

- [ ] Widget visible on `/` (home)
- [ ] Widget visible on `/contact`, `/lp/*` (if any), `/login` (public shell)
- [ ] Widget **not** present on portal routes (e.g. `/tickets`, `/dashboard`)
- [ ] Hidden when website maintenance mode is on (non-CMS users)

## Motion / layout

- [ ] Launcher floats with 3D tilt when motion allowed
- [ ] With `prefers-reduced-motion: reduce`, launcher stays static but usable
- [ ] Panel opens bottom-right; does not break sticky CTA (center bottom)
- [ ] Mobile width: panel fits viewport without horizontal scroll

## OTP flow

- [ ] Invalid mobile shows validation message
- [ ] OTP request works (`SMS_PROVIDER=console` prints code)
- [ ] Wrong/expired code shows mapped error
- [ ] Resend + change number work
- [ ] Already-logged-in visitor skips OTP and lands on ask step

## Ticket flow

- [ ] Short name / short question blocked client-side
- [ ] Success creates `SUPPORT` ticket owned by session user
- [ ] `User.name` updated to full name
- [ ] Done state shows ticket id
- [ ] User can open portal `/tickets` and see own ticket

## Regression

- [ ] Anonymous contact/consultation forms still submit
- [ ] Portal layout/header unchanged
- [ ] Login page OTP still works independently
