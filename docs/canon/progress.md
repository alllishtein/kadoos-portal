# Kadoos Portal — Implementation Progress

> Last updated: 2026-08-29  
> Repo: `kadoos-portal/`  
> **Core ERP/CRM: COMPLETE**  
> **Portal ops fixes (2026-08-29):** argon2 process isolation; Company multi-kind; Project tracking fields; SiteVisit multi-discipline; visits counters; Jalali task datetimes — see ops note `docs/ops/password-argon2-process-isolation.md`; verify `npx tsx scripts/live-verify-portal-ops.ts`  
> **Ticket email enrich (2026-08-08):** `TICKET_CREATED` EMAIL includes body/priority/dept/creator + absolute portal links; new `TICKET_STAFF_REPLIED` emails requester on staff reply; `kickEmailDispatch` + `scripts/sync-notification-templates.ts` on redeploy seed
> **Notifications: COMPLETE (N1–N4 + N4b)**  
> **Self-hosted SMTP (infra readiness, 2026-08-08):** generic `SMTP_*` transport verified/hardened for VPS Postfix (optional auth + `SMTP_REQUIRE_TLS`); ops guide `docs/ops/self-hosted-smtp-setup.md`; manual `scripts/verify-email-smtp.ts` — not a new notification module  
> **Payroll: P1–P5 COMPLETE**  
> **Daily Operations: P1–P5 COMPLETE**  
> **CRM Admin: M1–M4 COMPLETE**  
> **Dashboard & Insights: M1–M4 COMPLETE** (+ chart rendering M5 · **Today’s Activity M6**)  
> **ERP Analytics (ADR-043): COMPLETE** (2026-07-30) — enriched page-view capture + `/admin/analytics` + `analytics.read`  
> **Ticket SLA + Escalation (ADR-044): COMPLETE** (2026-07-31) — dueAt policy, sweep cron, dashboard KPIs/charts, UI chips  
> **Cashflow Forecast + Check Calendar (ADR-045): COMPLETE** (2026-07-31) — forecast page + check calendar + pending-checks due-date fix; live verify done  
> **User Administration: M1–M3 COMPLETE** (M4 audit folded into Search M3)  
> **Finance Phase 2: COMPLETE (M1–M4)**  
> **Search & Global Audit: COMPLETE (M0–M4)**  
> **Global Search & Discovery: M0–M2 COMPLETE** (M3 optional; M4 docs pending)  
> **Production readiness audit: 2026-07-18** (stabilization pass; no new features)  
> **Production hardening: 2026-07-18** — OTP console restored; v1.0.0  
> **Performance sprints 1–4: COMPLETE** (2026-07-18) — final release audit  
> **Website CMS Sprints 6–15: COMPLETE** (2026-07-19) — foundation → marketing → enterprise → customer experience  
> **Website release audit v1.1: COMPLETE** (2026-07-19) — PASS WITH ACCEPTED TECHNICAL DEBT; see `docs/features/website/website-release-audit-v1.1.md`  
> **Homepage lean redesign: COMPLETE** (2026-07-31) — Hero → intro strip → stats → services → projects → recruitment; see `docs/features/website/homepage-redesign-2026-07-31.md`  
> **Homepage follow-up (footer polish + Structural Bay WebGL): COMPLETE** (2026-07-31) — see `docs/features/website/homepage-followup-footer-hero-3d-2026-07-31.md`  
> **Footer Title Block redesign (Direction A): COMPLETE** (2026-07-31) — see `docs/features/website/footer-title-block-2026-07-31.md`  
> **Blog editorial SEO program: STARTED** (2026-08-01) — CMS + `content/blog/*.md` publish model (not `blog-content.ts`); article column uses `--article-max` (~70vw); see `docs/features/website/blog-editorial-seo.md`
> **Blog day 8 (2026-08-08):** two SEO posts — industrial shed cost + site supervision — with unique generated covers/figures; see day-8 table in blog-editorial-seo.md
> **Blog day 9 (2026-08-09):** two SEO posts — construction change order + project handover/as-built checklist — unique covers/figures; see day-9 table in blog-editorial-seo.md
> **Blog day 10 (2026-08-10):** SEO pillar — industrial shed design guide (requirements → construction drawings) with unique cover/figures; see day-10 table in blog-editorial-seo.md
> **Blog day 11 (2026-08-17):** five SEO posts scheduled one-per-day (takeoff, progress invoice, industrial floor, site safety, industrial permits) + Markdown `SCHEDULED` + `POST /api/cron/website/schedule`; see day-11 table in blog-editorial-seo.md
> **Blog day 12 (2026-08-19):** 20 SEO drafts (`status: DRAFT`) for manual publish from `/admin/website/blog`; unique covers/figures; see day-12 table in blog-editorial-seo.md
> **Blog SEO batch skill (2026-08-22):** repeatable 20-post workflow — Claude playbook `docs/prompts/blog-seo-batch-claude.md` + CLI `scripts/blog-seo-batch.ts` (`npm run blog:batch`); Cursor skill `.cursor/skills/blog-seo-batch/SKILL.md`; default `SCHEDULED`
> **Site-feature route gate (2026-08-22):** Disabled SiteFeatureFlag now blocks page URL + matching admin APIs for non–super-admin (layout redirect + `requireSessionActor` 403). Map lives in `lib/constants/site-feature-routes.ts`. Website CMS membership no longer bypasses a disabled `website` flag.
> **Managing Director pack (2026-08-22):** CEO system role is full catalog minus `platform.features` (امکانات سایت stays Super Admin only). Effective modules still intersect SiteFeatureFlag. Re-seed with `npx tsx scripts/seed-system-approles.ts`. System role matrix remains locked in UI (ADR-037).
> **Blog day 13 (2026-08-22):** 20 new SEO posts `SCHEDULED` one-per-day 2026-09-12–2026-10-01; see day-13 table in blog-editorial-seo.md
> **Blog publish preserve CMS status (2026-08-29):** `publish-blog-editorial.ts` no longer demotes existing CMS rows on redeploy; `--force-status` opt-in — see `docs/features/website/blog-editorial-seo.md`
> **Project + visit media Stage 1 (2026-08-29):** `ProjectAttachment` + org file APIs; site-visit report files gain mp4/webm + 100MB + inline download query — UI/preview Stage 2 pending
> **Project + visit media Stage 2 (2026-08-29):** create-form pending media + detail `ProjectMediaPanel`; visit FILES gallery with image/video preview (`components/media/private-media-gallery.tsx`)
> **Website CMS media/pages/certificates Stage 1 (2026-11-11):** upload body limits raised (1MB Server Action default broke blog + project/visit media); custom pages at `/{slug}` (reserved slugs, public path, loader, sitemap); certificates catalog admin service — see `docs/features/website/cms-media-pages-certificates.md`
> **Website CMS media/pages/certificates Stage 2 (2026-11-11):** blog cover + body image insert (`CmsMediaPicker`); certificates admin W-20; content-block page editor; public `/{slug}` + LP/preview blocks — Stage 3 live verify pending
> **Website CMS media/pages/certificates Stage 3 (2026-11-11):** `scripts/live-verify-cms-media-pages-certificates.ts` → `CMS_MEDIA_PAGES_CERTIFICATES_LIVE_VERIFY_OK`; certificates create-if-missing bypasses reserved-slug upsert — Stage 4 closeout pending
> **Website CMS media/pages/certificates Stage 4 (2026-11-11):** COMPLETE — operator docs + `.cursorrules` upload/reserved-slug conventions; RBAC SUPER_ADMIN vs EXTERNAL_USER; see `docs/features/website/cms-media-pages-certificates.md`
> **Local-dev note (2026-11-11):** Turbopack can truncate `.next/dev/types` while `tsc` runs — see `docs/ops/local-dev-turbopack-types-corruption.md` (not a CMS product bug)
> **Project + visit media Stage 3 (2026-08-29):** migration applied; `npx tsx scripts/live-verify-project-visit-media.ts` → `PROJECT_VISIT_MEDIA_LIVE_VERIFY_OK` (upload/list/inline/delete + invalid-type reject)
> **Website SEO Hardening M0–M5: COMPLETE** (2026-08-10) — P0 robots/sitemap public; CX noindex; default OG 1200×630; Service/CreativeWork/Article JSON-LD; Breadcrumb coverage; `scripts/verify-seo-smoke.ts` — see `docs/features/website/seo-hardening-milestones.md`
> **PWA / Add to Home Screen: COMPLETE** (2026-08-05) — manifest + icons + installability-only SW (no business-data caching); see `docs/pwa-implementation-plan.md`
> **Mobile UX Ph1–Ph5: COMPLETE** (2026-08-05) — PWA polish, bottom nav, table→card, Dialog sheets, mobile search entry; see `docs/mobile-ux-implementation-plan.md`
> **Mobile UX Ph6: COMPLETE** (2026-08-05) — high-risk `window.confirm` → `ConfirmDialog`; see `docs/mobile-ux-implementation-plan.md`
> **Mobile UX Ph7: COMPLETE** (2026-08-05) — table→card for payroll runs / ops missions+visits / user admin; see `docs/mobile-ux-implementation-plan.md`
> **Team Tasks Stage 1–4 (2026-08-22):** ADR-047 COMPLETE — assigned staff board beside personal Tasks; tabs شخصی | تیمی; `scripts/live-verify-team-tasks.ts` passed. Local-dev compile note (not this feature): `docs/ops/local-dev-turbopack-first-compile.md`.
> **Team Tasks Stage 1 (2026-08-22):** ADR-047 backend — `TeamTask` + `/api/team-tasks/**`, staff board, CEO/dept-manager assign, site feature `team_tasks`. Verify: `npx tsx scripts/verify-team-tasks-m1.ts`.
> **Personal Tasks M8 (2026-08-22):** due chips (امروز/فردا/این هفته), reminder highlight pulse + 8s complete undo, dashboard My Day strip (overdue vs today + progress). Verify: `npx tsx scripts/verify-tasks-m8.ts`.
> **Personal Tasks M7 (2026-08-22):** WEEKLY/MONTHLY/WEEKDAYS spawn-on-complete, personal checklist (max 20), snooze reminder (`HOUR`/`TOMORROW`/`CUSTOM`). Owner-only lock unchanged. Verify: `npx tsx scripts/verify-tasks-m7.ts`.
> **Personal Tasks M1–M6: COMPLETE** (2026-08-09) — ADR-046; `/tasks` + reminders + DAILY + dashboard today’s-tasks widget; see `docs/tasks-implementation-plan.md`

> **OPS INCIDENT (separate from SLA):** Host cron may have been blocked by
> session middleware since N4 — see
> [`docs/ops/incident-cron-middleware-auth-bypass.md`](../ops/incident-cron-middleware-auth-bypass.md).
> Production owner: deploy middleware allowlist, verify dispatch JSON (not
> login HTML), and catch up any `PENDING` deliveries.
> **OPS INCIDENT (PWA):** `/manifest.webmanifest` + `/sw.js` auth-redirect to
> `/login` — **FIXED** 2026-08-08 (matcher + public-path allowlist); see
> [`docs/ops/incident-pwa-manifest-sw-auth-redirect.md`](../ops/incident-pwa-manifest-sw-auth-redirect.md).
> Redeploy production to clear the live 307.
> **Storage provider (S3-compatible): COMPLETE** (2026-07-20) — ADR-036  
> **Configurable RBAC: M0–M4 COMPLETE** (M2 26/26 · M3 25/25 · M4 10/10) (2026-07-22) — ADR-037; `docs/features/rbac/rbac-m4-verification-report.md`  
> **User Admin follow-up (2026-08-08):** hide Super Admin from role lists; staff create uses AppRole dropdown (custom roles included); demo staff seed skipped in production + `scripts/deactivate-demo-users.ts`
> **AccountKind EMPLOYEE (2026-08-08):** optional `کارمند` value on `User.accountKind` (additive enum); labels in `lib/constants/account-kind.ts` — not a Role / not payroll EmployeeProfile  
> **Post-v1 product candidates: CAPTURED** (2026-07-28) — `docs/canon/product-roadmap-v2-candidates.md`
> **Messenger: M1–M6 COMPLETE** (2026-07-28) — ADR-038; plan + QA checklist; see `docs/features/messenger/messenger-implementation-plan.md`
> **Profile + Avatar + Password Login: M0–M6 COMPLETE** (2026-07-28) — ADR-039/040; `docs/features/profile/`, `docs/features/password-login/`
> **Website floating ticketing widget: M0–M5 COMPLETE** (2026-07-28) — ADR-041; `docs/features/website-ticketing-widget/`
> **Dashboard Today’s Activity M6: COMPLETE** (2026-07-30) — ADR-042; reuses `WebsiteAnalyticsEvent` + User/Ticket counts
> **ERP Analytics page: COMPLETE** (2026-07-30) — ADR-043; capture enrichment + consent visitor cookie + `/admin/analytics` + `analytics.read`
> **Docs tree reorganized** (2026-07-28) — `docs/canon|architecture|features|ops` (see `docs/README.md`)

---

## Status Summary

| Status | Items |
|--------|--------|
| ✅ Completed | Foundation, Auth, Tickets, Recruitment, **Finance Phase 1–2**, **Cashflow Forecast (ADR-045)**, **Daily Ops P1–P5**, Notifications N1–N4, **N4b**, **Payroll P1–P5**, **CRM Admin M1–M4**, **Dashboard M1–M6**, **ERP Analytics (ADR-043)**, **User Admin M1–M3**, **Search & Global Audit M0–M4**, **Global Search M0–M2**, **Website CMS Sprints 6–15**, **Website release audit v1.1**, **Website SEO Hardening M0–M5**, **Storage provider (S3-compatible)**, **Configurable RBAC M0–M4**, **Messenger M1–M6**, **Profile + Avatar + Password Login M0–M6**, **Website floating ticketing widget M0–M5**, **PWA / Add to Home Screen**, **Mobile UX Ph1–Ph7**, **Personal Tasks M1–M8**, **Team Tasks Stage 1–4 (ADR-047)**, **Portal ops fixes 2026-08-29** |
| 🚧 In Progress | — |
| ❌ Planned / deferred | **Global Search M3 (optional)–M4**, optional delivery CSV, Future Phase 2 vision, Website accepted debt (privacy/terms copy, author/category CRUD, optional service/project detail slugs — **unchanged by ADR-043**), optional RBAC follow-ups (`appRoleId` NOT NULL, strict role-enum coverage), **post-v1 candidates** (`docs/canon/product-roadmap-v2-candidates.md`) |

---

## Readiness

| Metric | Score |
|--------|-------|
| **Overall** | **95 / 100** |
| Architecture | 92 |
| Security | 92 |
| Performance | 91 |
| Maintainability | 90 |
| Toolchain (tsc / eslint / build) | **Pass** |
| Package version | **1.0.0** |

| Area | Status |
|------|--------|
| Payroll | **P1–P5 complete**: foundation, engine, approval, ledger bridge, employee payslips, reports and CSV |
| Daily Operations | **P1–P5 complete**: missions, visits, calendar, reports and CSV |
| CRM Admin | **COMPLETE (M1–M4)**: companies, projects, project assignments, departments/operators |
| Dashboard | **COMPLETE (M1–M6)**: role composition, KPIs, short-TTL cache, chart DTOs, recharts client charts, summary API, accessible UI, **Today’s Activity** |
| ERP Analytics | **COMPLETE (ADR-043)**: enriched `WebsiteAnalyticsEvent` capture, consent-gated unique visitors, `/admin/analytics`, catalog `analytics.read` |
| User Admin | **M1–M3 complete**: APIs, session freshness, admin UI, named memberships and regression hardening |
| Finance P2 | **COMPLETE (M1–M4)**: shared filters, HTML reports, streaming CSV, accountant access |
| Search & Global Audit | **COMPLETE (M0–M4)**: ADR-028 hybrid ledger, dual-write, gap domains, profile activity, CSV export, retention ops entrypoint |
| Global Search | **M0–M2 complete**: federated API, exact identifier priority, `/search`, Ctrl/Cmd+K palette |
| Notifications N4b | **COMPLETE (M1–M4)**: observability, ops, optional IPPanel/Faraz + fallback |
| Notifications email transport | Self-hosted VPS SMTP ready (ADR-021 generic nodemailer); see `docs/ops/self-hosted-smtp-setup.md` |
| Personal Tasks | **M1–M8 COMPLETE** (ADR-046): owner-scoped `/tasks`, reminders, recurrence, checklist, snooze, due chips, complete undo, dashboard My Day strip |

### Production readiness pass (2026-07-18)

- `tsc --noEmit`, `eslint`, and `next build` pass after zero-risk fixes
- Shared `lib/utils/csv-stream.ts` and `lib/utils/parse-day-bound.ts` (behavior-preserving)
- Removed tracked `cookies.txt` session jar; added to `.gitignore`
- README and `.env.example` aligned with shipped modules

### Production hardening (2026-07-18)

- **OTP root cause:** N4 changed `consoleSmsProvider` to log `bodyLength` only;
  restored full `body=` logging so OTP codes print when `SMS_PROVIDER=console`
- Hardened `safeCallbackUrl`, SUPER_ADMIN gates on users/audit APIs,
  `bankAccountMasked` Zod (rejects IBAN / unmasked digits), scrub key case-fold
- `package.json` → **1.0.0**
- Remaining intentional debt: optional FTS (M3), emit preference N+1,
  in-memory CSV materialization, edge JWT freshness (Node `auth()` already
  reloads DB role/`isActive`)

### Performance sprints 1–4 (2026-07-18) — COMPLETE

- Sprint 1–3: infrastructure, auth/session, business-layer query paths
- Sprint 4: client bundles (−27% JS), Prisma/Zod kept off client graph,
  lazy search dialog, font-weight trim, `app/(app)/loading.tsx`
- Release audit: removed unused Next.js boilerplate SVGs; aligned
  `.env.example` with runtime env vars; docs scores updated for v1.0.0

---

## ✅ Completed

### Personal Tasks M1–M8 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/tasks-implementation-plan.md` · **ADR:** ADR-046 · **QA:** `docs/tasks-m5-qa-checklist.md` · **M6:** `docs/tasks-m6-report.md` · **M7:** `docs/tasks-m7-report.md` · **M8:** `docs/tasks-m8-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M1 | Schema + `tasks.self` + owner-scoped services/API | ✅ |
| M2 | `TASK_REMINDER` + cron remind | ✅ |
| M3 | `/tasks` UI + More/sidebar nav | ✅ |
| M4 | DAILY recurrence on complete | ✅ |
| M5 | QA checklist + ADR-046 + canon closeout | ✅ |
| M6 | Dashboard today’s-tasks widget (`tasks.self`, composition-only) | ✅ |
| M7 | WEEKLY/MONTHLY/WEEKDAYS + checklist + snooze | ✅ |
| M8 | Due chips + highlight undo + My Day strip | ✅ |

Personal Tasks is fully complete under ADR-046. Do not add cross-user
visibility without a superseding ADR.

Reports: `docs/tasks-m1-report.md` … `docs/tasks-m8-report.md`.

---

### Personal Tasks M6 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/tasks-implementation-plan.md` · **Report:** `docs/tasks-m6-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M6 | Dashboard today’s-tasks widget (thin projection + cache revalidation) | ✅ DONE |

#### M6 delivered

- `listDueTodayOrOverdue` in Tasks BC; `getDashboardTasksOverview` composition.
- Widget registry entry gated on `tasks.self` (universal — not `dashboard.*`).
- Additive `DashboardOverview.tasks`; UI card + empty state; action → `revalidateDashboardCache`.
- Verify: `tsc --noEmit`, scoped eslint, `npm run build`.

---

### Personal Tasks M4 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/tasks-implementation-plan.md` · **Report:** `docs/tasks-m4-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M4 | DAILY recurrence spawn on `completeTask` (+ verify script) | ✅ DONE |

#### M4 delivered

- `completeTask` TX: PENDING→DONE; if `recurrence===DAILY`, create next PENDING child (`parentTaskId`, UTC +1 day dates, `reminderSentAt=null`).
- Idempotency: status must be PENDING before update; re-complete → CONFLICT, no extra child.
- `cancelTask` unchanged — never spawns.
- Smoke: `scripts/verify-tasks-m4-recurrence.ts`.
- **Not in M4:** dashboard widget (M6), M5 QA closeout.

---

### Personal Tasks M3 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/tasks-implementation-plan.md` · **Report:** `docs/tasks-m3-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M3 | `/tasks` UI, quick-add, dialog form, More + sidebar nav (`tasks.self`) | ✅ DONE |

#### M3 delivered

- Page `app/(app)/tasks` — owner list via `listMyTasks`; `?highlight=` scroll/flash.
- Components: quick-add, list (grouped sections), form dialog, priority dot.
- Server actions in `lib/actions/tasks.ts` (create/update/complete/cancel/delete + `revalidatePath("/tasks")`).
- Nav: `APP_NAV_ITEMS` entry «کارهای من» → sidebar + More sheet (not a bottom-nav primary slot).
- **Not in M3:** DAILY recurrence spawn (M4), dashboard widget (M6).

---

### Personal Tasks M2 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/tasks-implementation-plan.md` · **Report:** `docs/tasks-m2-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M2 | `TASK_REMINDER` (IN_APP+EMAIL) + `POST /api/cron/tasks/remind` | ✅ DONE |

#### M2 delivered

- Migration `20260809120000_tasks_m2_task_reminder` — `NotificationCategory.TASKS`, `NotificationEventKey.TASK_REMINDER`.
- Catalog + `PREFERENCE_CATEGORIES` FA label; prefs via existing preference system (no Tasks-specific opt-out).
- `notifyTaskReminder` → awaited `emitNotification` (Option A); recipient = `task.userId` only.
- `dispatchDueTaskReminders` sequential batch (same batch-size helper as notification dispatch); claim `reminderSentAt` before emit, clear on failure.
- Cron: `POST /api/cron/tasks/remind` with `CRON_SECRET` bearer.
- **Not in M2:** UI, recurrence spawn, dashboard widget, admin manual-trigger UI.

---

### Personal Tasks M1 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/tasks-implementation-plan.md` · **Report:** `docs/tasks-m1-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M1 | Schema + `tasks.self` (all roles incl. EXTERNAL_USER) + owner-scoped services + thin API | ✅ DONE |

#### M1 delivered

- Migration `20260808180000_tasks_m1_foundation` — `Task` + `TaskStatus` / `TaskPriority` / `TaskRecurrence`.
- Permission key `tasks.self` (catalog + every `LEGACY_ROLE_PERMISSIONS` pack; always-allowed in site-feature intersection like `search.global`).
- Services: `createTask`, `listMyTasks`, `getMyTask`, `updateTask`, `completeTask`, `cancelTask`, `deleteTask` — all `userId: actor.id` (NOT_FOUND for cross-user, including SUPER_ADMIN).
- API: `GET/POST /api/tasks`, `GET/PATCH/DELETE /api/tasks/[id]`, `POST .../complete`, `POST .../cancel`.
- **Not in M1:** reminder cron, notifications, UI, DAILY recurrence spawn, dashboard widget (M2–M6).

---

### Messenger M1 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/messenger/messenger-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M1 | Schema + permission catalog + core services + thin API | ✅ DONE |

#### M1 delivered

- Migration `20260727120000_messenger_m1_foundation` — `ChatRoom`, `ChatRoomMember`, `ChatMessage` (+ enums). `Department.managerId` already existed; no CRM schema change.
- Permission keys: `messenger.read`, `messenger.send`, `messenger.manage_rooms`, `messenger.manage_dept_rooms` (catalog + `LEGACY_ROLE_PERMISSIONS`).
- Services: `ensureDepartmentChatRoom`, `createChatRoom`, `listRoomsForActor`, `sendMessage`, `listMessages`, ops-manager omnipresence helper.
- API: `GET/POST /api/messenger/rooms`, `GET/POST /api/messenger/rooms/[id]/messages` (private `no-store`).
- **Not in M1:** receipts, presence, UI, notifications, CRM admin sync hooks, bulk department seed.

---

### Messenger M2 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/messenger/messenger-implementation-plan.md` · **Report:** `docs/features/messenger/messenger-m2-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M2 | Receipts + presence + read/heartbeat APIs | ✅ DONE |

#### M2 delivered

- Migration `20260727140000_messenger_m2_receipts_presence` — `ChatMessageReceipt`, `UserPresence`, `UserPresenceStatus`.
- Services: `markDelivered`, `markRead`, `getUnreadCount`, `heartbeat`, `setOffline`, `getPresenceBatch`.
- API: `POST /api/messenger/rooms/[id]/read`, `POST /api/messenger/presence/heartbeat`, `GET /api/messenger/presence`.
- **Not in M2:** auto-deliver on message list GET, messenger UI, notifications, CRM sync hooks.

---

### Messenger M3 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/messenger/messenger-implementation-plan.md` · **Report:** `docs/features/messenger/messenger-m3-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M3 | Admin room management UI + member/update/deactivate services + APIs | ✅ DONE |

#### M3 delivered

- Services: `addMember`, `removeMember`, `updateRoom`, `deactivateRoom`, admin list/detail queries.
- APIs: `PATCH /rooms/[id]`, `POST /rooms/[id]/deactivate`, `GET/POST/DELETE /rooms/[id]/members`.
- Admin UI: `/admin/messenger`, `/admin/messenger/[id]`; sidebar `MSG-ADMIN-01`.
- Omnipresence invariant enforced on member removal (OPERATIONS_MANAGER / SUPER_ADMIN).
- **No migration.** **Not in M3:** messenger chat UI (M4), notifications (M5).

---

### Messenger M4 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/messenger/messenger-implementation-plan.md` · **Report:** `docs/features/messenger/messenger-m4-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M4 | End-user inbox + thread UI, polling, presence, sidebar unread badge | ✅ DONE |

#### M4 delivered

- Pages: `/messenger` (inbox), `/messenger/[roomId]` (thread); sidebar `MSG-01`.
- Thin read helpers: `listInboxForActor`, `getThreadRoomForActor`, `listRoomParticipantsForActor`, request-cache unread.
- APIs: `GET /api/messenger/inbox`, `GET /api/messenger/unread-count`, `GET /api/messenger/rooms/[id]/participants`.
- Client: 8s thread poll (visibility-gated), 30s heartbeat under `/messenger/**`, `markRead` on load/poll, postPolicy composer gate.
- **No migration.** **Not in M4:** `MESSAGE_RECEIVED` notifications, CRM sync hooks (M5).

---

### Messenger M5 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/messenger/messenger-implementation-plan.md` · **Report:** `docs/features/messenger/messenger-m5-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M5 | `MESSAGE_RECEIVED` in-app notification + CRM Admin department room sync hooks | ✅ DONE |

#### M5 delivered

- Migration `20260727160000_messenger_m5_notifications` — `NotificationCategory.MESSENGER`, `NotificationEventKey.MESSAGE_RECEIVED`.
- `notifyMessageReceived` via `safeEmitNotification` after `sendMessage` TX; IN_APP only.
- CRM Admin post-commit hooks: operator assign/unassign, department create, managerId update → `ensureDepartmentChatRoomBestEffort`.
- Ops backfill: `syncAllDepartmentChatRooms()` + `scripts/sync-department-chat-rooms.ts`.
- **Not in M5:** manual QA checklist (M6).

---

### Messenger M1–M6 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES (M1–M5) · DOCS CLOSEOUT: YES (M6)**  
**Plan:** `docs/features/messenger/messenger-implementation-plan.md` · **ADR:** ADR-038  
**QA:** `docs/features/messenger/messenger-m6-qa-checklist.md` · **Reports:** `docs/features/messenger/messenger-m2-report.md` … `docs/features/messenger/messenger-m5-report.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M1 | Schema + permissions + core services + thin API | ✅ DONE |
| M2 | Receipts + presence + read/heartbeat APIs | ✅ DONE |
| M3 | Admin room management UI + member APIs | ✅ DONE |
| M4 | End-user inbox/thread UI + nav badge | ✅ DONE |
| M5 | `MESSAGE_RECEIVED` + CRM Admin sync hooks | ✅ DONE |
| M6 | Manual QA checklist + ADR-038 + handoff/progress/spec | ✅ DONE |

#### M6 delivered (docs only)

- `docs/features/messenger/messenger-m6-qa-checklist.md` — operator smoke (sync, omnipresence, postPolicy, dept-leader scope, receipts/unread, presence, notifications/prefs, EXTERNAL_USER denial, CRM Admin regression).
- ADR-038 Accepted — `docs/architecture/ADR-038-messenger-bounded-context.md` (+ index entry).
- Plan marked **M1–M6 COMPLETE**; known shadow-DB `migrate dev` P3006 documented as infra follow-up (no fix in M6).
- `docs/canon/handoff.md`, `docs/canon/project-spec.md`, `docs/canon/progress.md` updated.

**Module complete** pending stakeholder review of ADR-038 and operator QA sign-off.

---

### Mobile UX Ph1–Ph7 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/mobile-ux-implementation-plan.md`

| Phase | Scope | Status |
|-------|--------|--------|
| Ph1 | PWA / viewport polish (safe-area, tap, overscroll) | ✅ DONE |
| Ph2 | `(app)` bottom nav below `md` | ✅ DONE |
| Ph3 | Table→card (tickets, finance ledger, org companies/projects) | ✅ DONE |
| Ph4 | Shared `Dialog` bottom sheet + confirm variant | ✅ DONE |
| Ph5 | Mobile search entry (header) + sheet palette | ✅ DONE |
| Ph6 | High-risk `window.confirm` → `ConfirmDialog` | ✅ DONE |
| Ph7 | Table→card: payroll runs, ops missions/visits, user admin | ✅ DONE |

Key files: `components/ui/responsive-table.tsx`, `components/payroll/run-table.tsx`,
`components/operations/missions/mission-table.tsx`,
`components/operations/site-visits/site-visit-table.tsx`,
`components/users/user-table.tsx`. Remaining table candidates: finance reports,
audit, org departments. Deferred Ph6 confirms unchanged. No middleware/auth/
service changes.

---

### PWA / Add to Home Screen — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/pwa-implementation-plan.md`

Installability only (manifest + icons + minimal SW) for marketing + ERP on one
domain via root layout. Icons from existing `public/brand/kadoos-logo.png`
(192/512 any + maskable, apple-touch 180, favicons). Manifest
`گروه مهندسین کادوس` / `کادوس`, `standalone`, `fa`/`rtl`,
`theme_color` `#0F2C40` / `background_color` `#EAE7DD`. Key files:
`public/manifest.webmanifest`, `public/icons/*`, `public/sw.js`,
`components/pwa/register-sw.tsx` (prod-only), `app/layout.tsx` metadata merge.
**No business-data caching:** SW passes through `/api/**` and ERP paths;
caches only static manifest/icon assets. No push, background sync, or offline ERP.

---

### Storage provider (S3-compatible) — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**ADR:** ADR-036

S3-compatible `StorageProvider` behind existing interface (`STORAGE_PROVIDER=s3`;
fail-fast config; domain-prefixed keys unchanged). Private authenticated
downloads: local server stream or short-TTL presigned GET redirect (302) after
unchanged domain ACL. Callers fixed to use `storage.read()` / descriptor
delivery instead of `resolveAbsolute()` + raw fs. Zero migration. Public
website media (`GET /api/website/media/[id]`) explicitly deferred (Category C).

---

### Notifications N4b M1–M4 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/notifications/notifications-n4b-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M1 | Delivery read services + list/summary/detail APIs | ✅ DONE |
| M2 | Admin deliveries UI + sidebar | ✅ DONE |
| M3 | Retry / cancel / recover + NOTIFICATIONS audit | ✅ DONE |
| M4 | Optional second SMS gateway + docs closeout | ✅ DONE |

#### M4 delivered

- Secondary SMS provider: IPPanel / Faraz (`SMS_PROVIDER=ippanel|farazsms`)
- Env selection unchanged for callers (`getSmsProvider()`); optional
  `SMS_PROVIDER_FALLBACK` for transient-only failover inside the SMS layer
- Delivery detail shows non-secret configured SMS primary/fallback/active
- Melipayamak + console remain supported; no migration; dispatch/OTP call sites
  not rewritten
- Optional delivery CSV remains deferred (not a v1 blocker)

#### M3 delivered

- `retryDelivery`: FAILED → PENDING only; preserves attemptCount/maxAttempts;
  sets `nextAttemptAt=now`; never creates duplicate rows
- `cancelDelivery`: PENDING → CANCELLED; SENT/SENDING rejected; CANCELLED
  idempotent no-op
- `recoverDeliveries`: reuses dispatcher stale-SENDING recovery; one audit row
  per recovered delivery
- Routes: `POST .../deliveries/[id]/retry|cancel`, `POST .../deliveries/recover`
- Server actions + detail Retry/Cancel UI + list Recover control
- Fail-closed AuditEvent (`DELIVERY_RETRIED` / `DELIVERY_CANCELLED` /
  `DELIVERY_RECOVERED`)

#### M2 delivered

- `/admin/notifications/deliveries` — summary cards, filters, paginated table
- `/admin/notifications/deliveries/[id]` — header, timeline, attempt history,
  template, scrubbed error, allowlisted variables (no raw payload)
- Components: `deliveries-summary`, `deliveries-filters`, `deliveries-table`,
  `delivery-status-badge`, `delivery-header`, `delivery-detail`,
  `delivery-actions`
- Sidebar `N-03` «تحویل اعلان» for SUPER_ADMIN only

#### M1 delivered

- `lib/services/notifications/deliveries/` — repository, queries, summary, detail, scrub, operations
- `GET /api/admin/notifications/deliveries` (+ summary / `[id]`)
- SUPER_ADMIN only; private `no-store`; no migration

**Infra note (2026-08-08):** Self-hosted VPS SMTP (Postfix/MTA) readiness —
optional AUTH when `SMTP_USER`/`SMTP_PASS` empty, `SMTP_REQUIRE_TLS` toggle,
ops guide + `scripts/verify-email-smtp.ts`. See
`docs/ops/self-hosted-smtp-setup.md`. Dispatch semantics unchanged.

**Ticket email enrich (2026-08-08):** `TICKET_CREATED` EMAIL body includes
details (priority, department, creator, body) + absolute links in dispatch
resolve; new event `TICKET_STAFF_REPLIED` for requester on staff reply;
`kickEmailDispatch` after ticket create/reply; catalog sync via
`scripts/sync-notification-templates.ts` on VPS seed.

---

### Global Search & Discovery M0–M2 — M2 COMPLETE
**STATUS: M2 COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/global-search/global-search-implementation-plan.md`  
**ADR:** `docs/architecture/ADR-029-global-search-discovery.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M0 | Hybrid architecture lock (federate first; optional FTS later) | ✅ DONE |
| M1 | Federated `GET /api/search`, domain adapters, ticket server-side `q` | ✅ DONE |
| M2 | Exact resolvers + `/search` + keyboard palette UX | ✅ DONE |
| M3 | Optional `SearchDocument` / FTS (only if needed) | ❌ Not started |
| M4 | Docs closeout | ❌ Not started |

#### M1 delivered

- `lib/services/search/` orchestrator + registry + ACL gates + 10 adapters
  (users, companies, projects, tickets, recruitment, missions, site-visits,
  payroll employees/runs, finance, audit activity).
- `GET /api/search?q=&limit=&types=` — parallel fan-out, merge, normalize
  scores, sort desc, limit; `Cache-Control: private, no-store`; no cache.
- Ticket list/API `q` is Prisma server-side (subject, id, requester name);
  tickets page no longer filters client-side.
- Audit activity hits are SUPER_ADMIN-only; other domains reuse existing ACL.
- No migration; no SearchDocument / FTS / Elastic / Meili.

#### M2 delivered

- Server-rendered `/search` page uses the authenticated `GET /api/search`
  route, grouped Persian results, entity badges, empty/loading/error states,
  query-preserving offset pagination, and RTL blueprint styling.
- Reusable `components/search/*` palette opens with Ctrl+K / Cmd+K, closes
  with Esc, supports arrow navigation + Enter, and performs one debounced API
  request path with no client-side result filtering.
- Exact identifier resolution uses dedicated ACL-safe lookups **before**
  federated ranking (not a post-filter of the per-domain top-5 window):
  `TRX-*`, `PAY-*`, employee numbers, project codes, and entity cuid values.
  No `MIS-*`, `VIS-*`, or company-code format was invented because those
  columns/formats do not exist.
- Existing domain ACL remains authoritative; audit remains SUPER_ADMIN-only.
- No migration, index, FTS, cache, history, fuzzy matching, or analytics.

---

### Search & Global Audit M0–M4 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/search-audit/search-audit-implementation-plan.md`  
**ADR:** `docs/architecture/ADR-028-search-audit-ledger.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M0 | Hybrid architecture, ACL, dual-write/retention/export decisions | ✅ DONE |
| M1 | SUPER_ADMIN-only federated read API and `/admin/audit` UI | ✅ DONE |
| M2 | `AuditEvent`, additive migration, atomic dual-write, feed prefers ledger | ✅ DONE |
| M3 | User/CRM/notification admin gaps and profile activity | ✅ DONE |
| M4 | CSV export + retention ops entrypoint + docs closeout | ✅ DONE |

#### M2 delivered

- Additive migration `20260717210000_audit_event_ledger`: enums
  `AuditModule`, `AuditSensitivity`; model `AuditEvent` (no FK to domain
  parents; nullable actor `onDelete: SetNull`).
- Fields: `module`, `eventType`, `entityType`, `entityId`, `actorId?`,
  `actorName?`, `occurredAt`, `summary`, `searchText?`, `metadata?`,
  `sensitivity` (`PUBLIC` \| `INTERNAL` \| `SENSITIVE`), `createdAt`.
- Indexes: `occurredAt`, `[actorId, occurredAt]`, `[module, occurredAt]`,
  `[entityType, entityId, occurredAt]`, `[sensitivity, occurredAt]`.
- `lib/services/audit/events.ts` → `appendAuditEvent` (actor snapshot,
  summary, searchText).
- Synchronous dual-write from existing domain appenders (same DB
  transaction; failure rolls back domain event): tickets, recruitment,
  finance, missions, site visits, payroll runs, payroll access.
- Feed prefers `AuditEvent`; falls back to M1 federation only when the
  ledger is empty or `AUDIT_FEED_FEDERATED=1`.
- Domain entity timelines unchanged.

#### M3 delivered

- Fail-closed `USER_ADMIN` emissions: create, profile update, role change,
  activate, deactivate, promote (no standalone `UserEvent`).
- Fail-closed `CRM_ADMIN` emissions: company/project create/update/
  deactivate, project assignment create/remove, department operator
  assign/remove.
- Fail-closed `NOTIFICATIONS` admin emissions: template create/update/
  enable/disable and manual dispatch trigger. No `NotificationEvent`
  table; inbox/delivery rows remain excluded.
- Staff `/profile/activity` + `GET /api/profile/activity`: actor-only
  `AuditEvent` reads, default 90 days, max 366 days, module filters,
  pagination; `EXTERNAL_USER` denied; client `actorId` cannot widen scope.
- Profile table uses `AuditTable linkMode="plain"` (no admin deep-links).

#### M4 delivered

- `GET /api/admin/audit/export` — SUPER_ADMIN streaming UTF-8 BOM CSV with
  Persian headers; filters `module`, `actorId`, `from`, `to`, `sensitivity`;
  max 90 days / 10_000 rows; private `no-store`; no raw metadata.
- Admin audit page export link (ledger mode) preserves active filters.
- `lib/services/audit/retention.ts` + `scripts/audit-retention.ts`:
  configurable window (`AUDIT_RETENTION_MONTHS`, default 36), dry-run default,
  execute deletes only `AuditEvent` rows older than cutoff; never touches
  domain `*Event` tables; no cron.
- Docs closeout: Search & Global Audit marked COMPLETE. Manager-scoped feeds,
  detail page, free-text entity search, SYSTEM writers, and historical
  backfill remain deferred follow-ons (not v1 blockers).

---

### Finance Phase 2 M1–M4 — Reporting & CSV Exports
**STATUS: COMPLETE · CODE WRITTEN: YES**
**Plan:** `docs/features/finance/finance-p2-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|--------|--------|
| M1 | CSV helpers, export services, streaming export APIs | ✅ DONE |
| M2 | Shared HTML/CSV query builder, date-range defaults, report filters | ✅ DONE |
| M3 | Admin UI export links (filter-preserving) | ✅ DONE |
| M4 | Docs + ADR-027 closeout | ✅ DONE |

Delivered in M1:

- `lib/services/financial/reports/csv.ts` — UTF-8 BOM streaming CSV (payroll/ops pattern)
- `lib/services/financial/reports/export.ts` — `transactions.csv` + `financial-summary.csv`
- Existing `getFinanceReports` moved to `reports/bundle.ts` (directory package)
- Routes: `GET /api/admin/financial/reports/export/transactions` and `.../summary`
- Filters: `from`/`to` (aliases of `createdFrom`/`createdTo`), `type`, `category`,
  `status` (`ACTIVE`/`VOIDED`/`ALL`), `source`, plus existing list filter fields
- ACL: `assertFinanceAccess` — SUPER_ADMIN, FINANCE_MANAGER, ACCOUNTANT
- Jalali dates via `formatPersianDate` / Jalali month keys; private `no-store`
- No migration; no UI

Delivered in M2:

- `lib/services/financial/reports/filters.ts` — shared `parseFinanceReportQuery` /
  `buildFinanceReportWhere` (default 12-month window; max 36 months; invalid range → VALIDATION)
- `lib/services/financial/reports/aggregate.ts` — shared HTML + summary CSV aggregates
- HTML `/admin/financial-reports` accepts the same query filters; filter form (no export buttons)
- Month buckets are Jalali for HTML and CSV; fixed hard-coded 12-month query removed
- Reports API + `getFinanceReportsAction` pass through filters
- No migration; dashboard still calls `getFinanceReports(actor)` (default range)

Delivered in M3:

- `components/financial/export-links.tsx` — payroll/ops-style CSV links
- Reports page shows «خروجی خلاصه CSV» + «خروجی تراکنش‌ها CSV» with current query string
- Page + `getFinanceReports` open to finance roles (ACCOUNTANT included) for export UX
- Ledger «گزارش‌ها» link visible to all finance roles
- Dashboard finance-trend gate still `canAccessFinancialReports` (managers only)
- No new APIs; no migration

Delivered in M4:

- Finance Phase 2 marked complete across living product docs
- ADR-027 records shared filtering, streaming CSV, and finance export ACL
- Remaining debt recorded: duplicated CSV helpers, in-memory export loading,
  optional ledger export shortcuts; pending-check due-date debt later fixed
  in ADR-045
- No product code or migration
---

### Cashflow Forecast + Check Calendar (ADR-045) — COMPLETE
**STATUS: COMPLETE (backend + UI + live verify) · CODE WRITTEN: YES**  
**Plan:** `docs/features/finance/cashflow-forecast-implementation-plan.md`  
**ADR:** `docs/architecture/ADR-045-cashflow-forecast-and-check-calendar.md`

Delivered:

- Deterministic overdue + 0–30 / 31–60 / 61–90 buckets from CHECK dues + unpaid GENERATED+ payroll
- Finance-owned Jalali check calendar + overdue panel (`/admin/financial/forecast`)
- Pending-check HTML report queries by `checkDueDate` (ADR-027 debt resolved)
- Dashboard `cashflowForecast` teaser (null-gated payroll count)
- ACL: same as finance reports (ACCOUNTANT included); zero migration
- Live verify 2026-07-31 (roles + seeded dues); local feature-flag note:
  `docs/ops/local-dev-site-features.md`
---

### User Administration M1–M3 — Lifecycle, Admin UI, Membership Details
**STATUS: M1–M3 COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/user-admin/user-admin-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|--------|--------|
| M1 | Services, REST APIs, SUPER_ADMIN ACL, session freshness | ✅ DONE |
| M2 | Admin UI + sidebar G-01 | ✅ DONE |
| M3 | Named membership details, safety UX, regression hardening | ✅ DONE |
| M4 | Optional UserEvent audit | ✅ FOLDED into Search M3 `USER_ADMIN` |

Delivered in M1:

- `lib/services/user-admin/**` — list/get/create/update/activate/deactivate/change-role/promote
- REST under `/api/admin/users/**` (SUPER_ADMIN only)
- Soft lifecycle via `User.isActive` (no hard delete, no migration)
- Guards: self-deactivate, last active SUPER_ADMIN demote/deactivate, self-demote
- Session freshness: JWT callback + `getCurrentUser` reload `role`/`isActive` from DB;
  inactive users lose access immediately; middleware no longer traps deactivated
  users in a `/login` bounce loop

Delivered in M2:

- Pages `/admin/users` and `/admin/users/[id]` (SUPER_ADMIN only)
- Components under `components/users/*` (table, filters, form, header, dialogs)
- Server actions `lib/actions/users.ts`
- Sidebar `G-01` enabled for SUPER_ADMIN
- Create via `?create=1`; role change / promote / activate-deactivate with Persian confirms
- Read-only membership counters with deep-links to organizations/payroll

Delivered in M3:

- User detail now names each operator department and assigned project, including
  active state, organization/company context, assignment date, and direct links
- Employee capability summary adds hire/termination dates and payroll state
- Role-change UX explains that memberships persist and access follows the new role
- Dashboard cache expiry confirmed for role/status/promote mutations
- Last-active-SUPER_ADMIN demotion/deactivation is now protected by serializable
  transactions with conflict retry, closing the concurrent write-skew window
- No migration and no new API route

---

### Dashboard & Insights M1–M4
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/dashboard/dashboard-implementation-plan.md`

- Role → widget registry with domain permission cross-checks
- RSC-first composition over existing operations, finance, payroll and
  recruitment services
- Payroll overview: latest period/run, active employees, gross/net and paid
  state
- FIELD_INSPECTOR remains assigned-project scoped; HR recruitment remains
  hidden under the existing ACL
- M2 adds ACL-scoped ticket counters for SUPER_ADMIN / CRM_SUPPORT_AGENT
  and organization totals for SUPER_ADMIN / HR_MANAGER
- Ticket “overdue” dashboard KPI uses **dueAt-based breach** (ADR-044); null
  `dueAt` tickets are un-SLA'd and excluded. The former seven-day age proxy is
  removed.
- M3 adds 45s `unstable_cache` composition (user-keyed; inspector bypass),
  chart-ready DTOs (no library/render), and `GET /api/dashboard/summary`
- M4 adds an accessible loading state, screen-reader empty state, semantic
  sections/cards/access summary, visible keyboard focus, responsive card
  consistency, and final Persian copy
- ADR-025 records composition, cache isolation, API, and chart DTO boundaries
- Chart rendering follow-on (M5 / ADR-026): `recharts` client-only lazy charts
  for ticket / payroll / finance / operations trends over existing DTOs;
  mount gate `overview.charts.<domain> != null`; ACCOUNTANT never receives
  `charts.finance`
- No migrations; no realtime; not a new top-level milestone track

### Dashboard Today’s Activity M6 — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**ADR:** `docs/architecture/ADR-042-dashboard-today-activity.md`  
**Plan:** `docs/features/dashboard/dashboard-implementation-plan.md` (M6)

| Milestone | Scope | Status |
|-----------|--------|--------|
| M6 | Today’s page views + signups + tickets; hourly recharts; 45s summary poll | ✅ DONE |

#### M6 delivered
- Composes **today** KPIs: `WebsiteAnalyticsEvent` page views (reuse, no new
  capture table), `User.createdAt` signups, ACL-scoped `Ticket.createdAt`
- Widget gate composed from Website CMS access / `users.read` /
  `dashboard.tickets`; null metrics when denied (ACCOUNTANT /
  FIELD_INSPECTOR stock packs stay without the widget)
- Same ADR-025 cache keying; client polls `GET /api/dashboard/summary` every
  45s; chart `kind: "today_activity"` via existing recharts islands
- **No migration**; smoke script `scripts/verify-dashboard-today-activity.ts`

### ERP Analytics (ADR-043) — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**ADR:** `docs/architecture/ADR-043-erp-analytics-capture-and-permission.md`  
**Related:** ADR-042 (dashboard Today’s Activity); Website Sprint 15 / ADR-035 capture

| Milestone | Scope | Status |
|-----------|--------|--------|
| Capture enrichment | Nullable `visitorHash`, raw `userAgent`, `referrer`, UTM, `trafficSource`; consent cookies | ✅ DONE |
| Aggregation API | `GET /api/admin/analytics` (Option A ACL via `analytics.read`) | ✅ DONE |
| ERP UI + nav | `/admin/analytics` («تحلیل‌ها»); deny → `/dashboard` | ✅ DONE |

#### Delivered
- Additive migration `20260730200000_website_analytics_enrichment`
- Consent-gated visitor id (`kds_ax_consent` + HttpOnly `kds_vid`); HMAC before DB
- Catalog permission **`analytics.read`** (platform); SUPER_ADMIN via full catalog; site feature `website`
- KPIs: page views (all `page_view`), unique visitors (distinct non-null `visitorHash` only — under-counts without consent), top pages/referrers/devices, trends incl. signups/tickets
- Verify scripts: `scripts/seed-analytics-verify.ts`, `scripts/live-verify-analytics.ts`
- **Does not** close post-v1 quick win #9 (Website privacy/terms + slug pages) — unrelated debt remains deferred

---

### Ticket SLA + Escalation (ADR-044) — COMPLETE
**STATUS: COMPLETE · CODE WRITTEN: YES** (2026-07-31)  
**ADR:** `docs/architecture/ADR-044-ticket-sla-and-escalation.md`  
**Plan:** `docs/features/tickets/ticket-sla-implementation-plan.md`

| Area | Scope | Status |
|------|--------|--------|
| Schema | `dueAtSource`, `slaHoursApplied`, `slaBreachedAt`, `Department.defaultSlaHours` | ✅ DONE |
| Policy | Dept hours × priority multipliers; MANUAL lock; null due = un-SLA'd | ✅ DONE |
| Sweep | `POST /api/cron/tickets/sla-sweep`; at-risk + breach notify (idempotent) | ✅ DONE |
| Dashboard | dueAt breach/at-risk KPIs; chart series created/breached/at_risk | ✅ DONE |
| UI | Dept form field; list/detail chips; multi-series ticket chart | ✅ DONE |

#### Delivered
- Replaces the temporary **7-day non-closed age proxy** for ticket overdue KPIs
- Escalation recipients: `Department.managerId`, else active operators
- Live verification + operator fallback + Playwright UI smoke completed 2026-07-31

**Ops note (separate):** cron middleware incident —
`docs/ops/incident-cron-middleware-auth-bypass.md`.

---

### CRM Admin M1–M4 — Organizations
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/features/crm-admin/crm-admin-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|--------|--------|
| M1 | Company/project services, organizations APIs, soft-deactivate rules | ✅ DONE |
| M2 | Admin UI hub + company/project pages + sidebar | ✅ DONE |
| M3 | Project assignment services, APIs and project-detail UI | ✅ DONE |
| M4 | Department operator services/APIs/UI + docs/ADR closeout | ✅ DONE |
| — | Guarded hard delete (company/project/department) when no Restricting FKs; else CONFLICT + soft deactivate remains | ✅ DONE |

UI: `/admin/organizations/**`  
Roles: SUPER_ADMIN, HR_MANAGER.
Migration: `20260717181000_crm_admin_department_active`.

---

### Daily Operations P1–P5
COMPLETE — P5 adds a Jalali month/list calendar, unscheduled mission panel,
permission-scoped operational reports, and three streaming CSV exports.

| Milestone | Scope | Status |
|-----------|-------|--------|
| M1 | Calendar services, range/project/inspector/status filters, ACL | ✅ DONE |
| M2 | Month/list UI, filters, unscheduled panel, detail drawer | ✅ DONE |
| M3 | Mission/visit summaries, overdue, project and inspector breakdowns | ✅ DONE |
| M4 | Summary/overdue/workload UTF-8 BOM CSV + docs | ✅ DONE |

No schema migration was required. Plan:
`docs/features/operations/operations-p5-implementation-plan.md`.

---

### Payroll P1–P5
COMPLETE (see prior sections / ADR-022)

---

## ✅ Payroll P5 — Employee Self-Service & Reporting

**STATUS: COMPLETE · CODE WRITTEN: YES**
**Plan:** `docs/features/payroll/payroll-p5-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|--------|--------|
| M1 | Schema: `PAYROLL_PAYSLIP_READY`, `PayslipArtifact`, `PayrollAccessEvent`; constants; Zod; catalog stub | ✅ DONE |
| M2 | Employee services, read APIs/actions, PAID-only portal, view audit | ✅ DONE |
| M3 | PDF generation + private cache + download route + `PAYSLIP_DOWNLOADED` | ✅ DONE |
| M4 | Employee `PAYROLL_PAYSLIP_READY` notify on pay; void cleans cached artifacts | ✅ DONE |
| M5 | Admin summary/history/advance reports, three CSV exports, docs closeout | ✅ DONE |

Migration: `20260717160000_payroll_p5_foundation`

---

## Website release audit v1.1 (2026-07-19)

**STATUS: COMPLETE · AUDIT ONLY (no feature work)**  
**Report:** `docs/features/website/website-release-audit-v1.1.md`  
**Verdict:** **PASS WITH ACCEPTED TECHNICAL DEBT**

| Check group | Result |
|-------------|--------|
| TODO/FIXME/HACK, debug logs, dead/dup components, content files | Pass (minor unused search form export noted) |
| Routes, menus, internal links, SEO metadata | Pass |
| Sitemap / privacy·terms placeholders / reserved Author·Category | Accepted debt |
| Admin ACL (layout + async membership + service asserts) | Pass |
| Prisma validate + migrate status | Pass |
| `lint` / `tsc` / `build` | Pass |

ERP unchanged. Sprint 16 and ERP RBAC **not** started.

---

## Marketing brand + page heroes (2026-08-08)

- Public brand wording: **گروه مهندسین کادوس** (fixes stale CMS «گروه مهندسی»).
- Inner pages: compact `WebsiteHero` (`size="page"`) so content is visible above the fold.
- Header: `علاقه‌مندی‌ها` removed from desktop + mobile chrome (route retained).
- Doc: `docs/features/website/brand-and-page-hero-2026-08-08.md`

---

## Recommended Next Step

**Ticket SLA + Escalation (ADR-044) is COMPLETE** (2026-07-31) — model,
sweep cron, dashboard KPIs/charts, department `defaultSlaHours`, UI chips.
See `docs/features/tickets/ticket-sla-implementation-plan.md`.

**OPS (not product backlog):** after deploying the cron middleware allowlist,
verify production dispatch —  
`docs/ops/incident-cron-middleware-auth-bypass.md`.

**Website Sprint 15 + release audit v1.1 are complete.** Eligible for Website
milestone freeze documentation. Do **not** start Sprint 16 unless planned.
Configurable RBAC M0–M4 is already shipped.

**Global Search M3 is optional** — measure federation p95 / Persian quality
before any `SearchDocument`/FTS work. Alternatively close Global Search M4
docs, or optional delivery CSV.

### Post-v1 product candidates (2026-07-28)

Canonical backlog: **`docs/canon/product-roadmap-v2-candidates.md`**.

**Preferred large-feature order (impact × effort × DNA fit):**

1. ~~Ticket SLA + Escalation~~ — **SHIPPED (ADR-044, 2026-07-31)**
2. Project Command Center 360° (soft composition)
3. ~~Cashflow Forecast + Check Calendar~~ — **SHIPPED (ADR-045, 2026-07-31)**
4. Field Inspector PWA / mobile mode
5. Ops Live Board (Kanban)
6. Employee Self-Service Hub
7. Smart Matching Talent → Project
8. WhatsApp / SMS two-way tickets
9. AI Copilot (ACL-safe)
10. Client / Owner Portal (`AccountKind` / Phase 2)

**Suggested bands:** Now = #5 Kanban (after #1/#3 shipped) · Next = #2 → #6 · Later = #4 → #7 → #8 · Vision = #9 → #10.

**Quick wins (10):** ~~ticket due/priority chips~~ ✓ · dashboard “My day” · **bulk ticket actions ✓** · saved filters · company reactivation UI · daily notif digest · payslip-ready SMS opt-in · audit detail page · website privacy/terms + slug pages (**still open**) · search recent/pinned.

**Also shipped (extended quick wins):** finance ledger CSV shortcut · notification delivery CSV · CMS nav membership · service/project slug detail pages · WebsiteRedirect middleware enforcement.

See `docs/features/tickets/ticket-sla-implementation-plan.md` and
`docs/features/tickets/bulk-ticket-actions.md`.

Also see: `docs/canon/project-spec.md` §3 Future · `docs/canon/implementation-plan.md` · `docs/canon/master-project-handoff.md` §10 · `docs/canon/project-dna.md` §9.
