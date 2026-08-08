# Kadoos Portal v1.1 — Public Website Design Sprint

> **Status:** Planning only — awaiting approval before implementation  
> **Product:** Kadoos Engineering Group — public-facing marketing website  
> **Companion facts:** `docs/canon/master-project-handoff.md` (v1.0.0 freeze) · `docs/canon/project-dna.md`  
> **Architecture constraint:** ERP/CRM core is **frozen**. This document designs presentation and information architecture only.  
> **Date:** 2026-07-18

| Field | Value |
|-------|--------|
| **Release target** | v1.1.0 (Website phase) |
| **Locale** | Persian (`fa-IR`), RTL |
| **Visual base** | Existing blueprint design system (ADR-015) — extend, do not replace |
| **Existing public surfaces (keep)** | `/login`, `/cooperate/**`, `(public)` layout, OTP auth APIs |
| **Non-goals** | No schema, no new auth, no service redesign, no production UI code in this sprint |

---

## Document purpose

This sprint defines how a modern engineering-company website wraps the existing ERP/CRM without visitors feeling they have entered an internal operations system.

The ERP remains the **internal engine**.  
The Website becomes the **public face**.

Implementation begins only after explicit approval of this document.

---

# 1. Website Vision

## 1.1 Role of the Website

The Website is the public digital presence of **گروه مهندسین کادوس (Kadoos Engineering Group)**.

It exists to:

- Introduce the company, capabilities, and credibility to strangers
- Showcase selected work, certificates, and professional identity
- Attract cooperating engineers and talent into the existing recruitment flow
- Provide contact, FAQ, news, and downloadable public materials
- Route authenticated staff and partners into the ERP without exposing ERP chrome on marketing pages

It does **not** exist to operate finance, payroll, missions, tickets, or admin workflows. Those remain inside `(app)`.

## 1.2 How it differs from the ERP

| Dimension | Public Website | Internal ERP / CRM |
|-----------|----------------|--------------------|
| Audience | Visitors, clients, candidates, partners | Staff, operators, accountants, inspectors, employees |
| Goal | Trust, clarity, conversion | Correct operations under ACL |
| Tone | Engineering company brand story | Operational blueprint workspace |
| Data | Curated, publishable content | Authoritative business records |
| Auth | Optional until gated actions | Required for almost everything |
| Layout | Marketing chrome (nav, hero, sections, footer) | Sidebar + header + role dashboards |
| Failure mode | Wrong story / weak SEO | Wrong money / wrong permission / half-applied workflow |

Visitors must never land on a page that looks like an ERP shell (sidebar of tickets/finance/payroll). Authenticated users may deep-link into ERP after login; that transition should feel intentional (“ورود به پرتال”), not accidental.

## 1.3 Relationship chain

```text
Visitor
  ↓
Marketing Website          ← brand, services, projects, careers, content
  ↓
Authentication (OTP)       ← existing Auth.js + /login — unchanged
  ↓
ERP / CRM workspace        ← (app) modules — frozen architecture
```

### Behavioral rules

1. **Anonymous browsing** of marketing pages requires no session.
2. **Cooperation apply** continues to use the existing `/cooperate` wizard; OTP gate stays as implemented (callbackUrl-safe return).
3. **Staff / employee / engineer login** uses existing `/login` → role-appropriate dashboard / portal routes.
4. The Website may **link to** ERP entry points; it must not **reimplement** ERP screens.
5. Middleware continues to protect `(app)` only; marketing routes stay public.

## 1.4 Brand promise on the public surface

The first impression should read as:

> A serious Iranian engineering firm with technical precision — not a SaaS product login page.

Today, `/` redirects to `/login`, and the public footer still says “INTERNAL PORTAL”. v1.1 reverses that: the default public entry is a company home; login and cooperate become *destinations within* the site, not the whole site.

---

# 2. Information Architecture

## 2.1 Sitemap (proposed)

```text
/                         Home
/about                    About the company
/services                 Services index
/services/[slug]          Service detail
/projects                 Public project portfolio (curated)
/projects/[slug]          Project detail
/careers                  Careers hub (talent marketing)
/cooperate                Cooperation / recruitment hub        ← EXISTING
/cooperate/[discipline]   Discipline application wizard        ← EXISTING
/cooperate/thanks         Submission thank-you                 ← EXISTING
/blog                     Blog index
/blog/[slug]              Blog article
/news                     News index
/news/[slug]              News article
/faq                      FAQ
/contact                  Contact
/certificates             Certificates & licenses
/gallery                  Photo / media gallery
/downloads                Public downloads (brochures, forms)
/search                   Public site search (content only)
/login                    OTP login                            ← EXISTING
/privacy                  Privacy notice (lightweight)
/terms                    Terms of use (lightweight)
```

Optional later (not Phase 1–4 required):

```text
/clients                  Selected clients / partners (logo wall)
/process                  How we work (methodology)
/locations                Offices / coverage
```

## 2.2 Page definitions

For each page: purpose, audience, primary CTA, required content, future integrations.

### Home — `/`

| | |
|--|--|
| **Purpose** | Brand-first first viewport; orient visitors; route to Services, Projects, Careers, Contact |
| **Audience** | All first-time visitors |
| **Main CTA** | Primary: «مشاهده خدمات» → `/services` · Secondary: «درخواست همکاری» → `/careers` or `/cooperate` · Tertiary: «ورود به پرتال» → `/login` |
| **Required content** | Brand hero, short CMS intro strip (`intro.description`), CTA group, one dominant visual, services capability strip, featured projects teaser, careers/recruitment CTA, trust/stats strip (editorial, not ERP KPIs). Lean home: no gallery / why / FAQ / news / final CTA / personalization band on `/` (CMS keys retained). |
| **Future integrations** | CMS hero/featured project picks; optional news ticker from News module (not currently on home) |

### About — `/about`

| | |
|--|--|
| **Purpose** | Company story, values, holding structure at a high level, leadership narrative |
| **Audience** | Clients, partners, candidates evaluating trust |
| **Main CTA** | «تماس با ما» → `/contact` |
| **Required content** | Mission, history timeline, organizational overview (public-safe), values, team/leadership (optional photos), link to Certificates |
| **Future integrations** | CMS-editable timeline and team bios |

### Services — `/services` + `/services/[slug]`

| | |
|--|--|
| **Purpose** | Explain what Kadoos delivers (disciplines / engineering offerings) |
| **Audience** | Prospective clients and cooperating specialists |
| **Main CTA** | Index: «مشاوره / تماس» → `/contact` · Detail: discipline-specific CTA (contact or cooperate) |
| **Required content** | Service cards (title, short abstract, icon/line motif); detail: scope, deliverables, typical clients, related projects, FAQ anchors |
| **Future integrations** | CMS services; soft link to *public* project portfolio by tag — **not** a direct dump of ERP `Project` rows |

### Projects — `/projects` + `/projects/[slug]`

| | |
|--|--|
| **Purpose** | Curated public portfolio of completed / showcase work |
| **Audience** | Clients and partners evaluating capability |
| **Main CTA** | «مشاهده جزئیات» · Detail: «درخواست مشابه» → `/contact` |
| **Required content** | Filters (discipline, year, location — editorial), gallery, description, outcomes (public-safe), related services |
| **Future integrations** | Dedicated **Website Project / Portfolio** content — may *optionally* soft-reference an internal ERP `Project` id later for ops correlation, but must **never** treat CRM `Project` (codes, zones, assignments) as the public portfolio model |

### Careers — `/careers`

| | |
|--|--|
| **Purpose** | Talent marketing layer before the operational cooperate wizard |
| **Audience** | Engineers seeking cooperation |
| **Main CTA** | «شروع درخواست همکاری» → `/cooperate` |
| **Required content** | Why join/cooperate, open discipline highlights, process overview (apply → review → interview), FAQ teaser, link into existing hub |
| **Future integrations** | CMS job blurbs; still submits through existing Recruitment services |

### Cooperation — `/cooperate/**` (EXISTING — do not redesign)

| | |
|--|--|
| **Purpose** | Operational application capture (draft wizard, files, OTP-gated submit) |
| **Audience** | Applicants |
| **Main CTA** | Complete / submit application (existing) |
| **Required content** | Keep DisciplineHub + wizard + thanks as shipped; wrap with marketing nav/footer only |
| **Future integrations** | None that change service/ACL behavior; optional UX chrome polish only |

### Blog — `/blog` + `/blog/[slug]`

| | |
|--|--|
| **Purpose** | Long-form technical/company thought leadership |
| **Audience** | Engineers, clients, SEO discovery |
| **Main CTA** | Read article · related: Careers / Contact |
| **Required content** | Title, author, Jalali publish date, body, tags, related posts |
| **Future integrations** | CMS posts; optional notify subscribers later (not v1.1) |

### News — `/news` + `/news/[slug]`

| | |
|--|--|
| **Purpose** | Short company announcements (wins, events, policy notes) |
| **Audience** | Clients, partners, staff (public subset) |
| **Main CTA** | Read more · optional Contact |
| **Required content** | Headline, date, summary, body, optional media |
| **Future integrations** | CMS news; **distinct** from in-app Notifications (ERP alerts stay private) |

### FAQ — `/faq`

| | |
|--|--|
| **Purpose** | Reduce contact load; clarify cooperation and company basics |
| **Audience** | Visitors and applicants |
| **Main CTA** | Unresolved → `/contact` or `/cooperate` |
| **Required content** | Grouped accordion (همکاری، پروژه‌ها، تماس، پرتال) |
| **Future integrations** | CMS FAQ entries |

### Contact — `/contact`

| | |
|--|--|
| **Purpose** | Public inquiry channel |
| **Audience** | Clients and partners |
| **Main CTA** | Submit inquiry form |
| **Required content** | Address, phone, email, map embed (optional), office hours, form (name, mobile, subject, message) |
| **Future integrations** | Form → thin action → **new soft handoff** into Tickets or a lightweight inquiry queue *via services* (ADR later if needed). Until then, email/SMS notify + store inquiry content without inventing a second CRM org model. |

### Certificates — `/certificates`

| | |
|--|--|
| **Purpose** | Display licenses, memberships, quality credentials |
| **Audience** | Clients requiring due diligence |
| **Main CTA** | Download PDF (public assets) · Contact for verification |
| **Required content** | Certificate cards with issuer, validity, image/PDF |
| **Future integrations** | CMS media; public storage path for *marketing* assets (separate from private recruitment resumes) |

### Gallery — `/gallery`

| | |
|--|--|
| **Purpose** | Visual proof of sites, workshops, events |
| **Audience** | All visitors |
| **Main CTA** | Open lightbox · link to related Project |
| **Required content** | Albums or tagged grid; captions; alt text |
| **Future integrations** | CMS media library |

### Downloads — `/downloads`

| | |
|--|--|
| **Purpose** | Public files (brochure, capability statement, blank forms that are intentionally public) |
| **Audience** | Clients and candidates |
| **Main CTA** | Download |
| **Required content** | File title, type, size, Jalali updated date |
| **Future integrations** | CMS files; **never** expose private storage roots used by payslips/resumes |

### Search — `/search` (public)

| | |
|--|--|
| **Purpose** | Find marketing content (pages, blog, news, projects, FAQ) |
| **Audience** | Visitors |
| **Main CTA** | Open result |
| **Required content** | Query input, result list with type labels |
| **Future integrations** | Public content index only. **Do not** reuse authenticated ERP federated search (`/api/search` + domain ACL adapters) for anonymous visitors — that API is an ERP discovery tool |

### Login — `/login` (EXISTING — do not redesign)

| | |
|--|--|
| **Purpose** | OTP identity for staff and external engineers |
| **Audience** | Authenticated users entering ERP |
| **Main CTA** | Request OTP → Verify → session |
| **Required content** | Keep `LoginForm` behavior; restyle chrome only if needed for marketing layout consistency |
| **Future integrations** | Same Auth.js + OTP endpoints |

### Privacy / Terms — `/privacy`, `/terms`

| | |
|--|--|
| **Purpose** | Legal baseline for contact/cooperate data collection |
| **Audience** | All visitors submitting forms |
| **Main CTA** | Acknowledge / return Home |
| **Required content** | Short Persian legal copy; link from footer and forms |
| **Future integrations** | CMS legal pages |

---

# 3. Navigation Structure

## 3.1 Header (marketing)

**Principles**

- Brand name is a hero-level signal on Home; in header it remains the primary wordmark (گروه مهندسین کادوس) with mono eyebrow `// KADOOS ENG`
- Header is marketing chrome, not ERP chrome — no ticket/finance/payroll links
- Prefer calm hairline borders and blueprint tokens over card-heavy SaaS bars

### Desktop header (≥ `lg`)

| Zone | Content |
|------|---------|
| Start (RTL right) | Wordmark → `/` |
| Center | Primary nav: درباره ما · خدمات · پروژه‌ها · فرصت‌ها · اخبار · تماس |
| End (RTL left) | Icon button: جستجو · Text link: همکاری با ما → `/careers` or `/cooperate` · Button: ورود → `/login` · If session: «پرتال» / user menu |

Primary nav may use a compact “بیشتر” dropdown for: وبلاگ، گواهینامه‌ها، گالری، دانلودها، پرسش‌های متداول — to keep the bar scannable.

### Sticky behavior

- Header becomes compact sticky after scroll past hero
- No floating promo badges over hero media

## 3.2 Mobile navigation (`< lg`)

- Hamburger / sheet drawer from the start edge (RTL-aware)
- Full primary + secondary links
- Persistent bottom or drawer CTAs: همکاری · ورود
- Search opens a full-screen overlay (marketing content only)

## 3.3 Footer

Four columns (collapse to stacked on mobile):

1. **Brand** — short company line + mono project code motif  
2. **شرکت** — About, Services, Projects, Certificates  
3. **فرصت‌ها و محتوا** — Careers, Blog, News, FAQ, Gallery, Downloads  
4. **ارتباط** — Contact details, Privacy, Terms, Login  

Footer must **not** say “INTERNAL PORTAL” as the primary identity. Prefer:

`KADOOS ENGINEERING GROUP — PUBLIC SITE`

with a quiet secondary link: «ورود به پرتال داخلی».

## 3.4 Quick links

- Home hero secondary CTA → Careers  
- Services detail → Related projects  
- Careers → `/cooperate`  
- FAQ unresolved → Contact  
- News/Blog article end → Contact / Careers  

## 3.5 Breadcrumbs

- Shown on all marketing pages except Home  
- Pattern: خانه / بخش / صفحه فعلی  
- Mono small labels allowed for technical section codes (e.g. `SVC`, `PRJ`) — keep sparse  

## 3.6 CTA buttons (system roles)

| Role | Usage |
|------|--------|
| **Primary (signal)** | One per viewport section max — conversion (cooperate, contact submit) |
| **Secondary (ink outline)** | Explore (services, projects) |
| **Ghost / text** | Tertiary (login, legal) |
| **Portal** | Distinct but restrained — authenticated entry to ERP |

Do not use rounded-full pill clusters or multi-layer glow shadows.

## 3.7 User menu (when authenticated on marketing pages)

Reuse existing session awareness lightly:

- Display name / mobile masked
- «ورود به داشبورد» → `/dashboard` (or role-safe default)
- «اعلان‌ها» → `/notifications` (ERP)
- «خروج»

Do not mount the full ERP sidebar on marketing layouts.

## 3.8 Search access

- Header magnifier → public content search overlay/page  
- Keyboard: optional `/` focus later; **do not** bind Ctrl/Cmd+K to ERP search on public pages (that palette is an authenticated workspace tool)

---

# 4. UX Flow

## 4.1 Primary visitor journey (talent)

```text
Visitor
  → Home (brand + trust)
  → Services (understand capabilities)
  → Projects (proof)
  → Careers (motivation)
  → Cooperate hub (existing)
  → Discipline wizard (existing)
  → OTP login if required (existing callbackUrl)
  → Submit → Thanks
  → Later: Login → limited EXTERNAL_USER surfaces / ticket replies
```

Recruiters continue review inside ERP `/admin/recruitment` — unchanged.

## 4.2 Client / partner journey

```text
Visitor
  → Home
  → About / Certificates
  → Services detail
  → Projects detail
  → Contact form
  → (future) inquiry handoff to CRM ticket via service
  → Optional Login only if they already have portal access
```

Clients should not be forced through recruitment.

## 4.3 Engineer (external cooperating) journey

```text
Home or Careers
  → Cooperate
  → Apply / continue draft
  → OTP
  → Thanks / status awareness via SMS/in-app (existing notifications)
  → Login → EXTERNAL_USER limited workspace (tickets/cooperate continuity)
```

## 4.4 Employee journey

```text
Bookmark / Login CTA
  → /login (OTP)
  → ERP (payslips, notifications, role tools)
```

Marketing pages are optional; employees are not the primary marketing audience.

## 4.5 Recruiter / HR / CRM staff journey

```text
Login
  → ERP dashboard
  → /admin/recruitment (review pipeline)
```

They may use the public Careers page only to QA copy; they do not manage applications on the Website.

## 4.6 Authenticated return from marketing

```text
Browsing /projects as logged-in staff
  → Header shows «پرتال»
  → Click → /dashboard
```

Session remains Auth.js JWT; no second identity system.

## 4.7 Journey principles

1. Marketing → Auth → ERP is a **funnel**, not a merge of UIs.  
2. Existing cooperate/login flows keep their steps and validations.  
3. Post-login `safeCallbackUrl` continues to prevent open redirects.  
4. Failure of SMS must not invent a new auth UX — keep OTP console/provider behavior.

---

# 5. Design Language

## 5.1 Relationship to ADR-015

The blueprint system is product identity for **both** Website and ERP.

| Surface | Expression |
|---------|------------|
| **ERP** | Dense sheet frames, sidebar workspace, operational density |
| **Website** | Same tokens and motifs, but **editorial spacing**, larger type hierarchy, full-bleed heroes, fewer rulers-in-chrome |

Do not invent a purple SaaS theme, cream-serif brochure look, or dark-mode-first marketing skin.

## 5.2 Tokens (extend existing)

Keep:

```text
--ink, --ink-soft, --blueprint, --blueprint-deep, --line, --paper, --paper-dim, --signal
--radius-sm / --radius-md (2px / 4px)
--hairline / --hairline-strong
fonts: Vazirmatn (sans) + JetBrains Mono (technical)
```

Website extensions (conceptual — implement later in CSS variables):

| Token idea | Role |
|------------|------|
| `--section-y` | Vertical rhythm for marketing sections (e.g. 4.5rem / 6rem / 8rem) |
| `--content-max` | Readable measure for prose (~65ch) |
| `--site-max` | Wide layout max (~1120–1280px) |
| `--hero-min` | First viewport min-height |
| `--motion-fast` / `--motion-med` | 180ms / 320ms easings |

## 5.3 Typography

| Level | Use | Notes |
|-------|-----|-------|
| Display | Home brand / rare section titles | Vazirmatn bold; brand must dominate headline on Home |
| H1 | Page title | One per page |
| H2 | Section titles | One job per section |
| H3 | Card/list titles | |
| Body | Prose | Comfortable RTL leading |
| Small / caption | Meta, Jalali dates | ink-soft |
| Mono eyebrow | `// SECTION` | Latin tracking; technical identity |

Avoid Inter/Roboto/Arial as brand fonts.

## 5.4 Spacing & sections

- One purpose per section: one H2 + one short supporting sentence + one content block  
- Prefer full-bleed **atmosphere** sections alternating paper / blueprint-grid deep panels  
- Avoid dashboard-like multi-widget first viewports  
- Hairline dividers instead of heavy card grids where possible  

## 5.5 Cards

**Default: no cards.**  
Cards allowed only when they are the interaction container (service pick, download row, blog teaser click target). If removing border/shadow/radius does not hurt understanding, do not use a card.

Hero: never cards.

## 5.6 Buttons

- Sharp radii (2–4px) matching ERP  
- Primary filled `signal` or solid `blueprint` depending on contrast on paper vs deep panels  
- Focus rings accessible; Persian labels  

## 5.7 Animations (2–3 intentional motions minimum)

1. **Hero grid drift** — reuse/adapt `.blueprint-grid-animated` subtly (slow, non-distracting)  
2. **Section reveal** — fade/translate-up once on scroll (respect `prefers-reduced-motion`)  
3. **Nav / underline** — hairline grow on hover for primary links  

Avoid particle noise, glow pulses, emoji.

## 5.8 Component patterns (definition only)

### Hero

- Full-bleed visual plane (photo of site/engineering context or deep blueprint field with real imagery overlay)  
- Brand dominant; one headline; one sentence; one CTA group  
- No stats strip, no floating badges, no inset media cards in first viewport  

### Statistics

- Below fold only  
- Editorial numbers (years, provinces, major projects) — **not** live ERP dashboard KPIs  
- Mono numerals optional  

### Testimonials

- Sparse quotes with name/role; hairline frame; no star-rating widgets  

### Timeline (About)

- Vertical RTL-friendly timeline with mono year markers  

### Project gallery

- Full-bleed or large grid; captions; lightbox; avoid collage clutter in hero  

### Blog cards

- Title, excerpt, Jalali date, tag — minimal chrome  

### FAQ

- Accordion with keyboard support; grouped headings  

### Contact forms

- Blueprint field styling consistent with login/cooperate forms  
- Clear validation messages in Persian  
- Link Privacy  

---

# 6. Content Strategy

Locale: **Persian primary**. English names (`nameEn`) optional in meta for SEO where useful.

## 6.1 Home

| Element | Guidance |
|---------|----------|
| **Headline** | Brand-led: company name as hero; short line on engineering excellence |
| **Sections** | Hero → Capabilities → Featured projects → Careers teaser → Certificates/trust → Contact CTA |
| **Hierarchy** | Brand > promise > proof > action |
| **Media** | One dominant site/engineering photograph or film still |
| **Icons** | Line / blueprint motifs; sparse |
| **CTA** | Services primary; Careers secondary; Login tertiary |
| **SEO** | Title: ثابت «مهندسین کادوس» در تب مرورگر؛ description و Open Graph همچنان صفحه‌محور |

## 6.2 About

| Element | Guidance |
|---------|----------|
| **Headline** | Who we are — engineering holding narrative |
| **Sections** | Story → Timeline → Values → Structure (public-safe) → Team (optional) |
| **Media** | Archive/office/site imagery |
| **CTA** | Contact |
| **SEO** | Brand + history keywords |

## 6.3 Services

| Element | Guidance |
|---------|----------|
| **Headline** | What we deliver |
| **Sections** | Index grid → Detail: scope, method, outcomes, related projects |
| **Icons** | Discipline glyphs (consistent set) |
| **CTA** | Contact / Cooperate by context |
| **SEO** | Per-service unique titles/slugs |

## 6.4 Projects

| Element | Guidance |
|---------|----------|
| **Headline** | Selected works |
| **Sections** | Filters → Grid → Detail story + gallery |
| **Media** | High-quality site photography (public-approved) |
| **CTA** | Contact for similar work |
| **SEO** | Project name + location + discipline |

## 6.5 Careers

| Element | Guidance |
|---------|----------|
| **Headline** | Collaborate with Kadoos |
| **Sections** | Why → Disciplines → Process → FAQ teaser → CTA to `/cooperate` |
| **CTA** | Start application |
| **SEO** | استخدام / همکاری مهندسی + disciplines |

## 6.6 Blog / News

| Element | Guidance |
|---------|----------|
| **Headline** | Insights vs announcements (keep genres distinct) |
| **Sections** | Index list → Article body |
| **CTA** | Soft: Careers / Contact |
| **SEO** | Evergreen blog vs time-bound news; canonical URLs; Jalali visible / ISO in metadata |

## 6.7 FAQ / Contact / Certificates / Gallery / Downloads

- FAQ: short answers; link out rather than duplicating long policy  
- Contact: single form job; show real channels  
- Certificates: verifiable filenames and dates  
- Gallery: alt text mandatory  
- Downloads: clear file purpose; no private HR packs  

## 6.8 Login / Cooperate (existing)

- Do not rewrite copy that encodes business rules  
- Optional surrounding intro line on Careers → Cooperate handoff only  

---

# 7. Future CMS Vision

**Vision only — no schema, no implementation.**

Goal: allow trusted staff (e.g. SUPER_ADMIN / a future `CONTENT_EDITOR` capability) to edit public content from inside the ERP shell without deploying code for every copy change.

## 7.1 Editable domains (conceptual)

| CMS area | What editors manage | Notes |
|----------|---------------------|-------|
| **Pages** | Home blocks, About sections, static pages | Versioning / draft / publish later |
| **Menus** | Header/footer link trees | Keep Login/Cooperate reserved system links |
| **Blog** | Posts, tags, authors | Public only |
| **News** | Announcements | Distinct from Notifications |
| **Projects (portfolio)** | Showcase entries, media, SEO | Soft optional link to ERP Project — never required |
| **Services** | Service pages and order | |
| **SEO** | Title, description, OG per entity | |
| **Media** | Public marketing assets | Separate store from private uploads |
| **Site settings** | Phone, address, social, default OG | |
| **FAQ / Downloads / Certificates / Gallery** | Respective collections | |

## 7.2 Editorial workflow (conceptual)

Draft → Review → Publish → (optional) Unpublish  

Jalali display dates; UTC storage consistent with product norms.

## 7.3 ERP placement (conceptual)

A future `/admin/website` (or similar) area composed like other admin modules:

- Thin UI  
- **New** `lib/services/website/` (or `cms/`) bounded context when approved by ADR  
- Does **not** absorb Recruitment/Finance/Payroll logic  

## 7.4 What CMS must never do

- Publish private resumes, payslips, or ticket attachments  
- Bypass recruitment services for applications  
- Expose ERP search adapters anonymously  
- Become a second authentication system  

---

# 8. Relationship with Existing ERP

## 8.1 Clear separation

```text
┌──────────────────────────────────────────────┐
│              PUBLIC WEBSITE                  │
│  Marketing IA · CMS content · public forms   │
│  Layout: marketing header/footer             │
└───────────────┬──────────────────────────────┘
                │ links / OTP / soft handoffs
┌───────────────▼──────────────────────────────┐
│           EXISTING SHARED EDGE               │
│  Auth.js OTP · middleware · safeCallbackUrl  │
└───────────────┬──────────────────────────────┘
                │
┌───────────────▼──────────────────────────────┐
│         INTERNAL ERP / CRM (frozen)          │
│  Services · Prisma · ACL · domain modules    │
│  Layout: sidebar workspace                   │
└──────────────────────────────────────────────┘
```

## 8.2 Module interaction map

| Existing module | Website interaction |
|-----------------|---------------------|
| **Authentication** | Reuse `/login` + OTP APIs unchanged. Marketing CTAs deep-link here. |
| **Recruitment** | Careers markets; `/cooperate` remains the capture UI; admin review stays in ERP. Website must call existing recruitment services/actions only. |
| **Projects (CRM)** | Internal ops entity. Public portfolio is a **different content concept**. Optional future soft reference only. |
| **News (Website)** | Public announcements. **Not** the Notifications inbox. |
| **Notifications** | Continue for applicants/staff after domain events; do not show ERP bell on anonymous marketing chrome. |
| **Tickets** | Future Contact inquiries may hand off via idempotent service (ADR when built). No ticket UI on marketing site. |
| **Search (ERP)** | Authenticated federated discovery — stay inside `(app)`. Public site search is content-only. |
| **Dashboard / Finance / Payroll / Ops / Audit / User Admin** | No public exposure. |
| **Future Customer Portal** | Likely authenticated `(app)` or dedicated portal routes — not marketing pages. Website only links “ورود به پرتال مشتریان” when that product exists. |

## 8.3 Layout route groups (implementation intent — later)

| Group | Role |
|-------|------|
| `(marketing)` or expanded `(public)` | Home, About, Services, … — marketing chrome |
| Existing `(public)/login` & `cooperate` | Keep functional; share marketing chrome |
| `(app)` | Unchanged ERP shell |

Root `/` should become Home (marketing), not a hard redirect to Login.

## 8.4 Data & storage boundary

- Marketing media: public-safe assets (CDN or `public/` / dedicated public provider)  
- Recruitment files / payslips: remain private storage + authenticated download ACL  
- Website presentation code must not import Prisma in client components (Sprint 4 rule still applies)

---

# 9. Suggested Development Roadmap

Each phase is independently deliverable and shippable behind feature flags or sequential merges. **No phase redesigns frozen ERP services.**

### Phase 1 — Foundation

**Deliverable:** Marketing shell + Home replaces login-as-homepage.

- Marketing layout (header, mobile nav, footer) extending blueprint tokens  
- Root `/` → Home  
- Login & Cooperate wrapped in marketing chrome without flow changes  
- Breadcrumb primitive  
- Basic SEO defaults (fixed document tab title `مهندسین کادوس`, OG defaults)  
- Remove “INTERNAL PORTAL” as public identity copy  

**Exit criteria:** Anonymous visitor sees a company home; can still login and apply.

### Phase 2 — Company core

- About  
- Services index + detail (static/MDX or typed content modules)  
- Projects portfolio index + detail (curated static content first)  

**Exit criteria:** Credible brochure site for sales conversations.

### Phase 3 — Stories & help

- Blog index + article  
- News index + article  
- FAQ  

**Exit criteria:** Content destinations for SEO and applicant education.

### Phase 4 — Conversion & trust

- Contact form (initial: email/SMS notify + persisted inquiry via a thin service — ADR if new context)  
- Certificates  
- Gallery  
- Downloads  
- Public content search  
- Privacy / Terms  
- SEO polish (sitemap, robots, per-page meta)  

**Exit criteria:** Full public presence; trust + lead capture.

### Phase 5 — CMS integration (future)

- ADR for Website/CMS bounded context  
- Admin editorial UI in ERP  
- Draft/publish for pages, services, portfolio, blog, news, menus, settings  
- Public media library  

**Exit criteria:** Non-engineers can update site content safely.

### Parallel non-blocking (from v1.0 deferred list)

- Dashboard chart rendering, Search M3, etc. remain separate workstreams and must not block Website phases.

---

# 10. Risks

## 10.1 Architectural risks

| Risk | Why it matters | Mitigation |
|------|----------------|------------|
| Treating ERP `Project` as portfolio | Leaks internal codes/zones/assignments; wrong model | Separate public portfolio content |
| Reusing ERP `/api/search` publicly | ACL / data leak | Dedicated public content search |
| Second auth system | Breaks OTP product lock-in (ADR-013) | Only Auth.js OTP |
| Business rules in marketing React | Diverges from services | Forms call existing/new services |
| Coupling Website to Prisma in pages | Bypasses ACL & client bundle rules | Services only; type-only constants on client |
| Contact form creating ad-hoc DB writes in actions | Half-applied, no audit story | Service + ADR for inquiry handoff |
| Public URLs for private files | Security regression (ADR-009/010) | Strict public vs private storage split |
| Mounting ERP sidebar on marketing | Visitors feel “inside ERP” | Separate layouts |
| CMS that can publish recruitment files | Privacy incident | Media ACL + asset classes |
| Expanding middleware into RBAC | Violates ADR-004/014 | Middleware auth gate only |

## 10.2 What should NOT be done

1. **Do not** duplicate recruitment, ticket, or auth business logic in Website components.  
2. **Do not** create another authentication system (password-primary, parallel sessions).  
3. **Do not** bypass `lib/services/**`.  
4. **Do not** create a second operational project model that fights CRM `Project`.  
5. **Do not** couple Website pages directly to Prisma.  
6. **Do not** redesign ADRs, schema, or frozen modules “to make the site easier.”  
7. **Do not** replace the blueprint design system with generic SaaS chrome.  
8. **Do not** show finance/payroll/ops data on public pages.  
9. **Do not** use in-app Notifications as a public news feed.  
10. **Do not** start implementation before this document is approved.

## 10.3 Product/UX risks

- Login-first habit: ensure Home is truly brand-led, not a dressed-up login.  
- Careers vs Cooperate confusion: Careers markets; Cooperate captures.  
- Overloading Phase 1 with CMS — keep static/typed content until Phase 5.  
- English/Persian mixed nav labels — keep Persian UI primary.

## 10.4 DNA alignment check

Per `docs/canon/project-dna.md`:

- Website is a **presentation shell** plus, later, a **new bounded context** for content — not a rewrite of existing domains.  
- Soft links over hard marriage (portfolio ↔ ERP Project).  
- Correctness under API abuse still applies to any Contact/inquiry service.  
- Extend the system the way an existing domain would grow — after an ADR when persistence is required.

---

## Approval gate

This document is the **v1.1 Website Design Sprint** output.

**Next step after approval:** Phase 1 implementation plan (routes, layout composition, content source strategy for static vs MDX), then production code.

**Until approval:** no Website production implementation.

---

*End of Website Design Sprint document. ERP/CRM v1.0.0 architecture remains frozen.*
