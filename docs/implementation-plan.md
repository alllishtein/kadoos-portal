Phase 1 rebuild on a fresh Next.js 16 + Tailwind scaffold. Below is the architecture plan only — no code.

---

# Kadoos Portal — Implementation Plan (Phase 1)

## 1. Full Project Architecture

### 1.1 System overview

Single Next.js App Router full-stack app: public marketing + auth + authenticated CRM/ops. PostgreSQL via Prisma. Persian RTL everywhere. Role checks on middleware **and** server actions / route handlers.

```mermaid
flowchart TB
  subgraph Client["Browser (RTL / fa-IR)"]
    Public["Public pages"]
    AuthUI["OTP login"]
    Dash["Role dashboards"]
    Admin["Admin modules"]
  end

  subgraph Next["Next.js App Router"]
    MW["middleware.ts<br/>session + route ACL"]
    RSC["Server Components / Actions"]
    API["Route Handlers /api/*"]
    Auth["Auth.js Credentials<br/>OTP verify → session"]
  end

  subgraph Domain["Domain services"]
    Tickets["Ticketing + auto-assign"]
    Recruit["Recruitment + filters"]
    Finance["Financial ledger"]
    Ops["Missions + site visits"]
    Notify["Notification dispatcher"]
    Files["Storage adapter"]
  end

  subgraph Ext["External"]
    PG[(PostgreSQL)]
    SMS["SMS gateway<br/>Melipayamak / Faraz / IPPanel"]
    SMTP["SMTP"]
    Store["Local disk or S3"]
  end

  Public --> RSC
  AuthUI --> API
  Dash --> RSC
  Admin --> RSC
  MW --> Auth
  RSC --> Domain
  API --> Domain
  Auth --> PG
  Domain --> PG
  Notify --> SMS
  Notify --> SMTP
  Files --> Store
```

### 1.2 Recommended stack choices (locked for Phase 1)

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js 16 App Router + TypeScript | Already scaffolded |
| DB | PostgreSQL + Prisma | Spec; enums + arrays + relations fit well |
| Auth | **Auth.js (NextAuth v5)** + Credentials wrapping OTP | Session cookies, `middleware` helpers, no password store |
| OTP store | `OtpChallenge` table (hash, expires, attempts) | Auditable, rate-limitable |
| Validation | Zod shared schemas | Same rules for forms + server |
| UI | Tailwind 4 + CSS variables (blueprint DS) | Spec identity |
| Dates | `date-fns-jalali` (or equivalent) for display/pickers; store UTC `DateTime` in DB | Jalali UI, ISO storage |
| SMS | `SmsProvider` interface + one active impl via `SMS_PROVIDER` env | Swap gateways without domain changes |
| Email | nodemailer behind `EmailProvider` | Same pattern |
| Files | `StorageProvider` (local now, S3 later) | Site-visit + portfolio PDFs |
| Charts | Lightweight chart lib on `/admin/financial-reports` only | Super-admin only |
| Mutations | Prefer **Server Actions** for forms; keep thin `/api` for OTP + uploads if needed | Fits App Router |

### 1.3 Layering

```
app/                 → routing, layouts, page composition (thin)
components/          → UI (design system + feature widgets)
lib/
  auth/              → session, OTP, RBAC helpers
  db/                → Prisma client singleton
  services/          → business rules (tickets, finance, …)
  providers/         → SMS / email / storage adapters
  validations/       → Zod schemas
  constants/         → enums mirrored from Prisma + UI labels
prisma/              → schema, migrations, seed
```

**Rule:** pages call services; services never import React. RBAC lives in `lib/auth/rbac.ts` and is reused by middleware and services.

### 1.4 Auth flow

```mermaid
sequenceDiagram
  participant U as User
  participant A as /api/auth/otp/*
  participant S as SmsProvider
  participant DB as PostgreSQL
  participant N as Auth.js session

  U->>A: POST mobile
  A->>DB: upsert pending OtpChallenge (hashed code)
  A->>S: send OTP SMS
  S-->>U: SMS
  U->>A: POST mobile + code
  A->>DB: verify hash, not expired, attempts OK
  alt new mobile
    A->>DB: create User role=external_user
  end
  A->>N: create session (userId, role, mobile)
  N-->>U: redirect /dashboard
```

Staff users are created only via `/admin/users` (`super_admin`). OTP works the same for staff/external; role comes from `User.role`.

### 1.5 RBAC matrix (enforced server-side)

| Route / capability | super_admin | accountant | crm_support | dept_leader | field_inspector | external |
|---|---|---|---|---|---|---|
| `/dashboard` | ● | ● | ● | ● | ● | ● |
| `/tickets` | all | — | general dept + reassign | own dept / assigned | — | own only |
| `/admin/recruitment` | ● | — | ● | — | — | own submissions (optional later; Phase 1: public submit only) |
| `/admin/financial` | ● | ● | — | — | — | — |
| `/admin/financial-reports` | ● | — | — | — | — | — |
| `/admin/missions` | feed | — | submit | — | — | — |
| `/admin/site-visits` | feed | — | — | — | submit (assigned projects) | — |
| `/admin/users` | ● | — | — | — | — | — |

Middleware: unauthenticated → `/login`; authenticated hitting public auth pages → `/dashboard`. Fine-grained ACL on layouts/actions via `requireRoles([...])` / ticket visibility helpers.

### 1.6 Notification architecture

Domain events (`ticket.created`, `ticket.replied`) → `NotificationService` → SMS + email to assignee (and optionally creator on reply). Failures logged; do not roll back the domain write (fire-and-forget with try/catch + optional `NotificationLog` later).

### 1.7 Phase 2 extensibility (schema/API only — not built)

| Future need | Phase 1 decision |
|---|---|
| Per-company ticket queues & ledgers | `Company` model; optional `companyId` on `Ticket`, `Transaction`, `FieldMission` |
| Project routing matrix | `Project` with `code`, nullable `caseNumber`, `zone`; `ProjectAssignment` already exists |
| Separate talent DB | Keep `CooperationSubmission` as intake only; do **not** overload it as talent CRM |
| Engineer vs owner signup wizard | Nullable `User.accountKind` (`ENGINEER` \| `OWNER_BUILDER` \| null) unused in UI for now |

---

## 2. Folder Structure

```
kadoos-portal/
├── app/
│   ├── layout.tsx                 # RTL, fonts (Vazirmatn + JetBrains Mono), CSS vars
│   ├── page.tsx                   # Home
│   ├── about/page.tsx
│   ├── contact/page.tsx
│   ├── login/page.tsx
│   ├── cooperate/
│   │   ├── architecture/page.tsx
│   │   ├── structure/page.tsx
│   │   ├── mechanical/page.tsx
│   │   └── electrical/page.tsx
│   ├── (app)/                     # authenticated shell
│   │   ├── layout.tsx             # sheet frame, nav by role
│   │   ├── dashboard/page.tsx
│   │   ├── tickets/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   └── admin/
│   │       ├── recruitment/page.tsx
│   │       ├── financial/page.tsx
│   │       ├── financial-reports/page.tsx
│   │       ├── missions/page.tsx
│   │       ├── site-visits/page.tsx
│   │       └── users/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── auth/otp/request/route.ts
│   │   ├── auth/otp/verify/route.ts
│   │   └── uploads/route.ts
│   └── globals.css
├── components/
│   ├── design-system/             # SheetFrame, TitleBlock, SectionHeader, BlueprintGrid
│   ├── layout/                    # PublicHeader, AppNav, Footer
│   ├── auth/                      # OtpForm
│   ├── tickets/
│   ├── recruitment/
│   ├── financial/
│   ├── ops/                       # missions + site visits
│   └── ui/                        # shared inputs, tables, JalaliDatePicker
├── lib/
│   ├── db/prisma.ts
│   ├── auth/
│   │   ├── config.ts
│   │   ├── otp.ts
│   │   ├── session.ts
│   │   └── rbac.ts
│   ├── services/
│   │   ├── tickets.ts
│   │   ├── recruitment.ts
│   │   ├── financial.ts
│   │   ├── missions.ts
│   │   ├── site-visits.ts
│   │   ├── users.ts
│   │   └── notifications.ts
│   ├── providers/
│   │   ├── sms/
│   │   │   ├── types.ts
│   │   │   ├── index.ts           # factory from env
│   │   │   ├── melipayamak.ts
│   │   │   ├── farazsms.ts
│   │   │   └── ippanel.ts
│   │   ├── email/
│   │   └── storage/
│   ├── validations/
│   ├── constants/
│   │   ├── roles.ts
│   │   ├── departments.ts
│   │   ├── recruitment.ts         # specialties, software, labels
│   │   └── finance.ts
│   └── utils/                     # jalali, money, mobile normalize
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── public/
│   └── uploads/                   # local storage root (gitignored)
├── docs/
│   ├── project-spec.md
│   └── implementation-plan.md     # optional: persist this plan
├── middleware.ts
├── .env.example
└── package.json
```

---

## 3. Prisma Database Schema (Phase 1)

Conceptual schema (for plan review; implement in Sprint 1).

### 3.1 Enums

```prisma
enum Role {
  SUPER_ADMIN
  ACCOUNTANT
  CRM_SUPPORT_AGENT
  DEPARTMENT_LEADER
  FIELD_INSPECTOR
  EXTERNAL_USER
}

enum AccountKind {          // Phase 2 prep; unused in UI
  ENGINEER
  OWNER_BUILDER
}

enum TicketStatus {
  OPEN
  PENDING
  CLOSED
}

enum Discipline {
  ARCHITECTURE
  STRUCTURE
  MECHANICAL
  ELECTRICAL
}

enum OfficeDistance {
  UNDER_30
  MIN_30_60
  OVER_60
}

enum CooperationType {
  FULL_TIME
  PART_TIME
  PROJECT_BASED
  ONSITE
  REMOTE
}

enum LicenseCompetence {
  DESIGN
  SUPERVISION
  BOTH
}

enum LicenseGrade {
  SENIOR
  GRADE_1
  GRADE_2
  GRADE_3
  NONE_ORG_MEMBER
}

enum SpecialtyCode {
  // Architecture
  ARCH_PHASE_1
  ARCH_PHASE_2
  ARCH_FACADE
  ARCH_INTERIOR
  ARCH_3D_RENDER
  // Structure
  STR_PHASE2_CALC
  STR_ASBUILT
  STR_SEISMIC_RETROFIT
  STR_RETAINING_SHOP
  // Mechanical
  MECH_PHASE2
  MECH_WATER_FIRE
  MECH_ASBUILT
  MECH_GAS
  // Electrical
  ELEC_PHASE2
  ELEC_BMS_CCTV
  ELEC_ASBUILT
  ELEC_EARTHING
}

enum SoftwareTool {
  MAX_3DS
  REVIT
  SKETCHUP
  RHINO
  LUMION
  VRAY
  CORONA
}

enum Proficiency {
  WEAK
  AVERAGE
  GOOD
  PROFESSIONAL
}

enum TransactionType {
  INCOME
  EXPENSE
}

enum PaymentMethod {
  CHECK
  CASH
}

enum IncomeCategory {
  OWNER_PAYMENT
  DESIGN_ATELIER
  SUPERVISION_RENEWAL
}

enum ExpenseCategory {
  STAFF_SALARY
  LICENSE_SCORE_ENGINEERS
  SAJAT_RANKING_ENGINEERS
}

enum MissionAgency {
  INSURANCE
  TAX
  ENGINEERING_ORG
  COMPANY_REGISTRY
  OTHER
}

enum VisitDiscipline {
  STRUCTURE
  ARCHITECTURE
  ELECTRICAL
  MECHANICAL
  GENERAL
}

enum CompanyKind {          // seed holding structure; Phase 2 ledger split
  CONSULTANT
  CONTRACTOR
}
```

### 3.2 Core identity & org

```prisma
model User {
  id            String       @id @default(cuid())
  mobile        String       @unique
  name          String?
  email         String?
  role          Role         @default(EXTERNAL_USER)
  accountKind   AccountKind? // Phase 2
  isActive      Boolean      @default(true)
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  ticketsCreated   Ticket[]            @relation("TicketCreator")
  ticketsAssigned  Ticket[]            @relation("TicketAssignee")
  ticketReplies    TicketReply[]
  departmentOps    DepartmentOperator[]
  projectAssigns   ProjectAssignment[]
  transactions     Transaction[]
  fieldMissions    FieldMission[]
  siteVisits       SiteVisitReport[]
  cooperationSubs  CooperationSubmission[]
  otpChallenges    OtpChallenge[]

  @@index([role])
}

model OtpChallenge {
  id          String   @id @default(cuid())
  mobile      String
  codeHash    String
  expiresAt   DateTime
  attempts    Int      @default(0)
  consumedAt  DateTime?
  userId      String?
  user        User?    @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())

  @@index([mobile, createdAt])
}

model Company {
  id          String      @id @default(cuid())
  name        String
  nameEn      String?
  kind        CompanyKind
  sortOrder   Int         @default(0)
  isActive    Boolean     @default(true)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  tickets       Ticket[]
  transactions  Transaction[]
  fieldMissions FieldMission[]
  projects      Project[]
}

model Department {
  id        String   @id @default(cuid())
  slug      String   @unique   // general | legal
  nameFa    String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  operators DepartmentOperator[]
  tickets   Ticket[]
}

model DepartmentOperator {
  departmentId String
  userId       String
  department   Department @relation(fields: [departmentId], references: [id], onDelete: Cascade)
  user         User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt    DateTime   @default(now())

  @@id([departmentId, userId])
  @@index([userId])
}

model Project {
  id          String   @id @default(cuid())
  name        String
  code        String?  @unique
  caseNumber  String?  // Phase 2 routing matrix
  zone        String?  // Phase 2 geo zone
  companyId   String?
  company     Company? @relation(fields: [companyId], references: [id])
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  assignments ProjectAssignment[]
  siteVisits  SiteVisitReport[]

  @@index([companyId])
}

model ProjectAssignment {
  projectId String
  userId    String
  project   Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@id([projectId, userId])
  @@index([userId])
}
```

### 3.3 Ticketing

```prisma
model Ticket {
  id           String       @id @default(cuid())
  subject      String
  body         String
  status       TicketStatus @default(OPEN)
  departmentId String
  department   Department   @relation(fields: [departmentId], references: [id])
  createdById  String
  createdBy    User         @relation("TicketCreator", fields: [createdById], references: [id])
  assignedToId String?
  assignedTo   User?        @relation("TicketAssignee", fields: [assignedToId], references: [id])
  companyId    String?      // Phase 2 per-company queues
  company      Company?     @relation(fields: [companyId], references: [id])
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt

  replies TicketReply[]

  @@index([departmentId, status])
  @@index([createdById])
  @@index([assignedToId])
  @@index([companyId])
}

model TicketReply {
  id               String   @id @default(cuid())
  ticketId         String
  ticket           Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  authorId         String
  author           User     @relation(fields: [authorId], references: [id])
  body             String
  attachmentPath   String?
  attachmentName   String?
  createdAt        DateTime @default(now())

  @@index([ticketId, createdAt])
}
```

### 3.4 Recruitment (filter-friendly)

One submission row + normalized multi-values (never free-text for filters).

```prisma
model CooperationSubmission {
  id                 String            @id @default(cuid())
  discipline         Discipline
  fullName           String
  mobile             String
  email              String?
  cityArea           String?
  tehranDistrict     String?           // structured district code/label
  officeDistance     OfficeDistance?
  yearsExperience    Int?
  licenseCompetence  LicenseCompetence?
  licenseGrade       LicenseGrade?
  proposedRateToman  Int?
  portfolioUrl       String?
  portfolioFilePath  String?
  notes              String?
  userId             String?           // set when admin links/creates account
  user               User?             @relation(fields: [userId], references: [id])
  createdAt          DateTime          @default(now())
  updatedAt          DateTime          @updatedAt

  cooperationTypes CooperationSubmissionType[]
  specialties      CooperationSubmissionSpecialty[]
  softwareSkills   CooperationSoftwareSkill[]

  @@index([discipline, createdAt])
  @@index([mobile])
  @@index([tehranDistrict])
  @@index([userId])
}

model CooperationSubmissionType {
  submissionId String
  type         CooperationType
  submission   CooperationSubmission @relation(fields: [submissionId], references: [id], onDelete: Cascade)

  @@id([submissionId, type])
  @@index([type])
}

model CooperationSubmissionSpecialty {
  submissionId String
  specialty    SpecialtyCode
  submission   CooperationSubmission @relation(fields: [submissionId], references: [id], onDelete: Cascade)

  @@id([submissionId, specialty])
  @@index([specialty])
}

model CooperationSoftwareSkill {
  submissionId String
  software     SoftwareTool
  proficiency  Proficiency
  submission   CooperationSubmission @relation(fields: [submissionId], references: [id], onDelete: Cascade)

  @@id([submissionId, software])
  @@index([software, proficiency])
}
```

Admin filter example: `discipline + specialty + software/proficiency + district` → Prisma `where` with nested `some` on join tables.

### 3.5 Financial

```prisma
model Transaction {
  id              String           @id @default(cuid())
  type            TransactionType
  incomeCategory  IncomeCategory?
  expenseCategory ExpenseCategory?
  amount          Decimal          @db.Decimal(18, 0) // toman as integer-friendly
  checkDueDate    DateTime?
  paymentMethod   PaymentMethod
  companyId       String?
  company         Company?         @relation(fields: [companyId], references: [id])
  companyLabel    String?          // free-text fallback if not in seed list
  description     String?
  createdById     String
  createdBy       User             @relation(fields: [createdById], references: [id])
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  @@index([type, createdAt])
  @@index([checkDueDate])
  @@index([companyId])
  @@index([createdById])
}
```

Constraint (app-level + optional DB check later): income ⇒ `incomeCategory` set; expense ⇒ `expenseCategory` set.

### 3.6 Daily ops

```prisma
model FieldMission {
  id           String        @id @default(cuid())
  agency       MissionAgency
  companyId    String?
  company      Company?      @relation(fields: [companyId], references: [id])
  companyLabel String?
  departedAt   DateTime      // date + time of departure
  returnedAt   DateTime?
  notes        String?
  createdById  String
  createdBy    User          @relation(fields: [createdById], references: [id])
  createdAt    DateTime      @default(now())

  @@index([createdAt])
  @@index([createdById])
}

model SiteVisitReport {
  id           String          @id @default(cuid())
  projectId    String
  project      Project         @relation(fields: [projectId], references: [id])
  discipline   VisitDiscipline
  notes        String
  createdById  String
  createdBy    User            @relation(fields: [createdById], references: [id])
  createdAt    DateTime        @default(now())

  attachments SiteVisitAttachment[]

  @@index([projectId, createdAt])
  @@index([createdById])
}

model SiteVisitAttachment {
  id        String          @id @default(cuid())
  reportId  String
  report    SiteVisitReport @relation(fields: [reportId], references: [id], onDelete: Cascade)
  path      String
  fileName  String
  mimeType  String?
  createdAt DateTime        @default(now())

  @@index([reportId])
}
```

Super-admin combined feed = union query of `FieldMission` + `SiteVisitReport` ordered by `createdAt` (service-layer merge; optional SQL view later).

---

## 4. Database Relationships

```mermaid
erDiagram
  User ||--o{ OtpChallenge : has
  User ||--o{ Ticket : creates
  User ||--o{ Ticket : assigned
  User ||--o{ TicketReply : authors
  User ||--o{ DepartmentOperator : operates
  User ||--o{ ProjectAssignment : assigned
  User ||--o{ Transaction : creates
  User ||--o{ FieldMission : logs
  User ||--o{ SiteVisitReport : submits
  User ||--o{ CooperationSubmission : "optional link"

  Department ||--o{ DepartmentOperator : has
  Department ||--o{ Ticket : receives
  Ticket ||--o{ TicketReply : has

  Company ||--o{ Project : owns
  Company ||--o{ Ticket : "optional FK"
  Company ||--o{ Transaction : "optional FK"
  Company ||--o{ FieldMission : "optional FK"

  Project ||--o{ ProjectAssignment : has
  Project ||--o{ SiteVisitReport : has
  SiteVisitReport ||--o{ SiteVisitAttachment : has

  CooperationSubmission ||--o{ CooperationSubmissionType : has
  CooperationSubmission ||--o{ CooperationSubmissionSpecialty : has
  CooperationSubmission ||--o{ CooperationSoftwareSkill : has
```

### Relationship notes

| Edge | Cardinality | Rule |
|---|---|---|
| User → Role | 1:1 enum | One role only |
| Department ↔ User | M:N via `DepartmentOperator` | Operators for auto-assign / visibility |
| Ticket → assignedTo | N:1 nullable | Auto-set on create; CRM can reassign |
| Project ↔ field_inspector | M:N | Scopes site-visit project select |
| Cooperation → User | N:1 nullable | Manual link after approval |
| Company FKs | optional | Phase 2 multi-ledger without rewrite |

### Seed contents (Sprint 1)

- Departments: `general` («اداری عمومی»), `legal` («انتظامی/حقوقی»)
- Companies: 3 consultant + 5 contractor (holding list)
- Demo `super_admin` mobile (from env)
- Optional demo project + inspector assignment
- Tehran district list as constants (or small lookup table if preferred)

---

## 5. Development Roadmap

Aligned with spec §12, expanded into shippable milestones.

### Milestone 0 — Foundations (½–1 day)
- Confirm env template: `DATABASE_URL`, Auth secret, SMS_*, SMTP_*, `STORAGE_*`
- Design tokens in `globals.css`; fonts; RTL `dir="rtl"` root
- `.env.example`, local Postgres, Prisma init

**Exit:** app boots RTL with blueprint CSS vars; DB connected.

### Milestone 1 — Schema + seed (1–2 days)
- Full Prisma schema above
- First migration
- Seed: roles not as table (enum), departments, companies, demo admin
- Shared Zod enums / label maps (fa)

**Exit:** `prisma migrate` + `db seed` green.

### Milestone 2 — Auth + middleware (2–3 days)
- OTP request/verify + hashed challenges + rate limits
- Auth.js session (`id`, `role`, `mobile`, `name`)
- `middleware` route map + `requireRoles` for layouts/actions
- `/login`, redirect to `/dashboard`
- Stub SMS provider (console/log) for local

**Exit:** OTP login creates `external_user`; staff user can log in; unauthorized routes redirect.

### Milestone 3 — Design system + public pages (2–3 days)
- `SheetFrame`, title block, section eyebrow, blueprint grid
- Port home / about / contact from client HTML (once available); otherwise faithful reconstruction from spec §8–9
- Contact: 4 discipline cards → cooperate routes; OTP entry CTA

**Exit:** public site visually matches blueprint DS on desktop + mobile.

### Milestone 4 — Recruitment (3–4 days)
- 4 public forms with shared fields + discipline specialty sets
- Conditional architecture 3D software + proficiency
- File upload for portfolio PDF
- Persist structured joins
- `/admin/recruitment` multi-filter UI + query builder
- Optional link submission → user (`super_admin`)

**Exit:** submit → filterable (e.g. specialty + Revit = حرفه‌ای + district).

### Milestone 5 — Ticketing (3–4 days)
- CRUD create/list/detail/reply + attachment
- Auto-assign round-robin over `DepartmentOperator`
- Visibility rules per role
- CRM reassignment control
- Hook notification stubs on create/reply

**Exit:** each role sees correct ticket set; assign works.

### Milestone 6 — Role dashboards (2 days)
- Five dashboard variants (support shared by CRM + dept leader)
- Widgets: open tickets, recent submissions, pending checks, today’s ops (role-relevant)

**Exit:** `/dashboard` is useful per role, not a blank shell.

### Milestone 7 — Financial (2–3 days)
- Transaction CRUD with category validation
- Company dropdown from `Company` + optional free text
- Jalali check due date
- `/admin/financial-reports` charts; **super_admin-only** server guard

**Exit:** accountant can book; reports blocked for accountant.

### Milestone 8 — Daily ops (2–3 days)
- Field missions form + feed
- Site visits form (project list from assignments) + multi upload
- Super-admin combined chronological feed (dashboard and/or admin pages)

**Exit:** inspector cannot submit for unassigned projects.

### Milestone 9 — Notifications wiring (1–2 days)
- Real SMS adapter(s) behind factory
- SMTP email templates (fa) for ticket events
- Env-driven provider selection; failure logging

**Exit:** ticket create/reply notifies assignee in staging.

### Milestone 10 — Hardening (ongoing / 2 days)
- E2E smoke for critical paths (OTP, ticket visibility, finance ACL)
- Upload size/MIME limits
- Indexes verified against filter/report queries
- README: setup, roles, seed mobiles

---

## 6. Cross-cutting standards

- **IDs:** `cuid()` strings (auth-friendly, Phase 2 multi-tenant ready)
- **Timestamps:** `createdAt` / `updatedAt` on mutable entities
- **Money:** store toman as integer/`Decimal(18,0)`; display with Latin digits in mono where DS requires
- **Mobile:** normalize to `09xxxxxxxxx` (or E.164 IR) in one util before any DB write
- **Files:** store path + original name + mime; never trust client MIME alone
- **Errors:** Persian user-facing messages; log English internally
- **No Phase 2 features** in UI/API until explicitly requested

---

## 7. Suggested first execution step

When you say go: **Milestone 0 + 1** — tokens/RTL shell, Prisma schema + seed, `.env.example`. No feature UI until that lands.

---
