# Self-hosted SMTP setup (VPS Postfix / MTA relay)

**Audience:** operators deploying production email for notification dispatch (ADR-021 / N4).  
**App contract:** generic nodemailer transport via `SMTP_*` env vars — no Zoho, Gmail, or third-party ESP APIs.  
**Verify script:** `npx tsx scripts/verify-email-smtp.ts <to@example.com>` (manual only; not CI/cron).

This guide covers running a local or private SMTP relay on the same VPS (or a sibling host) so the portal can send notification email. It does **not** change dispatch claim/send semantics (`PENDING → SENDING → SENT/FAILED`).

---

## 1) Minimum Postfix (or generic MTA) layout

Goal: the app connects to an SMTP listener and submits mail with `SMTP_FROM` as the envelope/from identity.

### Option A — App and MTA on the same host (recommended start)

1. Install Postfix (or another MTA) on the VPS.
2. Configure it to **listen on `127.0.0.1:25`** (or another loopback port) so only local processes can submit.
3. Allow the app / Docker network to reach that listener. With **UFW active** (`default deny incoming`), host loopback can reach Postfix while containers time out — allow RFC1918 → port 25 only (not `Anywhere`):

   ```bash
   ufw allow from 172.16.0.0/12 to any port 25 proto tcp comment 'docker-to-postfix'
   ufw allow from 10.0.0.0/8 to any port 25 proto tcp comment 'docker-to-postfix'
   ufw reload
   ```

   Prefer `SMTP_HOST=<compose bridge gateway>` (often `172.18.0.1`, discover with `ip route` inside the app container). `host.docker.internal` via `extra_hosts: host-gateway` may resolve to `docker0` (`172.17.0.1`) which is the wrong bridge for compose apps — do not rely on it alone. Idempotent installer: `deploy/setup-vps-postfix.sh`. Do not expose port 25 to the public internet unless you know what you are doing.
4. For a trusted local submitter, **no SMTP AUTH** is fine: leave `SMTP_USER` / `SMTP_PASS` empty in the app env.
5. Keep TLS off for a plain loopback / Docker→host relay: `SMTP_SECURE=false`, `SMTP_REQUIRE_TLS=false`, and usually `SMTP_IGNORE_TLS=true` (Ubuntu Postfix often advertises STARTTLS with a self-signed cert; nodemailer then fails with `self-signed certificate`). Alternatively set `SMTP_TLS_REJECT_UNAUTHORIZED=false`, or on the MTA: `postconf -e 'smtpd_tls_security_level = none'`.

Example app env for localhost relay:

```env
SMTP_HOST="127.0.0.1"
SMTP_PORT="25"
SMTP_SECURE="false"
SMTP_REQUIRE_TLS="false"
SMTP_IGNORE_TLS="true"
SMTP_USER=""
SMTP_PASS=""
SMTP_FROM="noreply@your-domain.com"
```

### Option B — App on a different host; MTA on the mail VPS

1. Listen on a private interface or require **submission on 587 with AUTH** (SASL).
2. Prefer STARTTLS on 587 for any non-loopback path: `SMTP_SECURE=false`, `SMTP_REQUIRE_TLS=true`, plus non-empty `SMTP_USER` / `SMTP_PASS`.
3. Firewall: allow only the app host (or private VPC) to reach 587; do not open open-relay on the public internet.

Example app env for authenticated submission:

```env
SMTP_HOST="mail.your-domain.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_REQUIRE_TLS="true"
SMTP_USER="portal-relay"
SMTP_PASS="..."
SMTP_FROM="noreply@your-domain.com"
```

### Implicit TLS (465)

If the MTA offers SMTPS on 465:

```env
SMTP_PORT="465"
SMTP_SECURE="true"
SMTP_REQUIRE_TLS="false"
```

(`SMTP_SECURE=true` means TLS from connect; `SMTP_REQUIRE_TLS` is for STARTTLS upgrade on non-secure ports.)

---

## 2) DNS for deliverability

Set these for the **domain used in `SMTP_FROM`** (and the IP that actually sends outbound SMTP).

| Record | Purpose | Notes |
|--------|---------|--------|
| **SPF** (`TXT` on the apex or sending domain) | Authorize which hosts may send mail for the domain | Example: `v=spf1 ip4:YOUR.VPS.IP -all` (tighten after you know the exact sending IP / smart host) |
| **DKIM** (`TXT` under a selector, e.g. `default._domainkey`) | Cryptographic signature of message headers/body | Generate a keypair on the VPS; publish the public key as TXT; configure OpenDKIM (or equivalent) to sign mail from Postfix |
| **DMARC** (`TXT` on `_dmarc.your-domain.com`) | Policy + reporting for SPF/DKIM alignment | Start with `v=DMARC1; p=none; rua=mailto:dmarc@your-domain.com` to **monitor** before `p=quarantine` / `p=reject` |
| **PTR / reverse DNS** | Maps the VPS sending IP back to a hostname matching the mail identity | Almost always requires a **ticket to the VPS/hosting provider**; forward A/AAAA for that hostname should match the same IP |

Mismatch between PTR, HELO/EHLO hostname, and From-domain is a common spam-filter trigger even when SPF/DKIM look correct.

---

## 3) Risks and limitations

- **New / low-reputation IPs** are frequently flagged or deferred by Gmail, Outlook, and Yahoo even with correct SPF/DKIM/DMARC until the IP builds sending history. Expect early messages to land in spam or be delayed.
- **Outbound port 25** is blocked by default on many VPS providers. You often must request it opened, or submit via the provider’s own SMTP smart host on 587/465.
- Start with **low volume**, watch bounces and complaint rates, and keep DMARC at `p=none` until reports look healthy.
- If deliverability stays poor after DNS is correct, a common middle ground is: keep Postfix for local submission, but relay outbound through a **reputable smart host** (including your VPS provider’s SMTP relay, if offered) instead of direct MX delivery from a cold IP.
- Self-hosting does **not** replace inbox-provider reputation systems; it only gives you transport control.

---

## 4) Exact `.env` values for this app

Names match `.env.example` / `.env.production.example`. Do not invent alternate keys.

| Variable | Required? | Role |
|----------|-----------|------|
| `SMTP_HOST` | **Yes** (to enable SMTP; empty → console provider) | Relay hostname or IP |
| `SMTP_PORT` | No (default `587`) | `25` local plain, `587` STARTTLS, `465` SMTPS |
| `SMTP_SECURE` | No (default `false`) | `true` only for implicit TLS (typically 465) |
| `SMTP_REQUIRE_TLS` | No (default `false`) | `true` to fail if STARTTLS is unavailable (use for non-loopback 587) |
| `SMTP_IGNORE_TLS` | No (default `false`) | `true` for plain local relays when the MTA advertises snakeoil STARTTLS |
| `SMTP_TLS_REJECT_UNAUTHORIZED` | No (default `true`) | `false` only if you must use STARTTLS with a private/self-signed cert |
| `SMTP_USER` | No | Set for AUTH; **leave empty** for unauthenticated local relay |
| `SMTP_PASS` | No | Pair with `SMTP_USER`; ignored when user is empty |
| `SMTP_FROM` | Recommended | Envelope/from address; should align with SPF/DKIM domain |

Also ensure notification dispatch is enabled in production (`DISPATCH_ENABLED`, `CRON_SECRET`, channel flags) per N4 ops docs — SMTP only affects the email transport layer.

### Manual verification

```bash
# From the app host, with production-like SMTP_* loaded (e.g. dotenv / .env.production):
npx tsx scripts/verify-email-smtp.ts you@example.com
# or:
TEST_EMAIL_TO=you@example.com npx tsx scripts/verify-email-smtp.ts
```

The script prints pass/fail and the raw SMTP response. It is an ops tool only — not imported by app code and not run by CI or cron.

Related N4 scripts (dispatch/retry/console) remain separate: `scripts/verify-n4-*.ts`.
