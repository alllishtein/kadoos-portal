# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`, `architecture-decisions.md`.

**Last updated:** 2026-07-16  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`  
**Notifications:** **COMPLETE (N1–N4)** — production-ready; N4b deferred

---

## 1. What This Project Is

Full-stack rebuild of Kadoos Engineering Group’s WordPress CRM/portal. The **notifications platform is fully shipped**: emit (N1–N3) + async delivery (N4) across tickets, recruitment, finance, and Daily Operations.

---

## 2. Notifications architecture (stable — do not extend without approval)

```
lib/services/notifications/          # platform + safe-emit + dispatch/
lib/providers/sms/                   # console + melipayamak
lib/providers/email/                 # console + smtp (nodemailer)
lib/services/tickets/notify.ts
lib/services/recruitment/notify.ts
lib/services/financial/notify.ts
lib/services/operations/notify.ts
```

| Layer | Pattern |
|-------|---------|
| **Emit** | Option A — domain TX commits first; `safeEmitNotification` after; fail-open |
| **Dispatch** | Async — claims `PENDING` SMS/EMAIL; raw destinations from `User`; never masked `destination` |

### Dispatch endpoints

| Endpoint | Auth |
|----------|------|
| `POST /api/admin/notifications/dispatch` | `SUPER_ADMIN` session |
| `POST /api/cron/notifications/dispatch` | `Bearer ${CRON_SECRET}` |

Body (optional): `{ "batchSize": 25, "channel": "SMS" | "EMAIL" | "ALL" }`  
Response: `{ claimed, sent, failed, retried, recovered, skipped, durationMs }`

### Domain emit coverage

| Module | Events |
|--------|--------|
| Tickets | `TICKET_*` |
| Recruitment | `RECRUITMENT_*` |
| Finance | `TRANSACTION_VOIDED` only |
| Ops | `MISSION_*`, `SITE_VISIT_*` |

### Production env (notifications)

`CRON_SECRET`, `DISPATCH_*`, `SMS_PROVIDER`, `MELIPAYAMAK_*`, `SMS_SENDER_NUMBER`, `SMTP_*`, `NOTIFICATIONS_*_ENABLED` — see `.env.example`.

---

## 3. Production deployment (notifications)

**Required:** `CRON_SECRET`, cron schedule, Melipayamak + SMTP credentials, one real SMS + one real email smoke test, staff `email` populated where EMAIL is expected.

**Recommended alerts:** FAILED count, stale `SENDING`, `PENDING` depth, dispatch duration.

**Not building now:** N4b dashboard, farazsms, ippanel — revisit only if ops needs them after staging/production-light metrics.

---

## 4. Next engineering priorities

Notifications are done. Return to **business features**:

1. **Payroll / accounting integration** ← recommended next
2. CRM enhancements
3. Reporting & analytics
4. Search / audit capabilities
5. Performance & observability (app-wide)

---

## 5. Rules for next session

1. **Do not** extend notifications (N4b, new events, schema) unless fixing a production bug or explicitly approved.
2. **Do not** modify domain `notify.ts` except bugfixes.
3. No schema changes without approval.
4. Commit only when asked.
5. Run staging/production-light first; collect real usage before building observability UI.

---

## 6. Verification scripts (local)

- `npx tsx scripts/verify-n4-dispatch.ts` — full dispatch pass
- `npx tsx scripts/verify-n4-retry.ts` — retry path samples
- `npx tsx scripts/verify-n4-console-email.ts` — console email sample
