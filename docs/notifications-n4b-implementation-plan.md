# Notifications N4b — Delivery Observability & Gateway Extensibility

> **Status:** M1–M3 COMPLETE · M4 pending · Updated 2026-07-17  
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
| Problem | SMS/EMAIL dispatch is production-capable (N4), but operators need observability and safe queue ops |
| Architecture | Read APIs + admin UI over `NotificationDelivery` + thin ops actions reusing claim/finalize/recover |
| Migration required? | **No** for M1–M3; **No** for M4 gateways via existing provider interface |
| M1 status | **COMPLETE** — list / summary / detail APIs |
| M2 status | **COMPLETE** — admin UI + sidebar |
| M3 status | **COMPLETE** — retry / cancel / recover + audit (CSV deferred) |
| Ready for M4? | **YES** after explicit kickoff |

---

## 1. Current state

### Shipped (N1–N4 + N4b M1–M3)

| Surface | Status |
|---------|--------|
| N1–N4 platform + dispatch + providers | Complete |
| Admin templates UI | Complete |
| **N4b M1 delivery read APIs** | **Complete** |
| **N4b M2 deliveries admin UI** | **Complete** |
| **N4b M3 retry / cancel / recover + audit** | **Complete** |

### Missing (N4b M4 + deferred)

| Gap | Milestone |
|-----|-----------|
| Optional CSV export | Deferred follow-on |
| Extra SMS gateways | M4 |

---

## 2. ACL

| Capability | Role |
|------------|------|
| View delivery list / summary / detail / UI | `SUPER_ADMIN` only |
| Retry / cancel / recover | `SUPER_ADMIN` only |
| Template admin | Unchanged (`SUPER_ADMIN`) |

Hard rules: masked destinations only; service-level asserts; no raw payload in UI.

---

## 3. Surfaces

| Surface | Status |
|---------|--------|
| `GET /api/admin/notifications/deliveries` | ✅ M1 |
| `GET /api/admin/notifications/deliveries/summary` | ✅ M1 |
| `GET /api/admin/notifications/deliveries/[id]` | ✅ M1 |
| `/admin/notifications/deliveries` | ✅ M2 |
| `/admin/notifications/deliveries/[id]` | ✅ M2 |
| Sidebar `N-03` «تحویل اعلان» | ✅ M2 SUPER_ADMIN |
| `POST .../deliveries/[id]/retry` | ✅ M3 |
| `POST .../deliveries/[id]/cancel` | ✅ M3 |
| `POST .../deliveries/recover` | ✅ M3 |
| Optional `GET .../export` | Deferred |

Services: `lib/services/notifications/deliveries/**`  
UI: `components/notifications/deliveries-*` + `delivery-*`

---

## 4. Milestones

### M1 — Delivery read services + APIs · ✅ COMPLETE

- Query builder, ACL, list/summary/detail routes
- Masked fields; pagination; date-window guards
- No migration; dispatch unchanged

### M2 — Admin dashboard UI · ✅ COMPLETE

- `/admin/notifications/deliveries` — summary cards, filters, paginated table
- `/admin/notifications/deliveries/[id]` — timeline, attempts, template, scrubbed
  error, allowlisted variables (no raw payload)
- Sidebar entry SUPER_ADMIN only
- RSC reuses M1 services

### M3 — Ops mutations + audit · ✅ COMPLETE

- Retry: FAILED → PENDING only; preserves `attemptCount`/`maxAttempts`; sets
  `nextAttemptAt=now`; never duplicates rows
- Cancel: PENDING → CANCELLED; SENT/SENDING rejected; CANCELLED idempotent
- Recover: reuses dispatcher stale-SENDING recovery; audits each changed row
- Fail-closed `NOTIFICATIONS` AuditEvent (`DELIVERY_RETRIED` /
  `DELIVERY_CANCELLED` / `DELIVERY_RECOVERED`)
- Detail Retry/Cancel buttons + list Recover control with confirms
- CSV export deferred (not a v1 blocker)

### M4 — Extra SMS gateway (optional) · ❌ Not started

- Second provider behind `lib/providers/sms`
- Docs closeout

---

## 5. Migration requirements

| Milestone | Migration? |
|-----------|------------|
| M1–M3 | **No** |
| M4 | **No** (provider interface) |

---

## 6. Risks

| Risk | Mitigation |
|------|------------|
| PII leak | Masked destinations; scrubbed errors; allowlisted vars |
| Retry storms | FAILED→PENDING only; honor maxAttempts; no attemptCount reset |
| Cancel races | `updateMany` status guards; never cancel SENDING/SENT |
| Attempt history incomplete | Synthetic from `attemptCount` + latest error (documented) |

---

## 7. Order

```
1. ✅ M1 — read APIs
2. ✅ M2 — admin UI
3. ✅ M3 — retry/cancel/recover + audit
4. M4 — optional second SMS provider + docs closeout
```

---

## 8. READY?

**M1–M3 COMPLETE.**  
**READY for M4** after explicit kickoff (no migration; provider-only).
