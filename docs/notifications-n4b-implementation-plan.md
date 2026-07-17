# Notifications N4b — Delivery Observability & Gateway Extensibility

> **Status:** M1 COMPLETE · M2–M4 pending · Updated 2026-07-17  
> **Authority:** Post–Global Search M2; `docs/project-spec.md`, `docs/progress.md`,
> `docs/handoff.md`, ADR-018…021  
> **Depends on:** Notifications N1–N4 (platform, domain emits, async dispatch,
> Melipayamak + SMTP providers, cron + SUPER_ADMIN manual batch)  
> **Do not:** Reopen N1–N4 contracts; index deliveries in Global Search;
> expose raw mobile/email; change Option A fail-open emit semantics

---

## 0. Executive verdict

| Question | Answer |
|----------|--------|
| Problem | SMS/EMAIL dispatch is production-capable (N4), but operators cannot see queue health, failures, retries, or stale `SENDING` rows without DB access |
| Why now | Auth OTP and multi-domain alerts already depend on delivery; observability is the highest remaining operational gap |
| Architecture | Read-side admin composition over existing `NotificationDelivery` + thin ops actions (retry / cancel / recover) — reuse ADR-021 claim/finalize |
| Migration required? | **No** for M1–M3 dashboard/API/UI; **No** for M4 extra gateways if they implement the existing provider interface |
| M1 status | **COMPLETE** — list / summary / detail APIs (SUPER_ADMIN, no UI) |
| Ready for M2? | **YES** after explicit kickoff |

---

## 1. Current state (verified)

### Shipped (N1–N4 + N4b M1)

| Surface | Status |
|---------|--------|
| Inbox + preferences + templates | Complete |
| Domain emits (tickets, recruitment, finance, ops, payroll) | Complete |
| `NotificationDelivery` rows (`PENDING`→`SENDING`→`SENT`/`FAILED` + retry) | Complete |
| `FOR UPDATE SKIP LOCKED` claim + stale `SENDING` recovery | Complete |
| Providers: console, Melipayamak SMS, SMTP email | Complete |
| `POST` admin dispatch + cron dispatch | Complete |
| Admin UI | Templates only (`/admin/notifications/templates`) |
| **N4b M1 delivery read APIs** | **Complete** |

### Missing (N4b M2+)

| Gap | Impact |
|-----|--------|
| No delivery admin UI | APIs exist; operators still need a Persian dashboard |
| No retry/cancel UX | Ops must wait for cron or use DB (M3) |
| Extra SMS gateways | Spec lists as optional N4b stretch (M4) |

---

## 2. In scope / out of scope

### In scope

1. SUPER_ADMIN delivery observability dashboard
2. Filtered delivery list + detail (masked destination only)
3. Counters: PENDING, SENDING, FAILED, SENT (bounded window)
4. Safe ops actions: requeue FAILED (reset to PENDING), cancel PENDING, trigger recovery for stale SENDING, reuse existing manual batch
5. Optional CSV export of delivery rows (UTF-8 BOM, private no-store, capped)
6. Optional second SMS provider behind existing `lib/providers/sms` interface (env-selected)

### Out of scope

- Changing emit / Option A semantics
- Rewriting Melipayamak or SMTP core paths
- Push channel (`PUSH` remains reserved)
- Global Search indexing of deliveries (ADR-029 exclusion)
- Projecting deliveries into `AuditEvent` (admin template/dispatch audit already exists)
- Recipient-facing delivery status in the inbox
- Background analytics warehouse

---

## 3. ACL

| Capability | Role |
|------------|------|
| View delivery dashboard / list / counters / export | `SUPER_ADMIN` only |
| Retry / cancel / recover / manual dispatch | `SUPER_ADMIN` only |
| Template admin | Unchanged (`SUPER_ADMIN`) |
| Own inbox | Unchanged (all authenticated) |

Hard rules:

1. Never return raw mobile/email — only masked `destination` (ADR-021).
2. Service-level asserts only (ADR-004).
3. Retry must not bypass `maxAttempts` without an explicit SUPER_ADMIN override flag.
4. Cancel only for `PENDING` (not `SENDING` mid-flight without recovery path).

---

## 4. Data / query design

Reuse existing models — no new tables for v1:

- `NotificationDelivery` + join `Notification` (eventKey, category, recipientUserId, title)
- Indexes already present: `[status, nextAttemptAt]`, notification recipient indexes

Suggested filters:

| Filter | Notes |
|--------|-------|
| `status` | PENDING / SENDING / SENT / FAILED / SKIPPED / CANCELLED |
| `channel` | SMS / EMAIL (IN_APP excluded from delivery ops UI) |
| `eventKey` / `templateId` | Template identity |
| `provider` | Delivery.provider string |
| `from` / `to` | on `createdAt`; default 7d, max 90d |

Counters: same filter window; `groupBy status` (+ retryable + rolling last24h/last7d).

---

## 5. API / UI surfaces

| Surface | Notes |
|---------|-------|
| `GET /api/admin/notifications/deliveries` | ✅ M1 — paginated list; private `no-store` |
| `GET /api/admin/notifications/deliveries/summary` | ✅ M1 — counters |
| `GET /api/admin/notifications/deliveries/[id]` | ✅ M1 — detail + scrubbed fields |
| `POST .../deliveries/[id]/retry` | M3 |
| `POST .../deliveries/[id]/cancel` | M3 |
| `POST .../deliveries/recover` | M3 |
| `POST .../dispatch` | Already exists — link from UI in M2 |
| Optional `GET .../export` | M3 |
| `/admin/notifications/deliveries` | M2 |
| Sidebar | M2 |

Services: `lib/services/notifications/deliveries/**` (M1 shipped).

---

## 6. Milestones

### M1 — Delivery read services + APIs · CODE · **no migration** · ✅ COMPLETE

- Query builder, ACL, list/summary/detail routes
- Masked fields only; pagination; date-window guards
- Exit: SUPER_ADMIN smoke; other roles FORBIDDEN; `tsc` + scoped eslint ✅

**Delivered:**

- `lib/services/notifications/deliveries/{dto,repository,queries,summary,detail,scrub}.ts`
- `canViewNotificationDeliveries` (SUPER_ADMIN)
- `GET /api/admin/notifications/deliveries`
- `GET /api/admin/notifications/deliveries/summary`
- `GET /api/admin/notifications/deliveries/[id]`
- No migration; dispatch path unchanged; no UI

### M2 — Admin dashboard UI · CODE · **no migration** · ❌ Not started

- `/admin/notifications/deliveries` with filters, counters, Jalali dates
- Deep-link to parent entity `href` when present (destination re-checks ACL)
- Manual dispatch control surfaced beside queue health
- Exit: usable Persian admin page; blueprint styling

### M3 — Ops mutations + optional CSV · CODE · **no migration** · ❌ Not started

- Retry / cancel / recover actions + server actions
- Optional streaming CSV export
- Fail-closed `NOTIFICATIONS` audit for retry/cancel (same pattern as `DISPATCH_TRIGGERED`)
- Exit: failed SMS/email can be requeued without DB access

### M4 — Extra SMS gateway (optional stretch) · CODE · **no migration** · ❌ Not started

- Second provider implementing `lib/providers/sms` types
- Env-based provider selection (keep Melipayamak + console)
- Docs closeout: progress / handoff / project-spec mark N4b complete
- Exit: selectable gateway in staging; no schema change

---

## 7. Migration requirements

| Milestone | Migration? |
|-----------|------------|
| M1–M3 | **No** |
| M4 gateways | **No** (provider interface only) |
| Only if later adding soft-archive / retention columns | Additive — out of N4b v1 |

---

## 8. Architectural risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| PII leak via destination / errors | **Critical** | Masked fields only; scrub `lastError` of raw numbers where feasible |
| Retry storms / double send | High | Reuse claim path; only FAILED→PENDING; respect `nextAttemptAt` / `maxAttempts` |
| Cancel races with claim | Med | `updateMany` status guards; never cancel `SENDING` without recover |
| Scope creep into new notification product | Med | Read/ops only; no new event keys required for M1–M2 |
| Second gateway config footguns | Med | Single active SMS provider via env; feature-flag in staging |
| Attempt history incomplete | Low (M1) | No per-attempt table; detail synthesizes from `attemptCount` + latest error |

---

## 9. Dependencies

| Dependency | Status |
|------------|--------|
| N1–N4 platform + dispatch | ✅ Complete |
| Melipayamak + SMTP providers | ✅ Complete |
| Admin notifications templates UI | ✅ Complete |
| Audit gap helper (`NOTIFICATIONS`) | ✅ Complete |
| Global Search / other modules | None — do not couple |

---

## 10. Recommended implementation order

```
1. ✅ M1 — read services + list/summary/detail APIs
2. M2 — admin deliveries UI + counters + dispatch affordance
3. M3 — retry/cancel/recover + optional CSV + audit emissions
4. M4 — optional second SMS provider + docs closeout
```

Do not start M4 gateways until M1–M3 observability is live.

---

## 11. Explicit non-goals vs other unfinished work

| Item | Relation to N4b |
|------|-----------------|
| Global Search M3 FTS | Unrelated; still blocked on measured need |
| Global Search M4 docs | Separate docs-only closeout; can ship anytime |
| Dashboard chart rendering | Separate optional polish over existing DTOs |
| Public marketing pages | Separate public surface; lower ops value |
| Audit free-text / manager feeds | ADR-028 follow-ons; not N4b |

---

## 12. READY?

**M1 COMPLETE.**  
**READY for M2** after explicit kickoff (no migration; consume M1 APIs only).
