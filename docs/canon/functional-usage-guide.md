# Kadoos Portal — Functional Usage Guide (v1.0.0)

> **Business handbook for users and trainers.**  
> This document explains how the ERP/CRM is used in daily work.  
> It is not a technical or development guide.

| Field | Value |
|-------|--------|
| **Product** | Kadoos Portal — internal operations platform for Kadoos Engineering Group |
| **Version** | **1.0.0** |
| **Language of the product** | Persian (fa-IR), right-to-left |
| **Audience** | New employees, managers, trainers, product owners |
| **Last updated** | 2026-08-22 |

---

## How to use this handbook

1. Start with **Getting started** and **Roles**.
2. Read the **module** that matches your job.
3. Follow the **end-to-end journeys** for your role.
4. Review **daily scenarios** and **common mistakes**.
5. Check **limitations** so expectations stay realistic.

---

## 1. Getting started

### What the portal is for

Kadoos Portal is the company’s shared workspace for:

- Signing in securely with a mobile one-time code
- Supporting customers and partners through tickets
- Receiving and reviewing cooperation / recruitment applications
- Recording income and expenses and exporting finance reports
- Running payroll periods and issuing payslips
- Planning field missions and site visits
- Seeing a personal dashboard of key numbers
- Searching across the system (within your access)
- Receiving in-app (and, when configured, SMS/email) notifications

### First login (everyone)

1. Open the portal login page.
2. Enter your Iranian mobile number.
3. Request a one-time password (OTP).
4. Enter the code received by SMS (in development/demo environments the code may appear in the server console when SMS is set to console mode).
5. After success you enter the workspace.

**Important**

- A phone number that has never been registered before becomes an **external user** automatically.
- Staff accounts (CRM, finance, HR, operations, admins) are created or promoted by a system administrator.
- After login you see a sidebar of menus allowed for your role, a search shortcut, a notifications bell, and your user menu.

### Workspace orientation

| Area | What it does |
|------|----------------|
| **Sidebar** | Jump to modules you are allowed to use |
| **Search** | Find users, companies, projects, tickets, and other records (results respect your permissions) |
| **Notifications bell** | Unread in-app alerts; opens your inbox |
| **Dashboard** | Role-specific summary cards and trends (where available); eligible roles see Today’s Activity |
| **ERP analytics** | `/admin/analytics` — marketing traffic aggregates for holders of `analytics.read` |
| **My activity** | Your own recorded actions (staff), where available |
| **My payslips** | Your paid payroll slips (if you have an employee profile and paid runs) |

---

## 2. Roles at a glance

Each person has **one role**. Access is role-based.

| Role (English) | Typical job | Main areas |
|----------------|-------------|------------|
| **Super Admin** | System owner / office lead | Everything: organizations, users, tickets, finance, payroll, operations, notifications ops, audit |
| **CRM Support Agent** | Customer / partner support | Tickets, recruitment review (when assigned), related notifications |
| **Department Leader** | Head of a department | Tickets for own department / assigned work |
| **Accountant** | Bookkeeping | Finance entries & reports; limited payroll (periods/advances — not full employee master by default) |
| **Finance Manager** | Finance lead | Finance + payroll approval/pay path + reports |
| **HR Manager** | People / payroll prep | Organizations (with Super Admin), employee profiles, compensation, payroll generation |
| **Operations Manager** | Field operations lead | Missions, site visits, calendar, operations reports |
| **Field Inspector** | Site inspector | Site visits on **assigned projects** only (no missions menu) |
| **External User** | Partner engineer / applicant | Own tickets; cooperation application; later internal access only after promotion |

---

## 3. Module guides

For each module below: purpose, who uses it, permissions, workflow, scenarios, outputs, interactions, best practices, and mistakes.

---

### 3.1 Authentication & identity

**Purpose**  
Prove who is signing in without passwords, using a mobile OTP.

**Who uses it**  
Every user.

**Permissions**  
Anyone with a valid mobile can request OTP. Unknown numbers become External Users. Deactivated users cannot keep working after the system refreshes their session status.

**Typical workflow**

1. Enter mobile → request OTP.  
2. Enter code → session starts (after send, the code field is focused; on mobile the SMS one-time-code suggestion / Web OTP autofill can fill it).  
3. Optional return link (for example returning to a cooperation draft after login).

**Common scenarios**

- First-time applicant starts a cooperation form and is asked to log in mid-flow.  
- Staff member logs in on Monday and works across modules.  
- Admin deactivates a user; that person should lose effective access on the next freshness check.

**Expected outputs**

- Active session and role-appropriate menu.  
- Redirect into the workspace or back to a safe return page.

**Interactions**

- Feeds every other module (no session → no internal work).  
- Recruitment and tickets both rely on the same identity.

**Best practices**

- Use the corporate mobile on file.  
- Do not share OTP codes.  
- If codes fail repeatedly, wait for the rate limit window and request a new code.

**Potential mistakes**

- Using a personal number that is not the HR/CRM record.  
- Bookmarking a deep admin URL while logged out — you will be sent to login first.

---

### 3.2 Organizations (companies, projects, departments, operators)

**Purpose**  
Maintain the organizational map that tickets and field work depend on: companies, projects, departments, project staffing, and ticket-routing operators.

**Who uses it**  
Super Admin and HR Manager.

**Permissions**  
Only Super Admin and HR Manager administer organizations. Soft deactivation is the default when linked data exists; guarded hard delete is available only when the company/project/department has no blocking dependencies (tickets, finance, missions, visits, projects, chat rooms).

**Typical workflow**

1. Create or update **companies**.  
2. Create **projects** under the business structure.  
3. Assign staff to projects (important for field inspectors).  
4. Maintain **departments** and assign **operators** for ticket routing.  
5. Keep at least one operator on a department (the system blocks removing the last one).

**Common scenarios**

- New client company and project before fieldwork begins.  
- Adding a field inspector to a project so they can see site visits.  
- Replacing a CRM operator on the general department queue.

**Expected outputs**

- Active companies/projects visible to authorized staff.  
- Ticket auto-assignment and notifications that rely on operators continue to work.  
- Inspectors only see visits for projects they are assigned to.

**Interactions**

- Tickets use department operators for round-robin / unassigned handling.  
- Operations uses project assignments for inspector scope.  
- Recruitment promotion may later place people into staff roles that appear in these lists.

**Best practices**

- Deactivate instead of inventing duplicate companies.  
- Never leave a department with zero operators.  
- Assign inspectors to projects before scheduling visits.

**Potential mistakes**

- Creating parallel “shadow” companies that break reporting.  
- Removing the last operator and wondering why new tickets are not assigned.  
- Expecting field inspectors to see missions — they do not.

---

### 3.3 User administration

**Purpose**  
Create and manage staff accounts, change roles, promote external applicants to staff, and deactivate people who should no longer access the system.

**Who uses it**  
Super Admin.

**Permissions**  
Super Admin only for staff lifecycle. External Users are created automatically at first OTP, not through this screen as “staff.”

**Typical workflow**

1. List users; filter by role or status.  
2. Create an internal user or update profile fields.  
3. Change role or promote an external applicant after recruitment approval.  
4. Soft-deactivate when someone leaves.

**Common scenarios**

- Onboarding a new CRM agent.  
- Promoting an approved cooperation applicant to a staff role.  
- Deactivating a contractor phone that should no longer enter admin areas.

**Expected outputs**

- Correct role on next effective session refresh.  
- Audit trail of administrative user changes (for Super Admin review).  
- Menus and data access match the new role.

**Interactions**

- Recruitment → promotion → authentication → CRM/ops/finance access.  
- Notifications and audit record sensitive admin actions.

**Best practices**

- Promote only after recruitment status is clearly approved.  
- Prefer deactivation over sharing accounts.  
- Confirm project/department memberships after role changes.

**Potential mistakes**

- Giving Super Admin casually.  
- Promoting before interview/approval is finished.  
- Forgetting to assign the new staff member to projects/departments they need.

---

### 3.4 Tickets (CRM support)

**Purpose**  
Track support and internal service requests from creation to closure, with assignment, replies, and a visible history of events.

**Who uses it**  
External Users (own tickets), CRM Support Agents, Department Leaders, Super Admin.

**Permissions**

- External users: create and follow **their own** tickets.  
- CRM / Super Admin: broader queues, reassignment.  
- Department Leaders: department / assigned scope.  
- Status and reassignment follow role rules in the product.

**Typical workflow**

1. Create ticket (manual or from another process such as recruitment handoff).  
2. System may auto-assign via department operators.  
3. If the department has **ساعات پایه SLA**, a **موعد** (due date) is set
   automatically from that policy (`از سیاست دپارتمان`); agents can also set a
   **manual** due date.  
4. Agent replies, changes status (open / pending / closed), or reassigns.  
5. Timeline shows what happened (including SLA at-risk / breach / escalation
   events when the sweep cron runs).  
6. Close when complete.

**Email notifications (when SMTP + prefs allow)**  
- On **create**, assignees / department operators get an email with subject, priority, department, creator, and the full ticket body, plus an absolute portal link.  
- When a **staff member replies**, the ticket requester (`createdBy`) gets a dedicated email (`TICKET_STAFF_REPLIED`): greeting with their name, subject, colleague name who replied, and a portal link (reply text is not copied into the email).  
- Delivery stays async (Option A); after emit the app also kicks an EMAIL dispatch batch so mail usually leaves within seconds (cron remains the safety net).  
- Production templates are synced from the catalog on redeploy via `scripts/sync-notification-templates.ts` (hooked in `deploy/seed-rbac-features.sh`).

**SLA chips & labels (operators)**

| UI | Meaning |
|----|---------|
| **موعد** | Due instant for the ticket. Missing = no SLA on this ticket (legacy / dept without hours). |
| **از سیاست دپارتمان** | Due was computed from department base hours × priority (not typed by hand). |
| **دستی** | Someone set or edited the due date manually; policy will not overwrite it. |
| Chip **در خطر** | Still before due, but under 20% of the SLA window remains. |
| Chip **نقض‌شده** | Now is past due (open/pending). Closed tickets drop out of SLA KPI chips. |
| Dashboard **نقض‌شده / در خطر** | Counts use the same rules; agents see only their assigned scope. |

**Escalation notifications**  
When a ticket enters at-risk or breaches, the system notifies the department
**manager** if set; otherwise all **active operators** of that department
(in-app / SMS / email per preferences). Business work is not rolled back if SMS
fails (Option A).

**Common scenarios**

- Partner asks a technical question.  
- Ticket opened from a recruitment submission for follow-up.  
- Leader reassigns overload within the department.  
- Manager is notified when a ticket is about to miss or has missed its SLA.

**Expected outputs**

- Ticket record with status, history, and optional SLA due/breach fields.  
- Notifications to relevant parties on create/assign/reply/status **and**
  SLA at-risk/breach (when channels are enabled).  
- Searchable ticket in global search for users who may see it.

**Interactions**

- Organizations (operators, departments, `defaultSlaHours`, manager).  
- Recruitment (optional linked ticket).  
- Notifications and audit/activity.  
- Dashboard ticket KPIs / SLA trend chart.

**Best practices**

- Keep subject and description clear for handoff.  
- Use pending when waiting on the customer.  
- Reassign with a short note in replies when context matters.  
- Set department SLA hours thoughtfully; leave blank only if that queue should
  stay without automatic dues.  
- Prefer manual due dates when a specific customer commitment differs from
  the department default.

**Potential mistakes**

- Closing without confirming the requester.  
- Creating duplicates instead of searching first.  
- External users trying to open other people’s tickets (blocked).  
- Expecting tickets with no موعد to appear in SLA “breached/at-risk” KPIs
  (they are intentionally excluded).  
- Expecting a failed SMS to undo ticket work (it does not).

---

### 3.5 Recruitment & cooperation

**Purpose**  
Let external engineers apply for cooperation, upload documents, and let CRM review them through a pipeline until approval, rejection, or archive — and optionally promote them into staff.

**Who uses it**  
External applicants; CRM Support Agents (when assigned); Super Admin.

**Permissions**

- Public/cooperate flow after OTP identity.  
- Admin review: Super Admin; CRM when assignee (and unassigned pool rules as configured).  
- Archived items are largely read-only except where Super Admin is allowed.

**Typical workflow (applicant)**

1. Choose discipline and start a draft.  
2. Complete personal and professional steps; save as you go.  
3. Upload resume / certificates.  
4. Review and submit.  
5. Wait for CRM contact / status changes (notifications when configured).

**Typical workflow (CRM)**

1. Open pipeline or submission list.  
2. Assign reviewer if needed.  
3. Add notes; schedule interview.  
4. Move status (under review → interview → approved / rejected / archived).  
5. Optionally open a linked ticket; optionally ask Super Admin to promote the user.

**Common scenarios**

- Architect applies with portfolio URL and 3D skills.  
- Interview scheduled then outcome recorded.  
- Approved applicant promoted to internal role.

**Expected outputs**

- Submitted application in the pipeline.  
- Files stored privately (downloaded only by authorized staff).  
- Status history and notes.  
- Optional ticket; optional staff user after promotion.

**Interactions**

- Authentication (OTP-bound draft).  
- Tickets (handoff).  
- User administration (promotion).  
- Notifications (submission, assignment, status, interview).  
- Audit for administrative actions.

**Best practices**

- Applicants: finish all required steps before submit.  
- CRM: keep notes factual; do not delete history (notes are editable, not deleted).  
- Promote only after clear approval.

**Potential mistakes**

- Submitting without resume when it is expected.  
- CRM editing archived cases as if they were active.  
- Opening multiple tickets for the same submission (handoff is meant to be one logical ticket).

---

### 3.6 Finance

**Purpose**  
Record company income and expenses, attach notes/files, void mistakes permanently when needed, and produce filtered reports and CSV exports (Jalali dates in the UI).

**Who uses it**  
Accountant, Finance Manager, Super Admin.

**Permissions**

- Create/update/void: finance roles as configured (Accountant, Finance Manager, Super Admin).  
- Reports and CSV: Super Admin, Finance Manager, Accountant.  
- Dashboard finance trends remain more restricted (manager-level), separate from full report access.

**Typical workflow**

1. Register a transaction (income or expense).  
2. Choose payment method: **cash** (no due date) or **check** (due date required).  
3. Add category, notes, files as needed.  
4. If wrong: **void** (cannot be undone; kept for audit, excluded from operational counters).  
5. Run HTML reports with filters; download CSV when needed for Excel.  
6. Open **پیش‌بینی نقدینگی** (`/admin/financial/forecast`) for known upcoming check dues and unpaid payroll obligations (see cashflow subsection below).

**Common scenarios**

- Daily cash expense entry.  
- Monthly owner payment income.  
- Month-end summary export for management.  
- Payroll posts an aggregate staff-salary expense when a run is paid (system-generated source, not a casual manual entry).  
- Looking ahead at checks that fall due in the next 90 days (or are already overdue).

**Expected outputs**

- Numbered transactions.  
- Report screens and CSV files matching the same filters.  
- Notifications on void (when enabled).  
- Forecast buckets and check calendar for eligible finance roles.

**Interactions**

- Payroll (paid runs → aggregate ledger entry; unpaid GENERATED+ runs appear in forecast when the actor has payroll admin).  
- Notifications.  
- Dashboard counters/trends for eligible roles; cashflow teaser links to the forecast page.  
- Global search for transactions you may see.

**Best practices**

- Prefer correcting via proper void + new entry rather than “editing history.”  
- Align report date ranges with the finance calendar (default rolling window applies if dates omitted; long ranges are capped).  
- Treat payroll-sourced lines as read-only accounting bridges.  
- Use the forecast for **known** dues/payroll — it is not a statistical prediction.

**Potential mistakes**

- Voiding without confirming — irreversible.  
- Forgetting due date on checks.  
- Expecting accountants to see every dashboard finance chart (report access ≠ every dashboard widget).  
- Treating an OPEN payroll period with no generated run as a forecast amount (those are excluded until a GENERATED+ run exists).

#### Cashflow forecast + check calendar

**Purpose**  
Show deterministic cash obligations: non-voided checks by due date, plus unpaid payroll runs (GENERATED through LOCKED) by period end date — bucketed as **سررسید گذشته** (overdue), 0–30, 31–60, and 61–90 days. Jalali check calendar with deep links to transactions.

**Who sees it**  
Same audience as finance reports: Accountant, Finance Manager, Super Admin (`finance.read`). Roles without finance access are redirected away. The payroll block on the page appears only when the actor also has payroll admin; otherwise it is hidden (not shown as zero).

**Dashboard teaser**  
Eligible finance dashboard users see a short strip (net next 30 days, overdue net, check counts) linking to `/admin/financial/forecast`.

**Pending checks on reports**  
The HTML report “pending checks” list is keyed by **due date** (not the report’s created-at window), so a check created long ago that is still due soon still appears.

---

### 3.7 Payroll

**Purpose**  
Prepare employee master data and compensation, open periods, generate payroll runs, review/approve/lock, mark paid (posting to finance), and let employees download payslips for **paid** periods.

**Who uses it**  
HR Manager, Finance Manager, Accountant (limited), Super Admin; employees with profiles for self-service payslips.

**Permissions (practical)**

- HR: profiles, compensation, generate path.  
- Finance Manager: approval and pay path.  
- Accountant: periods/advances oriented access (not full employee master by default).  
- Employees: only their own **PAID** slips.  
- Bulk CSV export rules exclude Accountant where product policy says so.

**Typical workflow**

1. Ensure **employee profiles** and compensation (and advances if any).  
2. Open or select a **payroll period** (Jalali year/month in the UI).  
3. **Generate** a run → lines/items appear.  
4. Adjust if allowed → send to review.  
5. Approve → lock.  
6. Mark **paid** → finance receives one aggregate expense for net total.  
7. Employees see payslip / PDF.  
8. Admins run payroll reports / CSV as needed.

**Common scenarios**

- Monthly salary cycle.  
- Advance deducted in the period.  
- Reject/reopen paths when a run is wrong before it is finalized per workflow rules.  
- Soft-void through payroll workflow rather than casually deleting history.

**Expected outputs**

- Payroll run with statuses through the approval chain.  
- Finance aggregate transaction on pay.  
- Employee notification when payslip is ready (when enabled).  
- PDF payslip for the employee.

**Interactions**

- Finance ledger bridge.  
- Notifications.  
- User identity (employee profile is a capability linked to a user, not a separate login role named “Employee”).  
- Audit/admin visibility for privileged roles.

**Best practices**

- Freeze compensation changes before generating the month.  
- Complete approval before promising payslips to staff.  
- Use reports for month-end packs instead of screenshots.

**Potential mistakes**

- Expecting unpaid drafts to appear in the employee portal (only PAID).  
- Treating payroll as a full general ledger (it is not).  
- Double-paying conceptually — paid bridge is one aggregate per run.

---

### 3.8 Daily operations (missions & site visits)

**Purpose**  
Plan and track field missions and site visits, capture participants and reports, view a calendar, and export operational reports.

**Who uses it**  
Operations Manager, Super Admin; Field Inspector (visits on assigned projects only).

**Permissions**

- Missions: Super Admin and Operations Manager.  
- Site visits: those roles plus Field Inspectors for assigned projects.  
- CSV exports: Super Admin and Operations Manager.  
- Inspectors do not manage missions.

**Typical workflow — mission**

1. Create mission (draft → schedule).  
2. Add participants (staff eligible for missions).  
3. Move through in progress → completed (or cancel).  
4. Comments/events accumulate on the timeline.

**Typical workflow — site visit**

1. Schedule visit on a project.  
2. Inspector performs work; moves status.  
3. Submit report (required before “reported”).  
4. Attach files as needed; close when done.

**Calendar & reports**

- Read-only calendar of missions and visits (Jalali display).  
- Unscheduled missions appear in a dedicated panel.  
- Summary, overdue, and workload-style reports + CSV for managers.

**Common scenarios**

- Insurance/tax/engineering-org mission for the week.  
- Structural site visit assigned to an inspector.  
- Friday review of overdue items.

**Expected outputs**

- Updated statuses and timelines.  
- Visit reports and attachments.  
- Manager reports/CSV.  
- Notifications on key status/report events (when enabled).

**Interactions**

- Organizations (project assignments).  
- Notifications.  
- Dashboard operations widgets.  
- Search for missions/visits you can access.

**Best practices**

- Assign inspectors to projects before creating visits.  
- Complete reports before marking reported.  
- Use cancel/closed terminal states deliberately — no casual reopen.

**Potential mistakes**

- Expecting inspectors to see all company missions.  
- Skipping the visit report.  
- Putting ticket or finance IDs into operations as if they were required links (v1 keeps these modules intentionally separate).

---

### 3.9 Notifications

**Purpose**  
Inform people about important events in-app, and optionally by SMS/email, without blocking the original business action if messaging fails.

**Who uses it**  
All signed-in users (inbox/preferences/bell). Super Admin configures templates and monitors deliveries.

**Permissions**

- Everyone: own inbox, mark read, preferences.  
- Super Admin: templates, delivery list/detail, retry/cancel/recover stuck sends.

**Typical workflow — everyday user**

1. Bell shows unread count.  
2. Open inbox; open item (may deep-link to a ticket or record).  
3. Mark one or all read.  
4. Adjust category/channel preferences if needed.

**Typical workflow — notification admin**

1. Maintain templates (subject/title/body variables).  
2. Ensure SMS/email providers are configured in the environment.  
3. Dispatch runs automatically via scheduled job when enabled.  
4. Monitor deliveries; retry failed; cancel pending; recover stuck “sending.”

**Common scenarios**

- Ticket assigned → agent notified.  
- Recruitment submitted → CRM/admins notified.  
- Payslip ready → employee notified.  
- SMS provider outage → failed rows retried later.

**Expected outputs**

- In-app messages.  
- SMS/email when channels and preferences allow.  
- Delivery statuses for admin oversight.

**Interactions**  
Almost every module can raise events; dispatch is shared infrastructure.

**Best practices**

- Users: keep preferences intentional (missing preference means enabled).  
- Admins: fix templates carefully; test with console SMS in non-production.  
- Do not expect delivery admin tools to change the original business transaction.

**Potential mistakes**

- Assuming a failed SMS undoes a ticket or payroll action (it does not).  
- Retrying sends that already succeeded.  
- Turning off channels globally and wondering why nobody is alerted.

---

### 3.10 Dashboard & insights

**Purpose**  
Give each role a home page of KPIs and trends that matter for their job.

**Who uses it**  
Signed-in staff according to role composition (not every widget for every role).

**Permissions**  
Widget visibility follows role rules. Some finance trends are stricter than general finance report access. Field inspector data stays personal/scoped.

**Typical workflow**

1. Land on dashboard after login.  
2. Scan cards for exceptions (overdue, open tickets, payroll status, etc.).  
3. Click through to the operational module to act.

**Expected outputs**  
Summary numbers and trend-ready views (interactive chart library rendering may still be limited in v1 — numbers and structure are present).

**Interactions**  
Read-only composition of tickets, finance, operations, payroll, organizations — not a separate “second books.”

**Best practices**  
Use dashboard for triage; use module reports for official exports.

**Potential mistakes**  
Treating dashboard as auditable financial statements (use Finance reports).

**Today’s Activity (on `/dashboard`)**  
Eligible roles see today’s website page views, signups, and tickets (composed
permissions — not every role). ACCOUNTANT / FIELD_INSPECTOR stock packs
typically do not see this widget. Unrelated to the dedicated analytics page below.

---

### 3.10a ERP website analytics (`/admin/analytics`)

**Purpose**  
Give operators a date-range view of first-party marketing-site traffic and
related org KPIs (page views, unique visitors, top pages/referrers/devices,
trends including signups and tickets).

**Who uses it**  
Staff with catalog permission **`analytics.read`** (SUPER_ADMIN has it via the
full catalog; other roles only if their pack/role grant includes it). Users
without the permission are redirected to `/dashboard` (same pattern as audit).
Nav label: «تحلیل‌ها».

**What it shows**  
Aggregates from enriched `WebsiteAnalyticsEvent` page views plus org-wide
signup/ticket counts for the selected range. This is **not** the CMS page at
`/admin/website/analytics` (Website CMS ACL).

**Consent caveat (unique visitors)**  
**Total page views** count all `page_view` events. **Unique visitors** count
only distinct consented visitor hashes — visitors who never accept analytics
cookies are omitted, so unique-visitor numbers under-count real traffic.
Treat unique visitors as a lower bound, not a census.

**Best practices**  
Use for traffic triage and campaign/source checks; use Finance/ops modules for
operational books. Prefer the dashboard Today’s Activity strip for “today only.”

**Potential mistakes**  
Comparing unique visitors 1:1 with page views without accounting for consent.
Expecting historical rows before enrichment/consent deploy to have source/device/unique data.

---

### 3.11 Global search

**Purpose**  
Find records quickly by name, code, phone, or identifier — without seeing data you are not allowed to see.

**Who uses it**  
Staff with access to the search entry points; Super Admin additionally sees audit-oriented hits where allowed.

**Permissions**  
Results are filtered by the same domain rules as the modules themselves.

**Typical workflow**

1. Press Ctrl/Cmd+K or open Search.  
2. Type at least two characters.  
3. Browse grouped results; open a hit.  
4. Or open the full search page for more room.

**Expected outputs**  
Ranked hits with links into detail pages.

**Best practices**  
Prefer exact codes/IDs when you know them.  
Use module filters for heavy reporting, not search.

**Potential mistakes**  
Assuming search shows “everything in the company” regardless of role.

---

### 3.12 Audit & activity

**Purpose**  
Provide Super Admins a global activity ledger, exports, and retention operations; give staff a view of **their own** activity.

**Who uses it**  
Super Admin (global feed/export/retention). Staff (own profile activity). External Users have no audit access.

**Permissions**  
Global audit is Super Admin only. Profile activity is the signed-in actor’s own trail within allowed windows.

**Typical workflow — audit admin**

1. Open global audit.  
2. Filter by time/module/type as available.  
3. Export CSV for investigations.  
4. Run retention only as a deliberate operations task (default is dry-run / safe).

**Expected outputs**  
Readable activity summaries; CSV for offline review; controlled cleanup of old **global** audit rows (not the day-to-day ticket/mission timelines inside each module).

**Interactions**  
User admin, CRM admin, notifications admin, and domain events feed the ledger.

**Best practices**  
Export before major investigations.  
Treat retention as rare and approved.

**Potential mistakes**  
Expecting audit export to include raw sensitive payloads.  
Confusing module timelines with the global audit ledger.

---

### 3.12a Website CMS (`/admin/website`)

Staff with `website.admin` (or Super Admin / active CMS membership) manage the public marketing site:

- **Blog / news:** cover image upload or library pick; insert images into the body at the cursor (`![…](/api/website/media/…)`).
- **Certificates:** dedicated admin at `/admin/website/certificates` (W-20) for catalog rows and image upload — not raw section JSON.
- **Custom pages:** create a SYSTEM page with a non-reserved slug, publish it, edit content blocks (heading / text / image). Public URL is `/{slug}`. Landings stay under `/lp/{slug}`.
- **Media library:** `/admin/website/media`. Uploads share the raised Server Action body limit (~110MB) with project/visit media.

Anonymous visitors must reach custom pages and `/api/website/media/:id` without login. See `docs/features/website/cms-media-pages-certificates.md`.

### 3.13 Personal tasks and team tasks (`/tasks`)

**Purpose**  
Personal to-dos stay private. Team tasks are work a manager assigns to staff
so the office can see the board without opening anyone’s personal list.

**Who uses it**  
Every signed-in person can use **شخصی**. **تیمی** is for internal staff only
(not external / collaborating-engineer portal roles). CEO and Super Admin
can assign company-wide. A department head can assign only people in the
department they manage (`Department.managerId`).

**Permissions**  
Personal: `tasks.self` (everyone). Team read: `tasks.team.read`. Company-wide
assign: `tasks.team.assign`. The site flag **کارهای تیمی** (`team_tasks`)
turns the team APIs off; the personal tab on `/tasks` stays available.

**Typical workflow**

1. Open **کارها** (`/tasks`).  
2. **شخصی** — create your own item, due/reminder, checklist, snooze, complete.  
3. **تیمی** — a manager assigns title, assignee, due, recurrence.  
4. The assignee marks done, comments, or attaches a file. Other staff can
   read the card but cannot edit fields.  
5. Only a manager (or the creator / company-wide assigner) can cancel,
   reassign, or delete.

**Common scenarios**

- CEO assigns a weekly follow-up to an inspector.  
- Department head edits a CEO-assigned item that sits in their department.  
- An accountant opens the team tab to see what others are carrying (read-only
  unless they are the assignee or a manager of that work).

**Expected outputs**  
In-app + email notifications for assign, status, comment, and reminder.
No SMS. Recurring team work keeps the same assignee.

**Potential mistakes**

- Expecting Super Admin to see someone else’s **personal** list — that stays
  private.  
- Expecting the assignee to cancel or retitle a team task — they cannot.  
- Turning off `team_tasks` and thinking `/tasks` disappeared — only the team
  tab/API go away.

---

## 4. Complete user journeys

### 4.1 Super Admin — from first login to daily command

1. **Login** with OTP.  
2. **System configuration (business readiness):** confirm SMS/email channels are working with operations; keep Super Admin mobiles accurate.  
3. **Departments & operators:** ensure each active department has operators for ticket routing.  
4. **Companies & projects:** create client/org structure; assign inspectors to projects.  
5. **Users:** create staff or promote approved applicants; deactivate leavers.  
6. **Daily administration:** triage dashboard; jump into tickets, recruitment, finance, payroll, or operations as needed.  
7. **Reports:** finance/ops/payroll exports for management packs.  
8. **Notifications ops:** check failed deliveries after incidents.  
9. **Audit:** investigate sensitive changes; export if required.

### 4.2 External user — applicant to internal access

1. **OTP login** (account created as External User).  
2. **Cooperation registration** by discipline.  
3. **Resume / certificate upload.**  
4. **Submit** for review.  
5. **CRM review** (notes, interview, status).  
6. **Approval.**  
7. **Promotion** by Super Admin to a staff role.  
8. **Internal access** on next effective session — menus match the new role; may receive project/department assignments next.

### 4.3 CRM operator — ticket lifecycle

1. Create or receive ticket (queue / assignment / notification).  
2. Assignment confirmed (auto or manual).  
3. Work the thread: replies and events.  
4. Status changes (pending while waiting; closed when done).  
5. Completion — customer informed; related notifications sent as configured.

### 4.4 Finance Manager — money month

1. Review/enter **transactions** during the month.  
2. Void only when necessary.  
3. Open **reports** with Jalali-aware filters.  
4. **Export CSV** for Excel / accountants.  
5. Coordinate with payroll when runs are **paid** (aggregate salary expense appears).  
6. Close the monthly workflow with saved exports + unresolved check dues list.

### 4.5 Payroll managers (HR + Finance)

1. HR: maintain employees, compensation, advances; open **period**.  
2. HR/authorized role: **generate run**.  
3. Review lines; send through **approval**.  
4. Finance: **approve / lock / pay**.  
5. Employees receive payslip access; HR/Finance **export** reports.  
6. Privileged users may consult **audit/activity** if investigating anomalies.

### 4.6 Operations Manager — field day

1. Create **mission**; add participants; schedule.  
2. Create **site visit** on a project; ensure inspector assignment exists.  
3. Track progress on calendar.  
4. Inspector submits **report** + attachments.  
5. Manager reviews overdue/workload **reports** and exports if needed.

### 4.7 Notification Admin (Super Admin)

1. Review **templates** for clarity and variables.  
2. Confirm **providers** (SMS/email) with IT.  
3. Rely on scheduled **dispatch**.  
4. **Monitor** deliveries; **retry** failures; **cancel** mistaken pending; **recover** stuck sending.  
5. Correlate spikes with business events (ticket storms, payroll pay day).

### 4.8 Audit Admin (Super Admin)

1. Review **activity** feed for sensitive modules.  
2. **Filter** to the incident window.  
3. **Export** CSV for offline review.  
4. **Retention** only with explicit approval and understanding of dry-run defaults.

---

## 5. How modules work together

### Chain A — Hiring into the company

**Recruitment** (application + files)  
→ **Notifications** (staff alerted)  
→ **CRM review** (status/interview/notes)  
→ optional **Ticket** (follow-up)  
→ **User promotion** (role change)  
→ **Authentication** (same mobile, new permissions)  
→ **Organizations** (project/department placement)  
→ **CRM / Operations / other modules** as role allows  
→ **Audit** records administrative steps  

### Chain B — Support

**External/staff identity**  
→ **Ticket**  
→ **Department operators** (routing)  
→ **Notifications**  
→ **Dashboard** counters  
→ **Search** for later retrieval  
→ **Audit/activity** for privileged review  

### Chain C — Paying people

**User + Employee profile**  
→ **Payroll period & run**  
→ **Approval & pay**  
→ **Finance aggregate expense**  
→ **Employee payslip + notification**  
→ **Payroll/finance reports**  

### Chain D — Field work

**Company/project + inspector assignment**  
→ **Mission and/or site visit**  
→ **Report & attachments**  
→ **Operations notifications**  
→ **Calendar & ops reports**  
→ **Dashboard** ops widgets  

### Chain E — Money control

**Manual finance entries** and/or **payroll bridge**  
→ **Void** when needed (finance)  
→ **Reports/CSV**  
→ **Notifications on void**  
→ **Dashboard** (eligible roles)  

---

## 6. A normal working day

### Super Admin

Morning: login → dashboard exceptions → failed notification deliveries → open audit if something looks wrong.  
Midday: user/org fixes, unblock CRM or HR.  
Afternoon: review exports requested by management; confirm tomorrow’s payroll or ops readiness.

### CRM Support Agent

Morning: notification inbox + ticket queue.  
Day: reply, pending, reassign; process recruitment pipeline items assigned to you.  
End of day: no ticket left in limbo without a next action date/status.

### Finance Manager / Accountant

Morning: enter yesterday’s documents; check due checks.  
Midday: respond to payroll pay requests.  
Afternoon: run filtered reports; export CSV for the shared drive/email pack.

### HR / Payroll-oriented manager

Morning: employee/compensation updates.  
Generate or review the period run; push to finance for approval/pay.  
Confirm employees can see payslips after pay.

### Operations Manager

Morning: calendar — today’s missions/visits.  
Assign or chase overdue reports.  
Afternoon: workload report; plan next week’s unscheduled missions.

### Field Inspector

Login → open assigned site visits → update progress → submit report and files → done. (No mission administration.)

### External applicant

Continue draft or check status after submit; respond if CRM opens a ticket; watch SMS/in-app for interview or status changes.

---

## 7. System limitations (v1.0.0)

### Intentionally deferred / absent

- Advanced full-text search index (optional future enhancement)  
- Rich interactive chart library on the dashboard (data/DTOs exist; full chart UX may still be limited)  
- (Removed) Public marketing website — shipped; CMS media/pages/certificates see `docs/features/website/cms-media-pages-certificates.md`  

- Optional CSV export of notification deliveries  
- Full general ledger / multi-company accounting suite  
- Built-in S3 file hosting as a finished business option (local private storage is the v1 path)  
- Password-based staff login (OTP is the identity path)  
- Cross-linking every mission/ticket/expense into one forced case file  

### Known product limitations to set expectations

- Voiding a finance transaction cannot be undone.  
- Mission and visit workflows use terminal states without casual reopen.  
- Employees only see **paid** payslips.  
- Field inspectors are project-scoped and do not run missions.  
- Global audit is Super Admin–centric; external users do not get audit tools.  
- Messaging failure does not roll back the business action that triggered it.  
- Search never bypasses permissions.

### Future roadmap (high level)

- **v1.1:** stronger search options if needed; dashboard chart presentation; dependency/platform polish  
- **v1.2:** deeper exports/ops tooling; cloud file storage as a finished option  
- **v2.0:** broader platform vision items from the product specification (new capabilities only with explicit product decisions)

---

## 8. Quick reference — “Who do I ask?”

| Need | Go to |
|------|--------|
| Cannot log in / OTP | Super Admin / IT (SMS provider) |
| Wrong role / promotion | Super Admin (User administration) |
| Ticket routing broken | Super Admin / HR (department operators) |
| Recruitment decision | CRM assignee / Super Admin |
| Money entry or void | Accountant / Finance Manager |
| Salary run / payslip | HR + Finance Managers |
| Site visit access | Operations Manager (project assignment) |
| Missing SMS/email | Super Admin (notifications deliveries) |
| Investigation / export of global activity | Super Admin (audit) |

---

## 9. Closing note for new employees

Kadoos Portal is built so each role sees **what they need to do their job**, not the entire company database. When something is missing from your menu, it is usually a **permission** matter, not a broken screen. Start from your dashboard and notifications, work inside your module, and escalate cross-module needs (promotion, operators, provider outages, audit) to Super Admin.

If you remember only one rule: **complete the business step in the correct module first** (ticket, application, transaction, payroll run, visit report). Messages, search, dashboard, and audit exist to support that work — they do not replace it.

---

*Kadoos Portal Functional Usage Guide · v1.0.0 · Business handbook*
