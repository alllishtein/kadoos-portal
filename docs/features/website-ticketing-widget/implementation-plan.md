# Website Floating Ticketing Widget — Implementation Plan

> **Status:** M0–M5 COMPLETE (2026-07-28)  
> **Authority:** Website marketing shell only — **no portal `(app)` chrome changes**  
> **Related:** ADR-041, ADR-013 (OTP), ADR-015 (blueprint design), Sprint 11 website intake

## Goals

1. Always-on floating support widget on **marketing/public landing pages** (bottom-right), with an eye-catching **CSS 3D** launcher animation.
2. Visitor flow: **OTP register/sign-in** → **first + last name** + **question** → create an ERP `Ticket` owned by that user (`TicketSource.SUPPORT`).
3. Reuse existing OTP (`/api/auth/otp/*`) and ticket create (`POST /api/tickets`) — no parallel auth or ticket stack.
4. Leave authenticated portal UI unchanged.

## Locked decisions

| Topic | Decision |
|-------|----------|
| Surfaces | Mount only in `WebsiteShell` (`(marketing)` + `(public)`). Hidden during maintenance. **Never** in `(app)`. |
| Position | Fixed **bottom-right** (physical `right`), above sticky CTA (`z-50`). |
| Animation | CSS 3D (`perspective` / `rotateY` / float) — **no** Three.js / Lottie / Framer in v1. Respect `prefers-reduced-motion`. |
| Auth | Mobile OTP only inside widget (reuse ADR-013 APIs). Password login not offered here. |
| Identity | OTP creates/ensures `EXTERNAL_USER` (or existing user) + session. Ticket `createdById` = session user. |
| Name | Collect **نام** + **نام خانوادگی**; persist as single `User.name` (`"نام نام‌خانوادگی"`). No schema change. |
| Ticket | `source: SUPPORT`, subject derived from question (truncated), body = full question. Default department slug `general`. |
| Portal | No layout/nav/ticket UI changes. Visitor may later open portal tickets with existing EXTERNAL_USER ACL. |
| Anonymous intake | Contact/consultation anonymous forms stay as-is; widget is a separate OTP-gated path. |

## Milestones

| ID | Scope | Status |
|----|-------|--------|
| M0 | This plan + ADR-041 + docs index entry | ✅ |
| M1 | Floating launcher + panel chrome + 3D CSS motion in `WebsiteShell` | ✅ |
| M2 | OTP request/verify steps inside widget (session) | ✅ |
| M3 | Name + question → profile name update + `POST /api/tickets` | ✅ |
| M4 | Polish: a11y, reduced-motion, mobile, sticky-CTA coexistence | ✅ |
| M5 | QA checklist + canon / progress / handoff closeout | ✅ |

## Out of scope

- Portal floating widget or ERP chrome changes
- Live chat / WebSocket agent replies in the bubble
- Three.js / WebGL / Lottie assets
- Changing anonymous contact/consultation intake
- Public ticket status tracking without portal login
- WhatsApp / SMS two-way ticket channel

## Do not

- Mount the widget under `app/(app)/`
- Invent a second OTP or ticket creation path
- Overlay promotional badges on hero media (ADR-015 / design sprint)
- Skip service-layer ACL on ticket create
- Break sticky CTA / announcement banner stacking without checking z-index
