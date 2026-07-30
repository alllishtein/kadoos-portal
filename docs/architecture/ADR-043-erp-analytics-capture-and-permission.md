# ADR-043 — ERP analytics page capture enrichment + `analytics.read`

**Status:** Accepted (capture + API + `/admin/analytics` UI shipped)  
**Date:** 2026-07-30  
**Scope:** Enriched `WebsiteAnalyticsEvent` capture, consent-gated visitor
cookie, ERP analytics aggregation API + page, Configurable RBAC `analytics.read`  
**Related:** ADR-035 (website CX / analytics), ADR-037 (RBAC), ADR-042
(dashboard today’s activity), ADR-025/026 (composition / charts)

## Context

ADR-042 composed today’s page views from existing `WebsiteAnalyticsEvent` rows.
A full ERP analytics page (`/admin/analytics`) needs unique visitors, traffic
source, device/browser, date-range trends (views + signups + tickets), and a
dedicated permission — without a second analytics warehouse.

ADR-035 originally stated anonymous engagement uses **localStorage /
sessionStorage only — no consent cookies**. Product now requires a durable
**visitor cookie** for unique-visitor metrics, which must be consent-gated.
That is an explicit legal-surface change, not a silent ADR-035 amendment.

## Decision

### 1. Additive schema on `WebsiteAnalyticsEvent`

Nullable columns only (no renames/removals of `path`, `eventType`,
`sessionHash`, `ipHash`, `occurredAt`, …):

| Column | Purpose |
|--------|---------|
| `visitorHash` | HMAC of consent-gated visitor cookie value |
| `userAgent` | Raw `User-Agent` from collect **request header** |
| `referrer` | Client-supplied `document.referrer` (optional) |
| `utmSource` / `utmMedium` / `utmCampaign` | Optional UTM params from client |
| `trafficSource` | Ingest-time bucket: `direct` \| `utm:<source>` \| `referral:<host>` \| `unknown` |

**Attribution choice:** keep raw UTM + referrer **and** persist a normalized
`trafficSource` at write time for efficient `groupBy`. Device/browser are
**not** stored as coarse columns; they are classified from raw `userAgent` at
query time.

### 2. Consent-gated visitor cookie (changes ADR-035 stance)

No CMP existed in the codebase. Minimal mechanism:

- `POST /api/website/analytics/consent` with `{ granted: boolean }`
- Cookies:
  - `kds_ax_consent=granted` (JS-readable; banner can detect state later)
  - `kds_vid` (HttpOnly opaque random id; set only when granted)
- Collect persists `visitorHash` **only** when consent cookie is granted and
  `kds_vid` is present; value is **HMAC-SHA256** with `AUTH_SECRET` pepper
  before storage. Client-supplied `visitorHash` / `userAgent` body fields are
  ignored for persistence.
- Without consent: events still record (path, referrer, UTMs, UA, ipHash,
  sessionHash) but `visitorHash` stays null.

This **supersedes ADR-035’s “no consent cookies” rule for analytics identity
only**. Other CX personalization may remain localStorage-only until revisited.

### 3. Collect contract

`POST /api/website/analytics/collect` accepts optional `referrer` and UTM
fields. Server derives `userAgent` from headers and `visitorHash` from
cookies. Beacon sends credentials so cookies accompany collect.

### 4. Permission + Option A ACL

- Catalog key: **`analytics.read`** (group `platform`).
- Default grant: **SUPER_ADMIN** only (`ALL_PERMISSION_KEYS`). No other legacy
  pack auto-grant; admins assign via AppRole matrix (ADR-037).
- Site-feature map: included under `website` so feature toggles can strip it
  for non–super-admin actors.
- **Option A:** holding `analytics.read` unlocks the full ERP analytics
  payload — page views, unique visitors, **org-wide** signups, **org-wide**
  ticket creates — without per-metric nulling. (Dashboard Today’s Activity
  widget remains ADR-042 composed ACL.)

### 5. Aggregation API (UI later)

- Service: `lib/services/analytics/`
- `GET /api/admin/analytics?preset=today|7d|30d|custom&from=&to=`
- Range cap: **36 months** (finance-report discipline).
- Returns totals, trend (hour if single day / day otherwise), top pages,
  traffic sources, device/browser breakdowns.

### 6. Raw UA retention debt

Raw `userAgent` is PII-adjacent. **Accepted debt:** document now; do **not**
implement retention/purge/anonymization in this step. Candidate for a future
ops ADR (TTL, hash-after-N-days, or coarse-only storage).

## Consequences

- Historical rows lack new columns → unique/source/device series are
  forward-looking until traffic accumulates post-deploy.
- Unique visitors under-count until visitors grant consent.
- ERP page `/admin/analytics` (nav «تحلیل‌ها», `analytics.read`) is shipped.
- CMS `/admin/website/analytics` remains Website-CMS ACL and unchanged in role.

## Verification

- Additive migration `20260730200000_website_analytics_enrichment`
- `tsc --noEmit`, eslint, `npm run build`
- Permission present in catalog; SUPER_ADMIN resolves it via full catalog
