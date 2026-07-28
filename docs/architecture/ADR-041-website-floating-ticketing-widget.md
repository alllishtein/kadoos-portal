# ADR-041 — Floating website ticketing widget (OTP-gated)

**Status:** Accepted (2026-07-28) — M0  
**Plan:** `docs/features/website-ticketing-widget/implementation-plan.md`  
**Related:** ADR-013 (OTP), ADR-015 (design system), ADR-002 (services), website Sprint 11 intake

## Context

Marketing landing pages need a persistent, attention-grabbing support entry point. Anonymous contact forms already create staff-owned `SUPPORT` tickets via website intake. Product now wants visitors to **verify mobile via OTP**, give **name**, ask a **question**, and own the resulting ticket — without changing the authenticated portal shell.

## Decision

1. Ship a **floating widget** mounted exclusively in `WebsiteShell` (marketing + public routes). Portal `(app)` is out of scope.
2. Launcher uses **CSS 3D** motion (perspective / rotate / float). No Three.js/Lottie/Framer in v1; honor `prefers-reduced-motion`.
3. Widget auth reuses **`/api/auth/otp/request`** and **`/api/auth/otp/verify`** (ADR-013). No password path in the widget.
4. After session, collect first + last name (stored as `User.name`) and the question; create ticket via existing **`createTicket`** / `POST /api/tickets` with `TicketSource.SUPPORT` and `createdById =` session user.
5. Anonymous website intake (contact/consultation) remains unchanged and parallel.

## Consequences

- New client components under `components/website/` + thin API usage; no new Prisma models required for v1.
- EXTERNAL_USER (or any OTP-ensured user) gains a ticket they can later view in portal via existing `tickets.read_own`.
- Must coordinate z-index with sticky CTA and announcement banner.
- Analytics/lead soft-links optional follow-on; not required for M1–M3.

## Status

Accepted (2026-07-28). **M0–M5 COMPLETE.**
