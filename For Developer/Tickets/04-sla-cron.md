# Tickets — SLA, escalation, cron (ghesmat 4)

In file ADR-044 (SLA + escalation) ra mipoushanad: mohasebe-ye pure, sweep-e idempotent, constants, va cron route. Label-ha kamelan Finglish-an.

## `lib/constants/ticket-sla.ts`

**Kar chie:**
Se sabet-e khales-e data baraye policy-e SLA. `SLA_AT_RISK_REMAINING_FRACTION = 0.2` — agar kamtar az 20% az panjere-ye SLA baghi mande bashad, ticket "at_risk" hesab mishavad (in adad dar `sla.ts` masraf mishavad). `SLA_PRIORITY_MULTIPLIERS` yek `Record<TicketPriority, number>` ast ke sa'at-e paye-ye department (`Department.defaultSlaHours`) ro bar asas-e priority zarb mikonad: `URGENT` (0.25×, yani 4 barabar sari-tar az normal), `HIGH` (0.5×), `NORMAL` (1×), `LOW` (1.5×, yani 50% zaman-e bishtar). `SEED_DEPARTMENT_SLA_HOURS` faghat baraye script-e seed estefade mishavad (department-haye demo: `general` 168 sa'at yani yek hafte, `legal` 72 sa'at yani se rooz) — in HICH RABTI BE MOHASEBE-YE RUNTIME NADARAD, faghat data-ye avvalie.

**Tabe va export haye asli:**
`SLA_AT_RISK_REMAINING_FRACTION` — `number` sabet.
`SLA_PRIORITY_MULTIPLIERS` — `Record<TicketPriority, number>`; exhaustive (TypeScript majbur mikonad hameh-e chahar priority label dashte bashand).
`SEED_DEPARTMENT_SLA_HOURS` — `Record<string, number>` (keyed by department slug, na enum — chon department-ha dynamic hastand, na sabet).

**Kojaha estefade mishe va che asari dare:**
`sla.ts` (`computeSlaHoursApplied`, `computeTicketSlaBucket`) mostaghim in do sabet-e avval ro import mikonad. Agar `SLA_PRIORITY_MULTIPLIERS.URGENT` avaz beshe (masalan az 0.25 be 0.5), TAMAM-E TICKET-HAYE JADID-E URGENT (na ghadimi-ha, chon `slaHoursApplied` snapshot ast) sa'at-e SLA-ye mote-favet migirand. Script-e seed (jaii digar, khaarej az in module) `SEED_DEPARTMENT_SLA_HOURS` ro mikhoonad baraye por kardan-e `Department.defaultSlaHours`.

**Vabastegi ha:**
Faghat type `TicketPriority` az `@prisma/client` — hich mantiq ya DB call.

**Noktee mohem:**
Comment-e khodesh sarih mige "Effective hours = max(1, round(defaultSlaHours × multiplier))" — in formula DAR IN FILE PIADE NASHODE, balke dar `sla.ts` (`computeSlaHoursApplied`) ast. In file faghat data-e KHAM ast, formula jaye digar zendegi mikonad — agar kasi bekhad formula ro befahmad, bayad `sla.ts` ro ham bekhoonad, na faghat in file.

---

## `lib/services/tickets/sla.ts`

**Kar chie:**
Tamam-e mohasebe-ye SLA-e "pure" (bedoon DB call) dar in file jam shode — hich side-effect, hich Prisma. `computeSlaHoursApplied(defaultSlaHours, priority)`: agar department policy-e SLA nadashte bashad (`null`/`undefined`/`<= 0`), `null` barmigardune (yani "in ticket SLA nadare"). Vagarna, `defaultSlaHours * multiplier` ro gerd mikonad va HADAGHAL 1 SA'AT ro tamin mikonad (`Math.max(1, ...)` — jelogiri az `dueAt` dar gozashte ya hamzaman ba `createdAt` agar zarb-e adad kheili kuchak beshe). `computeDueAtFromSla(anchor, slaHoursApplied)`: sadeh `anchor + hours*3600*1000` milli-second. `computeTicketSlaBucket` (tabe-ye markazi-e in file) chahar halat-e mantighi ro be tartib check mikonad: (1) agar `dueAt` na bashad → `"unslad"` (khaarej az KPI-haye SLA — ticket-haii ke hich mohlat-i nadarand jozv-e amar nemishavand); (2) agar status `CLOSED` bashad → `"unslad"` (HATA AGAR `dueAt` gozashte bashad — comment sarih mige in ghasdi ast, ticket-e baste-shode digar dar khatar nist, dashboard/KPI nabayad an ro "at_risk" ya "breached" hesab kone); (3) agar `now >= dueAt` → `"breached"`; (4) agar `windowMs` (fasele-ye `dueAt - createdAt`) SEFR YA MANFI bashad (masalan `dueAt` dast-i be tarikh-i ghabl az `createdAt` set shode bashad) → `"breached"` (fallback-e amn baraye jelogiri az taghsim bar sefr); (5) `remainingFraction = (dueAt - now) / (dueAt - createdAt)` — agar in kamtar az `0.2` bashad → `"at_risk"`; vagarna `"on_track"`. `isDueAtBreached` yek helper-e sabok-tar ast (bedoon dar nazar gereftan-e status) baraye caller-haii ke faghat "gozashte-boodan-e tarikh" ro mikhahand, na bucket-e kamel.

**Tabe va export haye asli:**
Type `TicketSlaBucket` — union-e chahar-halate: `"unslad" | "on_track" | "at_risk" | "breached"`.
`computeSlaHoursApplied(defaultSlaHours, priority)` — `number | null`; hich vaght throw nemikonad.
`computeDueAtFromSla(anchor, slaHoursApplied)` — hamishe `Date` (pure math, hich failure-case).
`computeTicketSlaBucket(ticket, now?)` — hamishe yeki az chahar bucket; `now` optional baraye test-pazir-boodan (agar pass nashavad, `new Date()`-e vaghei).
`isDueAtBreached(dueAt, now?)` — `boolean`; `false` agar `dueAt` na bashad ya invalid bashad (`NaN` guard).

**Kojaha estefade mishe va che asari dare:**
`tickets.ts` (`computeDueAtFromSla`, `computeSlaHoursApplied`) dar create/update/reassign baraye mohasebe-ye `dueAt`. `ticket-priority-badge.tsx` (`TicketSlaBadge`, `ticketSlaBucket`) baraye badge-e UI. `sla-sweep.ts` (`computeTicketSlaBucket`) baraye filter-e at-risk dar cron. `lib/services/dashboard/tickets.ts` (`computeTicketSlaBucket`, tebghe grep-e `01-...`) baraye KPI-haye dashboard. Agar `computeTicketSlaBucket` mantiq-e `CLOSED → unslad` ro bardarad, dashboard mumken ast ticket-haye baste-shode-ye ghadimi ro be eshtebah "breached" nemayesh bedahad va amar-e SLA-compliance ghalat mishavad.

**Vabastegi ha:**
`SLA_AT_RISK_REMAINING_FRACTION`, `SLA_PRIORITY_MULTIPLIERS` az `constants/ticket-sla.ts` — chon in file bayad "pure" bemoonad (hich Prisma import), sabet-ha az yek module-e jodagane-ye bedoon-DB miayand.

**Noktee mohem:**
`niaz be barrasi bishtar`: `computeTicketSlaBucket` va `isDueAtBreached` DO ALGORITM-E MOTEFAVET BARAYE "GOZASHTE-BOODAN" DARAND. `isDueAtBreached` faghat `dueAt < now` check mikonad (status ro dar nazar nemigirad — comment-e khodesh dar `ticket-priority-badge.tsx` sarih mige "CLOSED not considered here"). `computeTicketSlaBucket` VALI status ro dar nazar migirad va CLOSED ro hamishe "unslad" mikonad. In do tabe dar do JA-YE MOKHTALEF-E UI estefade mishavand (`isTicketOverdue` = alias-e `isDueAtBreached` dar `ticket-priority-badge.tsx` baraye rang-e text-e "موعد", `TicketSlaBadge` = estefade az `computeTicketSlaBucket` baraye badge-e SLA) — YANI YEK TICKET-E BASTE-SHODE-YE GOZASHTE-AZ-MOHLAT MITAVANAD HAMZAMAN "moed-e ghermez" (az `isTicketOverdue`) VA HICH BADGE-E SLA (az `TicketSlaBadge`, chon `unslad`) DASHTE BASHAD DAR HAMAN SAFHE — in inconsistency-e visual-e amdi (har kodum baraye maghsad-e joda tarahi shode) mitavanad user ro confuse kone agar motavajje-e in tafavot-e semantic nabashad.

---

## `lib/services/tickets/sla-sweep.ts`

**Kar chie:**
Motor-e asli-e ADR-044 — yek batch job-e idempotent ke bayad be soorat-e dowre-i (az cron) ejra shavad. Do marhale-ye mostaghel dare:

MARHALE-YE AVVAL (breached): `breachCandidates` az DB migirad — ticket-haii ke `status !== CLOSED`, `dueAt` set shode, `dueAt <= now`, VA `slaBreachedAt` HANOOZ `null` AST (in query-e sevom-e where DAGHIGHAN idempotency-key ast — agar ghablan stamp shode, dobare candidate nemishavad). Baraye har candidate, YEK TRANSACTION-E JODAGANE ejra mishavad: `updateMany({ where: { id, slaBreachedAt: null }, data: { slaBreachedAt: now } })` — in `updateMany` (na `update`) BA `where`-E DOBARE-CHECK-SHODE-YE `slaBreachedAt: null` YEK RACE-CONDITION-GUARD AST: agar do run-e hamzaman-e sweep (masalan cron overlap) hamun ticket ro hamzaman process konand, faghat YEKI `updated.count === 1` migirad, digari `updated.count === 0` va `stamped = false` barmigardune (skip mishavad, event dobare sabt nemishavad). Agar stamp movafagh bashad, `appendSlaBreached` VA `appendEscalated` (do event) sabt mishavand DAKHEL-E HAMUN TRANSACTION, ba'd (KHAAREJ AZ TRANSACTION) `resolveSlaEscalationRecipientIds` + `notifyTicketSlaBreached` (fire-and-forget, agar notification fail bekhorad, stamp-e DB hanooz mimane).

MARHALE-YE DOVOM (at-risk): `atRiskPool` yek batch-e BOZORGTAR migirad (`batchSize * 3` — chon FILTER-E DAGHIGH DAR JAVASCRIPT ANJAM MISHAVAD NA SQL, pas pool-e bozorgtar lazem ast ta ba'd az filter, hanooz `batchSize` ticket baghi bemoonad) — where faghat `status !== CLOSED`, `dueAt` set, `dueAt > now` (AYANDE, chon breached joda handle shode). Ba'd `computeTicketSlaBucket` (az `sla.ts`) dar JavaScript rooye HAR RADIF ejra mishavad va faghat `"at_risk"`-ha negah dashte mishavand, `.slice(0, batchSize)` mahdud mikonad. Idempotency-e in marhale FARGH DARAD BA MARHALE-YE AVVAL: HICH FIELD-E SABET-E DB-E MOSHABEH-E `slaBreachedAt` NADARIM baraye at-risk — be jaye an, dakhel-e transaction, `tx.ticketEvent.findFirst({ where: { ticketId, type: "SLA_AT_RISK" } })` check mishavad — AGAR EVENT-E SLA_AT_RISK AZ GHABL VOJOOD DASHTE BASHAD (har vaght, na faghat "in run"), skip mishavad. Yani EVENT-E TicketEvent KHODESH IDEMPOTENCY-KEY AST, NA YEK COLUMN-E JODAGANE.

**Tabe va export haye asli:**
Type `SlaSweepStats` — `{ scannedAtRisk, atRiskNotified, atRiskSkipped, scannedBreached, breachedEscalated, breachedSkipped }` — amar-e kamel-e har run baraye monitoring/logging.
`processTicketSlaSweep(options?)` — `options.batchSize` (default 100, clamp beyn 1 va 500), `options.now` (baraye test, default `new Date()`); HAMISHE `SlaSweepStats` barmigardune, HICH THROW-E MOTEVAGHE (joz Prisma-level fatal, masalan DB down).

**Kojaha estefade mishe va che asari dare:**
`app/api/cron/tickets/sla-sweep/route.ts` TANHA CALLER AST. Agar `SLA_AT_RISK_REMAINING_FRACTION` (az `constants/ticket-sla.ts`, tavassot-e `computeTicketSlaBucket`) avaz beshe, batch-e ba'di-e sweep meghdar-e mote-favet-i az ticket-ha ro "at_risk" hesab mikonad. Agar in cron ASLAN EJRA NASHAVAD (masalan misconfiguration-e scheduler-e khareji), HICH TICKET-I HARGEZ `SLA_BREACHED`/`ESCALATED`/`SLA_AT_RISK` NEMIGIRAD — `slaBreachedAt` hamishe `null` mimane hata agar `dueAt` kheili vaght gozashte bashad (in field FAGHAT tavassot-e in sweep ya escalation-e mostaghim set mishavad, HICH JA-YE DIGAR-E CODE anra set nemikonad).

**Vabastegi ha:**
`appendEscalated`, `appendSlaAtRisk`, `appendSlaBreached` az `events.ts` — sabt-e timeline. `notifyTicketSlaAtRisk`, `notifyTicketSlaBreached`, `resolveSlaEscalationRecipientIds` az `notify.ts` — recipient-resolution va ersal. `computeTicketSlaBucket` az `sla.ts` — filter-e at-risk (pure function, dar-JS ejra mishavad na dar SQL).

**Noktee mohem:**
Do STRATEGY-E MOTEFAVET-E IDEMPOTENCY dar HAMIN FILE vojood darad va in ghasdi ast: breached az COLUMN-E `Ticket.slaBreachedAt` (state dar khod-e ticket, ARZAN-TAR baraye query) estefade mikonad chon "breached" YEKBAR-BARAYE-HAMISHE ast (ticket-e breached digar "un-breach" nemishavad, hata agar dobare open beshe ba dueAt-e jadid — dar in soorat `slaBreachedAt` HANOOZ meghdar-e ghadimi ro darad magar inke jaii explicit pak beshe, ke dar code-e feli hich ja in ra pak NEMIKONAD, pas ticket-e reopen-shode-ba-dueAt-e-jadid MOMKEN AST HANOOZ `slaBreachedAt`-e GHADIMI ro dashte bashad — `niaz be barrasi bishtar`). At-risk az `TicketEvent.findFirst` (query-e sangin-tar, vali chon "at_risk" YEK STATE-E MOVAGHAT AST ke mitavanad dobare rokh bedahad agar `dueAt` avaz shavad — masalan reassign ba SLA-e jadid-e kutah-tar) niazmand-e check-e "ghablan EVER notify shode" ast na "column-e sabet". In design-e do-gaaneh dorost ast baraye semantik-e mote-favet-e do event, vali developer-e jadid bayad in tafavot ro befahmad ghabl az taghir dadan.

---

## `app/api/cron/tickets/sla-sweep/route.ts`

**Kar chie:**
Yek `POST` endpoint ke tavassot-e scheduler-e khareji (masalan cron-e system-level ya Vercel Cron) seda zade mishavad — HICH SESSION/COOKIE-E USER INJA NIST, chon in yek machine-to-machine call ast. `verifyCronSecret` header-e `Authorization: Bearer {secret}` ro ba `process.env.CRON_SECRET` (trim-shode) moghayese mikonad — agar `CRON_SECRET` env-var ASLAN SET NASHODE BASHAD, tabe HAMISHE `false` barmigardune (fail-closed, na fail-open — agar secret set nashode, cron HICH VAGHT authorize nemishavad, na inke "hame ejaze daran"). `middleware.ts` (mostanad dar `Auth/03-api-validations.md` va `01-core-session.md`) IN PATH RO BYPASS MIKONAD (`/api/cron/` dar list-e next-e bedoon-check) CHON KHODESH SECRET-E JODAGANE-YE KHODESH RO DARAD, PAS DO-LAYE AUTH-E MOSTAGHEL HASTAND (middleware check nemikonad, route khodesh check mikonad). Body-e JSON (agar mojood, vagarna `{}` — `catch(() => ({}))` jelo-ye crash-e JSON.parse ro migirad agar body khali bashad) ba `bodySchema` (`batchSize` optional, `z.coerce.number()` yani agar string bashad ham cast mishavad) parse mishavad. Movafaghiat → `processTicketSlaSweep` seda mishavad va `stats` mostaghiman barmigardune.

**Tabe va export haye asli:**
`POST(request)` — auth fail → 401 (`{ error: "UNAUTHORIZED" }`, BEDOON PAYAM-E FARSI — in endpoint machine-to-machine ast, na user-facing, pas Farsi lazem nist); validation fail → 400; movafaghiat → 200 ba `SlaSweepStats` kamel (baraye monitoring/logging-e khareji, masalan alerting agar `breachedEscalated` ziad bashad).

**Kojaha estefade mishe va che asari dare:**
Scheduler-e khareji (deploy config, khaarej az in codebase) bayad HAR CHAND DAGHIGHE/SAAT in URL ro POST kone ba header-e `Authorization`. Agar `CRON_SECRET` dar environment-e production SET NASHAVAD, in cron HAMISHE 401 migirad va SLA-sweep HARGEZ EJRA NEMISHAVAD — HICH TICKET-I HARGEZ escalate/notify nemishavad (silent failure agar kasi log-e 401-e cron ro monitor nakonad).

**Vabastegi ha:**
`processTicketSlaSweep` — tamam-e mantiq. `zod` baraye validation-e sadeh-e `batchSize`.

**Noktee mohem:**
Comment-e bala-ye `POST` be "ADR-044 — scan at-risk / newly breached tickets; Option A notify" eshare mikonad — baraye jozeiyat-e KAMEL-e tasmim-giri-haye tarahi (chera Option A, na Option B), doc-e ADR-044 (`docs/architecture/ADR-044-ticket-sla-and-escalation.md`, KHAAREJ AZ SCOPE-E IN FOLDER) bayad khoonde shavad — in file faghat piade-sazi ast, na tozih-e "chera".
