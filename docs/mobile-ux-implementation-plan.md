# Mobile UX — Implementation Plan

> Status: **Ph1–Ph7 COMPLETE** (2026-08-05)  
> Scope: Presentation-layer only (ADR-015). No service / ACL / middleware changes.  
> Related: [`docs/pwa-implementation-plan.md`](./pwa-implementation-plan.md)

---

## Phase overview

| Phase | Scope | Status |
|-------|--------|--------|
| **Ph1** | PWA / mobile viewport polish (safe areas, tap highlight, overscroll) | **COMPLETE** |
| **Ph2** | Authenticated `(app)` mobile bottom navigation | **COMPLETE** |
| **Ph3** | Table → card transformation on small viewports | **COMPLETE** |
| **Ph4** | Forms / dialogs → bottom-sheet patterns | **COMPLETE** |
| **Ph5** | Mobile search UX | **COMPLETE** |
| **Ph6** | `window.confirm` → Dialog confirm | **COMPLETE** |
| **Ph7** | Additional table→card migrations | **COMPLETE** |

---

## Ph1 — PWA / mobile viewport polish (COMPLETE)

### Shipped

- `viewportFit: "cover"` on root `viewport` export (keeps `themeColor: #0F2C40`).
- Safe-area CSS variables on `:root`:
  - `--safe-area-top|right|bottom|left: env(safe-area-inset-*, 0px)`
  - `.app-header-safe` — top padding uses `--safe-area-top`
  - `.app-bottom-nav` — bottom padding uses `--safe-area-bottom`
- `-webkit-tap-highlight-color: transparent` on `html`/`body` (focus-visible rings unchanged).
- `.app-shell { overscroll-behavior-y: contain }` on the **(app)** layout wrapper only — marketing pages unchanged.

### Skipped (nice-to-have)

- Apple `apple-touch-startup-image` splash set (1170×2532 / 1290×2796, etc.). Existing `apple-touch-icon` + manifest icons remain. Can be added later without changing Ph2.

---

## Ph2 — Mobile bottom navigation (COMPLETE)

### Breakpoint

Reuses the existing sidebar collapse point: **`md` (768px)**.

- Sidebar: `hidden md:flex` (desktop only).
- Bottom nav: `md:hidden` (mobile only).
- Content clearance: `main` uses `pb-[calc(4.75rem+var(--safe-area-bottom))] md:pb-5`.

### Prior mobile nav note

There was **no** separate mobile drawer/sheet before Ph2 — the sidebar rendered as a horizontal scroll strip below `md`. Ph2 replaces that strip with the bottom bar. **More** opens a bottom sheet that lists the **same** permission-gated `APP_NAV_ITEMS` set the sidebar uses (shared helper — no second hard-coded nav list).

### ACL / source of truth

- Visibility: `lib/nav/visible-nav-items.ts` (`isNavItemVisible`, `getVisibleNavItems`, `getBottomNavSlots`).
- Preferred primary slots: Dashboard → Tickets → Messenger → Notifications → Profile (skip any the actor cannot access).
- Max ~4 primary + **More** when other sidebar items exist; otherwise up to 5 primary without More.
- Active state: top border `--signal`, same weight language as sidebar’s `border-ink/30 bg-paper-dim` active row.

### Badges

- Messenger: existing `MessengerUnreadBadge`.
- Notifications: compact client badge polling `/api/notifications/unread-count` (same fail-open pattern as the header bell).

### Icons

Inline SVGs (stroke 1.75), matching `NotificationBell` — **`lucide-react` is not a project dependency**; adding it was avoided to keep the change presentation-only and dependency-light.

### Key files

| File | Role |
|------|------|
| `app/layout.tsx` | `viewportFit: "cover"` |
| `app/globals.css` | Safe-area vars, tap highlight, `.app-shell` overscroll |
| `app/(app)/layout.tsx` | `.app-shell`, bottom padding, mount `AppBottomNav` |
| `components/layout/app-header.tsx` | `.app-header-safe` |
| `components/layout/app-sidebar.tsx` | Desktop-only; shared visibility helper |
| `components/layout/app-bottom-nav.tsx` | Bottom bar + More sheet |
| `lib/nav/visible-nav-items.ts` | Shared ACL-gated nav filtering / slot builder |

**Not modified:** `middleware.ts`, auth, services, business ACL.

---

## Ph3 — Table → card (COMPLETE)

### Shared pattern

`components/ui/responsive-table.tsx` — one API for all migrations:

- **`md+`:** dense `<table>` with caller-supplied column `cell` renderers (desktop markup/classes preserved per table).
- **`&lt; md`:** stacked bordered cards (`border-ink/20`, min tap height 44px). Column `card.role` selects `primary` / `secondary` / `field`; `card.value` avoids nested Links when the card itself navigates.
- Formatters/badges come from the same functions used in desktop cells (status badges, `formatTicketDate`, `fa-IR` money/dates, `Badge`, etc.).

### Migrated in Ph3

| Surface | Component |
|---------|-----------|
| Tickets list | `components/tickets/ticket-list.tsx` |
| Finance ledger | `components/financial/transaction-table.tsx` |
| Organizations — companies | `components/organizations/company-table.tsx` |
| Organizations — projects | `components/organizations/project-table.tsx` |

Filters, pagination, Server Actions, and data fetching were **not** changed — only row presentation below `md`.

### Remaining candidates after Ph3 (updated by Ph7)

Ph7 migrated payroll runs, ops missions/visits, and user admin. Still left:

- Finance report / aggregate tables
- Audit ledger tables
- Organizations — departments table

---

## Ph7 — Additional table migrations (COMPLETE)

Reuses **unchanged** `components/ui/responsive-table.tsx` API from Ph3 (no new shape).

| Surface | Component |
|---------|-----------|
| Payroll runs | `components/payroll/run-table.tsx` |
| Ops missions | `components/operations/missions/mission-table.tsx` |
| Ops site visits | `components/operations/site-visits/site-visit-table.tsx` |
| User admin | `components/users/user-table.tsx` |

Card mapping (formatters/badges reused verbatim):

- **Runs:** primary = run number; secondary = status + period; fields = employee count, net total, creator
- **Missions:** primary = agency; secondary = status + scheduled date; fields = company, creator
- **Site visits:** primary = project name; secondary = status + scheduled date; fields = discipline, report
- **Users:** primary = name; secondary = role + active badges; fields = mobile, created date

Filters/pagination/data fetching untouched. Empty states preserved (runs keep in-table empty row).

### Still remaining after Ph7

- Finance report / aggregate tables
- Audit ledger tables
- Organizations — departments table

---

## Ph4 — Dialog → bottom sheet (COMPLETE)

### Audit finding

There was **no** shared `Dialog` / `Modal` under `components/ui/*`. Confirmations and
forms used ad-hoc `fixed inset-0` overlays, plus website-admin
`CmsConfirmButton` (`components/website-admin/cms-ui.tsx`). Many destructive
actions still use browser `window.confirm` (not UI overlays).

### Shared primitive

**New:** `components/ui/dialog.tsx` (+ `.ui-dialog-*` motion in `app/globals.css`)

| Mode | Below `md` | `md+` |
|------|------------|-------|
| `variant="default"` | Bottom sheet, drag handle, slide-up (fade if `prefers-reduced-motion`), max-height ~85vh, scroll body, sticky footer + safe-area | Centered modal (unchanged layout language) |
| `variant="confirm"` | Compact sheet, stacked full-width actions, no handle | Centered confirm with row actions |

Backdrop tap + Escape close; optional swipe-down on the handle (no gesture library).

### Uses shared Dialog (automatic or migrated)

| Caller | How |
|--------|-----|
| `CmsConfirmButton` | Rewired to `variant="confirm"` — all CMS confirm call sites pick it up |
| `RoleChangeDialog` | Migrated to `Dialog` `default` |
| `PromoteDialog` | Migrated to `Dialog` `default` |
| `ReasonPrompt` (payroll) | Migrated to `Dialog` `default` |
| `SearchDialog` (mobile only) | Ph5 — bottom sheet; desktop palette unchanged |

### NOT migrated (ad-hoc / specialty — leave for later)

- `components/website-admin/website-forms-manager.tsx` submission JSON viewer
- Finance / ops `calendar-views.tsx` side drawers
- `components/layout/app-bottom-nav.tsx` “More” sheet (already mobile-native)
- Marketing `website-support-widget.tsx` / header mobile overlays
- All `window.confirm(...)` call sites (browser native; not UI dialogs)
- Create ticket / create transaction are **full pages**, not modals

---

## Ph5 — Mobile search entry (COMPLETE)

### Entry-point choice

**Header search control** (`SearchPalette` in `app-header.tsx`), not a bottom-nav slot.

**Why:** Bottom nav is already at capacity (up to 4 primary + More). Adding a 6th
slot would crowd thumb targets; replacing Dashboard/Tickets/Messenger/
Notifications would hurt core ERP navigation. The header already hosted the
palette trigger — Ph5 enlarges it to a **44×44px** icon button below `sm` and
wires the same `SearchDialog` opened by Ctrl/Cmd+K.

### Behavior

| Viewport | Presentation |
|----------|----------------|
| `&lt; md` | `SearchDialog` uses shared `Dialog` bottom sheet (`toolbar` = input, scrollable results, sticky footer). Focus after `--motion-med` (320ms) to avoid fighting sheet animation / virtual keyboard. |
| `md+` | **Unchanged** top-anchored command palette (blueprint backdrop, `max-w-2xl`). Ctrl/Cmd+K unchanged. |

No changes to `lib/services/search/**`, `GET /api/search`, or `/search` ranking/ACL.

### Files

| File | Change |
|------|--------|
| `components/search/search-palette.tsx` | Larger mobile tap target + `aria-label` |
| `components/search/search-dialog.tsx` | Mobile → `Dialog` sheet; desktop layout preserved |
| `components/ui/dialog.tsx` | `toolbar`, `titleAction`, `backdropClassName`, `onKeyDown` |

---

## Ph6 — `window.confirm` cleanup (COMPLETE)

### Inventory (all `app/` + `components/` sites found)

| File | Action guarded |
|------|----------------|
| `financial/transaction-panels.tsx` | Void transaction |
| `users/user-header.tsx` | Deactivate user |
| `users/role-change-dialog.tsx` | Confirm role change |
| `users/promote-dialog.tsx` | Confirm promote |
| `organizations/company-header.tsx` | Deactivate / reactivate company |
| `organizations/project-header.tsx` | Deactivate project |
| `organizations/department-deactivate-button.tsx` | Deactivate department |
| `organizations/department-operator-panel.tsx` | Remove department operator |
| `organizations/project-assignment-panel.tsx` | Unassign project member |
| `messenger/messenger-room-member-panel.tsx` | Remove room member |
| `messenger/messenger-room-deactivate-button.tsx` | Deactivate room |
| `payroll/line-item-editor.tsx` | Delete payroll line item |
| `payroll/run-header.tsx` | Dynamic confirm for run transitions |
| `rbac/app-role-detail-editor.tsx` | Deactivate custom role |
| `notifications/delivery-actions.tsx` | Retry/cancel + recover stuck deliveries |

Website-admin already uses `CmsConfirmButton` (no `window.confirm`).

### Shared helper

`ConfirmDialog` export on `components/ui/dialog.tsx` — wraps `variant="confirm"` with
`tone?: "default" | "destructive"` (danger / signal confirm button). Exact prior
confirm message strings preserved.

### Migrated (high-risk / high-visibility ERP)

- Finance void
- User deactivate, role-change confirm, promote confirm
- Company deactivate/reactivate, project deactivate, department deactivate
- Department operator remove, project assignment remove
- Messenger room member remove, messenger room deactivate

### Remaining / not migrated (lower priority this pass)

- `payroll/line-item-editor.tsx` — delete line item
- `payroll/run-header.tsx` — shared helper with dynamic `confirmMessage` across many run actions
- `rbac/app-role-detail-editor.tsx` — deactivate custom role
- `notifications/delivery-actions.tsx` — delivery retry/cancel/recover

**Cutoff rationale:** ~15 sites found; migrated the 11 highest-risk finance/users/CRM/messenger paths first. Payroll run helper + notifications are denser shared helpers better done as a follow-up.

---

## Final summary — ALL phases COMPLETE

| Phase | Status |
|-------|--------|
| Ph1 PWA / viewport polish | **COMPLETE** |
| Ph2 Bottom navigation | **COMPLETE** |
| Ph3 Table → card (tickets / finance / orgs) | **COMPLETE** |
| Ph4 Dialog bottom sheets | **COMPLETE** |
| Ph5 Mobile search entry | **COMPLETE** |
| Ph6 `window.confirm` → Dialog confirm | **COMPLETE** |
| Ph7 Additional table→card (payroll / ops / users) | **COMPLETE** |

Out of initiative scope unless newly approved: remaining Ph6 deferred sites,
remaining tables (finance reports, audit, departments), specialty overlays from Ph4.

---

## Manual verification checklist (Ph1–Ph7)

### Ph1–Ph2

1. Chrome DevTools → device toolbar **390×844**.
2. Sign in → bottom nav visible; resize ≥768px → bottom nav gone, sidebar returns.
3. Scroll a long list/table → last rows clear of the fixed bar; `main` computed `padding-bottom` includes safe-area.
4. Messenger / notifications badges render on bottom slots when counts &gt; 0.
5. **More** opens the sheet with full visible nav; Escape / backdrop / route change closes it.
6. Computed styles: `--safe-area-bottom` present; `.app-bottom-nav` padding-bottom resolves to `env(...)`.
7. Marketing home: no `.app-shell` overscroll contain; pull-to-refresh behavior unchanged.

### Ph3

1. At **390px**: `/tickets`, `/admin/financial`, `/admin/organizations/companies`, `/admin/organizations/projects` show **cards** (no horizontal table scroll).
2. Spot-check 2–3 rows: primary / secondary / field values match the same columns on desktop (`md+`).
3. Tap a card → same detail URL as the former row link.
4. Filters + pagination still change the list; empty states unchanged.
5. At **≥768px**: table layout only (`hidden` cards / `md:block` table); classes match prior desktop tables (`min-w-*`, thead `bg-paper-dim/70|80`, cell padding).

### Ph4

1. At **390px**: open role-change or promote dialog → bottom sheet + handle; sticky footer above safe-area.
2. Open any CMS `CmsConfirmButton` confirm → compact sheet, stacked full-width buttons.
3. Backdrop tap / Escape closes; handle swipe-down closes form sheets.
4. At **≥768px**: same dialogs centered (no bottom anchor, no handle).
5. `prefers-reduced-motion: reduce` → fade only (no slide).

### Ph5

1. At **390px**: header search icon (44px) visible without scrolling.
2. Tap → bottom-sheet palette; type query → debounced `/api/search` results.
3. Tap a result → navigates; backdrop / handle swipe closes sheet.
4. At **≥768px**: Ctrl/Cmd+K opens original top-anchored centered palette.

### Ph6

1. At **390px**: void transaction / deactivate company / remove messenger member → compact confirm sheet; confirm runs same action.
2. At **≥768px**: same dialogs centered with row actions; action unchanged.
3. Cancel / backdrop dismiss does not mutate.

---
### Ph7

1. At **390px**: `/admin/payroll/runs`, `/admin/missions`, `/admin/site-visits`, `/admin/users` show cards.
2. Spot-check fields vs desktop columns; tap navigates to the same detail href.
3. Filters/pagination unchanged; empty states preserved.
4. At **≥768px**: table-only layout matching prior desktop markup.

---
