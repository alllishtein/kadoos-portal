# Notifications N4b — Delivery Observability & Gateway Extensibility

> **Status:** COMPLETE (M1–M4) · Updated 2026-07-17  
> **Authority:** Post–Global Search M2; `docs/canon/project-spec.md`, `docs/canon/progress.md`,
> `docs/canon/handoff.md`, ADR-018…021  
> **Depends on:** Notifications N1–N4 (platform, domain emits, async dispatch,
> Melipayamak + SMTP providers, cron + SUPER_ADMIN manual batch)  
> **Do not:** Reopen N1–N4 contracts; index deliveries in Global Search;
> expose raw mobile/email; change Option A fail-open emit semantics

---

## 0. Executive verdict

| Question | Answer |
|----------|--------|
| Problem | SMS/EMAIL dispatch needs observability, safe queue ops, and optional multi-gateway SMS |
| Architecture | Read APIs + admin UI over `NotificationDelivery` + thin ops + provider-layer SMS selection |
| Migration required? | **No** for M1–M4 |
| M1–M4 status | **COMPLETE** |
| Deferred | Optional delivery CSV export |

---

## 1. Shipped

| Surface | Status |
|---------|--------|
| N1–N4 platform + dispatch + Melipayamak/SMTP | Complete |
| **N4b M1** delivery read APIs | **Complete** |
| **N4b M2** deliveries admin UI | **Complete** |
| **N4b M3** retry / cancel / recover + audit | **Complete** |
| **N4b M4** optional second SMS gateway (IPPanel/Faraz) + selection/fallback | **Complete** |

---

## 2. ACL

SUPER_ADMIN only for delivery list/summary/detail/ops. Masked destinations; no raw payload in UI.

---

## 3. Surfaces

| Surface | Status |
|---------|--------|
| Delivery list / summary / detail APIs + UI | ✅ |
| Retry / cancel / recover + AuditEvent | ✅ |
| `SMS_PROVIDER` + optional `SMS_PROVIDER_FALLBACK` | ✅ |
| IPPanel / Faraz SMS provider (`ippanel` / `farazsms`) | ✅ |
| Optional CSV export | Deferred |

---

## 4. Milestones

### M1–M3 · ✅ COMPLETE

(See prior notes: observability APIs, admin UI, retry/cancel/recover + audit.)

### M4 — Extra SMS gateway · ✅ COMPLETE

- Secondary provider: `lib/providers/sms/ippanel.ts` (`SMS_PROVIDER=ippanel|farazsms`)
- Selection remains env-driven via `getSmsProvider()` — dispatch/OTP call sites unchanged
- Optional transient fallback via `SMS_PROVIDER_FALLBACK` (`createFallbackSmsProvider`)
- Delivery detail shows non-secret SMS config (`primary` / `fallback` / `active`)
- No migrations; Melipayamak + console remain fully supported
- Docs closeout: N4b marked COMPLETE across living product docs

---

## 5. SMS provider env (M4)

| Variable | Role |
|----------|------|
| `SMS_PROVIDER` | Primary: `console` (default), `melipayamak`, `ippanel`, `farazsms` |
| `SMS_PROVIDER_FALLBACK` | Optional second id; used only on transient primary failures |
| `SMS_SENDER_NUMBER` | Shared sender for melipayamak / ippanel |
| `IPPANEL_API_KEY` / `FARAZSMS_API_KEY` | IPPanel AccessKey |
| `IPPANEL_API_URL` / `FARAZSMS_API_URL` | Optional API override |

Secrets never appear in UI or AuditEvent metadata.

---

## 6. Migration requirements

| Milestone | Migration? |
|-----------|------------|
| M1–M4 | **No** |

---

## 7. Order

```
1. ✅ M1 — read APIs
2. ✅ M2 — admin UI
3. ✅ M3 — retry/cancel/recover + audit
4. ✅ M4 — optional second SMS provider + docs closeout
```

---

## 8. READY?

**Notifications N4b COMPLETE.**  
Optional follow-on: delivery CSV export (not a v1 blocker).
