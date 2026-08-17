# Incident — Cron routes blocked by session middleware

> **Severity:** High (silent delivery failure)  
> **Status:** Fixed in codebase (2026-07-31); **production catch-up still required**  
> **Discovered during:** Ticket SLA (ADR-044) sweep testing  
> **This is not an SLA feature change** — SLA work only exposed a pre-existing bug.

---

## What broke

`middleware.ts` redirected unauthenticated requests to `/login` unless the
path was on a public allowlist (`/api/auth`, `/api/health`, marketing paths,
`/api/website/*`, …).

**`/api/cron/*` was never allowlisted.** Host crontab calls
`POST /api/cron/notifications/dispatch` with only a `Authorization: Bearer
$CRON_SECRET` header (no session cookie). Middleware redirected those calls
to `/login` **before** the route handler could validate `CRON_SECRET` and run
`processDispatchBatch()`.

From the cron’s point of view this looks like “success” if the HTTP client
follows redirects and gets a 200 login page, or a non-JSON body — either way
**no queue claim/send ran**.

Manual SUPER_ADMIN dispatch (`/api/admin/notifications/dispatch` and related
UI) uses a logged-in session, so it was **unaffected**.

---

## Timeline

| When | What |
|------|------|
| **2026-07-15** | Session redirect for non-public paths introduced (`a9d329e`) |
| **2026-07-16** | `POST /api/cron/notifications/dispatch` shipped (N4, `2f271b8`) — already behind the redirect |
| 2026-07-19 | `/api/health` explicitly allowlisted; cron still not |
| **2026-07-31** | Discovered while testing `POST /api/cron/tickets/sla-sweep` (ADR-044) — same middleware path |
| **2026-07-31** | Fix: allowlist `pathname.startsWith("/api/cron/")` in `middleware.ts` |

Git blame confirms the cron allowlist did **not** exist before the 2026-07-31
fix; the redirect behavior predated the SLA feature.

---

## Impact

- Host-crontab-triggered **SMS/EMAIL notification dispatch** likely failed
  silently from N4 ship until the middleware fix is **deployed** to production.
- In-app notifications created at emit time were still written; only async
  channel dispatch via cron was at risk.
- Ticket SLA sweep cron would have hit the same wall until the fix.

---

## Fix

In `middleware.ts`, before the login redirect:

```ts
// Cron endpoints authenticate via CRON_SECRET bearer (ADR-021 / ADR-044).
if (pathname.startsWith("/api/cron/")) {
  return NextResponse.next();
}
```

Route handlers still enforce `CRON_SECRET` (401 if missing/wrong). No session
bypass of business APIs.

Crontab entries (both every 2 minutes) live in `deploy/remote-bootstrap.sh`
and `docs/ops/production-docker-deploy-finglish.md`:

- `POST /api/cron/notifications/dispatch`
- `POST /api/cron/tickets/sla-sweep`
- `POST /api/cron/website/schedule` (blog/page scheduled publish; added 2026-08-17)

---

## Action required (production owner)

1. **Deploy** the middleware allowlist to production.
2. Confirm crontab still hits both endpoints with `Authorization: Bearer
   $CRON_SECRET` (see `deploy/remote-bootstrap.sh`).
3. Smoke-test from the VPS:
   ```bash
   curl -sS -o /tmp/dispatch.json -w "%{http_code}" -X POST \
     -H "Authorization: Bearer $CRON_SECRET" \
     https://your-domain.com/api/cron/notifications/dispatch
   # Expect HTTP 200 and JSON stats — not an HTML login page.
   ```
4. Check for a **backlog** of `NotificationDelivery` rows stuck in `PENDING`
   (or retryable `FAILED`). If present, run a **manual SUPER_ADMIN catch-up
   dispatch** (or several cron cycles) until the queue drains.
5. Do **not** treat this as fixed merely because local SLA tests passed —
   production must be verified after deploy.

---

## Related

- ADR-021 — N4 async delivery / cron
- ADR-044 — Ticket SLA sweep cron (sibling endpoint)
- Ops: `docs/ops/production-docker-vps-plan.md`, `docs/ops/production-docker-deploy-finglish.md`
