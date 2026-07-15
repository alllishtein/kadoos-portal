# Kadoos Engineering Group — Internal Portal & CRM
## Build Specification for Next.js (Full-Stack Rebuild)

> This is a full rebuild of a WordPress-based CRM/portal for an Iranian engineering holding company. The WordPress MVP is functional and validated with a real client — this spec captures its proven scope as **Phase 1**, plus the client's original larger vision as **Phase 2 (do not build yet, just keep the schema extensible for it)**.

---

## 1. Tech Stack

- **Framework**: Next.js 14+ (App Router, TypeScript)
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: Custom OTP (SMS-based) authentication — no email/password as primary method. Session via NextAuth (Credentials provider wrapping OTP verification) or a lightweight custom JWT/session solution.
- **Styling**: Tailwind CSS
- **File uploads**: local disk or S3-compatible storage (site-visit report photos, portfolio PDFs)
- **SMS provider**: abstract behind an interface — must support swapping between Iranian gateways (Melipayamak, FarazSMS, IPPanel). Read credentials from env vars.
- **Email**: SMTP (nodemailer), configurable via env vars.
- **Language/locale**: Persian (fa-IR), **RTL layout throughout**, Jalali (Persian) calendar for all date displays and date pickers.

---

## 2. Roles & Permissions

Six roles, enforced at the API/middleware layer (not just UI hiding):

| Role slug | Persian label | Access |
|---|---|---|
| `super_admin` | مدیر ارشد | Full access to everything, incl. financial reports/charts, all tickets, all users, role management |
| `accountant` | حسابدار | Financial module only (create/edit/view transactions). No ticket access, no technical/user-management access |
| `crm_support_agent` | پشتیبان CRM | View/reply all tickets in the "general" department, view cooperation-form entries, log admin field missions |
| `department_leader` | مسئول دپارتمان | View/reply only tickets assigned to their own department (see §4) |
| `field_inspector` | ناظر کارگاهی | Submit site-visit reports for their assigned project(s) only |
| `external_user` | کاربر بیرونی (مهندس همکار) | Self-registers via OTP. Can submit/view only their own tickets and their own cooperation-form submissions |

A user can only hold one role at a time (simpler than WP's multi-role model — pick the primary one).

---

## 3. Auth Flow

1. User enters mobile number → receives OTP via SMS → verifies → session created.
2. If it's a brand-new phone number, auto-create a user with role `external_user`.
3. Staff accounts (`super_admin`, `accountant`, `crm_support_agent`, `department_leader`, `field_inspector`) are created manually by `super_admin` from an admin screen — not self-service.
4. Route protection: middleware redirects unauthenticated users to `/login`, and redirects authenticated users to a role-specific dashboard at `/dashboard` (server-side role check, not just client-side).

---

## 4. Module: Ticketing

- Ticket fields: `id`, `subject`, `body`, `status` (open/pending/closed), `department_id`, `created_by` (user), `assigned_to` (user, nullable), `created_at`, `updated_at`.
- Replies: threaded, each with `body`, `author`, `created_at`, optional file attachment.
- **Departments**: seed with two — "اداری عمومی" (general) and "انتظامی/حقوقی" (legal/disciplinary). Each department has one or more assigned operators (`department_leader` or `crm_support_agent` users), stored in a join table `department_operators (department_id, user_id)`.
- **Auto-assignment**: when a ticket is created, look up the department's operator(s) and auto-set `assigned_to` to one of them (round-robin or first-match is fine for now).
- **Visibility rule**: `department_leader` users only see tickets where `assigned_to = self` OR `department_id` matches their assigned department. `crm_support_agent` sees all tickets in the general department plus can manually reassign any ticket to another department/operator via an "Assigned To" control on the ticket detail view. `external_user` sees only tickets they created.
- On new ticket / new reply: send SMS to the assigned operator + email notification (both via the abstracted providers in §1).

---

## 5. Module: Cooperation / Recruitment Forms

Public-facing (no login required to submit), four separate forms — one per engineering discipline. All four share this base structure, then diverge in the "Specialty Areas" section:

**Shared fields (all 4 forms):**
- نام و نام خانوادگی (text, required)
- شماره موبایل (tel, required)
- ایمیل (email, optional)
- شهر و منطقه محل سکونت (text)
- منطقه (dropdown, Tehran districts — only meaningful if city is Tehran)
- فاصله تقریبی تا دفتر (select: <30min / 30-60min / >60min)
- سابقه فعالیت حرفه‌ای (number, years)
- نوع همکاری مورد نظر (checkbox group: تمام‌وقت، پاره‌وقت، پروژه‌ای، حضوری، دورکاری)
- نوع صلاحیت پروانه (radio: طراحی، نظارت، هر دو)
- پایه پروانه اشتغال (radio: ارشد، پایه ۱، پایه ۲، پایه ۳، بدون پروانه/عضو سازمان)
- تعرفه پیشنهادی (به ازای هر مترمربع، تومان) (number)
- نمونه کار — لینک (url) و/یا آپلود فایل PDF
- توضیحات تکمیلی (textarea)

**Discipline-specific "زمینه‌های تمایل به همکاری برون‌سپاری" (checkbox group, pick one set per form):**

- **معماری**: طراح معماری فاز یک / طراح معماری فاز دو / طراح نما / طراح داخلی / مدل‌سازی سه‌بعدی و رندرینگ (with a conditional sub-section for 3D software checklist: 3ds Max, Revit, SketchUp, Rhino, Lumion, V-Ray, Corona — only shown if "مدل‌سازی سه‌بعدی" is checked — plus a per-software proficiency select: ضعیف/متوسط/خوب/حرفه‌ای)
- **سازه**: طراحی کلی اولیه و محاسبات فاز ۲ سازه (بتنی و فولادی) / تهیه نقشه‌های ازبیلت سازه / طراحی و محاسبات بهسازی لرزه‌ای و مقاوم‌سازی / طراحی سازه نگهبان و شاپ‌دراوینگ
- **مکانیک**: طراحی کلی اولیه و فاز ۲ تاسیسات مکانیکی / طراحی آبرسانی، فاضلاب و اطفای حریق / نقشه‌های ازبیلت تاسیسات مکانیکی و موتورخانه / طراحی سیستم‌های گازرسانی
- **برق**: طراحی کلی اولیه و فاز ۲ تاسیسات الکتریکی / طراحی BMS، شبکه و دوربین مداربسته / نقشه‌های ازبیلت تاسیسات الکتریکی و تابلوها / طراحی سیستم هم‌بندی و ارتینگ

**Critical requirement**: every multi-choice field must be stored as structured data (enum/array columns or a normalized join table), never free text — because the whole point is that `crm_support_agent` needs an **advanced filter/search UI** over these submissions (e.g. "discipline = فاز یک" AND "Revit proficiency = حرفه‌ای" AND "region = غرب تهران"). Build a dedicated `/admin/recruitment` screen with multi-field filtering, not just a plain table.

Each submission optionally links to a `User` once `super_admin` manually approves/creates an account for that applicant (keep `user_id` nullable on the submission).

---

## 6. Module: Financial Ledger (Accountant)

Restricted entirely to `accountant` + `super_admin`.

**Transaction model**: `id`, `type` (income/expense), `category`, `amount`, `check_due_date` (nullable — for postdated checks), `payment_method` (چک/نقد), `related_company` (optional free text or dropdown), `description`, `created_by`, `created_at`.

**Income categories**: پرداخت مالکان (چک/نقد، چندمرحله‌ای)، درآمد آتلیه طراحی، حق‌الزحمه تمدید نظارت.
**Expense categories**: حقوق و دستمزد پرسنل، پرداخت به مهندسان امتیازآور پروانه، پرداخت به مهندسان رتبه‌بندی سازمان برنامه (سجات).

**Reporting**: charts (income vs expense over time, by category) are visible **only** to `super_admin` — build this as a separate `/admin/financial-reports` route with its own server-side role guard, even though `accountant` has the create/edit screens.

---

## 7. Module: Daily Operations Log

Two lightweight submission forms feeding one combined "Daily Log" feed visible to `super_admin`:

**A. Admin Field Mission** (submitted by `crm_support_agent`):
- ارگان هدف (select: بیمه / دارایی-مالیات / نظام مهندسی / ثبت شرکت‌ها / سایر)
- بابت کدام شرکت (text or dropdown)
- ساعت خروج / ساعت بازگشت (time)
- توضیحات و دستاورد (textarea)

**B. Site Visit Report** (submitted by `field_inspector`, scoped to their assigned project(s) only):
- انتخاب پروژه (select, limited to projects assigned to this inspector — need a `Project` model with a `project_assignments (project_id, user_id)` join table)
- رشته بازدید شده (select: سازه/معماری/برق/مکانیک/امور عمومی)
- شرح اقدامات / وضعیت کارگاه (textarea)
- آپلود عکس/فایل گزارش (multi-file upload)

Both feed into one chronological feed on the `super_admin` dashboard.

---

## 8. Design System

Reuse this exact visual identity — it was custom-designed around the "engineering blueprint / technical drawing sheet" concept (do not substitute a generic SaaS look).

```css
--ink: #14212B;
--ink-soft: #4B5963;
--blueprint: #0F2C40;
--blueprint-deep: #0A1F2E;
--line: #5FAFC4;
--paper: #EAE7DD;
--paper-dim: #DDD8C9;
--signal: #E2571C;
```

- **Fonts**: Vazirmatn (Persian body/display, weights 400–800), JetBrains Mono (for technical annotations, numbers, labels like scale/sheet numbers — always in Latin numerals even in Persian context, matching real Iranian engineering-office drafting convention).
- **Signature motif**: every page is framed like a technical drawing sheet — thin border with tick-mark rulers along the top/bottom edges, and a fixed corner "title block" showing `SHEET NO`, `SCALE: NTS`, project code. Section headers use a `// LABEL` eyebrow in mono font plus a "DWG NO." reference line.
- **Cards/grids**: 1px hairline borders between grid cells (not box-shadow cards), numbered tags (`A-01`, `B-02`, etc.) instead of plain bullets.
- Dark hero/CTA sections use `--blueprint` / `--blueprint-deep` with a faint animated blueprint grid background; light content sections use `--paper`.
- Public pages already fully designed in HTML/CSS as a reference — ask the client for the three existing static files (`site-home.html`, `site-about.html`, `site-contact.html`) and port them to Next.js components/Tailwind rather than redesigning from scratch.

---

## 9. Public Pages (no auth)

- `/` — Home: hero, 6 services (3 for owners/builders, 3 for engineers), stats strip, CTA
- `/about` — holding structure (2 groups of companies — 3 consultant/design firms, 5 contractor firms), differentiators
- `/contact` (a.k.a. "همکاری با ما") — 4 discipline cards linking to the 4 recruitment forms, "how it works" steps, OTP login/signup section

## 10. Authenticated Routes

- `/dashboard` — role-aware, redirects/renders differently per role (mirror the 6 dashboard variants from the WP version: super_admin, accountant, support [shared by crm_support_agent + department_leader], field_inspector, external_user)
- `/tickets` — list + detail + reply
- `/admin/recruitment` — filterable table of the 4 forms' submissions (super_admin, crm_support_agent)
- `/admin/financial` — transaction CRUD (accountant, super_admin)
- `/admin/financial-reports` — charts (super_admin only)
- `/admin/missions` — daily log feed (super_admin) + submission form (crm_support_agent)
- `/admin/site-visits` — daily log feed (super_admin) + submission form (field_inspector)
- `/admin/users` — user & role management (super_admin only)

---

## 11. Phase 2 — Do Not Build Now, Just Don't Block It

The client's original vision goes further than the above. Keep the schema loosely extensible for:
- Splitting each of the 8 holding companies into fully separate ticket queues + financial ledgers
- A "project identification matrix" that auto-routes a ticket to a specific staff member based on case number + geographic zone + legal role on the project
- A separate outsourcing/recruitment talent database distinct from the cooperation-form submissions
- Dynamic multi-step registration wizard branching by "engineer vs. owner/builder" at signup

Do not implement these now — just avoid schema decisions that would make them painful to add later (e.g., keep `company` as a proper relation-ready field rather than a hardcoded enum).

---

## 12. Build Order (suggested)

1. Project scaffold, Prisma schema for all models above, seed script (roles, departments, demo companies list)
2. Auth (OTP flow) + role-based middleware
3. Public pages (port the 3 existing HTML designs)
4. Recruitment forms (public submit) + admin filterable view
5. Ticketing + departments + auto-assign
6. Role-based dashboards
7. Financial module + reports
8. Daily ops log (missions + site visits)
9. SMS/email notification wiring
